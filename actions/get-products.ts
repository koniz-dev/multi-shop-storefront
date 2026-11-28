import type { Product } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

interface Query {
  categoryId?: string;
  isFeatured?: boolean;
}

export default async function getProducts(shop: Shop, query: Query) {
  const search = new URLSearchParams();
  if (query.categoryId) search.set('categoryId', query.categoryId);
  if (query.isFeatured !== undefined) search.set('isFeatured', String(query.isFeatured));
  if (shop.slug) search.set('status', 'active');
  return (await getShopData<Product[]>(shop, `products?${search.toString()}`)) ?? [];
}
