import Navbar from "@/components/Navbar";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ServiceDetailsLoading() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* hero band */}
          <div className="card overflow-hidden">
            <Skeleton className="h-44 sm:h-56 !rounded-none" />
            <div className="p-6 space-y-3">
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          </div>
          {/* body grid */}
          <div className="mt-6 grid lg:grid-cols-[1fr_340px] gap-8 items-start">
            <div className="space-y-6">
              <div className="card p-6">
                <Skeleton className="h-5 w-32 mb-4" />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-11" />
                  ))}
                </div>
              </div>
              <div className="card p-6 space-y-4">
                <Skeleton className="h-5 w-40" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            </div>
            <div className="card-elevated p-6 space-y-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
