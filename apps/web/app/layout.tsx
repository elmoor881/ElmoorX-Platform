import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider, themeInitScript } from "@/lib/theme";
import { ToastProvider } from "@/components/ui/Toast";
import CommandPalette from "@/components/ui/CommandPalette";
import ServiceWorker from "@/components/ServiceWorker";
import BackToTop from "@/components/BackToTop";
import Onboarding from "@/components/Onboarding";
import RouteProgress from "@/components/RouteProgress";
import { Suspense } from "react";

/* ElmoorX identity v7 typography — Arabic → IBM Plex Sans Arabic,
   Latin → Inter (the exact pair specified by the official brand kit).
   One Inter instance serves both body & display (intensive compression:
   one font file set instead of two). */
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const latin = Inter({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-x",
  weight: ["400", "500", "600"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://elmoorx-web.onrender.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ElmoorX | برمجة تطبيقات المواقع والموبايل بأسعار مصرية",
    template: "%s | ElmoorX",
  },
  description:
    "ElmoorX — شريكك الموثوق في الخدمات البرمجية. منصة مصرية متكاملة لبرمجة تطبيقات الموبايل والويب بأسعار تنافسية بالجنيه المصري، مع سوق لتأجير الأنظمة الجاهزة وجهاز تسويق وميديا يدير حملاتك.",
  keywords: [
    "برمجة تطبيقات مصر",
    "شركة برمجة مصر",
    "تطوير تطبيقات موبايل",
    "تصميم مواقع",
    "متجر الكتروني مصر",
    "استئجار نظام مطعم",
    "تأجير برمجيات",
    "ElmoorX",
    "أسعار برمجة بالجنيه المصري",
  ],
  authors: [{ name: "ElmoorX" }],
  creator: "ElmoorX",
  applicationName: "ElmoorX",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: SITE_URL,
    siteName: "ElmoorX",
    title: "ElmoorX | Build • Innovate • Grow — برمجة تطبيقات بأسعار مصرية",
    description:
      "نحوّل فكرتك إلى تطبيق أو موقع احترافي — أسعار بالجنيه المصري، تسليم سريع، وسوق لتأجير أنظمة المطاعم والعيادات والمتاجر جاهز للاستخدام فوراً.",
    images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "ElmoorX — Build • Innovate • Grow" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ElmoorX | برمجة تطبيقات بأسعار مصرية",
    description: "برمجة تطبيقات الموبايل والويب + تأجير أنظمة جاهزة + جهاز تسويق متكامل — منصة مصرية.",
    images: ["/brand/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "any" },
      { url: "/brand/icon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/brand/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#04060E" },
    { media: "(prefers-color-scheme: light)", color: "#EEF4FB" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ElmoorX",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo-sq.png`,
  slogan: "Build • Innovate • Grow",
  description: "منصة مصرية متكاملة لبرمجة تطبيقات الموبايل والويب بأسعار تنافسية، مع سوق لتأجير الأنظمة الجاهزة وخدمات تسويق رقمي.",
  areaServed: "EG",
  knowsLanguage: ["ar", "en"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body
        className={`${arabic.variable} ${latin.variable} ${mono.variable} antialiased`}
      >
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              {children}
              <Suspense fallback={null}>
                <RouteProgress />
              </Suspense>
              <CommandPalette />
              <BackToTop />
              <ServiceWorker />
              <Onboarding />
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
