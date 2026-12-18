import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] grid place-items-center px-4 py-24 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg" aria-hidden />
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[360px] blur-[130px] pointer-events-none"
          style={{ background: "var(--glow-primary)" }}
          aria-hidden
        />
        <div className="relative text-center max-w-md animate-rise">
          <div className="font-black text-8xl sm:text-9xl text-gradient tnum" dir="ltr">
            404
          </div>
          <h1 className="mt-4 text-2xl font-black text-content">الصفحة غير موجودة</h1>
          <p className="mt-3 text-[14px] text-muted leading-8">
            يبدو أن الرابط الذي تبحث عنه تغيّر أو لم يعد متاحاً —
            لكن كل خدماتنا وأنظمتنا الجاهزة على بُعد نقرة واحدة.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary !py-3">
              العودة للرئيسية
            </Link>
            <Link href="/services" className="btn btn-secondary !py-3">
              تصفح الخدمات
            </Link>
            <Link href="/rent" className="btn btn-ghost !py-3">
              سوق الإيجار
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
