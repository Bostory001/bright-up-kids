// URL จริงของเว็บ (ใช้ใน sitemap / robots / OG / JSON-LD) — ตั้ง SITE_URL ใน env ของที่ host
// ไม่ตั้ง: บน Vercel ใช้โดเมน production อัตโนมัติ, ที่อื่นใช้ localhost (sitemap จะผิด)
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
