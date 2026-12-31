'use client';

import { Eye } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import Price from '@/components/ui/price';
import ProductImage from '@/components/ui/product-image';
import { usePreviewModal, useShopScope } from '@/hooks/use-cart';
import { canBuy, colorsOf, listedVariants, pickVariant } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

const shownColors = 5;

export default function ProductCard({ product, preferredVariantId, eager, main }: {
  product: Product;
  preferredVariantId?: string;
  eager?: boolean;
  main?: boolean;
}) {
  const t = useTranslations('Product');
  const format = useFormatter();
  const { basePath } = useShopScope();
  const openPreview = usePreviewModal((state) => state.onOpen);
  const [colorId, setColorId] = useState<string>();

  const variants = listedVariants(product.variants);
  if (!variants.length) return null;
  const ofColor = variants.filter((v) => v.color.id === colorId);
  const variant = ofColor.length ? pickVariant(ofColor) : pickVariant(variants, preferredVariantId);
  const colors = colorsOf(variants);
  const prices = variants.map((v) => v.price);
  const lowest = Math.min(...prices);
  const soldOut = !variants.some(canBuy);
  const image = variant.images[0]?.url ?? variants.find((v) => v.color.id === variant.color.id && v.images[0])?.images[0].url;

  return (
    <article className="group relative flex flex-col">
      <div className="photo-tile relative aspect-square overflow-hidden rounded-lg bg-muted">
        <ProductImage src={image} alt="" eager={eager} main={main} sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
          className={cn('transition duration-300 group-hover:scale-[1.03]', soldOut && 'opacity-60')} />
        {soldOut && (
          <span className="absolute top-2 left-2 rounded-sm bg-background px-2 py-1 text-xs font-medium">{t('soldOut')}</span>
        )}
      </div>
      <h3 className="mt-3 text-sm leading-snug font-medium sm:text-base">
        {/* The link covers the card. Swatches and quick view sit above it. */}
        <Link href={`${basePath}/product/${product.id}?variant=${variant.id}`}
          className="line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring">
          {product.name}
        </Link>
      </h3>
      <p className="mt-1 text-sm tabular-nums sm:text-base">
        {colorId || preferredVariantId || lowest === Math.max(...prices)
          ? <Price value={variant.price} />
          : t('from', { price: format.number(lowest, 'price') })}
      </p>
      {colors.length > 1 && (
        <div role="group" aria-label={t('colorsOf', { name: product.name })} className="relative z-10 mt-1 -ml-1.5 flex flex-wrap items-center">
          {colors.slice(0, shownColors).map((color) => (
            <button key={color.id} type="button" title={color.name} aria-label={color.name}
              aria-pressed={color.id === variant.color.id} onClick={() => setColorId(color.id)}
              className="grid size-8 place-content-center rounded-full">
              <span style={{ backgroundColor: color.value }}
                className={cn('size-4 rounded-full border border-black/25 ring-offset-2', color.id === variant.color.id && 'ring-[1.5px] ring-foreground')} />
            </button>
          ))}
          {colors.length > shownColors && <span className="ml-1 text-xs text-muted-foreground">+{colors.length - shownColors}</span>}
        </div>
      )}
      <button type="button" aria-label={t('quickView', { name: product.name })} aria-haspopup="dialog"
        onClick={() => openPreview({
          productId: product.id, name: product.name, description: product.description,
          variants: product.variants, selectedVariantId: variant.id,
        })}
        className="absolute top-2 right-2 z-10 grid size-10 place-content-center rounded-full bg-background shadow-sm transition-opacity hover:bg-muted focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100">
        <Eye className="size-4.5" aria-hidden />
      </button>
    </article>
  );
}
