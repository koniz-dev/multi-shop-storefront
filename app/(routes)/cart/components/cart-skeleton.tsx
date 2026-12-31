import Skeleton from '@/components/ui/skeleton';

export default function CartSkeleton() {
  return (
    <div className="page-gutter min-h-[85dvh] py-8 sm:py-12" aria-busy>
      <Skeleton className="h-9 w-44" />
      <div className="mt-6 grid items-start gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="border-t">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-6 border-b py-5">
              <Skeleton className="size-24 rounded-lg sm:size-32" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-3/5" /><Skeleton className="h-4 w-2/5" /><Skeleton className="h-11 w-32" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
