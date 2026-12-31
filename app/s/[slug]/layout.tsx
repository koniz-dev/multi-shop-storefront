import type { ReactNode } from 'react';
import StorefrontLayout from '@/components/storefront-layout';
import { shopMetadata } from '@/lib/metadata';
import { findShopBySlug, requireShop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return shopMetadata(await findShopBySlug((await params).slug));
}

export default async function ShopLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <StorefrontLayout shop={await requireShop(slug)}>{children}</StorefrontLayout>;
}
