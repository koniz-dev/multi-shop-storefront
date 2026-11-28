import StorefrontProduct from '@/components/storefront-product';
import { requireShop } from '@/lib/shop';

export default async function ProductPage({ params }: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <StorefrontProduct shop={await requireShop()} productId={productId} />;
}
