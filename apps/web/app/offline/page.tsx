import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="min-h-screen grid place-items-center px-4 text-center">
      <div className="glass p-10 max-w-md space-y-5">
        <WifiOff size={44} className="mx-auto text-secondary" />
        <h1 className="text-2xl font-black text-content">أنت غير متصل الآن</h1>
        <p className="text-[14px] text-muted leading-8">
          ElmoorX يعمل بنظام لحظي يحتاج الاتصال بالإنترنت. عند عودة الاتصال ستعود كل بياناتك وإشعاراتك تلقائياً —
          بدون أي فقدان.
        </p>
        <Link href="/" className="btn btn-primary !py-3">إعادة المحاولة</Link>
      </div>
    </main>
  );
}
