import StorefrontCategory from '@/components/storefront-category';
import { redirectToLegacy, requireShop } from '@/lib/shop';

export default async function CategoryPage({ params }: {
  params: Promise<{ slug: string; categoryId: string }>;
}) {
  const { slug, categoryId } = await params;
  const shop = await requireShop(slug);
  redirectToLegacy(shop, `/category/${encodeURIComponent(categoryId)}`);
  return <StorefrontCategory shop={shop} categoryId={categoryId} />;
}
