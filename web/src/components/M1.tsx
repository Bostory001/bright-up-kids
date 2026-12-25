"use client";

import { M1Doodle } from "@/components/M1Doodle";
import { M1Figure } from "@/components/M1Figure";
import { OnetFigure } from "@/components/OnetFigure";
import type { M1FigureKey } from "@/lib/m1-figures";
import type { OnetDraw } from "@/lib/onet-math";
import { Badge } from "@/components/ui";
import { M1_TOPICS, type M1Level, type M1Stat, type M1TopicKey } from "@/lib/m1";

export interface M1ReviewItem {
  kind: "choice" | "number" | "yn3";
  no?: number;
  topic: M1TopicKey;
  answer: string;
  picked: string | null;
  correct: boolean;
  prompt?: string;
  passage?: string;
  figure?: M1FigureKey;
  draw?: OnetDraw;
  points?: number;
  choices?: string[];
  statements?: string[];
  explain?: string;
}

export const LEVEL: Record<M1Level, { label: string; color: "green" | "amber" | "red" | "gray"; bar: string }> = {
  strong: { label: "💪 แข็ง", color: "green", bar: "bg-green-600" },
  ok: { label: "👍 พอใช้", color: "amber", bar: "bg-amber-500" },
  weak: { label: "🔧 ควรทบทวน", color: "red", bar: "bg-red-500" },
  few: { label: "ข้อมูลยังน้อย", color: "gray", bar: "bg-gray-400" },
};

export function answerText(q: Pick<M1ReviewItem, "kind" | "choices">, a: string | null): string {
  if (a === null) return "ไม่ได้ตอบ";
  if (q.kind === "yn3") return [...a].map((x) => (x === "Y" ? "ใช่" : x === "N" ? "ไม่ใช่" : "–")).join(" / ");
  if (q.kind === "choice") return q.choices ? `${a}. ${q.choices[Number(a) - 1]}` : `ข้อ ${a}`;
  return Number(a).toLocaleString("en-US");
}

/** แถบจุดแข็งจุดอ่อนรายหัวข้อ (เรียงอ่อนสุดก่อน) */
export function StatBars({ stats }: { stats: M1Stat[] }) {
  return (
    <ul className="grid gap-3">
      {stats.map((s) => {
        const pct = Math.round((s.correct / s.total) * 100);
        const lv = LEVEL[s.level];
        return (
          <li key={s.topic}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">{M1_TOPICS[s.topic].name}</span>
              <span className="flex items-center gap-2 text-sm"><span>{s.correct}/{s.total} ข้อ</span><Badge color={lv.color}>{lv.label}</Badge></span>
            </div>
            <div aria-hidden className="mt-1 h-3 overflow-hidden rounded-full bg-gray-200"><div className={`h-full ${lv.bar}`} style={{ width: `${pct}%` }} /></div>
          </li>
        );
      })}
    </ul>
  );
}

export function ReviewList({ items, preview = false }: { items: M1ReviewItem[]; preview?: boolean }) {
  return (
    <ol className="grid gap-3">
      {items.map((q, i) => (
        <li key={i} className={"rounded-2xl border-2 bg-white p-4 " + (preview ? "border-gray-200" : q.correct ? "border-green-300" : "border-red-300")}>
          <p className="text-sm text-gray-600">{!preview && <b>{q.correct ? "✓ ถูก" : "✗ ผิด"} · </b>}ข้อ {q.no ?? i + 1} · {M1_TOPICS[q.topic].name}</p>
          {q.passage && <p className="mt-2 whitespace-pre-line rounded-xl bg-amber-50 p-3">{q.passage}</p>}
          {q.figure && <M1Figure name={q.figure} />}
          {q.draw && <OnetFigure draw={q.draw} />}
          {q.prompt && <p className="mt-2 whitespace-pre-line font-bold">{q.prompt}</p>}
          {preview && q.choices && <ol className="mt-2 list-decimal pl-6">{q.choices.map((c) => <li key={c}>{c}</li>)}</ol>}
          {q.statements && <ol className="mt-2 list-decimal pl-6">{q.statements.map((s) => <li key={s}>{s}</li>)}</ol>}
          {!preview && !q.correct && <p className="mt-2 text-red-800">คำตอบของเรา: {answerText(q, q.picked)}</p>}
          <p className="mt-2 font-bold text-green-800">เฉลย: {answerText(q, q.answer)}</p>
          {q.explain && <p className="mt-1 whitespace-pre-line text-gray-700">💡 {q.explain}</p>}
          {/* หัวข้อละภาพเดียว ที่ข้อผิดข้อแรก */}
          {!preview && !q.correct && items.findIndex((x) => !x.correct && x.topic === q.topic) === i && <div className="mx-auto mt-3 max-w-xl rounded-2xl bg-amber-50 p-2"><p className="text-center font-bold">🖼️ ภาพช่วยจำเรื่องนี้</p><M1Doodle topic={q.topic} /></div>}
        </li>
      ))}
    </ol>
  );
}
