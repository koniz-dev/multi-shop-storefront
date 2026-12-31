import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

/** Fills its positioned parent. Shows a placeholder when the shop has not added a photo. */
export default function ProductImage({ src, alt, sizes, eager, main, className }: {
  src?: string;
  alt: string;
  sizes: string;
  eager?: boolean;
  /** The largest picture on the first screen. The browser fetches it before other files. */
  main?: boolean;
  className?: string;
}) {
  const t = useTranslations('Common');
  if (!src) {
    return (
      <span className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-muted-foreground">
        <ImageOff className="size-6" aria-hidden />
        <span className="text-xs">{t('noImage')}</span>
      </span>
    );
  }
  return (
    <Image fill src={src} alt={alt} sizes={sizes} loading={eager || main ? 'eager' : 'lazy'} fetchPriority={main ? 'high' : undefined}
      className={cn('object-cover', className)} />
  );
}
