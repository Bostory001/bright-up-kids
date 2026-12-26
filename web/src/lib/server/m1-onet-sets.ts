import type { M1TopicKey } from "../m1";
import type { OnetDraw } from "../onet-math";
import type { M1Item } from "./m1-exams";

/** [หัวข้อ, ภาพ ("อีโมจิ ป้าย|…" หรือภาพจากข้อมูล), โจทย์, ตัวเลือก (แรก=ถูก) · [YNY, 3 ข้อความ] · ["=ตัวเลข"], คำอธิบาย, เรื่องที่อ่าน] */
export type OnetSetItem = [topic: M1TopicKey, visual: string | OnetDraw, prompt: string, answers: string[], explain: string, passage?: string];

const SPOT = [2, 0, 3, 1, 3, 2, 1, 0, 1, 3, 0, 2]; // ตำแหน่งคำตอบถูก วนไปเรื่อย ๆ
export const row = (s: string): OnetDraw => ({ k: "row", at: s.split("|").map((x) => [x.slice(0, x.indexOf(" ")), x.slice(x.indexOf(" ") + 1)] as const) });

export const onetSet = (list: OnetSetItem[], points?: number | ((kind: M1Item["kind"]) => number)): M1Item[] => list.map(([topic, visual, prompt, a, explain, passage], i) => {
  const base = { topic, prompt, explain, passage, draw: typeof visual === "string" ? row(visual) : visual };
  const at = SPOT[i % SPOT.length], rest = a.slice(1);
  const item: M1Item = a[0].startsWith("=") ? { ...base, kind: "number", answer: a[0].slice(1) }
    : /^[YN]{3}$/.test(a[0]) ? { ...base, kind: "yn3", answer: a[0], statements: rest }
      : { ...base, kind: "choice", answer: String(at + 1), choices: [...rest.slice(0, at), a[0], ...rest.slice(at)] };
  const p = typeof points === "function" ? points(item.kind) : points;
  return p ? { ...item, points: p } : item;
});
