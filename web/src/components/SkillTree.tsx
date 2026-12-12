"use client";

import { useEffect, useRef } from "react";
import { unitEmoji, type UnitGroup } from "@/lib/play-view";

// "ต้นไม้ทักษะ": ลำต้นเดียวแตกเป็นหลายกิ่งตามหมวดเรื่อง แต่ละกิ่งเรียงหน่วยจากล่างขึ้นบน เห็นว่าเรียนถึงไหนในแต่ละสาย
// shortcut: จัดกิ่งจากคำในชื่อหน่วย (คณิต) ไม่ใช่ prerequisite จริง · วิชาอื่นแยกกิ่งตามเทอม — อัปเกรดเมื่อเนื้อหามีฟิลด์หมวด/ทักษะย่อย

const BRANCHES = [
  { id: "measure", name: "การวัด", emoji: "📏", words: ["พื้นที่", "รอบรูป", "ปริมาตร", "ความจุ", "วัด", "ชั่ง", "ตวง", "เวลา", "เงิน", "น้ำหนัก", "ความยาว"] },
  { id: "pattern", name: "แบบรูป", emoji: "🧩", words: ["แบบรูป", "ความสัมพันธ์", "สมการ"] },
  { id: "number", name: "จำนวนและการคำนวณ", emoji: "🔢", words: ["จำนวน", "บวก", "ลบ", "คูณ", "หาร", "เศษส่วน", "ทศนิยม", "ร้อยละ", "อัตราส่วน", "ห.ร.ม", "ค.ร.น", "โจทย์"] },
  { id: "geometry", name: "เรขาคณิต", emoji: "🔺", words: ["รูป", "เรขา", "มุม", "เส้น", "จุด", "วงกลม", "ทรง", "สมมาตร"] },
  { id: "data", name: "สถิติและข้อมูล", emoji: "📊", words: ["แผนภูมิ", "ตาราง", "สถิติ", "ข้อมูล", "ความน่าจะเป็น"] },
] as const;

// ลำดับการจับคู่คำ ≠ ลำดับกิ่ง: "แผนภูมิรูปภาพ" ต้องเป็นสถิติ ไม่ใช่เรขาคณิต · "รอบรูป/พื้นที่" เป็นการวัด
const MATCH_ORDER = ["data", "measure", "pattern", "number", "geometry"].map((id) => BRANCHES.find((b) => b.id === id)!);

type Branch = { id: string; name: string; emoji: string; units: UnitGroup[] };

/** แบ่งหน่วยเป็นกิ่ง: คำในชื่อหน่วยตรงหมวดไหนก่อนได้หมวดนั้น · ไม่ตรงเลยสักหน่วย (วิชาอื่น) → แยกตามเทอม */
export function toBranches(units: UnitGroup[]): Branch[] {
  const byId = new Map<string, UnitGroup[]>();
  let matched = 0;
  for (const u of units) {
    const b = MATCH_ORDER.find((x) => x.words.some((w) => u.unit.includes(w)));
    if (b) matched++;
    const id = b?.id ?? "other";
    byId.set(id, [...(byId.get(id) ?? []), u]);
  }
  if (matched === 0) {
    const terms = [...new Set(units.map((u) => u.term))].sort();
    if (terms.length > 1) return terms.map((t) => ({ id: `t${t}`, name: `เทอม ${t}`, emoji: "📘", units: units.filter((u) => u.term === t) }));
    return [{ id: "all", name: "บทเรียน", emoji: "📘", units }];
  }
  const out: Branch[] = BRANCHES.filter((b) => byId.has(b.id)).map((b) => ({ id: b.id, name: b.name, emoji: b.emoji, units: byId.get(b.id)! }));
  if (byId.has("other")) out.push({ id: "other", name: "เรื่องอื่น ๆ", emoji: "✨", units: byId.get("other")! });
  return out;
}

const LANE = 168; // ความกว้างต่อกิ่ง (px) — จอแคบเลื่อนซ้ายขวาได้
const STEP = 118; // ระยะห่างแนวตั้งระหว่างหน่วยในกิ่ง
const TRUNK = 150; // ความสูงลำต้น

