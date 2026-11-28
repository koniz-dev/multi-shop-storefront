import StorefrontHome from '@/components/storefront-home';
import { redirectToLegacy, requireShop } from '@/lib/shop';

export default async function ShopHomePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = await requireShop(slug);
  redirectToLegacy(shop, '/');
  return <StorefrontHome shop={shop} />;
}
