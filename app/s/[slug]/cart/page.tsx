import { getTranslations } from 'next-intl/server';

import CartPage from '@/app/(routes)/cart/components/cart-page';
import { redirectToLegacy, requireShop } from '@/lib/shop';

export async function generateMetadata() {
  return { title: (await getTranslations('Cart'))('title') };
}

export default async function ShopCartPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ session_id?: string; success?: string; canceled?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const shop = await requireShop(slug);
  const isReturn = (typeof query.session_id === 'string' && /^cs_(?:test|live)_[a-z\d]{1,240}$/i.test(query.session_id))
    || query.success === '1' || query.canceled === '1';
  if (!isReturn) redirectToLegacy(shop, '/cart');

  return <CartPage legacyCartUrl={shop.legacyRedirect ? `${shop.legacyRedirect}/cart` : undefined} />;
}
