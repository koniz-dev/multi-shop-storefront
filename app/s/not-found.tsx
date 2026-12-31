import Link from 'next/link';
import { useTranslations } from 'next-intl';

import LanguageSwitch from '@/components/language-switch';
import NotFoundMessage from '@/components/not-found-message';
import { buttonVariants } from '@/components/ui/button';

export default function ShopNotFound() {
  const t = useTranslations('NotFound');
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="page-gutter flex h-16 items-center justify-end"><LanguageSwitch /></header>
      <main className="flex flex-1 flex-col justify-center">
        <NotFoundMessage kind="shop"><Link href="/" className={buttonVariants()}>{t('goHome')}</Link></NotFoundMessage>
      </main>
    </div>
  );
}
