import { getTranslations } from 'next-intl/server';

import { requireShop } from '@/lib/shop';
import CartPage from './components/cart-page';

export async function generateMetadata() {
  return { title: (await getTranslations('Cart'))('title') };
}

export default async function LegacyCartPage() {
  await requireShop();
  return <CartPage />;
}
