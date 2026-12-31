import Skeleton from '@/components/ui/skeleton';
import { gridClass } from './product-grid';

export default function ProductGridSkeleton({ count = 8, className = gridClass }: { count?: number; className?: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-square rounded-lg" /><Skeleton className="mt-3 h-4 w-4/5" /><Skeleton className="mt-2 h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}
