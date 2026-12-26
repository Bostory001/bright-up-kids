import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ตัวชี้ว่าอัปเกรดความปลอดภัยรอบนี้ทำโดยคำสั่ง next upgrade --agent=security แล้ว
  experimental: { agentUpgrade: "security" },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // ห้ามเว็บอื่นฝังหน้าเราใน iframe (กันหลอกกด) / ห้ามเดาชนิดไฟล์ / ไม่ส่ง URL เต็มไปเว็บอื่น
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // เกม AR แปลงหน่วย: หน้าเดียวที่เปิดกล้องได้ (ต้องอยู่หลังกฎรวมด้านบน ค่าหลังทับค่าก่อน)
      { source: "/coding/units/index.html", headers: [{ key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" }] },
      // ร้านสะดวกซื้อ (คอร์ส V2): สแกน QR/บาร์โค้ดด้วยกล้อง
      { source: "/coding/shop/:page(index.html|demo.html)", headers: [{ key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" }] },
      // กันโค้ดใน iframe ผลงานเด็ก (HtmlFrame) พาไปเว็บอื่น · เว้นหน้า LINE ที่ใช้ LIFF SDK
      { source: "/((?!parent/line).*)", headers: [{ key: "Content-Security-Policy", value: "frame-src 'none'" }] },
      // หน้าสอบเข้า ม.1 ฝังข้อสอบจาก Google Drive ได้หน้าเดียว · CSP ติดมากับหน้าแรกที่โหลด ลิงก์เข้า-ออกหน้านี้จึงต้องเป็น <a> ไม่ใช่ <Link>
      { source: "/play/m1", headers: [{ key: "Content-Security-Policy", value: "frame-src https://drive.google.com" }] },
      // service worker ต้องไม่ถูก cache ไม่งั้นอัปเดตแอปแล้วเครื่องลูกค้าไม่ได้ของใหม่
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
