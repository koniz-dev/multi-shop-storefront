// The same file is in multi-shop-admin, so the cart shows what checkout will charge.
// All amounts are in cents.
export interface ShippingTerms {
  fee: number;
  /** Orders from this amount, after any discount, are delivered free. */
  freeFrom: number | null;
}

export interface DiscountTerms {
  code: string;
  kind: 'PERCENT' | 'AMOUNT';
  /** Percent, or cents for a fixed amount. */
  value: number;
  minSubtotal: number | null;
}

/** A discount lowers the price of the goods, never the shipping fee. */
export function priceOrder(subtotal: number, shipping: ShippingTerms, discount: DiscountTerms | null) {
  const applies = !!discount && subtotal >= (discount.minSubtotal ?? 0);
  const discountAmount = !applies ? 0 : Math.min(
    subtotal,
    discount.kind === 'PERCENT' ? Math.round((subtotal * discount.value) / 100) : discount.value,
  );
  const goods = subtotal - discountAmount;
  const shippingAmount = shipping.freeFrom !== null && goods >= shipping.freeFrom ? 0 : shipping.fee;
  return { subtotal, discountAmount, shippingAmount, total: goods + shippingAmount };
}
