import Link from "next/link";
import Reveal from "@/components/Reveal";
import { Rocket } from "lucide-react";

export default function CTABand() {
  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="relative brand-frame">
            <div className="relative overflow-hidden glass-strong px-6 sm:px-9 py-9 text-center">
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(600px 300px at 50% 0%, var(--glow-color-primary), transparent 65%), radial-gradient(500px 260px at 85% 100%, var(--glow-color-secondary), transparent 60%)",
                }}
                aria-hidden
              />
              <div className="relative">
              <h2 className="text-[1.75rem] sm:text-[2.1rem] font-black text-content leading-snug">
                جاهز تنطلق؟ <span className="text-gradient">فريق ElmoorX بين يديك</span>
              </h2>
              <p className="mt-3 text-muted max-w-xl mx-auto leading-7.5">
                أنشئ حسابك مجاناً في دقيقة، اشحن محفظتك، واطلب أول مشروع — أو استأجر نظاماً جاهزاً وابدأ اليوم.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/register" className="btn btn-primary btn-lg !px-7">
                  <Rocket size={17} />
                  أنشئ حسابك مجاناً
                </Link>
                <Link href="/rent" className="btn btn-ghost btn-lg !px-7">
                  تصفح الأنظمة للإيجار
                </Link>
              </div>
            </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}