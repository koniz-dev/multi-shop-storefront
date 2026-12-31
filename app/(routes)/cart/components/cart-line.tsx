'use client';

import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'react-hot-toast';

import Price from '@/components/ui/price';
import ProductImage from '@/components/ui/product-image';
import QuantityStepper from '@/components/ui/quantity-stepper';
import useCart, { useShopScope } from '@/hooks/use-cart';
import { maxQuantity, type LiveVariant } from '@/lib/catalog';
import type { CartItem } from '@/types';

export type LineProblem = 'unavailable' | 'outOfStock' | 'onlyLeft';

export function lineProblem(item: CartItem, live: LiveVariant | null | undefined): LineProblem | null {
  if (live === null) return null;
  if (!live?.active) return 'unavailable';
  if (live.stock <= 0) return 'outOfStock';
  return item.quantity > live.stock ? 'onlyLeft' : null;
}

export default function CartLine({ item, live, problem }: {
  item: CartItem;
  /** Null when current data could not be loaded. */
  live: LiveVariant | null;
  problem: LineProblem | null;
}) {
  const t = useTranslations('Cart');
  const format = useFormatter();
  const { basePath } = useShopScope();
  const { addItem, setQuantity, removeItem } = useCart((state) => state);
  const price = live?.price ?? item.price;
  const gone = problem === 'unavailable' || problem === 'outOfStock';

  function remove() {
    removeItem(item.variantId);
    toast((toastState) => (
      <span className="flex items-center gap-4">
        {t('removed', { name: item.name })}
        <button type="button" className="font-semibold underline underline-offset-4"
          onClick={() => { addItem(item); toast.dismiss(toastState.id); }}>
          {t('undo')}
        </button>
      </span>
    ));
  }

  return (
    <li className="flex gap-4 border-b py-5 sm:gap-6">
      <Link href={`${basePath}/product/${item.productId}?variant=${item.variantId}`} tabIndex={-1} aria-hidden
        className="relative size-24 shrink-0 self-start overflow-hidden rounded-lg bg-muted sm:size-32">
        <ProductImage src={item.image} alt="" sizes="128px" className={gone ? 'opacity-50' : undefined} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="leading-snug font-medium">
              <Link href={`${basePath}/product/${item.productId}?variant=${item.variantId}`} className="hover:underline">{item.name}</Link>
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <span aria-hidden className="size-3.5 shrink-0 rounded-full border border-black/25" style={{ backgroundColor: item.color.value }} />
              {item.color.name}, {item.size.label}
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <Price value={price * item.quantity} className="font-semibold" />
            {item.quantity > 1 && (
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{t('each', { price: format.number(price, 'price') })}</p>
            )}
          </div>
        </div>
        {live && live.price !== item.price && (
          <p className="text-sm text-warning">
            {t('priceChanged', { old: format.number(item.price, 'price'), new: format.number(live.price, 'price') })}
          </p>
        )}
        {problem && (
          <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">
            <TriangleAlert className="size-4 shrink-0" aria-hidden />
            {problem === 'onlyLeft' && live ? (
              <>
                {t('onlyLeft', { count: live.stock })}
                <button type="button" onClick={() => setQuantity(item.variantId, live.stock)} className="min-h-8 font-semibold underline underline-offset-4">
                  {t('reduceTo', { count: live.stock })}
                </button>
              </>
            ) : t(problem)}
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          {!gone ? (
            <QuantityStepper label={t('quantityOf', { name: item.name })} value={item.quantity}
              max={live ? Math.min(live.stock, maxQuantity) : maxQuantity}
              onChange={(quantity) => setQuantity(item.variantId, quantity)} />
          ) : <span />}
          <button type="button" onClick={remove} aria-label={t('removeLabel', { name: item.name })}
            className="-mr-2 h-11 rounded-md px-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
            {t('remove')}
          </button>
        </div>
      </div>
    </li>
  );
}
