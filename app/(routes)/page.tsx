import StorefrontHome from '@/components/storefront-home';
import { requireShop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  return <StorefrontHome shop={await requireShop()} />;
}
