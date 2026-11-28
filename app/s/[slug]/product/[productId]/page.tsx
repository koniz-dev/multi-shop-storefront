import StorefrontProduct from '@/components/storefront-product';
import { requireShop } from '@/lib/shop';

export default async function ProductPage({ params }: {
  params: Promise<{ slug: string; productId: string }>;
}) {
  const { slug, productId } = await params;
  return <StorefrontProduct shop={await requireShop(slug)} productId={productId} />;
}
