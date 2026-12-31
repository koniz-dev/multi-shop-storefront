import { Package, SearchX } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import getCatalog, { catalogView } from '@/actions/get-catalog';
import CategoryBrowser from '@/components/catalog/category-browser';
import SearchForm from '@/components/search-form';
import { buttonVariants } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import type { Shop } from '@/lib/shop';

export type SearchQuery = Record<string, string | string[] | undefined>;

const searchTerm = ({ q }: SearchQuery) => (typeof q === 'string' ? q.trim().slice(0, 100) : '');

export async function searchMetadata(query: SearchQuery): Promise<Metadata> {
  const t = await getTranslations('Search');
  const q = searchTerm(query);
  return { title: q ? t('resultsFor', { query: q }) : t('all'), robots: { index: false } };
}

/** Without a search term this lists everything the shop sells. */
export default async function StorefrontSearch({ shop, query }: { shop: Shop; query: SearchQuery }) {
  const q = searchTerm(query);
  const [t, tc, catalog] = await Promise.all([
    getTranslations('Search'),
    getTranslations('Category'),
    getCatalog(shop, [...(q ? [['q', q] as [string, string]] : []), ...catalogView(query)]),
  ]);
  const basePath = shop.slug ? `/s/${shop.slug}` : '';
  return (
    <div className="page-gutter py-8 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight [overflow-wrap:anywhere]">{q ? t('resultsFor', { query: q }) : t('all')}</h1>
      <SearchForm key={q} id="search-page" basePath={basePath} query={q} className="mt-5 max-w-xl" />
      {/* No sizes means nothing was found even before filtering. */}
      {catalog.sizes.length ? <CategoryBrowser catalog={catalog} /> : q ? (
        <EmptyState icon={SearchX} title={t('noneTitle', { query: q })} text={t('noneText')}>
          <Link href={`${basePath}/search`} className={buttonVariants()}>{t('seeAll')}</Link>
        </EmptyState>
      ) : (
        <EmptyState icon={Package} title={t('emptyTitle')} text={t('emptyText')}>
          <Link href={basePath || '/'} className={buttonVariants()}>{tc('backHome')}</Link>
        </EmptyState>
      )}
    </div>
  );
}
