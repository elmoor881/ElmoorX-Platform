import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "التسويق والميديا — حملات، محتوى، وإنتاج إعلامي",
  description:
    "وحدة التسويق في ElmoorX: إدارة حملات إعلانية، إنتاج ميديا، محتوى عربي احترافي، وSEO للسوق المصري مع لوحة قياس لحظية.",
};

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
