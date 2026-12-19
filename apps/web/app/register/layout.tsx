import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "إنشاء حساب جديد",
  description: "أنشئ حسابك مجاناً في ElmoorX واطلب أول مشروع برمجي أو استأجر نظاماً جاهزاً في دقائق.",
  robots: { index: false, follow: true },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
