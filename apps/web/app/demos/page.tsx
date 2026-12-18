import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DemosClient from "@/app/demos/DemosClient";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "النسخ التجريبية — جرّب الأنظمة قبل الاستئجار",
  description:
    "نسخ تجريبية حية من أنظمة ElmoorX: مطاعم، عيادات، متاجر، صالات رياضية، مدارس وفنادق — جرّب واجهة كل نظام قبل الاستئجار مباشرة.",
};

export default function DemosPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "النسخ التجريبية" }]} />
          <div className="max-w-2xl mt-5">
            <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-4">
              <FlaskConical size={13} /> تجارب حية
            </span>
            <h1 className="text-4xl font-black text-content leading-[1.35]">
              جرّب قبل أن <span className="text-gradient">تستأجر</span>
            </h1>
            <p className="mt-4 text-muted leading-8">
              كل نسخة تجريبية تعمل بنفس واجهات النظام الكامل وتُدار جلستها من هذه الصفحة: حالة التشغيل، الخمول،
              وإعادة التشغيل — بدون تسجيل أو التزام.
            </p>
          </div>

          <DemosClient />
        </div>
      </main>
      <Footer />
    </>
  );
}
