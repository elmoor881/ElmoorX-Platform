import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ServiceDetailsClient from "@/app/services/[slug]/ServiceDetailsClient";
import type { Service } from "@/lib/types";

const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:4000";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://elmoorx-web.onrender.com";

const CAT_LABEL: Record<string, string> = {
  mobile: "تطبيقات موبايل",
  web: "تطوير ويب",
  design: "تصميم واجهات",
  backend: "بنية خوادم",
};

async function fetchServices(): Promise<Service[]> {
  try {
    const res = await fetch(`${BACKEND}/api/services`, { cache: "no-store" });
    if (!res.ok) return [];
    const j = (await res.json()) as { services?: Service[] };
    return j.services || [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const services = await fetchServices();
  const s = services.find((x) => x.slug === slug);
  if (!s) return { title: "الخدمة غير موجودة" };
  const cat = CAT_LABEL[s.category] || "خدمة برمجية";
  return {
    title: `${s.name} — ${cat} بأسعار مصرية`,
    description: `${s.description} التسليم خلال ${s.delivery_days} يوم — اطلبها الآن من ElmoorX.`,
    openGraph: {
      title: `${s.name} | ElmoorX`,
      description: s.description,
      type: "website",
    },
  };
}

export default async function ServiceDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const services = await fetchServices();
  const service = services.find((x) => x.slug === slug);
  if (!service) notFound();

  // related: same category first, then popular others, never the service itself
  const related = [
    ...services.filter((s) => s.id !== service.id && s.category === service.category),
    ...services.filter((s) => s.id !== service.id && s.category !== service.category && s.popular),
  ].slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    serviceType: CAT_LABEL[service.category] || "خدمة برمجية",
    provider: { "@type": "Organization", name: "ElmoorX", url: SITE_URL },
    areaServed: { "@type": "Country", name: "Egypt" },
    offers: {
      "@type": "Offer",
      price: service.price_egp,
      priceCurrency: "EGP",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "الخدمات", href: "/services" },
              { label: service.name },
            ]}
          />
          <ServiceDetailsClient service={service} related={related} />
        </div>
      </main>
      <Footer />
    </>
  );
}
