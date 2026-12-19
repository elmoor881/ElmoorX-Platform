import Navbar from "@/components/Navbar";
import { PageHeaderSkeleton, GridSkeleton } from "@/components/ui/RouteSkeleton";

export default function ProjectsLoading() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <PageHeaderSkeleton />
          <GridSkeleton n={6} />
        </div>
      </main>
    </>
  );
}
