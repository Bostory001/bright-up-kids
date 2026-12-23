import type { M1Subject } from "./m1";

// ข้อสอบเข้า ม.1 ที่ยังตรวจอัตโนมัติไม่ได้ (ไม่มีเฉลย หรือเฉลยเขียนทับโจทย์)
// ลิงก์ไปไฟล์ต้นทางเท่านั้น ห้ามเอา PDF มาไว้บนเว็บเรา (ลิขสิทธิ์ผู้อื่น)
const drive = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const fut = (id: string) => `https://www.findustutor.com/_files/ugd/0913da_${id}.pdf`;

/** key = ในไฟล์มีเฉลยหรือรอยคำตอบ */
export const M1_LINKS: { title: string; subjects: M1Subject[]; url: string; key?: true }[] = [
  { title: "สวนกุหลาบ ปี 2570 (รวม 5 วิชา · สังคมข้อ 78–109)", subjects: ["math", "science", "english", "thai", "social"], url: fut("bc3b99f851ba4cd8a45069e2dcb4b774") },
  { title: "สวนกุหลาบ ปี 2569 ห้อง GATE", subjects: ["math", "science", "english", "thai"], url: fut("1486ac503ad5473e8d8c75ab4d3bc567") },
  { title: "สามเสน ปี 2570 ห้องปกติ (รวม 5 วิชา · สังคมข้อ 71–95)", subjects: ["math", "science", "english", "thai", "social"], url: fut("9c4220ed37e14b838bcfdf31f6380adc") },
  { title: "สตรีวิทยา ปี 2570 ห้องปกติ (สังคมข้อ 51–80)", subjects: ["math", "science", "english", "thai", "social"], url: fut("0a53f226a6844247af87aeec690dbea8") },
  { title: "สตรีวิทยา ปี 2570 ห้องพิเศษ", subjects: ["math", "science", "english"], url: fut("e5545776b65040389d043fd828e44390") },
  { title: "บดินทรเดชา ปี 2569 ห้องปกติ (สังคมข้อ 26–50)", subjects: ["math", "science", "english", "thai", "social"], url: fut("750ed0a129bd424a9a56f09bffeb99a3") },
  { title: "บดินทรเดชา ปี 2569 ห้องพิเศษวิทย์", subjects: ["math", "science", "english"], url: fut("3049aba6de66490fbe34f3d394f7c6ae") },
  { title: "บดินทรเดชา ปี 2566 ห้องพิเศษ คณิต", subjects: ["math"], url: drive("154fLQmp20YfkjG5UjPcrGjVSbMuJIJOX"), key: true },
  { title: "บดินทรเดชา ปี 2560 ห้องพิเศษ คณิต", subjects: ["math"], url: drive("1eNzObQ4wwhAITEV4XvuEc1mq3oCZUVRW"), key: true },
  { title: "บดินทรเดชา ปี 2559 ห้องพิเศษ (วิทย์ 21–40 อังกฤษ 41–80)", subjects: ["science", "english"], url: drive("18hiLVTqZYUQoHXS3fSC1HBORlPTlKnQN") },
  { title: "จุฬาภรณราชวิทยาลัย ปี 2569 คณิต", subjects: ["math"], url: fut("8d7c007d6df54d34b2575611a24522fd") },
  { title: "จุฬาภรณราชวิทยาลัย ปี 2569 วิทย์", subjects: ["science"], url: fut("dc98d17d74b64301863b8bf276be017d") },
  { title: "เทพศิรินทร์ ปี 2560", subjects: ["math", "thai"], url: drive("1a5VzyHcMKpk_8NiZ-EXrELFuX8sdbuht") },
  { title: "สาธิตปทุมวัน ปี 2560 คณิต", subjects: ["math"], url: drive("1pOEyzxFFbLtSZY-0HqquAKSc0kTJQF6p"), key: true },
  { title: "สวนกุหลาบรังสิต ตัวอย่างข้อสอบคณิต 50 ข้อ", subjects: ["math"], url: drive("1d0DMy3bcAYrtEJtYruhp_y_8iDfpYYdC"), key: true },
  { title: "เบญจมราชูทิศ นครศรีฯ คณิต 40 ข้อ", subjects: ["math"], url: drive("14TTys7B2CTo21mFnaqGvgDp58gmPcQRI"), key: true },
  { title: "คณิต ป.6 แสดงวิธีทำ 40 ข้อ", subjects: ["math"], url: drive("1paqAysT-P8lcU9SFcoeJpQyj2Ad5qm9v"), key: true },
  { title: "WE BY THE BRAIN ติวคณิตเข้า ม.1", subjects: ["math"], url: "https://www.webythebrain.com/pdffile/tiw/MA_M.1_P+A.pdf" },
  { title: "สตรีวิทยา ปี 2565 ห้องพิเศษ วิทย์", subjects: ["science"], url: drive("1OymupDOWgSXqWOy7Km7M8mQBSAKvXoz-") },
  { title: "บดินทรเดชา ปี 2560 วิทย์", subjects: ["science"], url: drive("1ZN-Uxa9vZX8Oklj-3REhTb5f6lxwO7Z4"), key: true },
  { title: "สารวิทยา ปี 2563 วิทย์", subjects: ["science"], url: drive("1mLQMmbKFTe8rGWbCFkutI7ayT2BlM6LO"), key: true },
  { title: "แนวข้อสอบวิทย์ (ไม่ระบุโรงเรียน)", subjects: ["science"], url: drive("1amcTXcLW8NcgXBwSY8NcICGyBx_Z3EBX"), key: true },
  { title: "บดินทรเดชา ปี 2562 อังกฤษ", subjects: ["english"], url: drive("1lFrROqVtNr5QUHfp6cmoIRl3ez2RHVf6"), key: true },
  { title: "หอวัง ปี 2562 อังกฤษ", subjects: ["english"], url: drive("13GJgFywO-aymqOTpc7vfYpJbaoUM2lzV"), key: true },
];
