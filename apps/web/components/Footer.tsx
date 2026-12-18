import Link from "next/link";
import { Emblem, Wordmark } from "./Logo";
import { Mail, MessageCircle, PhoneCall, MapPin, Code2 } from "lucide-react";

const COLS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "المنصة",
    links: [
      { href: "/services", label: "خدمات البرمجة" },
      { href: "/projects", label: "المشاريع الجاهزة" },
      { href: "/rent", label: "تأجير الأنظمة" },
      { href: "/demos", label: "النسخ التجريبية" },
    ],
  },
  {
    title: "الشركة",
    links: [
      { href: "/marketing", label: "التسويق والميديا" },
      { href: "/#process", label: "منهجية العمل" },
      { href: "/#faq", label: "الأسئلة الشائعة" },
      { href: "/#contact", label: "تواصل معنا" },
    ],
  },
  {
    title: "الحساب",
    links: [
      { href: "/login", label: "تسجيل الدخول" },
      { href: "/register", label: "إنشاء حساب" },
      { href: "/dashboard", label: "لوحة التحكم" },
      { href: "/dashboard/wallet", label: "المحفظة" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line overflow-hidden" id="contact">
      {/* top glow line */}
      <div
        aria-hidden
        className="absolute top-0 inset-x-0 h-px bg-gradient-to-l from-transparent via-[rgba(56,189,248,0.6)] to-transparent"
      />
      <div className="absolute inset-0 dots-bg opacity-40 pointer-events-none" aria-hidden />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-8 relative">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-6">
          {/* brand */}
          <div className="max-w-sm">
            <span className="inline-flex items-center gap-2.5">
              <Emblem size={34} />
              <Wordmark size={24} />
            </span>
            <p className="mt-4 text-[13.5px] text-muted leading-7">
              شريكك الموثوق في الخدمات البرمجية — نحوّل فكرتك إلى تطبيق أو نظام احترافي
              بأسعار مصرية بالجنيه، تسليم سريع، ودعم مستمر بعد الإطلاق.
            </p>
            <p className="mt-4 text-[11px] tagline-track text-faint font-semibold uppercase" dir="ltr">
              Build • Innovate • Grow
            </p>

            <div className="mt-5 flex items-center gap-2 flex-wrap">
              <a href="mailto:info@elmoorx.eg" className="chip hover:text-primary hover:border-line-strong transition-colors">
                <Mail size={13} />
                info@elmoorx.eg
              </a>
              <a href="tel:+201000000001" className="chip hover:text-primary hover:border-line-strong transition-colors" dir="ltr">
                <PhoneCall size={13} />
                +20 100 000 0001
              </a>
            </div>
          </div>

          {/* link columns */}
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="flex items-center gap-2 text-[12.5px] font-black text-content tracking-wide">
                <Code2 size={14} className="text-secondary" />
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="text-[13px] text-muted hover:text-primary transition-colors inline-flex items-center gap-1.5 group"
                    >
                      <span className="w-1 h-1 rounded-full bg-current opacity-40 group-hover:opacity-100 group-hover:bg-primary transition-all" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flourish my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-faint">
          <p>
            © {new Date().getFullYear()} <span className="text-muted font-bold">ElmoorX</span> — جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} />
              مصر — نخدم كل المحافظات
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <MessageCircle size={13} />
              دعم فني بالعربية
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
