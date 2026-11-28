import { notFound } from 'next/navigation';
import type { Shop } from '@/lib/shop';
import Container from '@/components/ui/container';
import Billboard from '@/components/ui/billboard';
import NoResults from '@/components/ui/no-results';

import getCategory from '@/actions/get-category';
import getProducts from '@/actions/get-products';

import ProductCard from '@/components/ui/product-card';

export default async function StorefrontCategory({ shop, categoryId }: { shop: Shop; categoryId: string }) {
  if (!/^[a-f\d]{24}$/i.test(categoryId)) notFound();
  const [category, products] = await Promise.all([
    getCategory(shop, categoryId),
    getProducts(shop, { categoryId }),
  ]);
  if (!category) notFound();

  return (
    <div className="bg-white">
      <Container>
        {category.billboard && <Billboard data={category.billboard} />}

        <div className="flex flex-col gap-y-8 px-4 pb-8 sm:px-6 lg:px-8">
          <div className="space-y-4">
            {products.length === 0 && <NoResults />}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((item) => (
                <ProductCard key={item.id} data={item} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
