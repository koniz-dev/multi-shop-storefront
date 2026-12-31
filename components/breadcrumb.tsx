import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  const t = useTranslations('Common');
  return (
    <nav aria-label={t('breadcrumb')} className="py-3 text-sm text-muted-foreground">
      <ol className="flex min-w-0 items-center gap-2">
        {items.map(({ label, href }, i) => (
          <li key={href ?? label} className={href ? 'shrink-0' : 'min-w-0 truncate'}>
            {i > 0 && <span aria-hidden className="mr-2">/</span>}
            {href
              ? <Link href={href} className="inline-block py-1 hover:text-foreground hover:underline">{label}</Link>
              : <span aria-current="page">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
