'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import useCart, { useShopScope } from '@/hooks/use-cart';
import type { CartItem } from '@/types';
import { discountKey } from './use-cart-quote';
import { cartFingerprint, readAttempt, writeAttempt } from './checkout-attempt';

export type PaymentStatus = 'verifying' | 'paid' | 'closed' | 'canceled' | 'pending' | 'unverified' | 'submitted';

/** Reads what Stripe sent the buyer back with and confirms it with the shop. */
export function usePaymentReturn() {
  const searchParams = useSearchParams();
  const { basePath, checkoutPath } = useShopScope();
  const items = useCart((state) => state.items);
  const removeAll = useCart((state) => state.removeAll);
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [paidItems, setPaidItems] = useState<CartItem[]>([]);
  const [order, setOrder] = useState<{ id: string; key: string } | null>(null);
  const [round, setRound] = useState(0);
  const storageKey = `checkout-attempt:${checkoutPath}`;
  const cart = cartFingerprint(items);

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
        setStatus(canceled ? 'canceled' : 'submitted');
      }
      return;
    }

    const controller = new AbortController();
    setStatus('verifying');
    void (async () => {
      for (let attempt = 0; attempt < 8 && !controller.signal.aborted; attempt++) {
        try {
          const response = await fetch(`${checkoutPath}?session_id=${encodeURIComponent(sessionId)}`, {
            signal: controller.signal, cache: 'no-store',
          });
          if (controller.signal.aborted) return;
          if (response.status === 404) {
            clearReturnParams();
            setStatus('unverified');
            return;
          }
          if (response.ok) {
            const { status: result, order: paidOrder } = await response.json();
            if (controller.signal.aborted) return;
            if (result === 'paid' || result === 'closed') {
              const activeAttempt = readAttempt(storageKey);
              clearReturnParams();
              setStatus(result);
              setOrder(paidOrder ?? null);
              // Only empty the cart this session was opened with. A cart changed since then stays.
              if (activeAttempt?.sessionId === sessionId && activeAttempt.cart === cart) {
                writeAttempt(storageKey, null);
                if (result === 'paid') {
                  try { sessionStorage.removeItem(discountKey(checkoutPath)); } catch { /* It ends with the session anyway. */ }
                  setPaidItems(items);
                  removeAll();
                }
              }
              return;
            }
          }
        } catch {
          if (controller.signal.aborted) return;
        }
        if (attempt < 7) await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      if (!controller.signal.aborted) setStatus('pending');
    })();
    return () => controller.abort();
    // `cart` stands in for `items`: it changes whenever a variant or quantity does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, checkoutPath, cart, storageKey, removeAll, round]);

  return {
    status,
    paidItems,
    /** The paid order's own page. Older orders have none. */
    orderPath: order && `${basePath}/orders/${order.id}?key=${order.key}`,
    /** True while a returned session has no final answer. Paying again could charge twice. */
    unresolved: status === 'verifying' || !!searchParams.get('session_id'),
    dismiss: () => setStatus(null),
    checkAgain: () => setRound((value) => value + 1),
  };
}
