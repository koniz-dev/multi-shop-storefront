import { SearchX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import EmptyState from '@/components/ui/empty-state';

export default function NotFoundMessage({ kind, children }: { kind: 'shop' | 'product' | 'page' | 'order'; children: ReactNode }) {
  const t = useTranslations('NotFound');
  return <EmptyState icon={SearchX} heading="h1" title={t(`${kind}Title`)} text={t(`${kind}Text`)}>{children}</EmptyState>;
}
