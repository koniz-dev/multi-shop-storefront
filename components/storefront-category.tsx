import { Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import getCatalog, { catalogView } from '@/actions/get-catalog';
import getCategory from '@/actions/get-category';
import Breadcrumb from '@/components/breadcrumb';
import CategoryBrowser from '@/components/catalog/category-browser';
import { buttonVariants } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import type { Shop } from '@/lib/shop';

export default async function StorefrontCategory({ shop, categoryId, query }: {
  shop: Shop;
  categoryId: string;
  query: Record<string, string | string[] | undefined>;
}) {
  if (!/^[a-f\d]{24}$/i.test(categoryId)) notFound();
  const [t, tc, category, catalog] = await Promise.all([
    getTranslations('Category'),
    getTranslations('Common'),
    getCategory(shop, categoryId),
    getCatalog(shop, [['categoryId', categoryId], ...catalogView(query)]),
  ]);
  if (!category) notFound();
  const home = shop.slug ? `/s/${shop.slug}` : '/';

  return (
    <div className="page-gutter pb-14">
      <Breadcrumb items={[{ label: tc('home'), href: home }, { label: category.name }]} />
      {category.billboard ? (
        <div className="relative isolate flex min-h-44 items-end overflow-hidden rounded-xl bg-foreground p-5 text-white sm:min-h-64 sm:p-8">
          <Image fill preload src={category.billboard.imageUrl} alt="" sizes="(min-width: 1280px) 1216px, 100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/30 to-black/5" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{category.name}</h1>
            <p className="mt-1 max-w-xl">{category.billboard.label}</p>
          </div>
        </div>
      ) : <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{category.name}</h1>}

      {/* No sizes means the category is empty even before filtering. */}
      {catalog.sizes.length === 0 ? (
        <EmptyState icon={Package} title={t('emptyTitle')} text={t('emptyText')}>
          <Link href={home} className={buttonVariants()}>{t('backHome')}</Link>
        </EmptyState>
      ) : <CategoryBrowser catalog={catalog} />}
    </div>
  );
}
