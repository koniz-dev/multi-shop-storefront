import { Check, Undo2 } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getFormatter, getTranslations } from 'next-intl/server';

import NotFoundMessage from '@/components/not-found-message';
import { buttonVariants } from '@/components/ui/button';
import Price from '@/components/ui/price';
import ProductImage from '@/components/ui/product-image';
import { isOrderLink, type TrackedOrder } from '@/lib/order';
import { getShopData, type Shop } from '@/lib/shop';
import { cn } from '@/lib/utils';

const steps = ['preparing', 'shipped', 'delivered'] as const;

/** The address holds the key to the order, so it must not reach search engines or other sites. */
export async function orderMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('Order'))('metaTitle'), robots: { index: false }, referrer: 'no-referrer' };
}

export default async function StorefrontOrder({ shop, orderId, orderKey }: {
  shop: Shop;
  orderId: string;
  orderKey?: string | string[];
}) {
  const [t, tn, format, order] = await Promise.all([
    getTranslations('Order'),
    getTranslations('NotFound'),
    getFormatter(),
    isOrderLink(orderId, orderKey) ? getShopData<TrackedOrder>(shop, `orders/${orderId}?key=${orderKey}`) : null,
  ]);
  if (!order) {
    return (
      <NotFoundMessage kind="order">
        <Link href={shop.slug ? `/s/${shop.slug}` : '/'} className={buttonVariants()}>{tn('goShop')}</Link>
      </NotFoundMessage>
    );
  }

  const dateTime = (value: string) => format.dateTime(new Date(value), { dateStyle: 'medium', timeStyle: 'short' });
  const refunded = order.status === 'refunded';
  const current = steps.findIndex((step) => step === order.status);
  const times = { preparing: null, shipped: order.shippedAt, delivered: order.deliveredAt };
  const facts = [
    [t('carrier'), order.carrier],
    [t('trackingCode'), order.trackingCode],
    [t('address'), order.address],
  ].filter(([, value]) => value);

  return (
    <div className="page-gutter py-8 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">{t('title', { number: order.id.slice(-6).toUpperCase() })}</h1>
      <p className="mt-1 text-muted-foreground">{t('placed', { date: dateTime(order.createdAt) })}</p>

      <section aria-label={t('progress')} className="mt-8 rounded-xl bg-muted p-5 sm:p-6">
        {refunded ? (
          <div className="flex gap-3">
            <Undo2 className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <h2 className="font-semibold">{t('refunded')}</h2>
              <p className="mt-0.5 text-sm">
                {t('refundedText', { amount: format.number(order.total, 'price') })}
                {order.refundedAt && <span className="block text-muted-foreground">{dateTime(order.refundedAt)}</span>}
              </p>
            </div>
          </div>
        ) : <ol className="grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step} aria-current={index === current ? 'step' : undefined} className="flex gap-3">
              <span className={cn(
                'grid size-7 shrink-0 place-content-center rounded-full border text-sm font-semibold tabular-nums',
                index <= current ? 'border-brand bg-brand text-white' : 'border-foreground/25 text-muted-foreground',
              )}>
                {index < current ? <Check className="size-4" aria-label={t('stepDone')} /> : index + 1}
              </span>
              <span>
                <span className={cn('block leading-7', index === current ? 'font-semibold' : 'text-muted-foreground')}>{t(step)}</span>
                {times[step] && <span className="block text-sm text-muted-foreground">{dateTime(times[step])}</span>}
              </span>
            </li>
          ))}
        </ol>}
        {facts.length > 0 && (
          <dl className="mt-6 grid gap-4 border-t border-foreground/15 pt-5 text-sm sm:grid-cols-3">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-medium [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section aria-labelledby="order-items" className="mt-10">
        <h2 id="order-items" className="text-xl font-bold tracking-tight">{t('items')}</h2>
        <ul className="mt-4 divide-y border-y">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-4">
              <span className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted">
                <ProductImage src={item.image} alt="" sizes="80px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{item.name}</span>
                <span className="text-sm text-muted-foreground">{item.color}, {item.size} × {item.quantity}</span>
              </span>
              <Price value={item.price * item.quantity} className="font-medium tabular-nums" />
            </li>
          ))}
        </ul>
        <dl className="space-y-2 py-4 tabular-nums">
          {order.discount > 0 && (
            <div className="flex justify-between gap-4"><dt>{t('discount', { code: order.code ?? '' })}</dt><dd>-<Price value={order.discount} /></dd></div>
          )}
          {order.shipping > 0 && <div className="flex justify-between gap-4"><dt>{t('shipping')}</dt><dd><Price value={order.shipping} /></dd></div>}
          <div className="flex justify-between gap-4 text-lg font-semibold"><dt>{t('total')}</dt><dd><Price value={order.total} /></dd></div>
        </dl>
      </section>
      <p className="mt-4 max-w-prose text-sm text-muted-foreground">{t('keepLink')}</p>
    </div>
  );
}
