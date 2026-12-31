import StorefrontOrder, { orderMetadata } from '@/components/storefront-order';
import { requireShop } from '@/lib/shop';

export const generateMetadata = orderMetadata;

export default async function ShopOrderPage({ params, searchParams }: {
  params: Promise<{ slug: string; orderId: string }>;
  searchParams: Promise<{ key?: string | string[] }>;
}) {
  const [{ slug, orderId }, { key }] = await Promise.all([params, searchParams]);
  return <StorefrontOrder shop={await requireShop(slug)} orderId={orderId} orderKey={key} />;
}
