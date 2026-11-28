import type { Category } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export default async function getCategory(shop: Shop, id: string) {
  return getShopData<Category>(shop, `categories/${encodeURIComponent(id)}`);
}
