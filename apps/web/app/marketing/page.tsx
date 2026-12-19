"use client";

import { useState, type FormEvent } from "react";
import { Megaphone, BarChart3, Camera, Clapperboard, PenTool, Search, Send, CheckCircle2, Share2, Globe, Mail, Music2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ReadingProgress from "@/components/ui/ReadingProgress";
import TechSpinner from "@/components/ui/TechSpinner";
import { useToast } from "@/components/ui/Toast";

const SERVICES = [
  { icon: Megaphone, title: "إدارة الحملات الإعلانية", desc: "تخطيط وتشغيل حملات فيسبوك وإنستجرام وجوجل وتيك توك باستهداف دقيق للسوق المصري، مع تقارير أسبوعية ولوحة لحظية داخل المنصة." },
  { icon: Camera, title: "الإنتاج الإعلامي", desc: "تصوير احترافي للمنتجات والمشاريع، فيديوهات إعلانية قصيرة، وموشن جرافيك عربي يشرح فكرتك في أقل من دقيقة." },
  { icon: PenTool, title: "المحتوى والهوية", desc: "كتابة نصوص تسويقية عربية عالية التحويل، تصميم هوية بصرية كاملة، وإدارة صفحات التواصل الاجتماعي باسم علامتك." },
  { icon: Search, title: "SEO للسوق المصري", desc: "تحسين محركات البحث بالعربية: بحث كلمات مفتاحية مصرية، خريطة موقع، بيانات منظمة، وصفحات هبوط عالية التحويل." },
  { icon: BarChart3, title: "تحليلات وقياس", desc: "ربط Google Analytics و Meta Pixel مع لوحة ElmoorX لتتابع الوصول والنقرات والعملاء المحتملين لحظة بلحظة." },
  { icon: Clapperboard, title: "حملات المؤثرين", desc: "اختيار المؤثرين المناسبين لمجالك وميزانيتك، وإدارة الاتفاقات وإنتاج المحتوى المشترك وقياس النتائج." },
];

const CHANNELS = [
  { icon: Share2, label: "Facebook" },
  { icon: Camera, label: "Instagram" },
  { icon: Globe, label: "Google Ads" },
  { icon: Music2, label: "TikTok" },
  { icon: Mail, label: "Email" },
];

export default function MarketingPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "إدارة الحملات الإعلانية", message: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر الإرسال");
      setDone(true);
      toast.success("وصلنا طلبك بنجاح", "سيتواصل فريق التسويق معك خلال 24 ساعة لمناقشة خطة مشروعك");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "تعذر الإرسال";
      setError(msg);
      toast.error("تعذر إرسال الطلب", msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ReadingProgress />
      <Navbar />
      <main className="pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* hero */}
          <div className="max-w-3xl text-center mx-auto">
            <span className="chip !text-secondary !border-[color-mix(in_srgb,var(--secondary)_35%,transparent)] !bg-[var(--secondary-soft)] mb-4">
              <Megaphone size={13} /> جهاز التسويق والميديا في ElmoorX
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-content leading-[1.35]">
              تسويق يقود <span className="text-gradient">لعملاء حقيقيين</span> وليس إعجابات
            </h1>
            <p className="mt-5 text-muted leading-8 text-lg">
              فريق تسويق وميديا كامل داخل منصتك: يخطط، ينتج، يشغّل، ويقيس — وكل النتائج تظهر في لوحة التحكم لحظياً
              بالجنيه المصري.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {CHANNELS.map((c) => (
                <span key={c.label} className="chip !py-2 !px-4">
                  <c.icon size={15} className="text-secondary" />
                  {c.label}
                </span>
              ))}
            </div>
          </div>

          {/* services */}
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title} delay={i * 60}>
                <div className="glass card-hover p-6 h-full">
                  <span className="grid place-items-center w-11 h-11 rounded-2xl bg-[var(--secondary-soft)] text-secondary border border-[color-mix(in_srgb,var(--secondary)_25%,transparent)]">
                    <s.icon size={20} />
                  </span>
                  <h3 className="mt-5 font-extrabold text-content text-[16px]">{s.title}</h3>
                  <p className="mt-2 text-[13px] text-muted leading-7">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* how campaigns run */}
          <Reveal className="mt-16">
            <div className="glass-strong p-8 grid md:grid-cols-3 gap-6 text-[13.5px]">
              {[
                { n: "1", t: "استكشاف الجمهور", d: "نحدد شريحة جمهورك في مصر: الاهتمامات، السلوك، الميزانية المثالية لكل إعلان." },
                { n: "2", t: "إنتاج وتشغيل", d: "محتوى إعلاني عربي احترافي ثم تشغيل A/B على أكثر من قناة مع توزيع الميزانية تلقائياً." },
                { n: "3", t: "قياس وتحسين", d: "متابعة لحظية للتكلفة لكل عميل محتمل (CPL) وإيقاف ما لا يجيب وتضخيم ما يجيب." },
              ].map((x) => (
                <div key={x.n} className="flex gap-4">
                  <span
                    className="grid place-items-center w-10 h-10 rounded-2xl text-white font-black text-lg shrink-0"
                    style={{ background: "linear-gradient(135deg, var(--primary), var(--secondary))" }}
                  >
                    {x.n}
                  </span>
                  <div>
                    <h4 className="font-extrabold text-content">{x.t}</h4>
                    <p className="mt-1.5 text-muted leading-7">{x.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* lead form */}
          <div className="mt-16 grid lg:grid-cols-2 gap-10 items-center">
            <Reveal>
              <h2 className="text-3xl font-black text-content leading-[1.4]">
                احصل على <span className="text-gradient">خطة تسويق مجانية</span> لمشروعك
              </h2>
              <p className="mt-4 text-muted leading-8">
                اترك بياناتك وسيقوم جهاز التسويق في ElmoorX بدراسة نشاطك التجاري وإرسال خطة مبدئية بقنوات وميزانية
                مقترحة بالجنيه المصري — خلال 24 ساعة.
              </p>
              <ul className="mt-6 space-y-3 text-[14px] text-muted">
                <li className="flex gap-2.5"><CheckCircle2 size={17} className="text-success shrink-0 mt-0.5" /> دراسة نشاطك ومنافسيك في السوق المصري</li>
                <li className="flex gap-2.5"><CheckCircle2 size={17} className="text-success shrink-0 mt-0.5" /> اقتراح القنوات الأنسب وميزانية بداية واقعية</li>
                <li className="flex gap-2.5"><CheckCircle2 size={17} className="text-success shrink-0 mt-0.5" /> عرض خاص لأول حملة تعاقد عليها</li>
              </ul>
            </Reveal>

            <Reveal delay={120}>
              <form onSubmit={onSubmit} className="glass-strong p-7 space-y-4">
                {done ? (
                  <div className="text-center py-8 space-y-3">
                    <CheckCircle2 size={44} className="mx-auto text-success" />
                    <h3 className="text-xl font-black text-content">وصلنا طلبك!</h3>
                    <p className="text-[13px] text-muted">سيتواصل فريق التسويق معك خلال 24 ساعة لمناقشة خطة مشروعك.</p>
                  </div>
                ) : (
                  <>
                    <h3 className="font-black text-content text-lg">اطلب خطتك المجانية</h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input required className="input" placeholder="الاسم" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                      <input dir="ltr" type="email" required className="input text-start" placeholder="البريد الإلكتروني" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input dir="ltr" className="input text-start" placeholder="الهاتف / واتساب" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      <select className="input" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
                        {SERVICES.map((s) => (
                          <option key={s.title} value={s.title} className="bg-elevated">{s.title}</option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      className="input resize-none"
                      placeholder="احكِ لنا عن مشروعك: النشاط، الميزانية المتوقعة، هدفك..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                    {error && <div className="rounded-xl bg-[var(--danger-soft)] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] px-4 py-3 text-[13px] text-danger">{error}</div>}
                    <button type="submit" disabled={busy} className="btn btn-primary w-full !py-3.5">
                      {busy ? <TechSpinner size={17} /> : <Send size={16} />}
                      {busy ? "جاري الإرسال..." : "أرسل الطلب"}
                    </button>
                  </>
                )}
              </form>
            </Reveal>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
