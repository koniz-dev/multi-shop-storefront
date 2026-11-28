'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import useCart, { useShopScope } from '@/hooks/use-cart';
import { toast } from 'react-hot-toast';

type CheckoutAttempt = { cart: string; key: string; sessionId?: string };

function readAttempt(key: string): CheckoutAttempt | null {
  try { return JSON.parse(sessionStorage.getItem(key) ?? 'null'); } catch { return null; }
}

function writeAttempt(key: string, attempt: CheckoutAttempt | null) {
  try {
    if (attempt) sessionStorage.setItem(key, JSON.stringify(attempt));
    else sessionStorage.removeItem(key);
  } catch { /* Checkout still works if browser storage is unavailable. */ }
}

const Summary = ({ checkoutDisabled }: { checkoutDisabled: boolean }) => {
  const searchParams = useSearchParams();
  const { checkoutPath } = useShopScope();
  const [pending, setPending] = useState(false);
  const items = useCart((state) => state.items);
  const removeAll = useCart((state) => state.removeAll);
  const [verifying, setVerifying] = useState(false);
  const storageKey = `checkout-attempt:${checkoutPath}`;
  const cart = JSON.stringify(items.map(({ variantId, quantity }) => ({ variantId, quantity }))
    .sort((a, b) => a.variantId.localeCompare(b.variantId)));

  useEffect(() => {
    const url = new URL(window.location.href);
    const sessionId = url.searchParams.get('session_id');
    const legacySuccess = url.searchParams.get('success') === '1';
    const canceled = url.searchParams.get('canceled') === '1';
    function clearReturnParams() {
      for (const key of ['session_id', 'success', 'canceled']) url.searchParams.delete(key);
      window.history.replaceState(null, '', url);
    }
    if (!sessionId) {
      if (legacySuccess || canceled) {
        clearReturnParams();
        if (canceled) toast.error('Payment canceled.');
        else toast('Payment submitted. Check your Stripe receipt for confirmation.');
      }
      setVerifying(false);
      return;
    }

    const controller = new AbortController();
    setVerifying(true);
    void (async () => {
      for (let attempt = 0; attempt < 8 && !controller.signal.aborted; attempt++) {
        try {
          const response = await fetch(`${checkoutPath}?session_id=${encodeURIComponent(sessionId)}`, {
            signal: controller.signal, cache: 'no-store',
          });
          if (controller.signal.aborted) return;
          if (response.status === 404) {
            clearReturnParams();
            toast.error('Payment session could not be verified.');
            break;
          }
          if (response.ok) {
            const { status } = await response.json();
            if (controller.signal.aborted) return;
            if (status === 'paid' || status === 'closed') {
              const activeAttempt = readAttempt(storageKey);
              clearReturnParams();
              if (activeAttempt?.sessionId === sessionId && activeAttempt.cart === cart) {
                writeAttempt(storageKey, null);
                if (status === 'paid') removeAll();
              }
              if (status === 'paid') toast.success('Payment completed.');
              else toast.error('Payment session closed.');
              break;
            }
          }
        } catch {
          if (controller.signal.aborted) return;
        }
        if (attempt === 7) toast('Payment is still pending. Refresh this page to check again.');
        else await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      if (!controller.signal.aborted) setVerifying(false);
    })();
    return () => controller.abort();
  }, [searchParams, checkoutPath, cart, storageKey, removeAll]);

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const onCheckout = async () => {
    setPending(true);
    try {
      const previous = readAttempt(storageKey);
      const attempt = previous?.cart === cart ? previous : { cart, key: crypto.randomUUID() };
      writeAttempt(storageKey, attempt);
      const response = await fetch(checkoutPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.key },
        body: `{"items":${cart}}`,
      });
      if (!response.ok) {
        if (response.status >= 400 && response.status < 500) writeAttempt(storageKey, null);
        const data = await response.json().catch(() => null);
        throw new Error(data?.message ?? 'Checkout failed.');
      }
      const data = await response.json();
      writeAttempt(storageKey, { ...attempt, sessionId: data.sessionId });
      window.location.assign(data.url);
    } catch (error) {
      setPending(false);
      toast.error(error instanceof Error ? error.message : 'Checkout failed.');
    }
  };

  if (items.length === 0 || checkoutDisabled) return null;

  return (
    <div className="mt-16 rounded-lg bg-gray-50 px-4 py-6 sm:p-6 lg:col-span-5 lg:mt-0 lg:p-8">
      <h2 className="text-lg font-medium text-gray-900">Order summary</h2>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between border-t border-gray-200 pt-4">
          <div className="text-base font-medium text-gray-900">Order total</div>
          <p className="text-base font-semibold text-black">
            {totalPrice.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
            })}
          </p>
        </div>
      </div>

      <Button
        onClick={onCheckout}
        disabled={pending || verifying || !!searchParams.get('session_id')}
        className="w-full mt-6"
      >
        Checkout
      </Button>
    </div>
  );
};

export default Summary;
