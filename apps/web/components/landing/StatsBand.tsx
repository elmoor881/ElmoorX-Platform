"use client";

import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import Reveal from "@/components/Reveal";
import { realtime } from "@/lib/realtime";
import { loadSite } from "@/lib/site";

export default function StatsBand() {
  const [stats, setStats] = useState({ stat_projects: 12, stat_clients: 40, stat_satisfaction: 98, stat_rentals: 30 });
  const [online, setOnline] = useState<number | null>(null);

  useEffect(() => {
    // single-flight cached fetch — shared with the hero (lazy connection)
    loadSite()
      .then((s: Record<string, unknown>) => {
        setStats({
          stat_projects: parseInt(String(s.stat_projects)) || 12,
          stat_clients: parseInt(String(s.stat_clients)) || 40,
          stat_satisfaction: parseInt(String(s.stat_satisfaction)) || 98,
          stat_rentals: parseInt(String(s.stat_rentals)) || 30,
        });
      })
      .catch(() => {});
    const off = realtime.onEvent((ev) => {
      if (ev.type === "presence") setOnline(Number(ev.online));
    });
    realtime.connect();
    return () => off();
  }, []);

  const items = [
    { v: stats.stat_projects, suffix: "+", label: "مشروع برمجي" },
    { v: stats.stat_clients, suffix: "+", label: "عميل سعيد" },
    { v: stats.stat_rentals, suffix: "+", label: "نظام مستأجر" },
    { v: stats.stat_satisfaction, suffix: "%", label: "رضا العملاء" },
  ];

  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="glass-strong brand-frame px-6 sm:px-9 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((it) => (
              <div key={it.label} className="text-center">
                <div className="text-4xl font-black text-gradient tnum">
                  <CountUp to={it.v} suffix={it.suffix} />
                </div>
                <div className="mt-2 text-[13px] text-muted font-semibold">{it.label}</div>
              </div>
            ))}
          </div>
        </Reveal>
        {online !== null && (
          <p className="mt-4 text-center text-[12px] text-faint">
            <span className="w-1.5 h-1.5 rounded-full bg-success inline-block pulse-dot me-1.5" />
            الآن متصل بالمنصة <b className="text-secondary tnum">{online.toLocaleString("en-US")}</b> مستخدم — تحديث لحظي عبر WebSocket
          </p>
        )}
      </div>
    </section>
  );
}
