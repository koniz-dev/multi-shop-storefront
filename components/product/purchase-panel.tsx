'use client';

import { Ruler } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { toast } from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import Modal from '@/components/ui/modal';
import Price from '@/components/ui/price';
import QuantityStepper from '@/components/ui/quantity-stepper';
import useCart, { useShopScope } from '@/hooks/use-cart';
import { canBuy, colorsOf, lowStockLimit, sizesOf } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import type { ProductVariant } from '@/types';

interface PurchasePanelProps {
  productId: string;
  name: string;
  /** Variants on offer. Must contain `variant`. */
  variants: ProductVariant[];
  variant: ProductVariant;
  onVariantChange: (variant: ProductVariant) => void;
}

export default function PurchasePanel({ productId, name, variants, variant, onVariantChange }: PurchasePanelProps) {
  const t = useTranslations('Product');
  const group = useId();
  const { basePath, ready } = useShopScope();
  const addItem = useCart((state) => state.addItem);
  const inCart = useCart((state) => state.items.find((i) => i.variantId === variant.id)?.quantity ?? 0);
  const [quantity, setQuantity] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);

  const colors = colorsOf(variants);
  const sizes = sizesOf(variants);
  const find = (colorId: string, sizeId: string) =>
    variants.find((v) => v.color.id === colorId && v.size.id === sizeId);

  function chooseColor(colorId: string) {
    const sameSize = find(colorId, variant.size.id);
    const ofColor = variants.filter((v) => v.color.id === colorId);
    // Keep the size when this colour has it in stock, otherwise move to one that can be bought.
    const next = sameSize && canBuy(sameSize) ? sameSize : ofColor.find(canBuy) ?? sameSize ?? ofColor[0];
    if (next) select(next);
  }

  function select(next: ProductVariant) {
    setQuantity(1);
    onVariantChange(next);
  }

  const available = canBuy(variant);
  const left = Math.max(variant.stock - (ready ? inCart : 0), 0);

  function add() {
    addItem({
      productId,
      variantId: variant.id,
      name,
      price: variant.price,
      image: variant.images[0]?.url ?? '',
      size: variant.size,
      color: variant.color,
      quantity: Math.min(quantity, left),
    });
    setQuantity(1);
    toast.success((
      <span>
        {t('added', { name })}{' '}
        <Link href={`${basePath}/cart`} onClick={() => toast.dismiss()} className="font-semibold whitespace-nowrap underline underline-offset-4">
          {t('viewCart')}
        </Link>
      </span>
    ));
  }

  const stock = variant.status !== 'active' ? { text: t('unavailable'), tone: 'text-destructive' }
    : variant.stock === 0 ? { text: t('soldOut'), tone: 'text-destructive' }
      : variant.stock <= lowStockLimit ? { text: t('lowStock', { count: variant.stock }), tone: 'text-warning' }
        : { text: t('inStock'), tone: 'text-success' };

  return (
    <div className="space-y-6">
      <div aria-live="polite" className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <Price value={variant.price} className="text-2xl font-semibold tabular-nums" />
        <span className={cn('text-sm font-medium', stock.tone)}>{stock.text}</span>
      </div>

      <fieldset>
        <legend className="text-sm">
          <span className="font-semibold">{t('color')}:</span> {variant.color.name}
        </legend>
        <div className="mt-2 flex flex-wrap gap-1">
          {colors.map((color) => {
            const soldOut = !variants.some((v) => v.color.id === color.id && canBuy(v));
            return (
              <label key={color.id} title={color.name} className="relative grid size-11 cursor-pointer place-content-center">
                <input type="radio" name={`${group}-color`} value={color.id} checked={color.id === variant.color.id}
                  onChange={() => chooseColor(color.id)}
                  aria-label={soldOut ? t('optionSoldOut', { option: color.name }) : color.name}
                  className="peer absolute inset-0 cursor-pointer opacity-0" />
                <span aria-hidden style={{ backgroundColor: color.value }}
                  className={cn(
                    'relative size-8 overflow-hidden rounded-full border border-black/25 ring-offset-2 peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring',
                    soldOut && 'opacity-50',
                  )}>
                  {soldOut && <span className="absolute top-1/2 left-1/2 h-px w-10 -translate-1/2 -rotate-45 bg-white outline outline-black/60" />}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm">
          <span className="font-semibold">{t('size')}:</span> {variant.size.label}
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((size) => {
            const match = find(variant.color.id, size.id);
            const soldOut = match && !canBuy(match);
            return (
              <label key={size.id} className={cn('relative', match ? 'cursor-pointer' : 'cursor-not-allowed')}>
                <input type="radio" name={`${group}-size`} value={size.id} checked={size.id === variant.size.id}
                  disabled={!match} onChange={() => match && select(match)}
                  aria-label={!match ? t('optionMissing', { option: size.label })
                    : soldOut ? t('optionSoldOut', { option: size.label }) : size.label}
                  className="peer absolute inset-0 cursor-[inherit] opacity-0" />
                <span aria-hidden className={cn(
                  'grid h-11 min-w-12 place-content-center rounded-md border border-input px-3 text-sm font-medium peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
                  !match && 'border-dashed border-border text-muted-foreground/60',
                  soldOut && 'text-muted-foreground line-through',
                )}>
                  {size.label}
                </span>
              </label>
            );
          })}
        </div>
        {variant.size.guideImageUrl && (
          <button type="button" onClick={() => setGuideOpen(true)}
            className="mt-2 inline-flex h-11 items-center gap-2 text-sm underline underline-offset-4 hover:text-brand">
            <Ruler className="size-4" aria-hidden />
            {t('sizeGuide')}
          </button>
        )}
      </fieldset>

      {available && (
        <div>
          <p className="mb-2 text-sm font-semibold">{t('quantity')}</p>
          <div className="flex flex-wrap items-center gap-3">
            <QuantityStepper label={t('quantity')} value={Math.min(quantity, Math.max(left, 1))} max={left}
              onChange={setQuantity} disabled={!ready || left === 0} />
            {ready && inCart > 0 && (
              <p className="text-sm text-muted-foreground">{left === 0 ? t('allInCart') : t('inCart', { count: inCart })}</p>
            )}
          </div>
        </div>
      )}

      <Button size="lg" className="w-full sm:max-w-sm" onClick={add} disabled={!ready || !available || left === 0}>
        {available ? t('addToCart') : stock.text}
      </Button>

      {variant.size.guideImageUrl && (
        <Modal open={guideOpen} onClose={() => setGuideOpen(false)} className="sm:max-w-2xl"
          title={t('sizeGuideFor', { size: variant.size.label })}>
          {/* Shops may host guides anywhere, and next/image only accepts configured hosts. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={variant.size.guideImageUrl} alt={t('sizeGuideFor', { size: variant.size.label })} className="mx-auto h-auto max-w-full" />
        </Modal>
      )}
    </div>
  );
}
