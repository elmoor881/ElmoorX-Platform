import { DashboardSkeleton } from "@/components/ui/RouteSkeleton";

export default function DashboardLoading() {
  return (
    <div className="min-h-dvh">
      <div className="flex items-center justify-center pt-8 pb-2" aria-hidden>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl border-2 border-dashed border-primary/40 animate-spin-slow grid place-items-center">
            <div className="w-3.5 h-3.5 rounded-full bg-primary animate-glow" />
          </div>
        </div>
      </div>
      <DashboardSkeleton />
    </div>
  );
}
