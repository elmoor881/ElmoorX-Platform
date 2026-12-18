"use client";

import { useMemo, useState } from "react";
import {
  MonitorPlay, PlayCircle, KeyRound, ShieldCheck, CheckCircle2, Timer,
  Activity, Copy, Banknote, Boxes, Layers,
} from "lucide-react";
import Link from "next/link";
import { egp } from "@/lib/api";
import type { RentProject } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import CopyButton from "@/components/ui/CopyButton";
import { RentIcon, accentFor } from "@/components/ui/icons";
import RentModal from "@/components/rent/RentModal";
import Reveal from "@/components/Reveal";

const PLANS = [1, 3, 6, 12];

export default function ProjectDetailsClient({ initial }: { initial: RentProject }) {
  const [project] = useState<RentProject>(initial);
  const [months, setMonths] = useState(3);
  const [rentOpen, setRentOpen] = useState(false);
  const [shot, setShot] = useState(0);

  const [c1, c2] = accentFor(project.id);
  const techs = useMemo(() => project.tech.split("+").map((t) => t.trim()).filter(Boolean), [project.tech]);
  const hasDemo = Boolean(project.demo_url);
  const rentTotal = project.monthly_price_egp * months + project.deposit_egp;

  // visual gallery panels — presentation of the project identity (no fake screenshots)
  const gallery = [
    { label: "واجهة النظام", icon: <Boxes size={22} /> },
    { label: "لوحة التحكم", icon: <Layers size={22} /> },
    { label: "تقارير وتحليلات", icon: <Activity size={22} /> },
  ];

  return (
    <div className="mt-6 grid lg:grid-cols-[1fr_380px] gap-8 items-start">
      {/* main column */}
      <div className="space-y-6">
        {/* cover / gallery */}
        <Reveal>
          <div className="card overflow-hidden">
            <div
              className="relative h-64 sm:h-72 grid place-items-center"
              style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 17%, transparent), color-mix(in srgb, ${c2} 11%, transparent)), var(--elevated)` }}
            >
              <div className="absolute inset-0 grid-bg opacity-60" />
              <span
                className="relative grid place-items-center w-20 h-20 rounded-3xl border transition-transform duration-500"
                style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${c1} 20%, transparent), color-mix(in srgb, ${c2} 13%, transparent))`, borderColor: `color-mix(in srgb, ${c1} 33%, transparent)`, color: c1, boxShadow: `0 16px 40px -14px color-mix(in srgb, ${c1} 47%, transparent)` }}
              >
                <RentIcon icon={project.icon} size={36} />
              </span>
              <div className="absolute top-4 start-4 flex gap-2">
                <Badge tone="primary">{project.category}</Badge>
                {project.active ? <Badge tone="success" dot>متاح للاستئجار</Badge> : <Badge tone="warning">موقوف مؤقتاً</Badge>}
              </div>
            </div>
            {/* gallery switcher */}
            <div className="grid grid-cols-3 divide-x divide-x-reverse divide-line border-t border-line">
              {gallery.map((g, i) => (
                <button
                  key={g.label}
                  onClick={() => setShot(i)}
                  className={`flex items-center justify-center gap-2 py-3 text-[12px] font-bold transition-colors ${
                    shot === i ? "text-primary bg-[var(--primary-soft)]" : "text-muted hover:text-content"
                  }`}
                >
                  {g.icon}
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {/* description */}
        <Reveal>
          <div className="card p-6">
            <h2 className="text-lg font-black text-content mb-3">وصف المشروع</h2>
            <p className="text-[14.5px] text-muted leading-9">{project.description}</p>

            <h3 className="mt-6 mb-3 font-extrabold text-content text-[15px]">ما يميز هذا النظام</h3>
            <ul className="grid sm:grid-cols-2 gap-2.5">
              {[
                { icon: <CheckCircle2 size={15} className="text-success" />, text: "جاهز للاستخدام فوراً مع علامتك التجارية" },
                { icon: <ShieldCheck size={15} className="text-success" />, text: `تأمين مسترد بالكامل (${egp(project.deposit_egp)})` },
                { icon: <Timer size={15} className="text-primary" />, text: "تفعيل خلال أيام مع بيانات دخول تجريبية" },
                { icon: <Activity size={15} className="text-primary" />, text: "دعم فني لحظي داخل المنصة طوال فترة الإيجار" },
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[13.5px] text-muted bg-elevated border border-line rounded-xl px-3.5 py-2.5">
                  {f.icon}
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* tech */}
        <Reveal>
          <div className="card p-6">
            <h2 className="text-lg font-black text-content mb-4">التقنيات المستخدمة</h2>
            <div className="flex flex-wrap gap-2" dir="ltr">
              {techs.map((t) => (
                <span key={t} className="chip !py-1.5 !px-3.5 font-mono !text-[12px]">{t}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* rental sidebar */}
      <Reveal delay={120}>
        <aside className="card-elevated p-6 space-y-5 lg:sticky lg:top-24">
          <div>
            <div className="text-[12px] text-muted font-bold">خطط الاستئجار الفعلية</div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {PLANS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMonths(m)}
                  className={`rounded-xl py-2.5 text-center border transition-all ${
                    months === m
                      ? "border-[color-mix(in_srgb,var(--primary)_55%,transparent)] bg-[var(--primary-soft)] text-primary"
                      : "border-line text-muted hover:border-line-strong"
                  }`}
                >
                  <span className="block font-black text-[15px] tnum">{m}</span>
                  <span className="block text-[10px]">{m === 1 ? "شهر" : "أشهر"}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface border border-line divide-y divide-line/70 text-[13px]">
            <div className="flex justify-between px-4 py-3 text-muted">
              <span>الإيجار الشهري</span>
              <b className="text-content tnum">{egp(project.monthly_price_egp)}</b>
            </div>
            <div className="flex justify-between px-4 py-3 text-muted">
              <span>{months} × {egp(project.monthly_price_egp)}</span>
              <span className="tnum">{egp(project.monthly_price_egp * months)}</span>
            </div>
            <div className="flex justify-between px-4 py-3 text-muted">
              <span className="flex items-center gap-1.5">تأمين مسترد <ShieldCheck size={13} className="text-success" /></span>
              <span className="tnum">{egp(project.deposit_egp)}</span>
            </div>
            <div className="flex justify-between px-4 py-3 font-black text-content">
              <span>الإجمالي</span>
              <span className="text-gradient tnum text-base">{egp(rentTotal)}</span>
            </div>
          </div>

          <button onClick={() => setRentOpen(true)} className="btn btn-primary w-full !py-3.5">
            <KeyRound size={17} />
            استأجر المشروع الآن
          </button>

          {hasDemo ? (
            <Link href={`/demos/${project.id}`} className="btn btn-secondary w-full !py-3.5">
              <PlayCircle size={17} />
              تجربة النسخة التجريبية
            </Link>
          ) : (
            <div className="flex items-center justify-center gap-2 w-full rounded-xl border border-line px-4 py-3 text-[13px] text-faint">
              <MonitorPlay size={15} />
              النسخة التجريبية قيد التجهيز
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
            <span className="text-[11.5px] text-faint flex items-center gap-1.5">
              <Copy size={12} />
              رابط المشروع
            </span>
            <CopyButton
              value={typeof window !== "undefined" ? window.location.href : `/projects/${project.id}`}
              label="نسخ الرابط"
              compact
            />
          </div>

          <div className="flex items-center gap-2 text-[11.5px] text-faint">
            <Banknote size={13} className="text-success" />
            الدفع من محفظة المنصة — بدون عمولات خارجية
          </div>
        </aside>
      </Reveal>

      {rentOpen && <RentModal project={project} onClose={() => setRentOpen(false)} />}
    </div>
  );
}
