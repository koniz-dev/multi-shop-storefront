import StorefrontSearch, { searchMetadata, type SearchQuery } from '@/components/storefront-search';
import { requireShop } from '@/lib/shop';

interface Props { searchParams: Promise<SearchQuery> }

export async function generateMetadata({ searchParams }: Props) {
  return searchMetadata(await searchParams);
}

export default async function LegacySearchPage({ searchParams }: Props) {
  return <StorefrontSearch shop={await requireShop()} query={await searchParams} />;
}
