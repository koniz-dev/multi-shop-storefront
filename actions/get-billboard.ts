import type { Billboard } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export default async function getBillboard(shop: Shop, id: string) {
  return getShopData<Billboard>(shop, `billboards/${encodeURIComponent(id)}`);
}
