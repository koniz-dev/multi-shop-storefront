'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import Modal from '@/components/ui/modal';
import { cn } from '@/lib/utils';

interface NavProps {
  categories: { id: string; name: string }[];
  basePath: string;
}

export function CategoryLinks({ categories, basePath }: NavProps) {
  const t = useTranslations('Header');
  const pathname = usePathname();
  if (!categories.length) return null;
  return (
    <nav aria-label={t('categories')} className="no-scrollbar hidden h-full min-w-0 flex-1 gap-6 overflow-x-auto lg:flex">
      {categories.map(({ id, name }) => {
        const href = `${basePath}/category/${id}`;
        const active = pathname === href;
        return (
          <Link key={id} href={href} aria-current={active ? 'page' : undefined}
            className={cn(
              'flex shrink-0 items-center border-b-2 text-sm -outline-offset-2',
              active ? 'border-foreground font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground',
            )}>
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileMenu({ categories, basePath, shopName }: NavProps & { shopName: string }) {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    { href: basePath || '/', label: t('Common.home') },
    ...categories.map(({ id, name }) => ({ href: `${basePath}/category/${id}`, label: name })),
  ];
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t('Header.openMenu')} aria-haspopup="dialog"
        className="-ml-3 grid size-11 shrink-0 place-content-center rounded-md hover:bg-muted lg:hidden">
        <Menu className="size-5" aria-hidden />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={shopName} placement="side">
        <nav aria-label={t('Header.categories')} className="p-2">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? 'page' : undefined}
              className={cn('block rounded-md px-3 py-3 hover:bg-muted', pathname === href && 'bg-muted font-semibold')}>
              {label}
            </Link>
          ))}
        </nav>
      </Modal>
    </>
  );
}
