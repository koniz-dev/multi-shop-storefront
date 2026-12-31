import ProductGridSkeleton from '@/components/product/product-grid-skeleton';
import Skeleton from '@/components/ui/skeleton';

const Loading = () => (
  <div aria-busy>
    <Skeleton className="h-[58svh] rounded-none sm:h-[30rem] lg:h-[34rem]" />
    <div className="page-gutter py-10 sm:py-14"><Skeleton className="mb-5 h-8 w-56" /><ProductGridSkeleton /></div>
  </div>
);

export default Loading;
