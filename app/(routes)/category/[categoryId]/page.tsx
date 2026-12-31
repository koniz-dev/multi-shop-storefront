import StorefrontCategory from '@/components/storefront-category';
import { categoryMetadata } from '@/lib/metadata';
import { getLegacyShop, requireShop } from '@/lib/shop';

export async function generateMetadata({ params }: { params: Promise<{ categoryId: string }> }) {
  return categoryMetadata(getLegacyShop(), (await params).categoryId);
}

export default async function CategoryPage({ params, searchParams }: {
  params: Promise<{ categoryId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { categoryId } = await params;
  return <StorefrontCategory shop={await requireShop()} categoryId={categoryId} query={await searchParams} />;
}
