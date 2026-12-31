import Landing from '@/components/landing';
import StorefrontHome from '@/components/storefront-home';
import StorefrontLayout from '@/components/storefront-layout';
import { shopMetadata } from '@/lib/metadata';
import { getLegacyShop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export function generateMetadata() {
  return shopMetadata(getLegacyShop());
}

/** A deployment with one configured shop opens it here. Otherwise shops live under /s/<slug>. */
export default function RootPage() {
  const shop = getLegacyShop();
  if (!shop) return <Landing />;
  return <StorefrontLayout shop={shop}><StorefrontHome shop={shop} /></StorefrontLayout>;
}
