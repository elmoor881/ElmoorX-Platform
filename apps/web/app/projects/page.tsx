import type { Metadata } from "next";
import { Boxes } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProjectsClient from "@/app/projects/ProjectsClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "المشاريع — أنظمة جاهزة ومشاريع برمجية",
  description:
    "استعرض مشاريع ElmoorX: أنظمة مطاعم وعيادات ومتاجر وصالات رياضية ومدارس وفنادق — جاهزة للاستئجار الشهري بالجنيه المصري أو للبناء حسب الطلب.",
};

export default function ProjectsPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "المشاريع" }]} />
          <div className="max-w-2xl mt-5">
            <span className="chip !text-primary !border-[color-mix(in_srgb,var(--primary)_35%,transparent)] !bg-[var(--primary-soft)] mb-4">
              <Boxes size={13} /> المشاريع والأنظمة
            </span>
            <h1 className="text-4xl font-black text-content leading-[1.35]">
              مشاريع جاهزة <span className="text-gradient">تعمل وتكسب من يومها الأول</span>
            </h1>
            <p className="mt-4 text-muted leading-8">
              كل مشروع صفحة تفاصيل كاملة: المميزات والتقنيات وخطط الاستئجار الفعلية والنسخة التجريبية إن توفرت —
              استأجر مباشرة من المنصة بمحفظتك.
            </p>
          </div>

          <ProjectsClient />
        </div>
      </main>
      <Footer />
    </>
  );
}
