import StorefrontCategory from '@/components/storefront-category';
import { requireShop } from '@/lib/shop';

export default async function CategoryPage({ params }: {
  params: Promise<{ slug: string; categoryId: string }>;
}) {
  const { slug, categoryId } = await params;
  return <StorefrontCategory shop={await requireShop(slug)} categoryId={categoryId} />;
}
