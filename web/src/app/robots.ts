import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// หน้าเข้าระบบ/หลังบ้าน/API ไม่ต้องให้ Google เก็บ
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/parent", "/play", "/api", "/setup", "/login", "/offline"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
