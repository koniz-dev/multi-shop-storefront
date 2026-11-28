import type { Color } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export default async function getColors(shop: Shop) {
  return (await getShopData<Color[]>(shop, 'colors')) ?? [];
}
