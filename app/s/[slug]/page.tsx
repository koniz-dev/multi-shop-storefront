import StorefrontHome from '@/components/storefront-home';
import { requireShop } from '@/lib/shop';

export default async function ShopHomePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <StorefrontHome shop={await requireShop(slug)} />;
}
