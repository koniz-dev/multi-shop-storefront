import ProductGridSkeleton from '@/components/product/product-grid-skeleton';
import Skeleton from '@/components/ui/skeleton';

const Loading = () => (
  <div className="page-gutter py-8 sm:py-12" aria-busy>
    <Skeleton className="h-9 w-64" />
    <Skeleton className="mt-5 h-11 max-w-xl" />
    <div className="mt-6 grid gap-x-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <Skeleton className="hidden h-80 lg:block" />
      <div>
        <Skeleton className="h-11" />
        <ProductGridSkeleton count={6} className="grid grid-cols-2 gap-x-4 gap-y-8 pt-6 sm:grid-cols-3 sm:gap-x-6" />
      </div>
    </div>
  </div>
);

export default Loading;
