'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import Modal from '@/components/ui/modal';
import { usePreviewModal, useShopScope } from '@/hooks/use-cart';
import { listedVariants, pickVariant } from '@/lib/catalog';
import type { ProductInfo } from '@/types';
import Gallery from './gallery';
import PurchasePanel from './purchase-panel';

function QuickViewContent({ product, onClose }: { product: ProductInfo; onClose: () => void }) {
  const t = useTranslations('Product');
  const { basePath } = useShopScope();
  const variants = listedVariants(product.variants);
  const [variant, setVariant] = useState(() => pickVariant(variants, product.selectedVariantId));

  return (
    <div className="grid gap-6 px-5 pb-6 sm:grid-cols-2 sm:gap-8">
      <Gallery key={variant.color.id + (variant.images[0]?.id ?? '')} images={variant.images} name={product.name}
        sizes="(min-width: 640px) 420px, 100vw" />
      <div>
        <h2 className="mb-3 text-xl font-bold tracking-tight">{product.name}</h2>
        <PurchasePanel productId={product.productId} name={product.name} variants={variants} variant={variant} onVariantChange={setVariant} />
        <Link href={`${basePath}/product/${product.productId}?variant=${variant.id}`} onClick={onClose}
          className="mt-3 inline-flex h-11 items-center text-sm underline underline-offset-4 hover:text-brand">
          {t('details')}
        </Link>
      </div>
    </div>
  );
}

export default function QuickView() {
  const isOpen = usePreviewModal((s) => s.isOpen);
  const data = usePreviewModal((s) => s.data);
  const onClose = usePreviewModal((s) => s.onClose);
  if (!data) return null;
  return (
    <Modal open={isOpen} onClose={onClose} title={data.name} hideTitle>
      <QuickViewContent key={data.productId} product={data} onClose={onClose} />
    </Modal>
  );
}
