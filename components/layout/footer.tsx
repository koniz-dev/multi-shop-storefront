import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import getCategories from '@/actions/get-categories';
import type { Shop } from '@/lib/shop';

export default async function Footer({ shop }: { shop: Shop }) {
  const [t, categories] = await Promise.all([getTranslations(), getCategories(shop)]);
  const basePath = shop.slug ? `/s/${shop.slug}` : '';
  const linkClass = 'inline-block py-1.5 text-muted-foreground hover:text-foreground hover:underline';

  return (
    <footer className="mt-auto border-t">
      <div className="page-gutter grid gap-8 py-10 text-sm sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-base font-bold">{shop.name}</p>
          <p className="mt-2 max-w-xs text-muted-foreground">{t('Footer.payment')}</p>
        </div>
        {categories.length > 0 && (
          <nav aria-labelledby="footer-categories">
            <h2 id="footer-categories" className="mb-1 font-semibold">{t('Footer.categories')}</h2>
            <ul>
              {categories.slice(0, 6).map(({ id, name }) => (
                <li key={id}><Link href={`${basePath}/category/${id}`} className={linkClass}>{name}</Link></li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-labelledby="footer-shop">
          <h2 id="footer-shop" className="mb-1 font-semibold">{t('Footer.shop')}</h2>
          <ul>
            <li><Link href={basePath || '/'} className={linkClass}>{t('Common.home')}</Link></li>
            <li><Link href={`${basePath}/cart`} className={linkClass}>{t('Header.cart')}</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
