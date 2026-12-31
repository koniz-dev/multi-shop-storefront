'use client';

import { LoaderCircle, Tag, X } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { type FormEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { DiscountTerms } from '@/lib/pricing';
import type { CodeResult } from './use-cart-quote';

export default function DiscountField({ discount, lostCode, applies, disabled, onApply, onRemove }: {
  discount: DiscountTerms | null;
  /** A saved code that stopped working, or an empty string. */
  lostCode: string;
  /** False while the cart is below the code's minimum. */
  applies: boolean;
  disabled: boolean;
  onApply: (code: string) => Promise<CodeResult>;
  onRemove: () => void;
}) {
  const t = useTranslations('Discount');
  const format = useFormatter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<'invalid' | 'failed' | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const code = input.current?.value.trim();
    if (!code) return input.current?.focus();
    setPending(true);
    const result = await onApply(code);
    setPending(false);
    setProblem(result === 'applied' ? null : result);
    if (result !== 'applied') input.current?.focus();
  }

  const message = problem ? t(problem) : lostCode && t('lost', { code: lostCode });

  if (discount) {
    return (
      <div role="status">
        <p className="flex items-center gap-2 text-sm">
          <Tag className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{discount.code}</span>
          <button type="button" onClick={onRemove} disabled={disabled} aria-label={t('remove', { code: discount.code })}
            className="-my-2 -mr-3 ml-auto grid size-11 shrink-0 place-content-center rounded-md hover:bg-foreground/5">
            <X className="size-4" aria-hidden />
          </button>
        </p>
        {!applies && discount.minSubtotal !== null && (
          <p className="mt-1 text-sm text-warning">{t('minimum', { amount: format.number(discount.minSubtotal / 100, 'price') })}</p>
        )}
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="discount-code" className="text-sm font-medium">{t('label')}</label>
      <div className="mt-1.5 flex gap-2">
        <input ref={input} id="discount-code" name="code" maxLength={30} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          disabled={disabled} aria-invalid={!!problem} aria-describedby={message ? 'discount-problem' : undefined}
          className="h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-base uppercase aria-invalid:border-destructive sm:text-sm" />
        <Button type="submit" variant="outline" disabled={disabled || pending}>
          {pending && <LoaderCircle className="animate-spin" aria-hidden />}{t('apply')}
        </Button>
      </div>
      {message && <p id="discount-problem" role="alert" className="mt-1.5 text-sm text-destructive">{message}</p>}
    </form>
  );
}
