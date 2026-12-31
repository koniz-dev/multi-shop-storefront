'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import ProductImage from '@/components/ui/product-image';
import { cn } from '@/lib/utils';
import type { Image } from '@/types';

/** Swipe on touch, thumbnails or arrows elsewhere. Remount with a key when the images change. */
export default function Gallery({ images, name, sizes }: { images: Image[]; name: string; sizes: string }) {
  const t = useTranslations('Product');
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const total = images.length;

  function show(next: number) {
    const element = track.current;
    if (!element) return;
    element.scrollTo({ left: next * element.clientWidth, behavior: 'smooth' });
  }

  const arrow = 'absolute top-1/2 hidden size-11 -translate-y-1/2 place-content-center rounded-full bg-background shadow-md hover:bg-muted disabled:invisible sm:grid';

  return (
    <section aria-label={t('gallery', { name })}>
      <div className="photo-tile relative rounded-lg">
        <div
          ref={track}
          tabIndex={total > 1 ? 0 : undefined}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            setIndex(Math.min(Math.round(scrollLeft / clientWidth), Math.max(total - 1, 0)));
          }}
          className="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto rounded-lg bg-muted"
        >
          {(total ? images : [undefined]).map((image, i) => (
            <div key={image?.id ?? 'empty'} className="relative h-full w-full shrink-0 snap-center">
              <ProductImage src={image?.url} sizes={sizes} main={i === 0}
                alt={total > 1 ? t('imageOf', { name, index: i + 1, total }) : name} />
            </div>
          ))}
        </div>
        {total > 1 && (
          <>
            <button type="button" className={cn(arrow, 'left-3')} aria-label={t('previousImage')}
              disabled={index === 0} onClick={() => show(index - 1)}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" className={cn(arrow, 'right-3')} aria-label={t('nextImage')}
              disabled={index === total - 1} onClick={() => show(index + 1)}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </div>
      {total > 1 && (
        <ul className="no-scrollbar -m-1 mt-2 flex gap-2 overflow-x-auto p-1">
          {images.map((image, i) => (
            <li key={image.id} className="shrink-0">
              <button type="button" onClick={() => show(i)} aria-label={t('showImage', { index: i + 1 })}
                aria-current={i === index ? 'true' : undefined}
                className={cn('relative block size-16 overflow-hidden rounded-md bg-muted sm:size-20',
                  i === index ? 'ring-2 ring-foreground' : 'opacity-75 hover:opacity-100')}>
                <ProductImage src={image.url} alt="" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
