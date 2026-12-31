'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import NotFoundMessage from '@/components/not-found-message';
import { buttonVariants } from '@/components/ui/button';
import { useShopScope } from '@/hooks/use-cart';

/** Shown inside a shop, with its header and footer still in place. */
export default function ShopNotFound() {
  const t = useTranslations('NotFound');
  const { basePath } = useShopScope();
  return <NotFoundMessage kind="product"><Link href={basePath || '/'} className={buttonVariants()}>{t('goShop')}</Link></NotFoundMessage>;
}
