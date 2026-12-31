'use client';

import { useCallback, useEffect, useState } from 'react';

import { useShopScope } from '@/hooks/use-cart';
import type { CartQuote } from '@/lib/catalog';
import type { CartItem } from '@/types';

export const discountKey = (checkoutPath: string) => `discount-code:${checkoutPath}`;

function readCode(key: string) {
  try { return sessionStorage.getItem(key) ?? ''; } catch { return ''; }
}

export type CodeResult = 'applied' | 'invalid' | 'failed';

/** Today's prices, stock, shipping and discount for this cart. */
export function useCartQuote(items: CartItem[], enabled: boolean) {
  const { checkoutPath } = useShopScope();
  const key = discountKey(checkoutPath);
  const [quote, setQuote] = useState<(CartQuote & { ids: string }) | null>(null);
  const [lostCode, setLostCode] = useState('');
  const [answered, setAnswered] = useState(false);
  const [round, setRound] = useState(0);
  const ids = items.map(({ variantId }) => variantId).sort().join(',');
  const active = enabled && !!ids;

  const load = useCallback(async (code: string, signal?: AbortSignal): Promise<CartQuote & { ids: string }> => {
    const response = await fetch(`${checkoutPath}?${new URLSearchParams({ variants: ids, code })}`, { cache: 'no-store', signal });
    if (!response.ok) throw new Error(`Cart quote failed (${response.status})`);
    return { ...await response.json(), ids };
  }, [checkoutPath, ids]);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const saved = readCode(key);
    load(saved, controller.signal)
      .then((next) => { setQuote(next); setLostCode(next.discount ? '' : saved); })
      // The cart still opens with its saved prices. Checkout has the final say.
      .catch((error) => { if (!controller.signal.aborted) { console.error('[CART_QUOTE]', error); setQuote(null); } })
      .finally(() => { if (!controller.signal.aborted) setAnswered(true); });
    return () => controller.abort();
  }, [active, key, load, round]);

  function save(code: string) {
    try {
      if (code) sessionStorage.setItem(key, code);
      else sessionStorage.removeItem(key);
    } catch { /* The code then lasts until the page closes. */ }
  }

  return {
    quote: active ? quote : null,
    /** A code that worked before and no longer does. */
    lostCode: active ? lostCode : '',
    /** Undefined when the shop no longer sells it, null when that is not known yet. */
    live: (variantId: string) => (active && quote?.ids.includes(variantId) ? quote.variants[variantId] : null),
    /** False until the first answer, or the first failure. */
    ready: !active || answered,
    refresh: () => setRound((value) => value + 1),
    async applyCode(code: string): Promise<CodeResult> {
      try {
        const next = await load(code);
        // A wrong code must not remove one that already works.
        if (!next.discount) return 'invalid';
        save(next.discount.code);
        setQuote(next);
        setLostCode('');
        return 'applied';
      } catch {
        return 'failed';
      }
    },
    removeCode() {
      save('');
      setQuote((current) => current && { ...current, discount: null });
    },
  };
}
