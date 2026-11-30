"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { HSK1_EXAMPLES } from "@/lib/hsk1-examples";
import { speakZh } from "@/lib/speak-zh";
import { HSK1_LESSONS } from "@/lib/hsk1-words";
import { RADICAL } from "@/lib/hsk1-radicals";
import { useRouter } from "next/navigation";

// คลังคำศัพท์จีน (Vocab Explorer) — เปิดดู ค้นหา ฟังเสียง ทำเครื่องหมาย "รู้แล้ว" ได้ทุกระดับ HSK
// ข้อมูลคำไม่ใช่ความลับ อ่านจากไฟล์ในแอปตรง ๆ ไม่เรียก API · "รู้แล้ว" เก็บในเบราว์เซอร์ของเครื่องนี้เท่านั้น (ไม่บันทึกข้อมูลเด็ก)
// ระดับอื่นเพิ่มได้โดยเติมรายการใน LEVELS (ต้องมีไฟล์คำของระดับนั้น) — ตอนนี้มี HSK1 (150 คำ) ที่ตรวจแล้ว

interface Entry {
  zh: string;
  py: string;
  th: string;
  unit: string;
}

const HSK1: Entry[] = HSK1_LESSONS.flatMap((l) => l.words.map((w) => ({ ...w, unit: l.unit })));

const LEVELS: { id: string; label: string; words: Entry[] | null }[] = [
  { id: "hsk1", label: "HSK 1", words: HSK1 },
  { id: "hsk2", label: "HSK 2", words: null },
  { id: "hsk3", label: "HSK 3", words: null },
  { id: "hsk4", label: "HSK 4", words: null },
  { id: "hsk5", label: "HSK 5", words: null },
  { id: "hsk6", label: "HSK 6", words: null },
];

type View = "level" | "topic" | "root" | "radical";
const VIEWS: { id: View; label: string }[] = [
  { id: "level", label: "🎓 ระดับ HSK" },
  { id: "topic", label: "💼 การใช้งาน" },
  { id: "root", label: "🌳 รากคำ" },
  { id: "radical", label: "🧩 部首" },
];
const DECK_KEY = "buk-custom-deck";
const KNOWN_KEY = "buk-vocab-known";
const noTone = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const plain = (zh: string) => zh.replace(/（.*?）/g, "");

