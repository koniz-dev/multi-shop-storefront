import 'server-only';

import { NextResponse } from 'next/server';

import { findShopBySlug, getLegacyShop } from '@/lib/shop';

export async function startCheckout(req: Request, slug?: string) {
  try {
    const shop = slug === undefined ? getLegacyShop() : await findShopBySlug(slug);
    if (!shop) return NextResponse.json({ message: 'Shop not found' }, { status: 404 });

    const body = await req.json().catch(() => null);
    if (!Array.isArray(body?.items)) {
      return NextResponse.json({ message: 'Invalid checkout items' }, { status: 400 });
    }

    const response = await fetch(`${shop.apiUrl}/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: body.items, storefrontSlug: shop.slug ?? undefined }),
      cache: 'no-store',
    });
    if (!response.ok) {
      return NextResponse.json({ message: 'Checkout failed' }, { status: response.status });
    }
    const data = await response.json();
    if (typeof data.url !== 'string' || !data.url.startsWith('https://')) {
      return NextResponse.json({ message: 'Invalid checkout URL' }, { status: 502 });
    }
    return NextResponse.json({ url: data.url }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[STOREFRONT_CHECKOUT]', error);
    return NextResponse.json({ message: 'Checkout unavailable' }, { status: 502 });
  }
}
