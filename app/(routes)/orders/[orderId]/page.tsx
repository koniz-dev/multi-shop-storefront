import StorefrontOrder, { orderMetadata } from '@/components/storefront-order';
import { requireShop } from '@/lib/shop';

export const generateMetadata = orderMetadata;

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ key?: string | string[] }>;
}) {
  const [{ orderId }, { key }] = await Promise.all([params, searchParams]);
  return <StorefrontOrder shop={await requireShop()} orderId={orderId} orderKey={key} />;
}
