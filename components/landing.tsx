'use client';

import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';

import LanguageSwitch from '@/components/language-switch';
import { Button } from '@/components/ui/button';

export default function Landing() {
  const t = useTranslations('Landing');
  const router = useRouter();
  const [invalid, setInvalid] = useState(false);

  function open(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = String(new FormData(event.currentTarget).get('slug')).trim().toLowerCase();
    // Accept a pasted full address as well as the bare name.
    const slug = typed.match(/\/s\/([^/?#]+)/)?.[1] ?? typed;
    const valid = slug.length >= 2 && slug.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
    setInvalid(!valid);
    if (valid) router.push(`/s/${slug}`);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="page-gutter flex h-16 items-center justify-end"><LanguageSwitch /></header>
      <main className="page-gutter flex flex-1 flex-col justify-center pb-24">
        <h1 className="max-w-2xl text-4xl leading-[1.12] font-bold tracking-tight text-balance sm:text-6xl">{t('title')}</h1>
        <p className="mt-5 max-w-lg text-lg text-muted-foreground text-pretty">{t('text')}</p>
        <form onSubmit={open} noValidate className="mt-8 max-w-lg">
          <label htmlFor="slug" className="text-sm font-semibold">{t('label')}</label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 shrink-0 items-center sm:flex-1 rounded-md border border-input focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
              <span aria-hidden className="pl-3 text-muted-foreground">/s/</span>
              <input id="slug" name="slug" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder={t('placeholder')}
                aria-invalid={invalid} aria-describedby={invalid ? 'slug-error' : undefined}
                className="h-full w-full min-w-0 bg-transparent pr-3 pl-0.5 outline-none placeholder:text-muted-foreground/70" />
            </div>
            <Button size="lg" type="submit">{t('open')}<ArrowRight aria-hidden /></Button>
          </div>
          {invalid && <p id="slug-error" role="alert" className="mt-2 text-sm text-destructive">{t('invalid')}</p>}
        </form>
      </main>
    </div>
  );
}
