import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_FULL } from "@/lib/brand";

// รูปตัวอย่างตอนแชร์ลิงก์ (FB/LINE) — ฟอนต์ของ next/og ไม่มีภาษาไทย จึงเขียนอังกฤษบนภาพ ส่วนไทยอยู่ใน alt/title
// ห้ามอ่านไฟล์จาก public/ ตรงนี้: Next จะสร้าง .next/standalone/public ที่มีแค่ไฟล์นั้น แล้ว App Hosting ไม่ก๊อป public ทั้งโฟลเดอร์ → รูปทั้งเว็บ 404
export const alt = BRAND_FULL;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const teacher = await readFile(path.join(process.cwd(), "assets/og-teacher.png"));
  const src = `data:image/png;base64,${teacher.toString("base64")}`;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#fffbeb" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: 80 }}>
        <div style={{ fontSize: 84, fontWeight: 800, color: "#d97706" }}>Bright Up Kids</div>
        <div style={{ fontSize: 40, color: "#374151", marginTop: 12 }}>Bang Phli · Samut Prakan</div>
        <div style={{ marginTop: 40, display: "flex", fontSize: 36, fontWeight: 700, background: "#f59e0b", color: "#111827", padding: "16px 32px", borderRadius: 24, alignSelf: "flex-start" }}>
          Math · English · Science · Coding
        </div>
      </div>
      <div style={{ width: 420, display: "flex", background: "#f9d3c3", overflow: "hidden" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={420} height={630} style={{ objectFit: "cover", objectPosition: "top" }} alt="" />
      </div>
    </div>,
    size,
  );
}
