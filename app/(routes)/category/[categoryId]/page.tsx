import StorefrontCategory from '@/components/storefront-category';
import { requireShop } from '@/lib/shop';

export default async function CategoryPage({ params }: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  return <StorefrontCategory shop={await requireShop()} categoryId={categoryId} />;
}
