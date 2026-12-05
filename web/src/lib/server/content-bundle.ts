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
