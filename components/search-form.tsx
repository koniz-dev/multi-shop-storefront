import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

/** A plain form, so it also works before the page's scripts have loaded. */
export default function SearchForm({ basePath, query, id, className }: {
  basePath: string;
  query?: string;
  id: string;
  className?: string;
}) {
  const t = useTranslations('Search');
  return (
    <form role="search" aria-labelledby={`${id}-label`} action={`${basePath}/search`} className={cn('relative', className)}>
      <label id={`${id}-label`} htmlFor={id} className="sr-only">{t(query === undefined ? 'label' : 'pageLabel')}</label>
      <input id={id} type="search" name="q" defaultValue={query} maxLength={100} placeholder={t('label')} autoComplete="off"
        className="h-11 w-full rounded-md border border-input bg-background pr-11 pl-3.5 text-base sm:text-sm" />
      <button type="submit" aria-label={t('submit')} className="absolute top-0 right-0 grid size-11 place-content-center rounded-md hover:bg-muted">
        <Search className="size-4.5" aria-hidden />
      </button>
    </form>
  );
}
