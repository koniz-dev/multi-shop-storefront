import type { CartItem } from '@/types';

export type CheckoutAttempt = { cart: string; code?: string; key: string; sessionId?: string };

export function cartFingerprint(items: CartItem[]) {
  return JSON.stringify(items.map(({ variantId, quantity }) => ({ variantId, quantity }))
    .sort((a, b) => a.variantId.localeCompare(b.variantId)));
}

export function readAttempt(key: string): CheckoutAttempt | null {
  try { return JSON.parse(sessionStorage.getItem(key) ?? 'null'); } catch { return null; }
}

export function writeAttempt(key: string, attempt: CheckoutAttempt | null) {
  try {
    if (attempt) sessionStorage.setItem(key, JSON.stringify(attempt));
    else sessionStorage.removeItem(key);
  } catch { /* Checkout still works if browser storage is unavailable. */ }
}

/** Maps the checkout API's status and message to a translated explanation. */
export function checkoutErrorKey(status: number, message: unknown) {
  if (status === 409) {
    const text = String(message);
    if (/discount/i.test(text)) return 'discount';
    if (/out of stock/i.test(text)) return 'outOfStock';
    if (/unavailable/i.test(text)) return 'unavailable';
    if (/legacy storefront/i.test(text)) return 'legacy';
    return 'sessionClosed';
  }
  if (status === 404) return 'shopNotFound';
  if (status === 400) return 'invalid';
  return 'unavailableService';
}
export type CheckoutErrorKey = ReturnType<typeof checkoutErrorKey>;
