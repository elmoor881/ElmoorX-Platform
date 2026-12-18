import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/landing/Hero";
import ServicesGrid from "@/components/landing/ServicesGrid";
import FeaturedProjects from "@/components/landing/FeaturedProjects";
import RentPreview from "@/components/landing/RentPreview";
import DemoPreview from "@/components/landing/DemoPreview";
import WhyUs from "@/components/landing/WhyUs";
import MarketingSection from "@/components/landing/MarketingSection";
import Process from "@/components/landing/Process";
import StatsBand from "@/components/landing/StatsBand";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import CTABand from "@/components/landing/CTABand";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://elmoorx-web.onrender.com";

const TECHS = ["Flutter", "Next.js", "React Native", "Rust", "PostgreSQL", "Docker", "Render", "WebSocket", "TypeScript", "Tailwind CSS", "PWA", "SEO"];

const TECH_ICONS: Record<string, string> = {
  Flutter: "◆",
  "Next.js": "▲",
  "React Native": "⚛",
  Rust: "⭘",
  PostgreSQL: "⬢",
  Docker: "▣",
  Render: "◉",
  WebSocket: "⚡",
  TypeScript: "TS",
  "Tailwind CSS": "≋",
  PWA: "◉",
  SEO: "◎",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ElmoorX",
  alternateName: "إلمور إكس",
  url: SITE,
  logo: `${SITE}/brand/logo-sq.png`,
  slogan: "Build • Innovate • Grow",
  description:
    "منصة مصرية لبرمجة تطبيقات الموبايل والويب بأسعار مصرية، تأجير أنظمة جاهزة، وخدمات تسويق وميديا.",
  areaServed: { "@type": "Country", name: "Egypt" },
  address: { "@type": "PostalAddress", addressCountry: "EG", addressLocality: "القاهرة الجديدة" },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+20-100-000-0000",
    contactType: "customer service",
    availableLanguage: ["Arabic", "English"],
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main>
        {/* 1. Hero — midnight stage + live pipeline terminal */}
        <Hero />

        {/* tech marquee */}
        <div className="relative border-y border-line bg-surface/50 py-3 overflow-hidden" aria-label="التقنيات">
          <div className="flex w-max animate-marquee gap-10 px-6" dir="ltr">
            {[...TECHS, ...TECHS].map((t, i) => (
              <span key={i} className="flex items-center gap-2 text-muted font-mono text-[12.5px] whitespace-nowrap">
                <span className="text-primary/70">{TECH_ICONS[t] || "●"}</span>
                {t}
              </span>
            ))}
          </div>
          <div className="absolute inset-y-0 start-0 w-24 bg-gradient-to-r from-[var(--bg)] to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 end-0 w-24 bg-gradient-to-l from-[var(--bg)] to-transparent pointer-events-none" />
        </div>

        {/* 2. programming services */}
        <ServicesGrid limit={6} />

        {/* 3. featured projects */}
        <FeaturedProjects />

        {/* 4. rentable projects */}
        <RentPreview />

        {/* 5. demo projects */}
        <DemoPreview />

        {/* 6. why ElmoorX */}
        <WhyUs />

        {/* 7. platform stats */}
        <StatsBand />

        {/* 7.5 client stories */}
        <Testimonials />

        {/* 8. how it works */}
        <Process />

        {/* marketing/media unit */}
        <MarketingSection />

        {/* 9. FAQ */}
        <FAQ />

        {/* 10. CTA + Footer */}
        <CTABand />
      </main>
      <Footer />
    </>
  );
}
