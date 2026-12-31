'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import useCart, { useShopScope } from '@/hooks/use-cart';
import { priceOrder } from '@/lib/pricing';
import CartLine, { lineProblem } from './cart-line';
import CartSkeleton from './cart-skeleton';
import { cartFingerprint, readAttempt } from './checkout-attempt';
import OrderSummary from './order-summary';
import PaymentNotice from './payment-notice';
import { useCartQuote } from './use-cart-quote';
import { usePaymentReturn } from './use-payment-return';

interface CartPageProps {
  /** Set when the shop moved back to its old address. It sells there, so nothing is checked here. */
  legacyCartUrl?: string;
}

export default function CartPage(props: CartPageProps) {
  const { ready } = useShopScope();
  // The saved cart is only known in the browser. Payment checks must not start before it loads.
  return ready ? <CartContent {...props} /> : <CartSkeleton />;
}

function CartContent({ legacyCartUrl }: CartPageProps) {
  const t = useTranslations('Cart');
  const { basePath, checkoutPath } = useShopScope();
  const items = useCart((state) => state.items);
  const payment = usePaymentReturn();
  const { quote, lostCode, live: liveOf, ready, refresh, applyCode, removeCode } = useCartQuote(items, !legacyCartUrl);

  // An open payment session for this same cart already holds its stock, so low numbers are the
  // buyer's own reservation. Checkout resumes that session.
  const attempt = readAttempt(`checkout-attempt:${checkoutPath}`);
  const holdsStock = !!attempt?.sessionId && attempt.cart === cartFingerprint(items);

  const lines = items.map((item) => {
    const live = liveOf(item.variantId);
    return { item, live: live ?? null, problem: holdsStock || payment.unresolved ? null : lineProblem(item, live) };
  });
  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  // Cents, rounded per item the way checkout does it.
  const subtotal = lines.reduce((sum, { item, live }) => sum + Math.round((live?.price ?? item.price) * 100) * item.quantity, 0);
  const price = priceOrder(subtotal, quote?.shipping ?? { fee: 0, freeFrom: null }, quote?.discount ?? null);

  return (
    // As tall as the loading view, so the footer stays put when the cart appears.
    <div className="page-gutter min-h-[85dvh] py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-baseline gap-x-4">
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        {units > 0 && <p className="text-muted-foreground">{t('units', { count: units })}</p>}
      </div>

      {payment.status && (
        <div className="mb-8">
          <PaymentNotice status={payment.status} paidItems={payment.paidItems} orderPath={payment.orderPath}
            onCheckAgain={payment.checkAgain} onDismiss={payment.dismiss} />
        </div>
      )}
      {legacyCartUrl && (
        <p className="mb-8 rounded-xl bg-muted p-5">
          {t('legacy')}{' '}
          <a href={legacyCartUrl} className="font-semibold underline underline-offset-4">{t('legacyLink')}</a>
        </p>
      )}

      {items.length === 0 ? (
        payment.status === 'paid' ? (
          <Link href={basePath || '/'} className={buttonVariants({ size: 'lg' })}>{t('continue')}</Link>
        ) : (
          <EmptyState icon={ShoppingBag} title={t('emptyTitle')} text={t('emptyText')}>
            {!legacyCartUrl && <Link href={basePath || '/'} className={buttonVariants()}>{t('continue')}</Link>}
          </EmptyState>
        )
      ) : (
        <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div>
            <ul className="border-t">
              {lines.map(({ item, live, problem }) => (
                <CartLine key={item.variantId} item={item} live={live} problem={problem} />
              ))}
            </ul>
            {!legacyCartUrl && (
              <Link href={basePath || '/'} className="mt-4 inline-flex h-11 items-center text-sm underline underline-offset-4 hover:text-brand">
                {t('continue')}
              </Link>
            )}
          </div>
          {!legacyCartUrl && (
            <OrderSummary items={items} price={price} quote={quote} lostCode={lostCode} blocked={lines.some(({ problem }) => problem)} busy={payment.unresolved || !ready}
              onStart={payment.dismiss} onRejected={refresh} onApplyCode={applyCode} onRemoveCode={removeCode} />
          )}
        </div>
      )}
    </div>
  );
}
