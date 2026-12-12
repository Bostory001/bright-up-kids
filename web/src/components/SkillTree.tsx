"use client";

import { useEffect, useRef } from "react";
import { unitEmoji, type UnitGroup } from "@/lib/play-view";

// ต้นแบบ "ต้นไม้ทักษะ": หน่วยบทเรียนเรียงจากรากล่างขึ้นยอด เส้นทางคดเคี้ยว เห็นว่าเรียนถึงไหนแล้ว
// shortcut: ใช้หน่วย (unit) เป็นกิ่งเส้นเดียว ยังไม่มีทักษะย่อย/กิ่งแยก — อัปเกรดเมื่อจัดโจทย์เป็นทักษะที่มี prerequisite

const STEP = 128; // ระยะห่างแนวตั้งระหว่างหน่วย (px)
const XS = [50, 76, 50, 24]; // ตำแหน่งแนวนอน (%) วนเป็นคลื่น

export function SkillTree({ units, gradeText, onOpen }: { units: UnitGroup[]; gradeText: string; onOpen: (key: string) => void }) {
  const current = units.findIndex((u) => u.lessons.some((l) => l.best === null));
  const currentRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
  }, []);

  const n = units.length;
  const height = (n + 1) * STEP + 90;
  // หน่วยที่ 1 อยู่ล่างสุด (ราก) · แถวบนสุดเว้นไว้ให้ถ้วยรางวัล
  const pt = (i: number) => ({ x: XS[i % XS.length], y: height - 120 - i * STEP });
  const top = { x: 50, y: 60 };
  const pts = [...units.map((_, i) => pt(i)), top];
  const curve = (list: { x: number; y: number }[]) => list.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `C ${list[i - 1].x} ${list[i - 1].y - STEP / 2} ${p.x} ${p.y + STEP / 2} ${p.x} ${p.y}`)).join(" ");
  const d = curve(pts);
  const doneCount = units.filter((u) => u.lessons.every((l) => l.best !== null)).length;
  // เส้นสีเขียว = ทางที่เดินมาแล้ว ถึงหน่วยปัจจุบัน (จบทุกหน่วย = ถึงถ้วย)
  const dDone = curve(pts.slice(0, current === -1 ? pts.length : current + 1));

  return (
    <section aria-label="ต้นไม้ทักษะ" className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-amber-50 via-lime-50 to-lime-200">
      <div className="sticky top-0 z-10 flex items-center justify-between bg-amber-50/90 px-4 py-3 backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">🌳 ต้นไม้ของฉัน</h1>
          <p className="text-sm text-gray-600">{gradeText} · ปิดแล้ว {doneCount}/{n} บท</p>
        </div>
        <div className="h-3 w-28 overflow-hidden rounded-full bg-white" role="img" aria-label={`ปิดแล้ว ${doneCount} จาก ${n} บท`}>
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${n ? (doneCount / n) * 100 : 0}%` }} />
        </div>
      </div>

      <div className="relative" style={{ height }}>
        <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
          <path d={d} fill="none" stroke="#d9f99d" strokeWidth="18" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={dDone} fill="none" stroke="#16a34a" strokeWidth="10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* ยอดต้นไม้ */}
        <div className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${top.x}%`, top: top.y }}>
          <span className={"flex size-20 items-center justify-center rounded-full text-4xl shadow-lg ring-4 " + (current === -1 ? "buk-float bg-amber-300 ring-white" : "bg-white ring-amber-200 grayscale")}>🏆</span>
          <span className="mt-1 rounded-full bg-white px-3 py-0.5 text-xs font-bold shadow-sm">จบ {gradeText}</span>
        </div>

        {units.map((u, i) => {
          const p = pt(i);
          const doneLessons = u.lessons.filter((l) => l.best !== null).length;
          const done = doneLessons === u.lessons.length;
          const isCurrent = i === current;
          const pct = (doneLessons / u.lessons.length) * 100;
          return (
            <button
              key={u.key}
              ref={isCurrent ? currentRef : undefined}
              onClick={() => onOpen(u.key)}
              aria-label={`บท ${u.number} ${u.unit} เรียนแล้ว ${doneLessons} จาก ${u.lessons.length} บทเรียน${isCurrent ? " เรียนต่อที่นี่" : ""}`}
              className="group absolute flex w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center focus-visible:outline-4 focus-visible:outline-sky-600"
              style={{ left: `${p.x}%`, top: p.y }}
            >
              <span
                className={"relative flex size-20 items-center justify-center rounded-full text-4xl shadow-md transition group-hover:scale-105 group-active:scale-95 " + (done ? "bg-emerald-100" : isCurrent ? "buk-pulse bg-amber-100" : "bg-white")}
                style={{ boxShadow: `inset 0 0 0 5px ${done ? "#16a34a" : isCurrent ? "#f59e0b" : "#e5e7eb"}` }}
              >
                {/* วงความคืบหน้าของหน่วย */}
                {!done && pct > 0 && (
                  <svg aria-hidden className="absolute inset-0" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray={`${pct} 100`} transform="rotate(-90 18 18)" />
                  </svg>
                )}
                <span aria-hidden className={done || isCurrent || pct > 0 ? "" : "opacity-50 grayscale"}>{unitEmoji(u.unit)}</span>
                {done && <span aria-hidden className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">✓</span>}
              </span>
              <span className="mt-1 rounded-xl bg-white/90 px-2 py-0.5 text-center text-sm leading-tight font-bold shadow-sm">
                {u.number}. {u.unit}
              </span>
              {isCurrent ? (
                <span className="mt-0.5 rounded-full bg-gray-900 px-3 py-0.5 text-xs font-bold text-white">▶ เรียนต่อ · {doneLessons}/{u.lessons.length}</span>
              ) : (
                <span className="text-xs text-gray-600">{doneLessons}/{u.lessons.length} บทเรียน</span>
              )}
            </button>
          );
        })}

        {/* ราก */}
        <span aria-hidden className="absolute bottom-0 left-1/2 -translate-x-1/2 text-4xl">🌱</span>
      </div>
    </section>
  );
}
