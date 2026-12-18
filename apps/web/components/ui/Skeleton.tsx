export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}

export function SkeletonCard() {
  return (
    <div className="card p-6 space-y-4" aria-hidden>
      <div className="flex items-center justify-between">
        <Skeleton className="h-11 w-11 !rounded-2xl" />
        <Skeleton className="h-6 w-20 !rounded-full" />
      </div>
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-5/6" />
      <Skeleton className="h-9 w-28 !rounded-xl" />
    </div>
  );
}
