import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import Footer from '@/components/layout/footer';
import Navbar from '@/components/layout/navbar';
import QuickView from '@/components/product/quick-view';
import { ShopProvider } from '@/hooks/use-cart';
import type { Shop } from '@/lib/shop';

export default async function StorefrontLayout({ shop, children }: { shop: Shop; children: ReactNode }) {
  const t = await getTranslations('Common');
  const chrome = !shop.legacyRedirect;
  return (
    <ShopProvider key={shop.storeId} storeId={shop.storeId} slug={shop.slug} migrateLegacyCart={shop.migrateLegacyCart}>
      <div className="flex min-h-dvh flex-col">
        {chrome && (
          <a href="#main" className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
            {t('skipToContent')}
          </a>
        )}
        {chrome && <Navbar shop={shop} />}
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        {chrome && <Footer shop={shop} />}
      </div>
      {chrome && <QuickView />}
    </ShopProvider>
  );
}
