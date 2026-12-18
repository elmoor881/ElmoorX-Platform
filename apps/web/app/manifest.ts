import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ElmoorX — برمجة وتأجير أنظمة",
    short_name: "ElmoorX",
    description:
      "منصة مصرية لبرمجة تطبيقات الموبايل والويب بأسعار مصرية، تأجير أنظمة جاهزة، وجهاز تسويق متكامل — بإشعارات لحظية.",
    id: "/",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    dir: "rtl",
    lang: "ar",
    background_color: "#04060E",
    theme_color: "#00A3FF",
    categories: ["business", "productivity", "technology"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "لوحة التحكم", url: "/dashboard", description: "مشاريعك وإيجاراتك" },
      { name: "تأجير الأنظمة", url: "/rent", description: "سوق الأنظمة الجاهزة" },
      { name: "النسخ التجريبية", url: "/demos", description: "جرّب الأنظمة قبل الاستئجار" },
    ],
  };
}
