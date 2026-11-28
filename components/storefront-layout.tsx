import type { ReactNode } from 'react';

import Footer from '@/components/footer';
import Navbar from '@/components/navbar';
import { ShopProvider } from '@/hooks/use-cart';
import type { Shop } from '@/lib/shop';
import ModalProvider from '@/providers/modal-provider';

export default function StorefrontLayout({ shop, children }: { shop: Shop; children: ReactNode }) {
  return (
    <ShopProvider key={shop.storeId} storeId={shop.storeId} slug={shop.slug} migrateLegacyCart={shop.migrateLegacyCart}>
      {!shop.legacyRedirect && <ModalProvider />}
      {!shop.legacyRedirect && <Navbar shop={shop} />}
      {children}
      {!shop.legacyRedirect && <Footer />}
    </ShopProvider>
  );
}
