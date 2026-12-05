import "server-only";
// เนื้อหาบทเรียนที่ฝังมากับแอป (จาก web/content/) ให้เจ้าของกด "อัปเดตบทเรียน" บนหน้าเว็บได้เอง
// ไม่ต้องรันสคริปต์ import-content จากเครื่อง · เพิ่มไฟล์ = import แล้วใส่ใน BUNDLES
// ใส่เฉพาะไฟล์ที่ต้องใช้ (ไฟล์ใหญ่ทำให้ server bundle บวม)
import mathP5 from "../../../content/math/p5.json";

export interface BundledLesson {
  term?: number;
  unit?: string;
  order?: number;
  title: string;
  topic: string;
  teach?: unknown[];
  questions: unknown[];
}
export interface BundledFile {
  key: string;
  grade: number;
  subject: string;
  lessons: BundledLesson[];
}

export const BUNDLES: BundledFile[] = [{ key: "math/p5", ...(mathP5 as Omit<BundledFile, "key">) }];

/**
 * หน่วยที่ server อัปเดตให้เองครั้งเดียวหลัง deploy (เจ้าของสั่งแล้ว ไม่ต้องกดปุ่ม)
 * อัปเดตเฉพาะบทที่มีอยู่แล้ว (จับคู่ด้วยชื่อบท) ไม่สร้างบทใหม่ · ทำแล้วจดไว้ที่ settings/content_sync
 * อยากให้รันซ้ำ = เพิ่มรายการใหม่ที่ id ไม่ซ้ำ
 */
export const AUTO_SYNC: { id: string; file: string; unit: string }[] = [
  { id: "2026-12-05-p5-geometry", file: "math/p5", unit: "เส้นขนานและมุม" },
  { id: "2026-12-05-p5-percent", file: "math/p5", unit: "ร้อยละ" },
];
