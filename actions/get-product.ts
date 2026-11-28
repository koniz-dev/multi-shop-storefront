import type { Product } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export default async function getProduct(shop: Shop, id: string) {
  return getShopData<Product>(shop, `products/${encodeURIComponent(id)}`);
}
