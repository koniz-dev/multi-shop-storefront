import { Search } from 'lucide-react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import getCategories from '@/actions/get-categories';
import LanguageSwitch from '@/components/language-switch';
import SearchForm from '@/components/search-form';
import type { Shop } from '@/lib/shop';
import CartLink from './cart-link';
import { CategoryLinks, MobileMenu } from './category-nav';

const Navbar = async ({ shop }: { shop: Shop }) => {
  const t = await getTranslations('Search');
  const categories = (await getCategories(shop)).map(({ id, name }) => ({ id, name }));
  const basePath = shop.slug ? `/s/${shop.slug}` : '';

  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <div className="page-gutter flex h-16 items-center gap-2 lg:gap-6">
        {categories.length > 0 && <MobileMenu categories={categories} basePath={basePath} shopName={shop.name} />}
        <Link href={basePath || '/'} className="min-w-0 truncate text-lg font-bold tracking-tight lg:max-w-72">
          {shop.name}
        </Link>
        <CategoryLinks categories={categories} basePath={basePath} />
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
          <SearchForm id="search-header" basePath={basePath} className="hidden w-56 xl:block" />
          <Link href={`${basePath}/search`} aria-label={t('open')} className="grid size-11 place-content-center rounded-md hover:bg-muted xl:hidden">
            <Search className="size-5" aria-hidden />
          </Link>
          <LanguageSwitch />
          <CartLink />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
