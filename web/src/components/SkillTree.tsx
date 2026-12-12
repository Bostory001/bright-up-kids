"use client";

import { useRef, useState } from "react";
import { unitEmoji, type UnitGroup } from "@/lib/play-view";

// "ต้นไม้ทักษะ": แถวละหนึ่งหมวด (กิ่ง) วงกลมในแถว = หน่วย เรียงตามลำดับเรียน · แตะวงกลมดูรายละเอียดแล้วกดเรียน
// shortcut: จัดกิ่งจากคำในชื่อหน่วย (คณิต) ไม่ใช่ prerequisite จริง · วิชาอื่นแยกกิ่งตามเทอม — อัปเกรดเมื่อเนื้อหามีฟิลด์หมวด/ทักษะย่อย

const BRANCHES = [
  { id: "number", name: "จำนวนและการคำนวณ", emoji: "🔢", color: "#0ea5e9", words: ["จำนวน", "บวก", "ลบ", "คูณ", "หาร", "เศษส่วน", "ทศนิยม", "ร้อยละ", "อัตราส่วน", "ห.ร.ม", "ค.ร.น", "โจทย์"] },
  { id: "measure", name: "การวัด", emoji: "📏", color: "#16a34a", words: ["พื้นที่", "รอบรูป", "ปริมาตร", "ความจุ", "วัด", "ชั่ง", "ตวง", "เวลา", "เงิน", "น้ำหนัก", "ความยาว"] },
  { id: "geometry", name: "เรขาคณิต", emoji: "🔺", color: "#8b5cf6", words: ["รูป", "เรขา", "มุม", "เส้น", "จุด", "วงกลม", "ทรง", "สมมาตร"] },
  { id: "pattern", name: "แบบรูป", emoji: "🧩", color: "#eab308", words: ["แบบรูป", "ความสัมพันธ์", "สมการ"] },
  { id: "data", name: "สถิติและข้อมูล", emoji: "📊", color: "#f97316", words: ["แผนภูมิ", "ตาราง", "สถิติ", "ข้อมูล", "ความน่าจะเป็น"] },
] as const;
const TERM_COLORS = ["#0ea5e9", "#16a34a", "#8b5cf6", "#f97316"];

// ลำดับการจับคู่คำ ≠ ลำดับกิ่ง: "แผนภูมิรูปภาพ" ต้องเป็นสถิติ ไม่ใช่เรขาคณิต · "รอบรูป/พื้นที่" เป็นการวัด
const MATCH_ORDER = ["data", "measure", "pattern", "number", "geometry"].map((id) => BRANCHES.find((b) => b.id === id)!);

export type Branch = { id: string; name: string; emoji: string; color: string; units: UnitGroup[] };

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
    if (terms.length > 1) return terms.map((t, i) => ({ id: `t${t}`, name: `เทอม ${t}`, emoji: "📘", color: TERM_COLORS[i % TERM_COLORS.length], units: units.filter((u) => u.term === t) }));
    return [{ id: "all", name: "บทเรียน", emoji: "📘", color: TERM_COLORS[0], units }];
  }
  const out: Branch[] = BRANCHES.filter((b) => byId.has(b.id)).map((b) => ({ id: b.id, name: b.name, emoji: b.emoji, color: b.color, units: byId.get(b.id)! }));
  if (byId.has("other")) out.push({ id: "other", name: "เรื่องอื่น ๆ", emoji: "✨", color: "#64748b", units: byId.get("other")! });
  return out;
}

export const unitDone = (u: UnitGroup) => u.lessons.filter((l) => l.best !== null).length;
export const unitState = (u: UnitGroup) => (unitDone(u) === u.lessons.length ? "done" : unitDone(u) > 0 ? "doing" : "todo");
const STATE_TEXT = { done: "ปิดแล้ว", doing: "กำลังเรียน", todo: "ยังไม่เริ่ม" } as const;

