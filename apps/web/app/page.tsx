import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/landing/Hero";
import ServicesGrid from "@/components/landing/ServicesGrid";
import FeaturedProjects from "@/components/landing/FeaturedProjects";
import LazySections from "@/components/landing/LazySections";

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
        {/* 1. Hero — midnight brand stage + live presence chips */}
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

        {/* 4-10. below-the-fold — lazy chunks with skeleton fallbacks */}
        <LazySections />
      </main>
      <Footer />
    </>
  );
}
