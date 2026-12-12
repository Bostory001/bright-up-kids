// URL จริงของเว็บ (ใช้ใน sitemap / robots / OG / JSON-LD) — ตั้ง SITE_URL ใน env ของที่ host
// ตั้งค่าจริงไว้ใน web/apphosting.yaml · ไม่ตั้ง: บน Vercel ใช้โดเมน production, ที่อื่นใช้ localhost (sitemap/canonical จะผิด)
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
