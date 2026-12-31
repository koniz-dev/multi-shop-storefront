import type { Color, Product } from '@/types';
import { getShopData, type Shop } from '@/lib/shop';

export interface CatalogPage {
  products: Product[];
  total: number;
  page: number;
  pages: number;
  /** Every size and colour in this list, before filtering. */
  sizes: string[];
  colors: Pick<Color, 'name' | 'value'>[];
}

type PageQuery = Record<string, string | string[] | undefined>;
const viewKeys = ['size', 'color', 'stock', 'sort', 'page'];

/** The part of a page's address that chooses which products to list. */
export function catalogView(query: PageQuery) {
  return viewKeys.flatMap((key) => [query[key] ?? []].flat().slice(0, 30).map((value): [string, string] => [key, value]));
}

export default async function getCatalog(shop: Shop, query: [string, string][]): Promise<CatalogPage> {
  const page = await getShopData<CatalogPage>(shop, `catalog?${new URLSearchParams(query)}`);
  return page ?? { products: [], total: 0, page: 1, pages: 1, sizes: [], colors: [] };
}
