'use client';

import { Suspense } from 'react';

import Container from '@/components/ui/container';
import useCart, { useShopScope } from '@/hooks/use-cart';

import Summary from './summary';
import CartItem from './cart-item';

const CartPage = ({ legacyCartUrl }: { legacyCartUrl?: string }) => {
  const { ready } = useShopScope();
  const items = useCart((state) => state.items);

  if (!ready) return null;

  return (
    <div className="bg-white">
      <Container>
        <div className="px-4 py-16 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-black">Shopping Cart</h1>
          {legacyCartUrl && <a href={legacyCartUrl} className="mt-3 inline-block underline">Continue on the legacy storefront</a>}

          <div className="mt-12 lg:grid lg:grid-cols-12 lg:items-start gap-x-12">
            <div className="lg:col-span-7">
              {items.length === 0 ? <p className="mt-4 text-neutral-500">No items in your cart.</p> : (
                <ul>
                  {items.map((item) => (
                    <CartItem key={item.variantId} item={item} />
                  ))}
                </ul>
              )}
            </div>
            <Suspense fallback={null}><Summary checkoutDisabled={Boolean(legacyCartUrl)} /></Suspense>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default CartPage;
