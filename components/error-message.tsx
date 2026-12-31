'use client';

import { CloudOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';

export default function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('Error');
  useEffect(() => { console.error(error); }, [error]);
  return (
    <EmptyState icon={CloudOff} heading="h1" title={t('title')} text={t('text')}>
      <Button onClick={() => retry()}>{t('retry')}</Button>
    </EmptyState>
  );
}
