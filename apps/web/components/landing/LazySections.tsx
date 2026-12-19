"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

/* Below-the-fold landing sections load lazily — their code chunks stream in
 * only when the user scrolls near them. Each has a matching glass skeleton
 * so the layout never jumps. (Above-the-fold sections stay eager.) */

const RentPreview = dynamic(() => import("./RentPreview"), {
  loading: () => <SectionSkeleton cards={3} />,
});
const DemoPreview = dynamic(() => import("./DemoPreview"), {
  loading: () => <SectionSkeleton cards={3} />,
});
const WhyUs = dynamic(() => import("./WhyUs"), {
  loading: () => <SectionSkeleton cards={4} />,
});
const StatsBand = dynamic(() => import("./StatsBand"), {
  loading: () => (
    <div className="glass-strong brand-frame px-6 sm:px-9 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="text-center">
          <Skeleton className="h-10 w-24 mx-auto" />
          <Skeleton className="h-4 w-28 mx-auto mt-3" />
        </div>
      ))}
    </div>
  ),
});
const Testimonials = dynamic(() => import("./Testimonials"), {
  loading: () => <SectionSkeleton cards={3} />,
});
const Process = dynamic(() => import("./Process"), {
  loading: () => <SectionSkeleton cards={4} />,
});
const MarketingSection = dynamic(() => import("./MarketingSection"), {
  loading: () => <SectionSkeleton cards={2} />,
});
const FAQ = dynamic(() => import("./FAQ"), {
  loading: () => (
    <div className="max-w-3xl mx-auto space-y-2.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-16 w-full !rounded-2xl" />
      ))}
    </div>
  ),
});
const CTABand = dynamic(() => import("./CTABand"), {
  loading: () => <Skeleton className="h-64 w-full !rounded-3xl" />,
});

function SectionSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="max-w-xl">
        <Skeleton className="h-8 w-36 !rounded-full" />
        <Skeleton className="mt-6 h-10 w-[80%]" />
        <Skeleton className="mt-2.5 h-10 w-[45%]" />
      </div>
      <div className={`mt-10 grid gap-6 ${cards >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-11 w-11 !rounded-2xl" />
              <Skeleton className="h-5 w-2/3" />
            </div>
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-9 w-28 !rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Lazy landing bundle — every section here is code-split and streamed on
 *  demand, keeping the initial bundle tiny (intensive compression). */
export default function LazySections() {
  return (
    <>
      <RentPreview />
      <DemoPreview />
      <WhyUs />
      <StatsBand />
      <Testimonials />
      <Process />
      <MarketingSection />
      <FAQ />
      <CTABand />
    </>
  );
}