export default function VocabPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("level");
  const [topic, setTopic] = useState<string | null>(null);
  const [levelId, setLevelId] = useState("hsk1");
  const [q, setQ] = useState("");
  const [showPinyin, setShowPinyin] = useState(true);
  const [sort, setSort] = useState<"unit" | "az">("unit");
  const [hideKnown, setHideKnown] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KNOWN_KEY);
      // อ่านค่าจากเบราว์เซอร์หลังโหลด (กัน hydration ไม่ตรงกับ SSR)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setKnown(new Set(JSON.parse(raw) as string[]));
    } catch { /* ใช้แบบไม่จำก็ได้ */ }
  }, []);
  function saveKnown(next: Set<string>) {
    setKnown(next);
    try { localStorage.setItem(KNOWN_KEY, JSON.stringify([...next])); } catch { /* ข้าม */ }
  }
  const toggle = (zh: string) => {
    const next = new Set(known);
    if (next.has(zh)) next.delete(zh); else next.add(zh);
    saveKnown(next);
  };

  const level = LEVELS.find((l) => l.id === levelId)!;
  const all = useMemo(() => level.words ?? [], [level]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = all.filter((w) => !needle || w.zh.includes(needle) || noTone(w.py).includes(noTone(needle)) || w.th.toLowerCase().includes(needle));
    if (view === "topic" && topic) list = list.filter((w) => w.unit === topic);
    if (hideKnown) list = list.filter((w) => !known.has(w.zh));
    if (sort === "az") list = [...list].sort((a, b) => noTone(a.py).localeCompare(noTone(b.py)));
    return list;
  }, [all, q, hideKnown, known, sort, view, topic]);
  const knownCount = all.filter((w) => known.has(w.zh)).length;
  const units = sort === "unit" ? [...new Set(rows.map((r) => r.unit))] : [""];
  // กลุ่มสำหรับมุมมอง รากคำ (อักษรที่อยู่ในหลายคำ) และ 部首
  const chars = (w: Entry) => [...new Set([...plain(w.zh)])];
  const rootGroups = useMemo(() => {
    const m = new Map<string, Entry[]>();
    for (const w of rows) for (const c of chars(w)) m.set(c, [...(m.get(c) ?? []), w]);
    return [...m.entries()].filter(([, ws]) => ws.length >= 2).sort((a, b) => b[1].length - a[1].length);
  }, [rows]);
  const radicalGroups = useMemo(() => {
    const m = new Map<string, Entry[]>();
    for (const w of rows) for (const r of new Set(chars(w).map((c) => RADICAL[c]).filter(Boolean))) m.set(r, [...(m.get(r) ?? []), w]);
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [rows]);
  // ความหมายของอักษรเดี่ยว (ถ้าอักษรนั้นเป็นคำในรายการเอง) ใช้แสดงในชิปส่วนประกอบ
  const single = useMemo(() => {
    const m = new Map<string, string>();
    for (const w of all) if ([...plain(w.zh)].length === 1) m.set(plain(w.zh), w.th.split(/[,/;（(]/)[0].trim());
    return m;
  }, [all]);
  const topics = HSK1_LESSONS.map((l) => ({ unit: l.unit, n: l.words.length }));
  const groups: { key: string; title: string; ws: Entry[] }[] =
    view === "root" ? rootGroups.map(([c, ws]) => ({ key: c, title: `${c} · ${ws.length} คำ`, ws }))
    : view === "radical" ? radicalGroups.map(([r, ws]) => ({ key: r, title: `部首 ${r} · ${ws.length} คำ`, ws }))
    : units.map((u) => ({ key: u, title: u, ws: rows.filter((r) => sort !== "unit" || r.unit === u) }));
  function playDeck() {
    try { localStorage.setItem(DECK_KEY, JSON.stringify(rows.map((r) => ({ zh: r.zh, py: r.py, th: r.th, unit: r.unit })))); } catch { /* ข้าม */ }
    router.push("/play/flashcards?deck=custom");
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 pb-10">
      <header className="flex items-center gap-3 bg-red-800 px-4 py-4 text-white shadow">
        <Link href="/play" aria-label="กลับ" className="flex min-h-12 min-w-12 items-center justify-center rounded-full text-2xl font-bold">←</Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold">📖 คลังคำศัพท์จีน</h1>
          <p className="text-xs text-red-100">เปิดดู ค้นหา ฟังเสียง และติ๊กคำที่จำได้แล้ว</p>
        </div>
        <Link href="/play/flashcards" className="rounded-full bg-white/20 px-3 py-2 text-sm font-bold">🀄 เล่นการ์ด</Link>
      </header>

      <div className="grid gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ค้นหา: 汉字, pinyin หรือคำไทย"
            aria-label="ค้นหาคำศัพท์"
            className="min-h-12 min-w-0 flex-1 rounded-full border-2 border-red-200 bg-white px-4 text-base"
          />
          <label className="flex min-h-12 items-center gap-2 rounded-full border-2 border-red-200 bg-white px-4 text-sm font-bold">
            <input type="checkbox" checked={showPinyin} onChange={(e) => setShowPinyin(e.target.checked)} className="size-5" /> พินอิน
          </label>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="มุมมอง">
          {VIEWS.map((v) => (
            <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)} className={"min-h-11 rounded-full border-2 px-4 text-sm font-bold " + (view === v.id ? "border-red-800 bg-red-800 text-white" : "border-red-200 bg-white")}>{v.label}</button>
          ))}
        </div>

        {view === "topic" && (
          <div className="flex flex-wrap gap-2" aria-label="หัวข้อการใช้งาน">
            <button onClick={() => setTopic(null)} aria-pressed={topic === null} className={"min-h-10 rounded-full border-2 px-3 text-sm font-bold " + (topic === null ? "border-amber-500 bg-amber-200" : "border-gray-200 bg-white")}>ทั้งหมด {all.length}</button>
            {topics.map((t) => (
              <button key={t.unit} onClick={() => setTopic(t.unit)} aria-pressed={topic === t.unit} className={"min-h-10 rounded-full border-2 px-3 text-sm font-bold " + (topic === t.unit ? "border-amber-500 bg-amber-200" : "border-gray-200 bg-white")}>{t.unit} <span className="font-normal text-gray-500">{t.n}</span></button>
            ))}
          </div>
        )}
        {view === "root" && <p className="rounded-xl bg-amber-50 p-3 text-sm">อักษรตัวเดียวกันที่ปรากฏในหลายคำ เช่น 学 ใน 学生 / 学校 / 同学 — จำคำเป็นกลุ่มได้ง่ายขึ้น</p>}
        {view === "radical" && <p className="rounded-xl bg-amber-50 p-3 text-sm">จัดคำตาม 部首 (ส่วนประกอบหลักของอักษร) เช่น 讠 = คำพูด · 氵 = น้ำ · 口 = ปาก <span className="text-gray-500">(การจัดหมวด 部首 รอครูจีนตรวจ)</span></p>}

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" role="tablist" aria-label="ระดับ HSK">
          {LEVELS.map((l) => {
            const n = l.words?.length ?? 0;
            const k = l.words ? l.words.filter((w) => known.has(w.zh)).length : 0;
            const on = l.id === levelId;
            return (
              <button
                key={l.id}
                role="tab"
                aria-selected={on}
                disabled={!l.words}
                onClick={() => setLevelId(l.id)}
                className={"rounded-2xl border-2 p-3 text-left disabled:opacity-50 " + (on ? "border-red-800 bg-red-800 text-white" : "border-red-200 bg-white")}
              >
                <div className="text-sm font-bold">{l.label}</div>
                {l.words ? (
                  <>
                    <div className="text-2xl font-bold">{n}</div>
                    <div className="text-xs">รู้แล้ว {k}</div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/10"><div className={"h-full " + (on ? "bg-yellow-300" : "bg-red-700")} style={{ width: `${n ? (k / n) * 100 : 0}%` }} /></div>
                  </>
                ) : (
                  <div className="text-xs">เร็ว ๆ นี้</div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-red-900">{level.label} <span className="text-sm font-normal text-gray-600">· {all.length} คำ · แสดง {rows.length}</span></h2>
          <div className="ml-auto flex flex-wrap gap-2 text-sm font-bold">
            <button onClick={() => setSort("unit")} aria-pressed={sort === "unit"} className={"min-h-10 rounded-full border-2 px-3 " + (sort === "unit" ? "border-amber-500 bg-amber-100" : "border-gray-200 bg-white")}>เรียงตามหมวด</button>
            <button onClick={() => setSort("az")} aria-pressed={sort === "az"} className={"min-h-10 rounded-full border-2 px-3 " + (sort === "az" ? "border-amber-500 bg-amber-100" : "border-gray-200 bg-white")}>A–Z</button>
            <button onClick={() => setHideKnown(!hideKnown)} aria-pressed={hideKnown} className={"min-h-10 rounded-full border-2 px-3 " + (hideKnown ? "border-amber-500 bg-amber-100" : "border-gray-200 bg-white")}>ซ่อนคำที่รู้แล้ว</button>
            <button onClick={playDeck} disabled={rows.length === 0} className="min-h-10 rounded-full border-2 border-red-800 bg-red-800 px-3 text-white disabled:opacity-40">🃏 เล่นการ์ดชุดนี้ ({rows.length})</button>
            <button onClick={() => saveKnown(new Set([...known, ...rows.map((r) => r.zh)]))} className="min-h-10 rounded-full border-2 border-gray-200 bg-white px-3">✓ รู้ทั้งหมดที่เห็น</button>
            {knownCount > 0 && <button onClick={() => { if (confirm("ล้างเครื่องหมาย 'รู้แล้ว' ทั้งหมดของเครื่องนี้?")) saveKnown(new Set()); }} className="min-h-10 rounded-full border-2 border-gray-200 bg-white px-3 text-gray-600">ล้าง</button>}
          </div>
        </div>

        {rows.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-gray-600">ไม่พบคำที่ตรงกับที่ค้นหา</p>}
        {groups.map((g) => (
          <section key={g.key} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            {g.title && <h3 className="bg-red-50 px-4 py-2 text-sm font-bold text-red-900">{g.title}</h3>}
            <ul>
              {g.ws.map((w) => {
                const isKnown = known.has(w.zh);
                const ex = HSK1_EXAMPLES[plain(w.zh)]?.[0];
                return (
                  <li key={g.key + w.zh + w.py} className={"border-t border-gray-100 " + (isKnown ? "bg-green-50/60" : "")}>
                    <div className="flex items-center gap-2 px-3 py-2">
                      <button onClick={() => toggle(w.zh)} aria-pressed={isKnown} aria-label={`${plain(w.zh)} รู้แล้ว`} className={"flex size-9 shrink-0 items-center justify-center rounded-lg border-2 text-lg font-bold " + (isKnown ? "border-green-600 bg-green-600 text-white" : "border-gray-300 bg-white")}>{isKnown ? "✓" : ""}</button>
                      <button onClick={() => setOpen(open === w.zh + w.py ? null : w.zh + w.py)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={open === w.zh + w.py}>
                        <span className="w-24 shrink-0 text-3xl font-bold">{w.zh}</span>
                        {showPinyin && <span className="w-24 shrink-0 text-base font-bold text-orange-700">{w.py}</span>}
                        <span className="min-w-0 flex-1 text-base">{w.th}</span>
                      </button>
                      <button onClick={() => speakZh(w.zh)} aria-label={`ฟังเสียง ${plain(w.zh)}`} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-lg">🔊</button>
                    </div>
                    {plain(w.zh).length > 1 && (
                      <div className="flex flex-wrap gap-1.5 px-3 pb-2 pl-14" aria-label="ส่วนประกอบของคำ">
                        {chars(w).map((c) => (
                          <button key={c} onClick={() => { setQ(c); setView("root"); window.scrollTo({ top: 0, behavior: "smooth" }); }} title="ดูคำอื่นที่มีอักษรนี้" className="rounded-lg border border-red-200 bg-red-50 px-2 py-0.5 text-sm">
                            <b className="text-base">{c}</b>{RADICAL[c] && <span className="ml-1 text-xs text-gray-500">{RADICAL[c]}</span>}{single.get(c) && <span className="ml-1 text-xs text-red-900">{single.get(c)}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                    {open === w.zh + w.py && (
                      <div className="mx-3 mb-3 grid gap-1 rounded-xl bg-amber-50 p-3 text-sm">
                        <p>หมวด: <b>{w.unit}</b></p>
                        {ex ? (
                          <>
                            <p className="flex items-center gap-2 text-lg font-bold">{ex.zh} <button onClick={() => speakZh(ex.zh)} aria-label="ฟังประโยค" className="flex size-8 items-center justify-center rounded-full bg-amber-100 text-base">🔊</button></p>
                            {showPinyin && <p className="text-orange-700">{ex.py}</p>}
                            <p>{ex.th}</p>
                          </>
                        ) : <p className="text-gray-500">ยังไม่มีประโยคตัวอย่างสำหรับคำนี้</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="text-center text-xs text-gray-500">คำศัพท์และคำแปลไทยยังรอครูจีนตรวจ · ติ๊ก “รู้แล้ว” เก็บในเครื่องนี้เท่านั้น</p>
      </div>
    </main>
  );
}
