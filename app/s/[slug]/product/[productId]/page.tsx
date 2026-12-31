import StorefrontProduct from '@/components/storefront-product';
import { productMetadata } from '@/lib/metadata';
import { findShopBySlug, redirectToLegacy, requireShop } from '@/lib/shop';

interface Props {
  params: Promise<{ slug: string; productId: string }>;
  searchParams: Promise<{ variant?: string | string[] }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug, productId } = await params;
  return productMetadata(await findShopBySlug(slug), productId);
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug, productId }, { variant }] = await Promise.all([params, searchParams]);
  const shop = await requireShop(slug);
  redirectToLegacy(shop, `/product/${encodeURIComponent(productId)}`);
  return <StorefrontProduct shop={shop} productId={productId} variantId={variant} />;
}
