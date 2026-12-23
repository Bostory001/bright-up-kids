import "server-only";
import type { Subject, Visual } from "../types";
import { ENGLISH } from "./english";
import { ENGLISH_MORE } from "./english-more";
import { MATH } from "./math";
import { SCIENCE } from "./science";
import { SCIENCE_MORE } from "./science-more";
import { SOCIAL } from "./social";
import { THAI } from "./thai";

// ชีทสรุป + โจทย์ ป.1-6 เขียนเป็นข้อความสั้น ๆ บรรทัดละ 1 อย่าง
//   # ชั้น | อีโมจิ | ชื่อเรื่อง
//   ~ {"kind":"...","params":{...}}                       แผนภาพ (components/Diagrams.tsx) ไม่บังคับ
//   - อีโมจิ | หัวข้อ | เนื้อหา คั่นบรรทัดด้วย " · "
//   ? ภาพอีโมจิ | โจทย์ | คำตอบถูก | ลวง | ลวง | ลวง | คำอธิบาย
// server-only: คำตอบของโจทย์ต้องไม่หลุดไปเครื่องนักเรียน

export interface GradeFact { icon: string; name: string; text: string }
export interface GradeQuiz { icon: string; prompt: string; answer: string; wrong: string[]; explain: string }
/** หน่วยแบบไม่มีโจทย์ ส่งให้เครื่องนักเรียนได้ */
export type GradeSheetUnit = Omit<GradeUnit, "quiz">;
export interface GradeUnit { grade: number; emoji: string; title: string; visual?: Visual; facts: GradeFact[]; quiz: GradeQuiz[] }

function parse(text: string): GradeUnit[] {
  const units: GradeUnit[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const body = line.slice(2);
    if (line[0] === "~") {
      units[units.length - 1].visual = { type: "diagram", ...JSON.parse(body) };
      continue;
    }
    const f = body.split("|").map((x) => x.trim());
    if (line[0] === "#") units.push({ grade: Number(f[0]), emoji: f[1], title: f[2], facts: [], quiz: [] });
    else if (line[0] === "-") units[units.length - 1].facts.push({ icon: f[0], name: f[1], text: f[2] });
    else if (line[0] === "?" && f.length === 7) units[units.length - 1].quiz.push({ icon: f[0], prompt: f[1], answer: f[2], wrong: f.slice(3, 6), explain: f[6] });
    else throw new Error(`เนื้อหารายชั้นผิดรูปแบบ: ${line}`);
  }
  return units;
}

export const GRADE_UNITS: Partial<Record<Subject, GradeUnit[]>> = {
  math: parse(MATH),
  science: parse(SCIENCE + SCIENCE_MORE),
  thai: parse(THAI),
  english: parse(ENGLISH + ENGLISH_MORE),
  social: parse(SOCIAL),
};

/** "🌱💧" → ["🌱","💧"] (อีโมจิที่ต่อกันหลายตัวนับเป็นรูปเดียว) */
export function emojiList(text: string): string[] {
  return [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(text)].map((s) => s.segment).filter((s) => s.trim());
}

export function emojiVisual(text: string, caption: string): Visual {
  return { type: "diagram", kind: "eseq", params: { seq: emojiList(text), caption } };
}
