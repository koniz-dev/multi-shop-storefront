import StorefrontProduct from '@/components/storefront-product';
import { productMetadata } from '@/lib/metadata';
import { getLegacyShop, requireShop } from '@/lib/shop';

interface Props {
  params: Promise<{ productId: string }>;
  searchParams: Promise<{ variant?: string | string[] }>;
}

export async function generateMetadata({ params }: Props) {
  return productMetadata(getLegacyShop(), (await params).productId);
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ productId }, { variant }] = await Promise.all([params, searchParams]);
  return <StorefrontProduct shop={await requireShop()} productId={productId} variantId={variant} />;
}
