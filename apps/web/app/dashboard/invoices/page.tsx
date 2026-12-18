"use client";

import { useEffect, useMemo, useState } from "react";
import { ReceiptText, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { api, egp, fmtDate, TX_KIND } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import type { Tx } from "@/lib/types";
import { EmptyState, LoadingState } from "@/components/ui/States";
import Tabs from "@/components/ui/Tabs";
import CopyButton from "@/components/ui/CopyButton";

const KINDS = [
  { key: "all", label: "الكل" },
  { key: "topup", label: "شحن" },
  { key: "order", label: "طلبات" },
  { key: "rental", label: "استئجار" },
  { key: "refund", label: "استرجاع" },
  { key: "admin_credit", label: "إدارة" },
];

export default function InvoicesPage() {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState("all");

  const load = () =>
    api<{ transactions: Tx[] }>("/api/wallet")
      .then((d) => setTxs(d.transactions))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    const off = realtime.onEvent((ev) => {
      if (["notification", "refresh", "account"].includes(ev.type)) load();
    });
    return () => off();
  }, []);

  // invoices = wallet transactions (real financial records)
  const filtered = useMemo(
    () => (kind === "all" ? txs : txs.filter((t) => t.kind === kind)),
    [txs, kind]
  );

  const credit = txs.filter((t) => t.amount_egp >= 0).reduce((s, t) => s + t.amount_egp, 0);
  const debit = txs.filter((t) => t.amount_egp < 0).reduce((s, t) => s + Math.abs(t.amount_egp), 0);

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-[12.5px] text-muted font-bold">إجمالي المدين (مدفوعات)</div>
          <div className="mt-2 text-2xl font-black text-danger tnum">{egp(debit)}</div>
        </div>
        <div className="card p-5">
          <div className="text-[12.5px] text-muted font-bold">إجمالي الدائن (شحن واسترجاع)</div>
          <div className="mt-2 text-2xl font-black text-success tnum">{egp(credit)}</div>
        </div>
        <div className="card p-5">
          <div className="text-[12.5px] text-muted font-bold">عدد السجلات</div>
          <div className="mt-2 text-2xl font-black text-content tnum">{txs.length}</div>
        </div>
      </div>

      <Tabs tabs={KINDS.map((k) => ({ ...k, count: k.key === "all" ? txs.length : txs.filter((t) => t.kind === k.key).length }))} active={kind} onChange={setKind} />

      {filtered.length === 0 ? (
        <EmptyState icon={<ReceiptText size={22} />} title="لا توجد فواتير في هذا التصنيف" hint="كل عملية شحن أو دفع داخل المنصة تصبح سجلاً هنا تلقائياً." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-elmoorx">
            <thead>
              <tr>
                <th>المرجع</th>
                <th>النوع</th>
                <th>الوصف</th>
                <th>التاريخ</th>
                <th>القيمة</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-[11.5px] text-faint" dir="ltr">#{t.id.slice(0, 8)}</td>
                  <td>
                    <span className="chip !text-[11px]">{TX_KIND[t.kind] || t.kind}</span>
                  </td>
                  <td className="max-w-[280px]">
                    <span className="block truncate">{t.note || TX_KIND[t.kind] || t.kind}</span>
                  </td>
                  <td className="tnum">{fmtDate(t.created_at)}</td>
                  <td className={`font-black tnum ${t.amount_egp >= 0 ? "text-success" : "text-danger"}`} dir="ltr">
                    <span className="flex items-center gap-1">
                      {t.amount_egp >= 0 ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                      {Math.abs(t.amount_egp).toLocaleString("en-US")} EGP
                    </span>
                  </td>
                  <td>
                    <CopyButton value={t.id} compact label="المرجع" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
