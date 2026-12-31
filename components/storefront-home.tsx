import { ArrowRight, Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import getCatalog from '@/actions/get-catalog';
import getBillboard from '@/actions/get-billboard';
import getCategories from '@/actions/get-categories';
import ProductGrid from '@/components/product/product-grid';
import { buttonVariants } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import ProductImage from '@/components/ui/product-image';
import type { Shop } from '@/lib/shop';

export default async function StorefrontHome({ shop }: { shop: Shop }) {
  const [t, billboard, picked, allCategories] = await Promise.all([
    getTranslations('Home'),
    shop.billboardId ? getBillboard(shop, shop.billboardId) : null,
    getCatalog(shop, [['featured', '1'], ['limit', '24']]),
    getCategories(shop),
  ]);
  const basePath = shop.slug ? `/s/${shop.slug}` : '';
  const featured = picked.total > 0;
  const shown = (featured ? picked : await getCatalog(shop, [['limit', '24']])).products;
  const categories = allCategories.filter(({ imageUrl }) => imageUrl);

  return (
    <>
      {billboard ? (
        <section className="relative isolate overflow-hidden bg-foreground text-white">
          <Image fill preload src={billboard.imageUrl} alt="" sizes="100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/25 to-transparent" />
          <div className="page-gutter flex min-h-[58svh] flex-col items-start justify-end gap-5 pt-24 pb-10 sm:min-h-[30rem] sm:pb-14 lg:min-h-[34rem]">
            <h1 className="max-w-2xl text-3xl leading-[1.15] font-bold tracking-tight text-balance sm:text-5xl">{billboard.label}</h1>
            {shown.length > 0 && (
              <a href="#products" className="inline-flex h-12 items-center gap-2 rounded-md bg-white px-6 font-medium text-foreground hover:bg-white/90">
                {t('browse')}<ArrowRight className="size-4" aria-hidden />
              </a>
            )}
          </div>
        </section>
      ) : <h1 className="page-gutter pt-10 text-3xl font-bold tracking-tight sm:text-4xl">{shop.name}</h1>}

      {categories.length > 1 && (
        <section aria-labelledby="categories-title" className="page-gutter pt-10 sm:pt-14">
          <h2 id="categories-title" className="text-xl font-bold tracking-tight sm:text-2xl">{t('categories')}</h2>
          <ul className="no-scrollbar -mx-4 mt-5 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] sm:gap-6 sm:overflow-visible sm:px-0">
            {categories.map(({ id, name, imageUrl }) => (
              <li key={id} className="w-36 shrink-0 snap-start sm:w-auto">
                <Link href={`${basePath}/category/${id}`} className="group block rounded-lg">
                  <span className="relative photo-tile block h-28 overflow-hidden rounded-lg bg-muted sm:h-52">
                    <ProductImage src={imageUrl!} alt="" sizes="(min-width: 640px) 50vw, 160px" className="transition duration-300 group-hover:scale-[1.03]" />
                  </span>
                  <span className="mt-2 block font-medium group-hover:underline">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="products" aria-labelledby="products-title" className="page-gutter scroll-mt-20 py-10 sm:py-14">
        {shown.length === 0 ? (
          <EmptyState icon={Package} title={t('emptyTitle')} text={t('emptyText')} />
        ) : (
          <>
            <h2 id="products-title" className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">
              {featured ? t('featured') : t('all')}
            </h2>
            <ProductGrid products={shown} />
            <p className="mt-10 text-center">
              <Link href={`${basePath}/search`} className={buttonVariants({ variant: 'outline' })}>{t('seeAll')}</Link>
            </p>
          </>
        )}
      </section>
    </>
  );
}
