import { notFound } from 'next/navigation';
import type { Shop } from '@/lib/shop';
import getProduct from '@/actions/get-product';
import getProducts from '@/actions/get-products';

import { ProductInfo } from '@/types';
import ProductClient from '@/components/product-detail';

export default async function StorefrontProduct({ shop, productId }: { shop: Shop; productId: string }) {
  if (!/^[a-f\d]{24}$/i.test(productId)) notFound();
  const product = await getProduct(shop, productId);
  if (!product || !product.variants.length || (shop.slug && product.status !== 'active')) notFound();

  const productInfo: ProductInfo = {
    productId: product.id,
    name: product.name,
    description: product.description,
    variants: product.variants,
    selectedVariantId: product.variants[0].id,
  };

  const suggestedProducts = await getProducts(shop, {
    categoryId: product.category?.id,
  });

  const relatedProducts = suggestedProducts.filter((p) => p.id !== product.id);

  return (
    <ProductClient product={productInfo} relatedProducts={relatedProducts} />
  );
}
