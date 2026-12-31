'use client';

import { CircleAlert, LoaderCircle, Lock } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import Price from '@/components/ui/price';
import { useShopScope } from '@/hooks/use-cart';
import type { CartQuote } from '@/lib/catalog';
import type { priceOrder } from '@/lib/pricing';
import type { CartItem } from '@/types';
import { cartFingerprint, checkoutErrorKey, readAttempt, writeAttempt, type CheckoutErrorKey } from './checkout-attempt';
import DiscountField from './discount-field';
import type { CodeResult } from './use-cart-quote';

export default function OrderSummary({ items, price, quote, lostCode, blocked, busy, onStart, onRejected, onApplyCode, onRemoveCode }: {
  items: CartItem[];
  price: ReturnType<typeof priceOrder>;
  /** Null when the shop could not be asked. */
  quote: CartQuote | null;
  /** A saved code that stopped working. */
  lostCode: string;
  /** A marked line must be fixed first. */
  blocked: boolean;
  /** A returned payment is still being confirmed, or prices are loading. */
  busy: boolean;
  onStart: () => void;
  onRejected: () => void;
  onApplyCode: (code: string) => Promise<CodeResult>;
  onRemoveCode: () => void;
}) {
  const t = useTranslations('Cart');
  const te = useTranslations('CheckoutError');
  const format = useFormatter();
  const { checkoutPath } = useShopScope();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<CheckoutErrorKey | null>(null);
  const storageKey = `checkout-attempt:${checkoutPath}`;
  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  const code = price.discountAmount > 0 ? quote?.discount?.code : undefined;
  const goods = price.subtotal - price.discountAmount;
  const toFree = quote?.shipping.freeFrom && price.shippingAmount > 0 ? quote.shipping.freeFrom - goods : 0;

  async function checkout() {
    const cart = cartFingerprint(items);
    setPending(true);
    setError(null);
    onStart();
    try {
      const previous = readAttempt(storageKey);
      const attempt = previous?.cart === cart && previous.code === code ? previous : { cart, code, key: crypto.randomUUID() };
      writeAttempt(storageKey, attempt);
      const response = await fetch(checkoutPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.key },
        body: JSON.stringify({ items: JSON.parse(cart), discountCode: code }),
      });
      if (!response.ok) {
        const rejected = response.status >= 400 && response.status < 500;
        if (rejected) writeAttempt(storageKey, null);
        const data = await response.json().catch(() => null);
        setError(checkoutErrorKey(response.status, data?.message));
        setPending(false);
        if (rejected) onRejected();
        return;
      }
      const data = await response.json();
      writeAttempt(storageKey, { ...attempt, sessionId: data.sessionId });
      window.location.assign(data.url);
    } catch {
      setPending(false);
      setError('unavailableService');
    }
  }

  return (
    <section aria-labelledby="summary-title" className="rounded-xl bg-muted p-5 sm:p-6 lg:sticky lg:top-24">
      <h2 id="summary-title" className="text-lg font-semibold">{t('summary')}</h2>
      <dl className="mt-4 space-y-3 tabular-nums">
        <div className="flex justify-between gap-4 text-sm">
          <dt>{t('subtotal', { count: units })}</dt>
          <dd><Price value={price.subtotal / 100} /></dd>
        </div>
        {price.discountAmount > 0 && (
          <div className="flex justify-between gap-4 text-sm">
            <dt>{t('discount')}</dt>
            <dd>-<Price value={price.discountAmount / 100} /></dd>
          </div>
        )}
        {!!quote?.shipping.fee && (
          <div className="flex justify-between gap-4 text-sm">
            <dt>{t('shipping')}</dt>
            <dd>{price.shippingAmount ? <Price value={price.shippingAmount / 100} /> : t('freeShipping')}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-4 border-t border-foreground/15 pt-3 font-semibold" aria-live="polite">
          <dt>{t('total')}</dt>
          <dd className="text-xl"><Price value={price.total / 100} /></dd>
        </div>
      </dl>
      {toFree > 0 && <p className="mt-3 text-sm text-muted-foreground">{t('toFreeShipping', { amount: format.number(toFree / 100, 'price') })}</p>}
      {quote && (quote.acceptsCodes || quote.discount || lostCode) && (
        <div className="mt-4 border-t border-foreground/15 pt-4">
          <DiscountField discount={quote.discount} lostCode={lostCode} applies={price.discountAmount > 0} disabled={pending || busy} onApply={onApplyCode} onRemove={onRemoveCode} />
        </div>
      )}
      {error && (
        <div role="alert" className="mt-4 flex gap-3 rounded-md bg-destructive-surface p-3 text-sm text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <div><p className="font-semibold">{te('title')}</p><p className="mt-0.5">{te(error)}</p></div>
        </div>
      )}
      <Button size="lg" className="mt-5 w-full disabled:bg-foreground/10" onClick={checkout} disabled={pending || busy || blocked}>
        {pending ? <LoaderCircle className="animate-spin" aria-hidden /> : <Lock aria-hidden />}
        {pending ? t('opening') : t('checkout')}
      </Button>
      <p className="mt-3 text-sm text-muted-foreground">{blocked ? t('fixFirst') : t('stripeNote')}</p>
    </section>
  );
}
