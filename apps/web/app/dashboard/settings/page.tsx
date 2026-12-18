"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Settings, LogOut, Monitor, Activity, Globe, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { realtime } from "@/lib/realtime";
import ThemeToggle from "@/components/ui/ThemeToggle";
import Card, { CardHeader, CardBody } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [rtStatus, setRtStatus] = useState("idle");

  useEffect(() => {
    const off = realtime.onStatus((s) => setRtStatus(s));
    return () => off();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2 max-w-4xl">
      {/* appearance */}
      <Card elevated>
        <CardHeader
          title="مظهر المنصة"
          subtitle="اختر وضع الألوان — يُحفظ اختيارك ويُطبَّق فوراً"
          icon={<Monitor size={18} />}
        />
        <CardBody className="space-y-4">
          <ThemeToggle />
          <p className="text-[12px] text-faint leading-6">
            وضع «تلقائي» يتبع إعداد جهازك الحالي (فاتح/داكن) ويتبدل تلقائياً عند تغييره — بدون وميض أثناء التحميل.
          </p>
        </CardBody>
      </Card>

      {/* account status */}
      <Card elevated>
        <CardHeader title="حالة الحساب" subtitle="معلومات الاتصال والجلسة" icon={<Activity size={18} />} />
        <CardBody className="space-y-3 text-[13px]">
          <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
            <span className="text-muted">الاتصال اللحظي (WebSocket)</span>
            <span className={`flex items-center gap-2 font-bold ${rtStatus === "open" ? "text-success" : rtStatus === "retrying" ? "text-warning" : "text-muted"}`}>
              <span className={`w-2 h-2 rounded-full ${rtStatus === "open" ? "bg-success pulse-dot" : rtStatus === "retrying" ? "bg-warning" : "bg-faint"}`} />
              {rtStatus === "open" ? "نشط" : rtStatus === "retrying" ? "إعادة اتصال" : "جاهز"}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
            <span className="text-muted">المنصة</span>
            <span className="flex items-center gap-1.5 font-bold text-content"><Globe size={14} className="text-primary" /> العربية — مصر</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-elevated border border-line px-4 py-3">
            <span className="text-muted">حسابك</span>
            <span className="flex items-center gap-1.5 font-bold text-content">
              <ShieldCheck size={14} className="text-success" />
              {user?.role === "admin" ? "مدير المنصة" : "عميل"}
            </span>
          </div>
        </CardBody>
      </Card>

      {/* session */}
      <Card elevated className="lg:col-span-2">
        <CardHeader title="إدارة الجلسة" subtitle="تسجيل الخروج من هذا الجهاز" icon={<Settings size={18} />} />
        <CardBody>
          <button
            onClick={() => {
              logout();
              toast.info("تم تسجيل الخروج", "نراك قريباً على ElmoorX");
              router.push("/");
            }}
            className="btn btn-danger"
          >
            <LogOut size={16} />
            تسجيل الخروج
          </button>
        </CardBody>
      </Card>
    </div>
  );
}
