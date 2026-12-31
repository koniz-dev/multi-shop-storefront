import type { DiscountTerms, ShippingTerms } from '@/lib/pricing';
import type { Color, ProductVariant, Size } from '@/types';

export const maxQuantity = 999;
export const lowStockLimit = 5;

export function canBuy(variant: ProductVariant) {
  return variant.status === 'active' && variant.stock > 0;
}

/** Variants still on sale, or every variant if none is, so the page still has something to show. */
export function listedVariants(variants: ProductVariant[]) {
  const active = variants.filter((v) => v.status === 'active' && v.color && v.size);
  return active.length ? active : variants.filter((v) => v.color && v.size);
}

export function pickVariant(variants: ProductVariant[], preferredId?: string) {
  return variants.find((v) => v.id === preferredId) ?? variants.find(canBuy) ?? variants[0];
}

export function colorsOf(variants: ProductVariant[]): Color[] {
  return [...new Map(variants.map((v) => [v.color.id, v.color])).values()];
}

const letterSizes = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', 'XXXL', '3XL', '4XL', '5XL'];

export function compareSizeLabels(a: string, b: string) {
  const [i, j] = [letterSizes.indexOf(a.toUpperCase()), letterSizes.indexOf(b.toUpperCase())];
  if (i >= 0 && j >= 0) return i - j;
  if (i >= 0 || j >= 0) return i >= 0 ? -1 : 1;
  return a.localeCompare(b, undefined, { numeric: true });
}

export function sizesOf(variants: ProductVariant[]): Size[] {
  return [...new Map(variants.map((v) => [v.size.id, v.size])).values()]
    .sort((a, b) => compareSizeLabels(a.label, b.label));
}

export type LiveVariant = { price: number; stock: number; active: boolean };

export interface CartQuote {
  /** A variant that is missing here is no longer sold. */
  variants: Record<string, LiveVariant>;
  shipping: ShippingTerms;
  /** False when the shop has no codes, so the cart does not ask for one. */
  acceptsCodes: boolean;
  discount: DiscountTerms | null;
}
