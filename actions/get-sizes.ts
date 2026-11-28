import type { Size } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export default async function getSizes(shop: Shop) {
  return (await getShopData<Size[]>(shop, 'sizes')) ?? [];
}
