import Navbar from "@/components/Navbar";
import { DetailSkeleton } from "@/components/ui/RouteSkeleton";

export default function ProjectLoading() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <DetailSkeleton />
        </div>
      </main>
    </>
  );
}
