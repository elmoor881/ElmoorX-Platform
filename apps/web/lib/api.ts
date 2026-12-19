export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("elmoorx_token");
}

export function setToken(token: string) {
  localStorage.setItem("elmoorx_token", token);
}

export function clearToken() {
  localStorage.removeItem("elmoorx_token");
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("تعذر الاتصال بالخادم، تأكد من اتصالك ثم أعد المحاولة", 0);
  }

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
      if (typeof window !== "undefined") window.dispatchEvent(new Event("elmoorx:logout"));
    }
    const msg = typeof data.error === "string" ? data.error : "حدث خطأ غير متوقع";
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

/** Format EGP money: 45,000 ج.م (Latin digits for readability) */
export function egp(n: number): string {
  return `${Math.round(n).toLocaleString("en-US")} ج.م`;
}

export function fmtDate(iso: string): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export function fmtDateTime(iso: string): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString("ar-EG", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export const ORDER_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "قيد المراجعة", cls: "!bg-[var(--warning-soft)] !text-warning !border-[color-mix(in_srgb,var(--warning)_30%,transparent)]" },
  in_progress: { label: "جاري التنفيذ", cls: "!bg-[var(--primary-soft)] !text-primary !border-[color-mix(in_srgb,var(--primary)_30%,transparent)]" },
  review: { label: "تحت المراجعة", cls: "!bg-[var(--secondary-soft)] !text-secondary !border-[color-mix(in_srgb,var(--secondary)_30%,transparent)]" },
  completed: { label: "مكتمل", cls: "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_30%,transparent)]" },
  cancelled: { label: "ملغي", cls: "!bg-[var(--danger-soft)] !text-danger !border-[color-mix(in_srgb,var(--danger)_30%,transparent)]" },
};

export const RENTAL_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "قيد التأكيد", cls: "!bg-[var(--warning-soft)] !text-warning !border-[color-mix(in_srgb,var(--warning)_30%,transparent)]" },
  active: { label: "نشط", cls: "!bg-[var(--success-soft)] !text-success !border-[color-mix(in_srgb,var(--success)_30%,transparent)]" },
  ended: { label: "منتهي", cls: "" },
  cancelled: { label: "ملغي", cls: "!bg-[var(--danger-soft)] !text-danger !border-[color-mix(in_srgb,var(--danger)_30%,transparent)]" },
};

export const TX_KIND: Record<string, string> = {
  topup: "شحن محفظة",
  order: "دفع طلب",
  rental: "استئجار",
  refund: "استرجاع",
  admin_credit: "إدارة",
  bonus: "مكافأة",
};
