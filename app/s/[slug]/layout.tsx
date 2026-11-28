import type { ReactNode } from 'react';
import StorefrontLayout from '@/components/storefront-layout';
import { requireShop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <StorefrontLayout shop={await requireShop(slug)}>{children}</StorefrontLayout>;
}
