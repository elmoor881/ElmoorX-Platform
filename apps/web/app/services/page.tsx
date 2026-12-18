import type { Metadata } from "next";
import { ServerCog } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ServicesClient from "@/app/services/ServicesClient";

export const metadata: Metadata = {
  title: "الخدمات وأسعار البرمجة بالجنيه المصري",
  description:
    "كل خدمات ElmoorX البرمجية بأسعار مصرية واضحة: تطبيقات موبايل، متاجر إلكترونية، أنظمة إدارة، صفحات هبوط، تصميم UI/UX وخدمات API — أسعار شاملة بالجنيه المصري.",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "خدمات برمجة ElmoorX",
  itemListElement: ["تطبيقات موبايل", "متاجر إلكترونية", "أنظمة إدارة مخصصة", "صفحات هبوط", "تصميم UI/UX", "خدمات API"].map(
    (n, i) => ({ "@type": "ListItem", position: i + 1, name: n })
  ),
};

export default function ServicesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="chip !text-primary !border-[color-mix(in_srgb,var(--primary)_35%,transparent)] !bg-[var(--primary-soft)] mb-4">
              <ServerCog size={13} /> خدمات برمجة بأسعار مصرية
            </span>
            <h1 className="text-4xl font-black text-content leading-[1.35]">
              اختر الخدمة، <span className="text-gradient">اطلبها من المنصة مباشرة</span>
            </h1>
            <p className="mt-4 text-muted leading-8">
              كل خدمة تشمل التحليل والتصميم والتنفيذ والاختبار والدعم — تتابع تقدم طلبك لحظياً من لوحة تحكمك،
              والأسعار تُحدَّث مباشرة من إدارة المنصة.
            </p>
          </div>

          <ServicesClient />
        </div>
      </main>
      <Footer />
    </>
  );
}
