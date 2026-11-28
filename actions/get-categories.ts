import type { Category } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export default async function getCategories(shop: Shop) {
  return (await getShopData<Category[]>(shop, 'categories')) ?? [];
}
