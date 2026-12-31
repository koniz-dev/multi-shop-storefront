'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';

export default function Pagination({ page, pages }: { page: number; pages: number }) {
  const t = useTranslations('Category');
  const params = useSearchParams();
  if (pages < 2) return null;
  const href = (target: number) => {
    const next = new URLSearchParams(params);
    if (target > 1) next.set('page', String(target));
    else next.delete('page');
    return `?${next}`;
  };
  return (
    <nav aria-label={t('pages')} className="mt-10 flex items-center justify-between gap-3 border-t pt-5 text-sm">
      {page > 1
        ? <Link href={href(page - 1)} rel="prev" className={buttonVariants({ variant: 'outline' })}><ChevronLeft aria-hidden />{t('previousPage')}</Link>
        : <span />}
      <p className="tabular-nums text-muted-foreground">{t('pageOf', { page, pages })}</p>
      {page < pages
        ? <Link href={href(page + 1)} rel="next" className={buttonVariants({ variant: 'outline' })}>{t('nextPage')}<ChevronRight aria-hidden /></Link>
        : <span />}
    </nav>
  );
}
