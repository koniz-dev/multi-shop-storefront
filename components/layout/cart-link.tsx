'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import useCart, { useShopScope } from '@/hooks/use-cart';

export default function CartLink() {
  const t = useTranslations('Header');
  const { basePath, ready } = useShopScope();
  const units = useCart((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const count = ready ? units : 0;

  return (
    <Link href={`${basePath}/cart`} aria-label={ready ? t('cartLabel', { count }) : t('cart')}
      className="relative -mr-2 flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-muted">
      <ShoppingBag className="size-5" aria-hidden />
      <span className="hidden sm:inline">{t('cart')}</span>
      {count > 0 && (
        <span className="grid h-5 min-w-5 place-content-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white tabular-nums">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
