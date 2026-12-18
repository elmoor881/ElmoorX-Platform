"use client";

import { AdminShell } from "@/components/AdminShell";
import { ToastProvider } from "@/components/ui";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AdminShell>{children}</AdminShell>
    </ToastProvider>
  );
}
