"use client";

import { useEffect, useState } from "react";
import { Gauge, Activity, Database, CloudCog, Users, Wifi, RefreshCw } from "lucide-react";
import { api, fmtDateTime } from "@/lib/api";
import { realtime, startRealtime } from "@/lib/realtime";
import { StatCard } from "@/components/AdminShell";
import { Card, CardHeader, CardBody, Badge, LoadingState, Button } from "@/components/ui";
import type { RenderService } from "@/lib/types";

interface HealthData {
  ok?: boolean;
  service?: string;
  db?: string;
  engine?: string;
  time?: string;
}

interface EngineStats {
  users?: number;
  guests?: number;
  alive?: boolean;
}

export default function AdminMonitoringPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [engine, setEngine] = useState<EngineStats | null>(null);
  const [services, setServices] = useState<RenderService[]>([]);
  const [presence, setPresence] = useState<{ users: number; guests: number } | null>(null);
  const [rtStatus, setRtStatus] = useState("idle");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    const jobs: Promise<void>[] = [
      api<HealthData>("/api/health").then(setHealth).catch(() => {}),
      api<EngineStats>("/api/admin/engine/stats").then(setEngine).catch(() => {}),
      api<{ services: RenderService[] }>("/api/admin/render/overview")
        .then((d) => setServices(d.services || []))
        .catch(() => {}),
    ];
    await Promise.allSettled(jobs);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    startRealtime();
    const offS = realtime.onStatus((s) => setRtStatus(s));
    const offP = realtime.onEvent((ev) => {
      if (ev.type === "presence") setPresence({ users: (ev.users as number) || 0, guests: (ev.guests as number) || 0 });
    });
    void load();
    return () => {
      offS();
      offP();
    };
  }, []);

  if (loading) {
    return <LoadingState label="جاري فحص حالة النظام..." />;
  }

  const dbDriver = health?.db || "غير معروف";
  const engineAlive = Boolean(engine?.alive);

  return (
      <div className="space-y-6 max-w-6xl">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-[13px] text-muted">فحص مباشر لمكوّنات المنصة — يعاد الفحص يدوياً أو عند وصول أحداث لحظية.</p>
          <Button variant="secondary" sm icon={<RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />} onClick={load}>
            فحص الآن
          </Button>
        </div>

        {/* core stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="الخادم الخلفي (API)" value={health?.ok ? "يعمل" : "غير مستجيب"} accent={health?.ok ? "success" : "danger"} hint={health?.service || "—"} />
          <StatCard label="قاعدة البيانات" value={dbDriver === "postgres" ? "PostgreSQL" : dbDriver === "sqlite" ? "SQLite" : dbDriver} accent={health?.db ? "primary" : "warning"} hint="محرك التخزين النشط" />
          <StatCard label="محرك الإشعارات" value={engineAlive ? "متصل" : "منفصل"} accent={engineAlive ? "success" : "danger"} hint="WebSocket Hub + Presence" />
          <StatCard
            label="متصل الآن"
            value={`${presence?.users ?? engine?.users ?? 0} + ${presence?.guests ?? engine?.guests ?? 0}`}
            accent="secondary"
            hint="مستخدمون + زوار (بث لحظي)"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* runtime details */}
          <Card elevated>
            <CardHeader title="تفاصيل التشغيل" subtitle="قراءة مباشرة من نقاط الفحص الداخلية" icon={<Activity size={18} />} />
            <CardBody className="space-y-3 text-[13px]">
              <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
                <span className="flex items-center gap-2 text-muted"><Database size={14} className="text-primary" /> قاعدة البيانات</span>
                <span className="font-bold text-content">{dbDriver === "postgres" ? "PostgreSQL 16" : "SQLite (WAL)"}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
                <span className="flex items-center gap-2 text-muted"><Wifi size={14} className="text-secondary" /> قناة الأدمن اللحظية</span>
                <span className={`flex items-center gap-2 font-bold ${rtStatus === "open" ? "text-success" : "text-warning"}`}>
                  <span className={`w-2 h-2 rounded-full ${rtStatus === "open" ? "bg-success pulse-dot" : "bg-warning"}`} />
                  {rtStatus === "open" ? "متصلة" : "إعادة اتصال"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
                <span className="flex items-center gap-2 text-muted"><Users size={14} className="text-primary" /> حضور محرك الإشعارات</span>
                <span className="font-bold text-content tnum">{engine?.users ?? 0} مستخدم / {engine?.guests ?? 0} زائر</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
                <span className="flex items-center gap-2 text-muted"><Gauge size={14} className="text-success" /> آخر فحص للخادم</span>
                <span className="font-bold text-content">{health?.time ? fmtDateTime(health.time) : "—"}</span>
              </div>
            </CardBody>
          </Card>

          {/* render services */}
          <Card elevated>
            <CardHeader
              title="خدمات Render"
              subtitle="حالة خدمات النشر المرتبطة بهذا الحساب"
              icon={<CloudCog size={18} />}
              action={<Badge tone={services.length ? "primary" : "default"}>{services.length} خدمة</Badge>}
            />
            <CardBody>
              {services.length === 0 ? (
                <p className="text-[12.5px] text-faint leading-7 py-4">
                  لا توجد خدمات مرتبطة — أو لم يُضبط RENDER_API_KEY على الخادم الخلفي بعد.
                  عند ضبطه ستظهر حالة كل خدمة هنا لحظياً مع إمكانية النشر من صفحة «تحكم Render».
                </p>
              ) : (
                <div className="space-y-2.5">
                  {services.slice(0, 6).map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-2.5">
                      <div className="min-w-0">
                        <div className="font-bold text-content text-[13px] truncate">{s.name}</div>
                        <div className="text-[11px] text-faint" dir="ltr">{s.type} · {s.plan}</div>
                      </div>
                      <Badge tone={s.suspended === "suspended" ? "danger" : "success"} dot>
                        {s.suspended === "suspended" ? "موقوفة" : "نشطة"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
  );
}
