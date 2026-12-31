import type { Metadata } from 'next';

import getCategory from '@/actions/get-category';
import getProduct from '@/actions/get-product';
import type { Shop } from '@/lib/shop';

const objectId = /^[a-f\d]{24}$/i;

export function shopMetadata(shop: Shop | null): Metadata {
  if (!shop) return {};
  return { title: { default: shop.name, template: `%s · ${shop.name}` }, description: null };
}

export async function categoryMetadata(shop: Shop | null, categoryId: string): Promise<Metadata> {
  if (!shop || shop.legacyRedirect || !objectId.test(categoryId)) return {};
  const category = await getCategory(shop, categoryId);
  return category ? { title: category.name } : {};
}

export async function productMetadata(shop: Shop | null, productId: string): Promise<Metadata> {
  if (!shop || shop.legacyRedirect || !objectId.test(productId)) return {};
  const product = await getProduct(shop, productId);
  if (!product) return {};
  const image = product.variants?.find((v) => v.images[0])?.images[0].url;
  return {
    title: product.name,
    description: product.description || null,
    openGraph: { title: product.name, description: product.description || undefined, images: image ? [image] : undefined },
  };
}
