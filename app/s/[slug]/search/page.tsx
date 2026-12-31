import StorefrontSearch, { searchMetadata, type SearchQuery } from '@/components/storefront-search';
import { redirectToLegacy, requireShop } from '@/lib/shop';

interface Props { params: Promise<{ slug: string }>; searchParams: Promise<SearchQuery> }

export async function generateMetadata({ searchParams }: Props) {
  return searchMetadata(await searchParams);
}

export default async function SearchPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const shop = await requireShop(slug);
  redirectToLegacy(shop, '/search');
  return <StorefrontSearch shop={shop} query={query} />;
}
