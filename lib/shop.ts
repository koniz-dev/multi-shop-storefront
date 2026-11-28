import 'server-only';

import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';

const objectIdPattern = /^[a-f\d]{24}$/i;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface Shop {
  storeId: string;
  slug: string | null;
  name: string;
  billboardId: string | null;
  apiUrl: string;
  migrateLegacyCart: boolean;
  legacyRedirect: string | null;
}

function httpUrl(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}

function storeIdFromApi(url: URL | null) {
  return url?.pathname.match(/\/api\/([a-f\d]{24})\/?$/i)?.[1].toLowerCase() ?? null;
}

function legacyCartStoreId() {
  const configured = process.env.LEGACY_CART_STORE_ID;
  if (configured !== undefined) return objectIdPattern.test(configured) ? configured.toLowerCase() : null;
  return storeIdFromApi(httpUrl(process.env.NEXT_PUBLIC_API_URL));
}

export function getLegacyShop(): Shop | null {
  const url = httpUrl(process.env.STOREFRONT_LEGACY_API_URL ?? process.env.NEXT_PUBLIC_API_URL);
  const storeId = storeIdFromApi(url);
  if (!url || !storeId) return null;
  return {
    storeId,
    slug: null,
    name: 'STORE',
    billboardId: process.env.DEFAULT_BILLBOARD_ID || null,
    apiUrl: url.href.replace(/\/$/, ''),
    migrateLegacyCart: storeId === legacyCartStoreId(),
    legacyRedirect: null,
  };
}

export const findShopBySlug = cache(async (slug: string): Promise<Shop | null> => {
  if (slug.length < 2 || slug.length > 80 || !slugPattern.test(slug)) return null;
  const api = httpUrl(process.env.STOREFRONT_API_URL);
  if (!api) return null;
  const apiUrl = api.href.replace(/\/$/, '');
  const response = await fetch(`${apiUrl}/storefront/${slug}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Storefront lookup failed');

  const data = await response.json();
  if (data.slug !== slug || typeof data.storeId !== 'string' || !objectIdPattern.test(data.storeId)
      || typeof data.name !== 'string') throw new Error('Invalid storefront configuration');
  const storeId = data.storeId.toLowerCase();
  const legacy = typeof data.legacyUrl === 'string' ? httpUrl(data.legacyUrl) : null;
  if (data.legacyUrl != null && (!legacy || legacy.pathname !== '/'
      || (legacy.protocol !== 'https:' && legacy.hostname !== 'localhost'))) {
    throw new Error('Invalid legacy storefront destination');
  }
  return {
    storeId,
    name: data.name,
    slug,
    billboardId: typeof data.billboardId === 'string' && objectIdPattern.test(data.billboardId)
      ? data.billboardId
      : null,
    apiUrl: `${apiUrl}/${storeId}`,
    migrateLegacyCart: storeId === legacyCartStoreId(),
    legacyRedirect: legacy?.origin ?? null,
  };
});

export async function requireShop(slug?: string) {
  const shop = slug === undefined ? getLegacyShop() : await findShopBySlug(slug);
  if (!shop) notFound();
  return shop;
}

export function redirectToLegacy(shop: Shop, path: string) {
  if (shop.legacyRedirect) redirect(`${shop.legacyRedirect}${path}`);
}

export async function getShopData<T>(shop: Shop, path: string): Promise<T | null> {
  const response = await fetch(`${shop.apiUrl}/${path}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Shop catalog request failed (${response.status})`);
  return response.json();
}
