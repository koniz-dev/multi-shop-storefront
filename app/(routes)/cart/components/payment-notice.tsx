'use client';

import { CircleAlert, CircleCheck, Clock, LoaderCircle, X } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button, buttonVariants } from '@/components/ui/button';
import ProductImage from '@/components/ui/product-image';
import { cn } from '@/lib/utils';
import type { CartItem } from '@/types';
import type { PaymentStatus } from './use-payment-return';

const looks = {
  verifying: { icon: LoaderCircle, tone: 'bg-muted', iconTone: 'animate-spin' },
  paid: { icon: CircleCheck, tone: 'bg-success-surface', iconTone: 'text-success' },
  submitted: { icon: Clock, tone: 'bg-muted', iconTone: '' },
  pending: { icon: Clock, tone: 'bg-warning-surface', iconTone: 'text-warning' },
  unverified: { icon: CircleAlert, tone: 'bg-warning-surface', iconTone: 'text-warning' },
  closed: { icon: CircleAlert, tone: 'bg-warning-surface', iconTone: 'text-warning' },
  canceled: { icon: CircleAlert, tone: 'bg-muted', iconTone: '' },
} as const;

export default function PaymentNotice({ status, paidItems, orderPath, onCheckAgain, onDismiss }: {
  status: PaymentStatus;
  paidItems: CartItem[];
  orderPath: string | null;
  onCheckAgain: () => void;
  onDismiss: () => void;
}) {
  const t = useTranslations('Payment');
  const tc = useTranslations('Common');
  const { icon: Icon, tone, iconTone } = looks[status];
  return (
    <section role="status" className={cn('relative rounded-xl p-5 sm:p-6', tone)}>
      <div className="flex gap-4">
        <Icon className={cn('mt-0.5 size-6 shrink-0', iconTone)} aria-hidden />
        <div className="min-w-0 flex-1 pr-8">
          <h2 className="text-lg font-semibold">{t(`${status}Title`)}</h2>
          <p className="mt-1">{t(`${status}Text`)}</p>
          {status === 'pending' && <Button className="mt-4" onClick={onCheckAgain}>{t('checkAgain')}</Button>}
          {status === 'paid' && orderPath && (
            <Link href={orderPath} className={cn(buttonVariants(), 'mt-4')}>{t('viewOrder')}</Link>
          )}
          {status === 'paid' && paidItems.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold">{t('paidItems')}</h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {paidItems.map((item) => (
                  <li key={item.variantId} className="flex items-center gap-3 text-sm">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-background">
                      <ProductImage src={item.image} alt="" sizes="56px" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium">{item.name}</span>
                      {item.color.name}, {item.size.label} × {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      {status !== 'verifying' && status !== 'pending' && (
        <button type="button" onClick={onDismiss} aria-label={tc('close')}
          className="absolute top-2 right-2 grid size-11 place-content-center rounded-md hover:bg-black/5">
          <X className="size-5" aria-hidden />
        </button>
      )}
    </section>
  );
}
