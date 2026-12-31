'use client';

import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';

const buttonClass = 'grid size-11 place-content-center rounded-md hover:bg-muted disabled:text-muted-foreground/50 disabled:hover:bg-transparent';

export default function QuantityStepper({ value, max, onChange, label, disabled }: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
}) {
  const t = useTranslations('Product');
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-md border border-input">
      <button type="button" className={buttonClass} aria-label={t('decrease')}
        disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" aria-hidden />
      </button>
      <output className="min-w-8 text-center font-medium tabular-nums">{value}</output>
      <button type="button" className={buttonClass} aria-label={t('increase')}
        disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
