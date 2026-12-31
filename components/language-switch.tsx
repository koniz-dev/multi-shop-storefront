'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { localeCookie, locales, type Locale } from '@/i18n/locale';
import { cn } from '@/lib/utils';

const names: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

function saveLocale(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export default function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations('Common');
  const current = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div role="group" aria-label={t('language')} aria-busy={pending} className={cn('flex items-center text-sm', className)}>
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={`${locale.toUpperCase()}, ${names[locale]}`}
          aria-pressed={locale === current}
          onClick={() => {
            if (locale === current) return;
            saveLocale(locale);
            startTransition(() => router.refresh());
          }}
          className={cn(
            'h-11 min-w-9 rounded-md px-1.5 uppercase underline-offset-[6px]',
            locale === current ? 'font-semibold underline decoration-2' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
