'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import useCart, { useShopScope } from '@/hooks/use-cart';
import { toast } from 'react-hot-toast';

const Summary = () => {
  const searchParams = useSearchParams();
  const { checkoutPath } = useShopScope();
  const [pending, setPending] = useState(false);
  const items = useCart((state) => state.items);
  const removeAll = useCart((state) => state.removeAll);

  useEffect(() => {
    const url = new URL(window.location.href);
    const success = url.searchParams.get('success') === '1';
    const canceled = url.searchParams.get('canceled') === '1';
    if (!success && !canceled) return;
    url.searchParams.delete('success');
    url.searchParams.delete('canceled');
    window.history.replaceState(null, '', url);
    if (success) {
      toast.success('Payment completed.');
      removeAll();
    } else {
      toast.error('Payment canceled.');
    }
  }, [searchParams, removeAll]);

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const onCheckout = async () => {
    setPending(true);
    try {
      const response = await fetch(checkoutPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        }),
      });
      if (!response.ok) throw new Error('Checkout failed');
      const data = await response.json();
      window.location.assign(data.url);
    } catch {
      setPending(false);
      toast.error('Checkout failed.');
    }
  };

  if (items.length === 0) return null;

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
        disabled={pending}
        className="w-full mt-6"
      >
        Checkout
      </Button>
    </div>
  );
};

export default Summary;
