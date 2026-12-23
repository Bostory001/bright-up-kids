import type { M1Subject } from "./m1";

// ข้อสอบเข้า ม.1 ที่ยังตรวจอัตโนมัติไม่ได้ (ไม่มีเฉลย หรือเฉลยเขียนทับโจทย์)
// ลิงก์ไปไฟล์ต้นทางเท่านั้น ห้ามเอา PDF มาไว้บนเว็บเรา (ลิขสิทธิ์ผู้อื่น)
const drive = (id: string) => `https://drive.google.com/file/d/${id}/view`;

/** key = ในไฟล์มีเฉลยหรือรอยคำตอบ */
export const M1_LINKS: { title: string; subjects: M1Subject[]; url: string; key?: true }[] = [
  { title: "บดินทรเดชา ปี 2566 ห้องพิเศษ คณิต", subjects: ["math"], url: drive("154fLQmp20YfkjG5UjPcrGjVSbMuJIJOX"), key: true },
  { title: "บดินทรเดชา ปี 2560 ห้องพิเศษ คณิต", subjects: ["math"], url: drive("1eNzObQ4wwhAITEV4XvuEc1mq3oCZUVRW"), key: true },
  { title: "สาธิตปทุมวัน ปี 2560 คณิต", subjects: ["math"], url: drive("1pOEyzxFFbLtSZY-0HqquAKSc0kTJQF6p"), key: true },
  { title: "สวนกุหลาบรังสิต ตัวอย่างข้อสอบคณิต 50 ข้อ", subjects: ["math"], url: drive("1d0DMy3bcAYrtEJtYruhp_y_8iDfpYYdC"), key: true },
  { title: "เบญจมราชูทิศ นครศรีฯ คณิต 40 ข้อ", subjects: ["math"], url: drive("14TTys7B2CTo21mFnaqGvgDp58gmPcQRI"), key: true },
  { title: "คณิต ป.6 แสดงวิธีทำ 40 ข้อ", subjects: ["math"], url: drive("1paqAysT-P8lcU9SFcoeJpQyj2Ad5qm9v"), key: true },
  { title: "แนวข้อสอบวิทย์ (ไม่ระบุโรงเรียน)", subjects: ["science"], url: drive("1amcTXcLW8NcgXBwSY8NcICGyBx_Z3EBX"), key: true },
  { title: "บดินทรเดชา ปี 2562 อังกฤษ", subjects: ["english"], url: drive("1lFrROqVtNr5QUHfp6cmoIRl3ez2RHVf6"), key: true },
  { title: "หอวัง ปี 2562 อังกฤษ", subjects: ["english"], url: drive("13GJgFywO-aymqOTpc7vfYpJbaoUM2lzV"), key: true },
];
