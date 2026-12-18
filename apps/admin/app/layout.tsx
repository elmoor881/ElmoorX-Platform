import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AdminProvider } from "@/lib/auth";
import { ThemeProvider, themeInitScript } from "@/lib/theme";
import BackToTop from "@/components/BackToTop";

// ElmoorX design-kit typography (identity v5, same as the user platform):
// Arabic → IBM Plex Sans Arabic, English/Latin → Inter.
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

const display = Inter({
  subsets: ["latin"],
  variable: "--font-display-x",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-x",
});

export const metadata: Metadata = {
  title: {
    default: "ElmoorX Admin — لوحة التحكم الشاملة",
    template: "%s | ElmoorX Admin",
  },
  description: "لوحة تحكم ElmoorX الشاملة: إدارة المستخدمين والطلبات والتسويق والتحكم الكامل في Render.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#04060E" },
    { media: "(prefers-color-scheme: light)", color: "#EEF4FB" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${arabic.variable} ${latin.variable} ${display.variable} ${mono.variable} antialiased`}
      >
        <ThemeProvider>
          <AdminProvider>{children}</AdminProvider>
        </ThemeProvider>
        <BackToTop />
      </body>
    </html>
  );
}
