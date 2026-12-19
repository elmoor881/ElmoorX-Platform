import { Skeleton } from "@/components/ui/Skeleton";

/** Branded page-header skeleton — breadcrumbs line + chip + title + sub. */
export function PageHeaderSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div className={wide ? "max-w-2xl" : "max-w-xl"}>
      <Skeleton className="h-3.5 w-40 !rounded-full" />
      <Skeleton className="mt-6 h-8 w-36 !rounded-full" />
      <Skeleton className="mt-6 h-10 w-[85%]" />
      <Skeleton className="mt-3 h-10 w-[55%]" />
      <Skeleton className="mt-5 h-4 w-full" />
      <Skeleton className="mt-2.5 h-4 w-[78%]" />
    </div>
  );
}

/** Grid of project/service cards — mirrors ProjectCard proportions. */
export function GridSkeleton({ n = 6, cols = "sm:grid-cols-2 lg:grid-cols-3" }: { n?: number; cols?: string }) {
  return (
    <div className={`mt-10 grid gap-6 ${cols}`}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="card overflow-hidden" aria-hidden>
          <div className="relative h-36">
            <Skeleton className="absolute inset-0 !rounded-none" />
            <Skeleton className="absolute top-3 start-3 h-6 w-20 !rounded-full" />
          </div>
          <div className="p-4 space-y-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <div className="flex gap-1.5 pt-1">
              <Skeleton className="h-6 w-16 !rounded-full" />
              <Skeleton className="h-6 w-12 !rounded-full" />
            </div>
            <div className="pt-3 border-t border-line flex items-end justify-between">
              <div className="space-y-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-9 w-9 !rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Detail-page skeleton — hero media + meta rows (project/demo details). */
export function DetailSkeleton() {
  return (
    <div className="mt-8 grid lg:grid-cols-5 gap-8" aria-hidden>
      <div className="lg:col-span-3 space-y-5">
        <Skeleton className="h-64 w-full !rounded-2xl" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[85%]" />
        <Skeleton className="h-4 w-[70%]" />
        <div className="grid grid-cols-3 gap-3 pt-3">
          <Skeleton className="h-20 !rounded-2xl" />
          <Skeleton className="h-20 !rounded-2xl" />
          <Skeleton className="h-20 !rounded-2xl" />
        </div>
      </div>
      <div className="lg:col-span-2 space-y-4">
        <Skeleton className="h-44 w-full !rounded-2xl" />
        <Skeleton className="h-12 w-full !rounded-xl" />
        <Skeleton className="h-12 w-full !rounded-xl" />
      </div>
    </div>
  );
}

/** Centered auth-card skeleton (login / register). */
export function AuthSkeleton() {
  return (
    <div className="w-full max-w-md space-y-5" aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 !rounded-2xl" />
        <div className="space-y-2 grow">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
      <Skeleton className="h-48 w-full !rounded-2xl" />
      <Skeleton className="h-12 w-full !rounded-xl" />
    </div>
  );
}

/** Dashboard skeleton — rail + content panels. */
export function DashboardSkeleton() {
  return (
    <div className="flex min-h-[80dvh]" aria-hidden>
      <div className="hidden lg:block w-[250px] shrink-0 p-5 space-y-3">
        <Skeleton className="h-10 w-40 !rounded-xl" />
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full !rounded-xl" />
        ))}
      </div>
      <div className="grow p-6 sm:p-8 space-y-5">
        <Skeleton className="h-8 w-56" />
        <div className="grid sm:grid-cols-3 gap-4">
          <Skeleton className="h-28 !rounded-2xl" />
          <Skeleton className="h-28 !rounded-2xl" />
          <Skeleton className="h-28 !rounded-2xl" />
        </div>
        <Skeleton className="h-64 w-full !rounded-2xl" />
      </div>
    </div>
  );
}
