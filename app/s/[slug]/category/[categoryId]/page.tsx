import StorefrontCategory from '@/components/storefront-category';
import { categoryMetadata } from '@/lib/metadata';
import { findShopBySlug, redirectToLegacy, requireShop } from '@/lib/shop';

export async function generateMetadata({ params }: { params: Promise<{ slug: string; categoryId: string }> }) {
  const { slug, categoryId } = await params;
  return categoryMetadata(await findShopBySlug(slug), categoryId);
}

export default async function CategoryPage({ params, searchParams }: {
  params: Promise<{ slug: string; categoryId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug, categoryId } = await params;
  const shop = await requireShop(slug);
  redirectToLegacy(shop, `/category/${encodeURIComponent(categoryId)}`);
  return <StorefrontCategory shop={shop} categoryId={categoryId} query={await searchParams} />;
}
