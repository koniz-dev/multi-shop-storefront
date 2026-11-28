import 'server-only';

import { NextResponse } from 'next/server';

import { findShopBySlug, getLegacyShop } from '@/lib/shop';

export async function startCheckout(req: Request, slug?: string) {
  try {
    const shop = slug === undefined ? getLegacyShop() : await findShopBySlug(slug);
    if (!shop) return NextResponse.json({ message: 'Shop not found' }, { status: 404 });
    if (shop.legacyRedirect) {
      return NextResponse.json({ message: 'Continue checkout on the legacy storefront.' }, { status: 409 });
    }

    const body = await req.json().catch(() => null);
    if (!Array.isArray(body?.items)) {
      return NextResponse.json({ message: 'Invalid checkout items' }, { status: 400 });
    }

    const response = await fetch(`${shop.apiUrl}/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(req.headers.has('Idempotency-Key') ? { 'Idempotency-Key': req.headers.get('Idempotency-Key')! } : {}),
      },
      body: JSON.stringify({ items: body.items, storefrontSlug: shop.slug ?? undefined }),
      cache: 'no-store',
    });
    if (!response.ok) {
      const message = response.status === 409 ? await response.text() : 'Checkout failed';
      return NextResponse.json({ message }, { status: response.status });
    }
    const data = await response.json();
    if (typeof data.url !== 'string' || !data.url.startsWith('https://')) {
      return NextResponse.json({ message: 'Invalid checkout URL' }, { status: 502 });
    }
    return NextResponse.json({
      url: data.url,
      sessionId: typeof data.sessionId === 'string' ? data.sessionId : undefined,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[STOREFRONT_CHECKOUT]', error);
    return NextResponse.json({ message: 'Checkout unavailable' }, { status: 502 });
  }
}

export async function getCheckoutStatus(req: Request, slug?: string) {
  const headers = { 'Cache-Control': 'no-store' };
  const sessionId = new URL(req.url).searchParams.get('session_id');
  if (!sessionId || !/^cs_(?:test|live)_[a-z\d]{1,240}$/i.test(sessionId)) {
    return new NextResponse(null, { status: 404, headers });
  }
  try {
    const shop = slug === undefined ? getLegacyShop() : await findShopBySlug(slug);
    if (!shop) return new NextResponse(null, { status: 404, headers });

    const response = await fetch(`${shop.apiUrl}/checkout/status?session_id=${encodeURIComponent(sessionId)}`, { cache: 'no-store' });
    if (!response.ok) return new NextResponse(null, { status: response.status, headers });
    const data = await response.json();
    if (!['paid', 'pending', 'closed'].includes(data.status)) return new NextResponse(null, { status: 502, headers });
    return NextResponse.json({ status: data.status }, { headers });
  } catch {
    return new NextResponse(null, { status: 502, headers });
  }
}