export function SkillTree({ units, gradeText, title, onOpen }: { units: UnitGroup[]; gradeText: string; title: string; onOpen: (key: string) => void }) {
  const branches = toBranches(units);
  const firstOpen = units.find((u) => unitState(u) === "doing") ?? units.find((u) => unitState(u) === "todo") ?? units[0];
  const [pick, setPick] = useState<string | undefined>(firstOpen?.key);
  const asideRef = useRef<HTMLElement>(null);
  const count = { done: 0, doing: 0, todo: 0 };
  units.forEach((u) => count[unitState(u)]++);
  const sel = units.find((u) => u.key === pick) ?? firstOpen;
  const selBranch = branches.find((b) => b.units.includes(sel!));

  return (
    <section aria-label="ต้นไม้ทักษะ" className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{title}</h1>
        <div className="flex gap-1.5 text-xs font-bold">
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900"><b className="text-sm">{count.done}</b> ปิดแล้ว</span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900"><b className="text-sm">{count.doing}</b> กำลังเรียน</span>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-700"><b className="text-sm">{count.todo}</b> ยังไม่เริ่ม</span>
        </div>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_17rem]">
        <ul className="divide-y divide-gray-100">
          {branches.map((b) => (
            <li key={b.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
              <span className="flex w-40 shrink-0 items-center gap-2 text-sm font-bold">
                <span aria-hidden className="size-2.5 rounded-full" style={{ background: b.color }} />
                {b.name}
                <span className="text-xs font-semibold text-gray-500">{b.units.filter((u) => unitState(u) === "done").length}/{b.units.length}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                {b.units.map((u) => {
                  const st = unitState(u);
                  const pct = (unitDone(u) / u.lessons.length) * 100;
                  return (
                    <button
                      key={u.key}
                      onClick={() => { setPick(u.key); requestAnimationFrame(() => asideRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })); }}
                      aria-pressed={u.key === sel?.key}
                      aria-label={`บท ${u.number} ${u.unit} ${STATE_TEXT[st]} ${unitDone(u)} จาก ${u.lessons.length} บทเรียน`}
                      title={u.unit}
                      className={"relative flex size-14 items-center justify-center rounded-full bg-white text-2xl transition active:scale-95 focus-visible:outline-4 focus-visible:outline-sky-600 " + (u.key === sel?.key ? "scale-110 shadow-lg" : "shadow-sm")}
                    >
                      <svg aria-hidden className="absolute inset-0" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="16.5" fill="none" stroke="#e5e7eb" strokeWidth="2.5" />
                        {pct > 0 && <circle cx="18" cy="18" r="16.5" fill="none" stroke={b.color} strokeWidth="2.5" strokeLinecap="round" pathLength={100} strokeDasharray={`${pct} 100`} transform="rotate(-90 18 18)" />}
                      </svg>
                      <span aria-hidden className={st === "todo" ? "opacity-40 grayscale" : ""}>{unitEmoji(u.unit)}</span>
                      {st === "done" && <span aria-hidden className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-white ring-2 ring-white">✓</span>}
                    </button>
                  );
                })}
              </span>
            </li>
          ))}
        </ul>

        {sel && (
          <aside ref={asideRef} aria-live="polite" className="self-start rounded-3xl p-4" style={{ background: `${selBranch?.color ?? "#16a34a"}1a` }}>
            <span aria-hidden className="mx-auto flex size-24 items-center justify-center rounded-full bg-white text-5xl shadow-md lg:mx-0">{unitEmoji(sel.unit)}</span>
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-bold">
              <span className="rounded-full bg-gray-900 px-2.5 py-0.5 text-white">{STATE_TEXT[unitState(sel)]}</span>
              {selBranch && <span className="rounded-full bg-white px-2.5 py-0.5">{selBranch.name}</span>}
              <span className="rounded-full bg-white px-2.5 py-0.5">{gradeText}</span>
            </div>
            <h2 className="mt-2 text-xl font-bold">บท {sel.number} · {sel.unit}</h2>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full" style={{ width: `${(unitDone(sel) / sel.lessons.length) * 100}%`, background: selBranch?.color }} />
            </div>
            <p className="mt-1 text-sm"><b>{unitDone(sel)}</b> จาก {sel.lessons.length} บทเรียน</p>
            <button onClick={() => onOpen(sel.key)} className="mt-3 min-h-16 w-full rounded-2xl bg-amber-400 text-lg font-bold text-gray-950 shadow-[0_4px_0_#d97706] active:translate-y-0.5 active:shadow-none">
              {unitState(sel) === "done" ? "ทบทวนบทนี้ →" : "เรียนบทนี้ →"}
            </button>
          </aside>
        )}
      </div>
    </section>
  );
}
