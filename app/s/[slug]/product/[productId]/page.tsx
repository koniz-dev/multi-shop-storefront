import StorefrontProduct from '@/components/storefront-product';
import { redirectToLegacy, requireShop } from '@/lib/shop';

export default async function ProductPage({ params }: {
  params: Promise<{ slug: string; productId: string }>;
}) {
  const { slug, productId } = await params;
  const shop = await requireShop(slug);
  redirectToLegacy(shop, `/product/${encodeURIComponent(productId)}`);
  return <StorefrontProduct shop={shop} productId={productId} />;
}
