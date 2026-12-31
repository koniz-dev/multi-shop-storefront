import Skeleton from '@/components/ui/skeleton';

const Loading = () => (
  <div className="page-gutter pb-14" aria-busy>
    <Skeleton className="my-4 h-4 w-64" />
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Skeleton className="aspect-square rounded-lg" />
      <div className="space-y-6 lg:py-2">
        <Skeleton className="h-9 w-4/5" /><Skeleton className="h-8 w-28" />
        <Skeleton className="h-11 w-52" /><Skeleton className="h-11 w-64" /><Skeleton className="h-12 sm:max-w-sm" />
      </div>
    </div>
  </div>
);

export default Loading;
