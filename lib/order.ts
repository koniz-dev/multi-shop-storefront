export interface TrackedOrder {
  id: string;
  createdAt: string;
  status: 'preparing' | 'shipped' | 'delivered' | 'refunded';
  refundedAt: string | null;
  shipping: number;
  discount: number;
  /** The discount code that was used. */
  code: string | null;
  carrier: string | null;
  trackingCode: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  address: string;
  total: number;
  items: { id: string; name: string; color: string; size: string; image?: string; quantity: number; price: number }[];
}

export function isOrderLink(id: unknown, key: unknown): boolean {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id) && typeof key === 'string' && /^[\w-]{32}$/.test(key);
}
