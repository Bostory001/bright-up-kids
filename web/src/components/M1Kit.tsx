"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { M1Doodle } from "@/components/M1Doodle";
import { LEVEL } from "@/components/M1";
import { M1_TOPICS, type M1Stat, type M1TopicKey } from "@/lib/m1";

// ชิ้นส่วนหน้าสอบเข้า ม.1 ของเด็ก (สไตล์กระจก .m1-* อยู่ใน globals.css) · ทุกชิ้นรับค่าจากหน้าเดียวกัน แตะชิ้นหนึ่งแล้วชิ้นอื่นเปลี่ยนตาม

export const BIG = "min-h-16 rounded-2xl px-5 text-lg font-bold m1-press disabled:opacity-40 focus-visible:outline-4 focus-visible:outline-sky-600";

export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  const n = options.length;
  return (
    <div role="group" aria-label={label} className="m1-glass relative grid rounded-3xl p-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
      <span aria-hidden className="m1-pill absolute inset-y-1.5 left-1.5 rounded-[1.15rem]" style={{ width: `calc((100% - 0.75rem) / ${n})`, transform: `translateX(${options.findIndex((o) => o.value === value) * 100}%)` }} />
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={"relative min-h-16 rounded-[1.15rem] px-1 font-bold leading-tight m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (o.value === value ? "text-sky-900" : "text-gray-600")}>{o.label}</button>
      ))}
    </div>
  );
}

export function Ring({ value, total, children }: { value: number; total: number; children: ReactNode }) {
  const rate = total ? value / total : 0;
  return (
    <div className="relative grid size-36 shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r="43" fill="none" strokeWidth="11" className="stroke-sky-900/10" />
        {rate > 0 && <circle cx="50" cy="50" r="43" fill="none" strokeWidth="11" strokeLinecap="round" pathLength="100" strokeDasharray={`${rate * 100} 100`} className="m1-ring stroke-sky-600" />}
      </svg>
      <div className="text-center leading-tight">{children}</div>
    </div>
  );
}

/** 1 จุด = 1 ข้อ · ดูอย่างเดียว กดไม่ได้ (จุดเล็กกว่าปุ่มเด็ก 64px) */
export function Dots({ colors, label }: { colors: string[]; label: string }) {
  return <div role="img" aria-label={label} className="flex flex-wrap gap-1.5">{colors.map((c, i) => <span key={i} className={"size-3.5 rounded-[5px] transition-colors duration-300 " + c} />)}</div>;
}

/** topics = หัวข้อทั้งหมดที่จะแสดง · หัวข้อที่ยังไม่มีผลขึ้นเป็นสีเทา */
export function TopicTiles({ topics, stats, picked, onPick }: { topics: M1TopicKey[]; stats: M1Stat[]; picked: M1TopicKey | null; onPick: (t: M1TopicKey | null) => void }) {
  const order = [...stats.map((s) => s.topic), ...topics.filter((t) => !stats.some((s) => s.topic === t))];
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="หัวข้อ">
      {order.map((t) => {
        const s = stats.find((x) => x.topic === t);
        const on = picked === t;
        return (
          <button key={t} type="button" aria-pressed={on} onClick={() => onPick(on ? null : t)} className={"flex min-h-20 flex-col justify-between gap-2 rounded-2xl p-3 text-left m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (on ? "bg-sky-700 text-white shadow-lg" : "bg-white/80 ring-1 ring-black/5")}>
            <span className="font-bold leading-snug">{M1_TOPICS[t].name}</span>
            <span className="w-full">
              <span className="flex flex-wrap justify-between gap-x-2 text-sm"><span>{s ? LEVEL[s.level].label : "ยังไม่เคยทำ"}</span>{s && <b>{s.correct}/{s.total}</b>}</span>
              <span aria-hidden className={"mt-1 block h-2 overflow-hidden rounded-full " + (on ? "bg-white/30" : "bg-gray-200")}><span className={"m1-bar block h-full rounded-full " + (on ? "bg-white" : s ? LEVEL[s.level].bar : "")} style={{ width: `${s ? (s.correct / s.total) * 100 : 0}%` }} /></span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** สรุปสั้นของหัวข้อที่แตะ */
export function TopicFocus({ topic }: { topic: M1TopicKey }) {
  const t = M1_TOPICS[topic];
  return (
    <section key={topic} aria-live="polite" className="m1-glass buk-pop grid gap-3 rounded-3xl p-5">
      <h2 className="text-xl font-bold">📒 {t.name}</h2>
      <div className="mx-auto w-full max-w-xl rounded-2xl bg-white p-2"><M1Doodle topic={topic} /></div>
      <ul className="list-disc pl-6">{t.points.slice(0, 2).map((p) => <li key={p}>{p}</li>)}</ul>
      <p className="text-red-800"><b>⚠️ ระวัง:</b> {t.trap}</p>
      <Link href={`/play/m1/sheet#${topic}`} className={BIG + " flex items-center justify-center bg-amber-300 text-gray-950"}>อ่านชีทเรื่องนี้</Link>
    </section>
  );
}
