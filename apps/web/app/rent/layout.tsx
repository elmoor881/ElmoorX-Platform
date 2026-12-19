import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "استأجر نظاماً جاهزاً — سوق التأجير الشهري",
  description:
    "أنظمة مطاعم وعيادات ومتاجر وصالات جاهزة للاستئجار الشهري بالجنيه المصري — فعّلها باسم علامتك التجارية اليوم، والتأمين مسترد بالكامل.",
};

export default function RentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
