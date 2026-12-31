import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import getProduct from '@/actions/get-product';
import getCatalog from '@/actions/get-catalog';
import Breadcrumb from '@/components/breadcrumb';
import ProductDetail from '@/components/product/product-detail';
import ProductGrid from '@/components/product/product-grid';
import { listedVariants } from '@/lib/catalog';
import type { Shop } from '@/lib/shop';

export default async function StorefrontProduct({ shop, productId, variantId }: {
  shop: Shop;
  productId: string;
  variantId?: string | string[];
}) {
  if (!/^[a-f\d]{24}$/i.test(productId)) notFound();
  const product = await getProduct(shop, productId);
  if (!product || !listedVariants(product.variants).length || (shop.slug && product.status !== 'active')) notFound();

  const [t, tc, related] = await Promise.all([
    getTranslations('Product'),
    getTranslations('Common'),
    product.category
      ? getCatalog(shop, [['categoryId', product.category.id], ['exclude', product.id], ['limit', '4']]).then(({ products }) => products)
      : [],
  ]);
  const basePath = shop.slug ? `/s/${shop.slug}` : '';

  return (
    <div className="page-gutter pb-14">
      <Breadcrumb items={[
        { label: tc('home'), href: basePath || '/' },
        ...(product.category ? [{ label: product.category.name, href: `${basePath}/category/${product.category.id}` }] : []),
        { label: product.name },
      ]} />
      <ProductDetail key={product.id} product={{
        productId: product.id,
        name: product.name,
        description: product.description,
        variants: product.variants,
        selectedVariantId: typeof variantId === 'string' ? variantId : '',
      }} />
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-14 border-t pt-10">
          <h2 id="related-title" className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">{t('related')}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
