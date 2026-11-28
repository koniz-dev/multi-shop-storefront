import type { Shop } from '@/lib/shop';
import Container from '@/components/ui/container';

import getBillboard from '@/actions/get-billboard';
import Billboard from '@/components/ui/billboard';

import getProducts from '@/actions/get-products';
import ProductList from '@/components/product-list';

export default async function StorefrontHome({ shop }: { shop: Shop }) {
  const [billboard, products] = await Promise.all([
    shop.billboardId ? getBillboard(shop, shop.billboardId) : null,
    getProducts(shop, { isFeatured: true }),
  ]);
  return (
    <Container>
      <div className="space-y-10 pb-10">
        {billboard && <Billboard data={billboard} />}
        <div className="flex flex-col gap-y-8 px-4 sm:px-6 lg:px-8">
          <ProductList title="Featured Products" items={products} />
        </div>
      </div>
    </Container>
  );
}