export function SkillTree({ units, gradeText, onOpen }: { units: UnitGroup[]; gradeText: string; onOpen: (key: string) => void }) {
  const currentKey = units.find((u) => u.lessons.some((l) => l.best === null))?.key;
  const currentRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center", inline: "center" });
  }, []);

  const branches = toBranches(units);
  const maxLen = Math.max(1, ...branches.map((b) => b.units.length));
  const W = branches.length * LANE;
  const H = TRUNK + 90 + (maxLen - 1) * STEP + 190; // บนสุดเผื่อป้ายชื่อกิ่ง
  const trunkTop = { x: W / 2, y: H - TRUNK };
  const laneX = (k: number) => (k + 0.5) * LANE;
  const nodeY = (j: number) => H - TRUNK - 90 - j * STEP;
  const isDone = (u: UnitGroup) => u.lessons.every((l) => l.best !== null);
  const doneCount = units.filter(isDone).length;
  const n = units.length;

  // กิ่ง: จากยอดลำต้นโค้งออกไปที่เลนของตัวเอง แล้วขึ้นตรงผ่านทุกหน่วย
  const branchPath = (k: number, upto: number) => {
    const x = laneX(k);
    let d = `M ${trunkTop.x} ${trunkTop.y} C ${trunkTop.x} ${trunkTop.y - 60} ${x} ${nodeY(0) + 70} ${x} ${nodeY(0)}`;
    if (upto > 0) d += ` L ${x} ${nodeY(upto)}`;
    return d;
  };

  return (
    <section aria-label="ต้นไม้ทักษะ" className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-50 via-lime-50 to-amber-100">
      <div className="flex items-center justify-between bg-white/70 px-4 py-3 backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">🌳 ต้นไม้ของฉัน</h1>
          <p className="text-sm text-gray-600">
            {gradeText} · {branches.length} กิ่ง · ปิดแล้ว {doneCount}/{n} บท
          </p>
        </div>
        <div className="h-3 w-24 overflow-hidden rounded-full bg-white ring-1 ring-black/5" role="img" aria-label={`ปิดแล้ว ${doneCount} จาก ${n} บท`}>
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${n ? (doneCount / n) * 100 : 0}%` }} />
        </div>
      </div>
      {/* ภาพรวมทุกกิ่ง แตะเพื่อเลื่อนไปกิ่งนั้น */}
      <div className="flex gap-2 overflow-x-auto px-4 py-2" role="list" aria-label="กิ่งของต้นไม้">
        {branches.map((b, k) => {
          const bDone = b.units.filter(isDone).length;
          return (
            <button
              key={b.id}
              role="listitem"
              onClick={() => {
                const el = scrollRef.current;
                if (el) el.scrollTo({ left: laneX(k) - el.clientWidth / 2, behavior: "smooth" });
              }}
              className={"flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold ring-1 ring-black/5 " + (bDone === b.units.length ? "bg-emerald-600 text-white" : "bg-white")}
            >
              <span aria-hidden>{b.emoji}</span>
              {b.name}
              <span className="text-xs opacity-75">
                {bDone}/{b.units.length}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={scrollRef} className="overflow-x-auto overflow-y-hidden">
        <div className="relative mx-auto" style={{ width: W, height: H }}>
          <svg aria-hidden className="absolute inset-0" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            {/* พุ่มใบหลังแต่ละกิ่ง */}
            {branches.map((b, k) => (
              <ellipse key={b.id} cx={laneX(k)} cy={(nodeY(b.units.length - 1) + nodeY(0)) / 2} rx={LANE / 2 - 6} ry={((b.units.length - 1) * STEP) / 2 + 80} fill="#bbf7d0" opacity="0.45" />
            ))}
            {/* ลำต้น */}
            <path d={`M ${W / 2} ${H - 10} L ${trunkTop.x} ${trunkTop.y}`} stroke="#a16207" strokeWidth="26" strokeLinecap="round" />
            {branches.map((b, k) => {
              const doneUpto = b.units.findIndex((u) => !isDone(u));
              const reached = doneUpto === -1 ? b.units.length - 1 : doneUpto;
              return (
                <g key={b.id}>
                  <path d={branchPath(k, b.units.length - 1)} fill="none" stroke="#d9a35b" strokeWidth="14" strokeLinecap="round" />
                  {(doneUpto !== 0 || b.units[0].lessons.some((l) => l.best !== null)) && (
                    <path d={branchPath(k, reached)} fill="none" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />
                  )}
                </g>
              );
            })}
          </svg>

          {branches.map((b, k) => {
            const bDone = b.units.filter(isDone).length;
            const topY = nodeY(b.units.length - 1);
            return (
              <div key={b.id}>
                {/* ป้ายชื่อกิ่งที่ปลายกิ่ง */}
                <div className="absolute w-36 -translate-x-1/2 text-center" style={{ left: laneX(k), top: topY - 178 }}>
                  <span className={"inline-flex flex-col items-center rounded-2xl px-3 py-1.5 text-sm leading-tight font-bold shadow-sm " + (bDone === b.units.length ? "bg-emerald-600 text-white" : "bg-white text-gray-800")}>
                    <span className="text-xl" aria-hidden>{bDone === b.units.length ? "🏆" : b.emoji}</span>
                    {b.name}
                    <span className="text-xs font-semibold opacity-75">
                      {bDone}/{b.units.length} บท
                    </span>
                  </span>
                </div>
                {b.units.map((u, j) => {
                  const doneLessons = u.lessons.filter((l) => l.best !== null).length;
                  const done = doneLessons === u.lessons.length;
                  const isCurrent = u.key === currentKey;
                  const pct = (doneLessons / u.lessons.length) * 100;
                  return (
                    <button
                      key={u.key}
                      ref={isCurrent ? currentRef : undefined}
                      onClick={() => onOpen(u.key)}
                      aria-label={`กิ่ง${b.name} บท ${u.number} ${u.unit} เรียนแล้ว ${doneLessons} จาก ${u.lessons.length} บทเรียน${isCurrent ? " เรียนต่อที่นี่" : ""}`}
                      className="group absolute flex w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center focus-visible:outline-4 focus-visible:outline-sky-600"
                      style={{ left: laneX(k), top: nodeY(j) }}
                    >
                      <span
                        className={"relative flex size-16 items-center justify-center rounded-full text-3xl shadow-md transition group-hover:scale-105 group-active:scale-95 " + (done ? "bg-emerald-100" : isCurrent ? "buk-pulse bg-amber-100" : "bg-white")}
                        style={{ boxShadow: `inset 0 0 0 5px ${done ? "#16a34a" : isCurrent ? "#f59e0b" : "#e5e7eb"}` }}
                      >
                        {!done && pct > 0 && (
                          <svg aria-hidden className="absolute inset-0" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="16" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray={`${pct} 100`} transform="rotate(-90 18 18)" />
                          </svg>
                        )}
                        <span aria-hidden className={done || isCurrent || pct > 0 ? "" : "opacity-50 grayscale"}>{unitEmoji(u.unit)}</span>
                        {done && <span aria-hidden className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">✓</span>}
                      </span>
                      <span className="mt-1 line-clamp-2 rounded-xl bg-white/90 px-2 py-0.5 text-center text-xs leading-tight font-bold shadow-sm">
                        {u.number}. {u.unit}
                      </span>
                      {isCurrent ? (
                        <span className="mt-0.5 rounded-full bg-gray-900 px-2.5 py-0.5 text-[11px] font-bold text-white">▶ เรียนต่อ · {doneLessons}/{u.lessons.length}</span>
                      ) : (
                        <span className="text-[11px] text-gray-600">{doneLessons}/{u.lessons.length} บทเรียน</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}

          <span aria-hidden className="absolute -translate-x-1/2 text-3xl" style={{ left: W / 2, bottom: 0 }}>🌱</span>
        </div>
      </div>
    </section>
  );
}
