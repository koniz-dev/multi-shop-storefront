import type { ReactNode } from 'react';
import StorefrontLayout from '@/components/storefront-layout';
import { requireShop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export default async function LegacyLayout({ children }: { children: ReactNode }) {
  return <StorefrontLayout shop={await requireShop()}>{children}</StorefrontLayout>;
}
