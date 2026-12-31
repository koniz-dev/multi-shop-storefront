'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { listedVariants, pickVariant } from '@/lib/catalog';
import type { ProductInfo, ProductVariant } from '@/types';
import Gallery from './gallery';
import PurchasePanel from './purchase-panel';

export default function ProductDetail({ product }: { product: ProductInfo }) {
  const t = useTranslations('Product');
  const variants = listedVariants(product.variants);
  const [variant, setVariant] = useState(() => pickVariant(variants, product.selectedVariantId));

  function change(next: ProductVariant) {
    setVariant(next);
    // Keep the choice in the address so the page can be shared or reloaded as seen.
    const url = new URL(window.location.href);
    url.searchParams.set('variant', next.id);
    window.history.replaceState(null, '', url);
  }

  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Gallery key={variant.color.id + (variant.images[0]?.id ?? '')} images={variant.images} name={product.name}
        sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw" />
      <div className="lg:py-2">
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">{product.name}</h1>
        <div className="mt-4">
          <PurchasePanel productId={product.productId} name={product.name} variants={variants}
            variant={variant} onVariantChange={change} />
        </div>
        {product.description && (
          <p className="mt-8 max-w-prose border-t pt-6 leading-relaxed whitespace-pre-line">{product.description}</p>
        )}
        {variant.sku && <p className="mt-4 text-sm text-muted-foreground">{t('sku', { sku: variant.sku })}</p>}
      </div>
    </div>
  );
}
