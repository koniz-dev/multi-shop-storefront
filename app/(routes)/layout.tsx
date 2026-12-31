import type { ReactNode } from 'react';
import StorefrontLayout from '@/components/storefront-layout';
import { shopMetadata } from '@/lib/metadata';
import { getLegacyShop, requireShop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export function generateMetadata() {
  return shopMetadata(getLegacyShop());
}

export default async function LegacyLayout({ children }: { children: ReactNode }) {
  return <StorefrontLayout shop={await requireShop()}>{children}</StorefrontLayout>;
}
