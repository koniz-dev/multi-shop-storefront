'use client';

import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useOptimistic, useState, useTransition } from 'react';

import type { CatalogPage } from '@/actions/get-catalog';
import Pagination from '@/components/catalog/pagination';
import ProductCard from '@/components/product/product-card';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import Modal from '@/components/ui/modal';
import { canBuy, listedVariants } from '@/lib/catalog';
import { cn } from '@/lib/utils';

const sorts = ['newest', 'price-asc', 'price-desc', 'name'] as const;
type Sort = (typeof sorts)[number];
const sortLabels = { newest: 'sortNewest', 'price-asc': 'sortPriceAsc', 'price-desc': 'sortPriceDesc', name: 'sortName' } as const;

/** Filters live in the address, so a filtered view can be shared. The server does the filtering. */
export default function CategoryBrowser({ catalog }: { catalog: CatalogPage }) {
  const t = useTranslations('Category');
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // The new list takes a moment. Show the new choice at once.
  const [query, setQuery] = useOptimistic(useSearchParams().toString());
  const params = new URLSearchParams(query);
  const [open, setOpen] = useState(false);

  const sizeOptions = catalog.sizes;
  const colorOptions = catalog.colors.map(({ name, value }) => [name, value] as const);

  // Ignore values the shop no longer has, so an old link never hides everything silently.
  const sizes = params.getAll('size').filter((size) => sizeOptions.includes(size));
  const colors = params.getAll('color').filter((color) => colorOptions.some(([name]) => name === color));
  const inStock = params.get('stock') === '1';
  const sort: Sort = sorts.find((value) => value === params.get('sort')) ?? 'newest';
  const activeCount = sizes.length + colors.length + (inStock ? 1 : 0);

  // A filtered card opens on the variant that matched.
  const results = catalog.products.map((product) => {
    const matches = activeCount ? listedVariants(product.variants).filter((v) =>
      (!sizes.length || sizes.includes(v.size.label))
      && (!colors.length || colors.includes(v.color.name))
      && (!inStock || canBuy(v))) : [];
    return { product, variantId: (matches.find(canBuy) ?? matches[0])?.id };
  });

  function update(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params);
    change(next);
    next.delete('page');
    const nextQuery = next.toString();
    startTransition(() => {
      setQuery(nextQuery);
      router.replace(nextQuery ? `?${nextQuery}` : window.location.pathname, { scroll: false });
    });
  }

  const toggle = (key: 'size' | 'color', value: string) => update((next) => {
    const values = next.getAll(key);
    next.delete(key);
    for (const item of values.includes(value) ? values.filter((v) => v !== value) : [...values, value]) next.append(key, item);
  });
  const toggleStock = () => update((next) => (inStock ? next.delete('stock') : next.set('stock', '1')));
  const clear = () => update((next) => ['size', 'color', 'stock'].forEach((key) => next.delete(key)));

  const rowClass = 'flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 -mx-2 hover:bg-muted';
  const checkClass = 'size-4.5 shrink-0 accent-foreground';
  const filters = (
    <div className="space-y-6 text-sm">
      {sizeOptions.length > 1 && (
        <fieldset>
          <legend className="mb-1 font-semibold">{t('size')}</legend>
          {sizeOptions.map((size) => (
            <label key={size} className={rowClass}>
              <input type="checkbox" className={checkClass} checked={sizes.includes(size)} onChange={() => toggle('size', size)} />
              {size}
            </label>
          ))}
        </fieldset>
      )}
      {colorOptions.length > 1 && (
        <fieldset>
          <legend className="mb-1 font-semibold">{t('color')}</legend>
          {colorOptions.map(([name, value]) => (
            <label key={name} className={rowClass}>
              <input type="checkbox" className={checkClass} checked={colors.includes(name)} onChange={() => toggle('color', name)} />
              <span aria-hidden className="size-4 rounded-full border border-black/25" style={{ backgroundColor: value }} />
              {name}
            </label>
          ))}
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-1 font-semibold">{t('availability')}</legend>
        <label className={rowClass}>
          <input type="checkbox" className={checkClass} checked={inStock} onChange={toggleStock} />
          {t('inStockOnly')}
        </label>
      </fieldset>
    </div>
  );

  const chips = [
    ...sizes.map((size) => ({ key: `size-${size}`, label: `${t('size')}: ${size}`, remove: () => toggle('size', size) })),
    ...colors.map((color) => ({ key: `color-${color}`, label: `${t('color')}: ${color}`, remove: () => toggle('color', color) })),
    ...(inStock ? [{ key: 'stock', label: t('inStockOnly'), remove: toggleStock }] : []),
  ];

  return (
    <div className="mt-6 grid gap-x-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <aside aria-label={t('filters')} className="hidden pt-3 lg:block">{filters}</aside>
      <div>
        <h2 className="sr-only">{t('results')}</h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b pb-3">
          <p role="status" className="mr-auto w-full text-sm text-muted-foreground sm:w-auto">{t('count', { count: catalog.total })}</p>
          <Button variant="outline" onClick={() => setOpen(true)} aria-haspopup="dialog" className="lg:hidden">
            <SlidersHorizontal aria-hidden />
            {activeCount ? t('filtersCount', { count: activeCount }) : t('filters')}
          </Button>
          <label className="ml-auto flex min-w-0 items-center gap-2 text-sm">
            <span className="sr-only sm:not-sr-only">{t('sort')}</span>
            <select value={sort} className="h-11 min-w-0 rounded-md border border-input bg-background px-3 text-base sm:text-sm"
              onChange={(event) => update((next) => {
                if (event.target.value === 'newest') next.delete('sort');
                else next.set('sort', event.target.value);
              })}>
              {sorts.map((value) => <option key={value} value={value}>{t(sortLabels[value])}</option>)}
            </select>
          </label>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-4">
            {chips.map(({ key, label, remove }) => (
              <button key={key} type="button" onClick={remove} aria-label={t('removeFilter', { name: label })}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted pr-2.5 pl-3.5 text-sm hover:bg-border">
                {label}<X className="size-3.5" aria-hidden />
              </button>
            ))}
            <button type="button" onClick={clear} className="h-9 px-2 text-sm underline underline-offset-4 hover:text-brand">{t('clear')}</button>
          </div>
        )}

        <div aria-busy={pending} className={cn('transition-opacity', pending && 'opacity-60')}>
        {results.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 pt-6 sm:grid-cols-3 sm:gap-x-6">
            {results.map(({ product, variantId }, i) => (
              // The key follows the match, so the card shows the filtered colour instead of an earlier swatch choice.
              <li key={`${product.id}-${variantId ?? ''}`}><ProductCard product={product} preferredVariantId={variantId} eager={i < 3} main={i === 0} /></li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={SearchX} title={t('noMatchTitle')} text={t('noMatchText')}>
            <Button onClick={clear}>{t('clear')}</Button>
          </EmptyState>
        )}
        </div>
        <Pagination page={catalog.page} pages={catalog.pages} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t('filters')} className="sm:max-w-md">
        <div className="px-5 pt-5">{filters}</div>
        <div className="sticky bottom-0 mt-6 flex gap-3 border-t bg-background p-4">
          <Button variant="outline" onClick={clear} disabled={!activeCount}>{t('clear')}</Button>
          <Button className="flex-1" onClick={() => setOpen(false)}>{t('showResults', { count: catalog.total })}</Button>
        </div>
      </Modal>
    </div>
  );
}
