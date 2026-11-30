"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HSK1_EXAMPLES } from "@/lib/hsk1-examples";
import { speakZh } from "@/lib/speak-zh";
import { HSK1_LESSONS, type Word } from "@/lib/hsk1-words";

// Flashcard ท่องศัพท์ HSK1 — ข้อมูลคำไม่ใช่ความลับ จึงอ่านจากไฟล์ในแอปตรง ๆ ไม่เรียก API
// สถานะ "จำได้/ยังไม่จำ" เก็บแค่ในหน้านี้ (ไม่บันทึกข้อมูลเด็ก ไม่ให้เหรียญ/XP)
// ลูกเล่น: แตะไพ่พลิก 3 มิติ · ปัดขวา = จำได้ ปัดซ้าย = ยังไม่จำ · กองไพ่ซ้อนด้านหลัง · สลับด้านหน้าไพ่ (จีน/ไทย) · สุ่มไพ่ · เปิด-ปิดพินอิน · ปุ่มลัดคีย์บอร์ด

type Card = Word & { unit: string };

const BIG = "min-h-16 rounded-2xl px-4 text-lg font-bold shadow-sm active:scale-95 focus-visible:outline-4 focus-visible:outline-sky-600";
const SWIPE_AT = 90; // ปัดเกินกี่พิกเซลถึงนับเป็นคำตอบ
const hidden = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as const;

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Deck({ title, words, onBack }: { title: string; words: Card[]; onBack: () => void }) {
  const [queue, setQueue] = useState<Card[]>(() => shuffled(words));
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [front, setFront] = useState<"zh" | "th">("zh");
  const [showPinyin, setShowPinyin] = useState(true);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exit, setExit] = useState<"left" | "right" | null>(null);
  const startX = useRef(0);
  const moved = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = words.length;
  const card = queue[0];

  const [autoSpeak, setAutoSpeak] = useState(true);
  // เปิดไพ่ใบใหม่ด้านจีน = ออกเสียงให้เลย (ด้านไทยไม่อ่าน เพราะจะเฉลยคำตอบ)
  useEffect(() => {
    if (autoSpeak && front === "zh" && card) speakZh(card.zh);
  }, [card, front, autoSpeak]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  // ปุ่มลัดคีย์บอร์ดทั้งหน้า: ← ยังไม่จำ · → จำได้ · Space/Enter พลิก
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    const on = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  function answer(gotIt: boolean) {
    setFlipped(false);
    setDx(0);
    setExit(null);
    if (gotIt) setKnown((k) => k + 1);
    // ยังไม่จำ = ส่งไปท้ายกอง วนมาถามใหม่จนกว่าจะจำได้ทุกใบ
    setQueue((q) => (gotIt ? q.slice(1) : [...q.slice(1), q[0]]));
  }
  // ไพ่ลอยออกด้านข้างก่อนค่อยเปลี่ยนใบ
  function commit(gotIt: boolean) {
    if (exit || !card) return;
    if (reducedMotion()) return answer(gotIt);
    setExit(gotIt ? "right" : "left");
    timer.current = setTimeout(() => answer(gotIt), 260);
  }
  function restart() {
    setQueue(shuffled(words));
    setKnown(0);
    setFlipped(false);
    setDx(0);
    setExit(null);
  }
  function flip() {
    if (!card || exit) return;
    const next = !flipped;
    setFlipped(next);
    // เสียงอ่านจีนตอนเห็นคำจีนด้านหน้า หรือตอนพลิกมาเห็นคำจีนด้านหลัง
    if ((front === "zh") !== next) speakZh(card.zh);
  }

  function onDown(e: React.PointerEvent) {
    if (exit) return;
    startX.current = e.clientX;
    moved.current = 0;
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onMove(e: React.PointerEvent) {
    if (!dragging) return;
    const d = e.clientX - startX.current;
    moved.current = Math.max(moved.current, Math.abs(d));
    setDx(d);
  }
  function onUp() {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(dx) >= SWIPE_AT) commit(dx > 0);
    else {
      setDx(0);
      if (moved.current < 6) flip(); // แตะเฉย ๆ = พลิก
    }
  }
  function onKey(e: { key: string; target?: EventTarget | null; preventDefault: () => void }) {
    const t = e.target as HTMLElement | null;
    if (t && /^(INPUT|TEXTAREA|SELECT|A)$/.test(t.tagName)) return;
    if (t?.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return; // ให้ปุ่มทำงานของมันเอง
    if (e.key === "ArrowRight") { e.preventDefault(); commit(true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); commit(false); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
  }
  useEffect(() => { keyHandler.current = onKey; });

  const offset = exit === "right" ? 700 : exit === "left" ? -700 : dx;
  const tilt = offset / 18;
  const lean = Math.min(1, Math.abs(dx) / SWIPE_AT);
  const example = card ? (HSK1_EXAMPLES[card.zh.replace(/（.*?）/g, "")] ?? [])[0] : undefined;

  const zhSide = card && (
    <span className="grid gap-2">
      {showPinyin && <span className="text-2xl font-bold text-orange-700">{card.py}</span>}
      <span className="text-7xl font-bold leading-tight text-red-900">{card.zh}</span>
    </span>
  );
  const thSide = card && <span className="text-3xl font-bold leading-snug text-gray-900">{card.th}</span>;

  return (
    <div className="mx-auto grid max-w-xl gap-4 overflow-x-clip p-4">
      <button onClick={onBack} className="justify-self-start text-sky-800 underline">← เลือกบทอื่น</button>
      <div className="flex items-end justify-between gap-2">
        <h1 className="text-xl font-bold">{title}</h1>
        <label className="flex min-h-10 items-center gap-2 rounded-full border-2 border-red-200 bg-white px-3 text-sm font-bold">
          <input type="checkbox" checked={showPinyin} onChange={(e) => setShowPinyin(e.target.checked)} className="size-4" /> พินอิน
        </label>
      </div>
      <div role="progressbar" aria-label="ความคืบหน้า" aria-valuemin={0} aria-valuemax={total} aria-valuenow={known} className="h-4 overflow-hidden rounded-full bg-gray-200">
        <div className="h-full bg-emerald-500 transition-all duration-500 motion-reduce:transition-none" style={{ width: `${(known / total) * 100}%` }} />
      </div>

      {card ? (
        <>
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="rounded-full bg-white px-3 py-2 shadow-sm">จำได้ {known} · เหลือ {queue.length} คำ</span>
            <span className="flex gap-2">
              <button onClick={() => setAutoSpeak(!autoSpeak)} aria-pressed={autoSpeak} className="min-h-10 rounded-full bg-white px-3 shadow-sm">{autoSpeak ? "🔊 อ่านอัตโนมัติ" : "🔇 ปิดเสียงอัตโนมัติ"}</button>
              <button onClick={() => { setFront(front === "zh" ? "th" : "zh"); setFlipped(false); }} className="min-h-10 rounded-full bg-white px-3 shadow-sm" aria-label="สลับด้านหน้าไพ่">🔄 หน้า: {front === "zh" ? "จีน" : "ไทย"}</button>
              <button onClick={() => { setQueue((q) => shuffled(q)); setFlipped(false); }} className="min-h-10 rounded-full bg-white px-3 shadow-sm" aria-label="สุ่มลำดับไพ่">🔀</button>
            </span>
          </div>
          <p className="text-center text-xs text-gray-500">แตะไพ่เพื่อพลิก · ปัดขวา = จำได้ · ปัดซ้าย = ยังไม่จำ (หรือใช้ปุ่ม ← → Space)</p>

          <div className="relative mx-auto h-80 w-64 select-none sm:h-96 sm:w-72" style={{ perspective: 1200 }}>
            {/* กองไพ่ซ้อนด้านหลัง */}
            {queue.length > 2 && <div aria-hidden="true" className="absolute inset-0 rotate-[5deg] rounded-3xl border-2 border-red-100 bg-white shadow" />}
            {queue.length > 1 && <div aria-hidden="true" className="absolute inset-0 -rotate-[3deg] rounded-3xl border-2 border-red-100 bg-white shadow" />}

            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? "ไพ่พลิกแล้ว กด Space เพื่อพลิกกลับ" : "แตะเพื่อพลิกไพ่"}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              className="absolute inset-0 cursor-grab outline-none focus-visible:ring-4 focus-visible:ring-sky-500 active:cursor-grabbing"
              style={{
                transform: `translateX(${offset}px) rotate(${tilt}deg)`,
                transition: dragging ? "none" : "transform 0.26s ease-out, opacity 0.26s",
                opacity: exit ? 0 : 1,
                touchAction: "pan-y",
              }}
            >
              <div className="relative h-full w-full transition-transform duration-500 motion-reduce:duration-0" style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
                {/* ด้านหน้า */}
                <div style={hidden} className="absolute inset-0 grid place-items-center rounded-3xl border-4 border-amber-300 bg-white p-4 text-center shadow-lg">
                  <span className="absolute left-4 top-3 text-xs font-bold text-gray-500">{card.unit}</span>
                  {front === "zh" ? zhSide : thSide}
                  <span className="absolute bottom-3 text-xs text-gray-400">แตะเพื่อพลิก</span>
                </div>
                {/* ด้านหลัง */}
                <div style={{ ...hidden, transform: "rotateY(180deg)" }} className="absolute inset-0 grid place-items-center overflow-y-auto rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-red-800 to-red-900 p-4 text-center text-white shadow-lg">
                  <span className="grid gap-2">
                    {front === "zh" ? (
                      <>
                        <span className="text-3xl font-bold leading-snug">{card.th}</span>
                        <span className="text-xl text-amber-200">{card.py}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-6xl font-bold leading-tight">{card.zh}</span>
                        <span className="text-xl text-amber-200">{card.py}</span>
                      </>
                    )}
                    {example && (
                      <span className="mt-2 grid gap-0.5 rounded-2xl bg-white/15 p-2 text-left text-sm">
                        <span className="font-bold">{example.zh}</span>
                        <span className="text-amber-200">{example.py}</span>
                        <span>{example.th}</span>
                      </span>
                    )}
                  </span>
                </div>
              </div>
              {/* ป้ายสีตอนลากไพ่ */}
              {dx > 10 && <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center rounded-3xl bg-emerald-500/60 text-4xl font-bold text-white" style={{ opacity: lean }}>✅ จำได้</div>}
              {dx < -10 && <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center rounded-3xl bg-rose-500/60 text-4xl font-bold text-white" style={{ opacity: lean }}>🔁 ยังไม่จำ</div>}
            </div>
          </div>

          <div className="flex items-center justify-center gap-5">
            <button onClick={() => commit(false)} aria-label="ยังไม่จำ" className="flex size-16 items-center justify-center rounded-full border-4 border-rose-700 bg-white text-3xl text-rose-700 shadow-sm active:scale-90">✕</button>
            <button onClick={() => speakZh(card.zh)} aria-label="ฟังเสียงจีน" className="flex size-14 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-100 text-2xl shadow-sm active:scale-90">🔊</button>
            <button onClick={() => commit(true)} aria-label="จำได้" className="flex size-16 items-center justify-center rounded-full bg-emerald-600 text-3xl text-white shadow-sm active:scale-90">✓</button>
          </div>
        </>
      ) : (
        <div className="relative grid gap-3 overflow-hidden rounded-3xl bg-white p-6 text-center shadow-md">
          <style>{`@keyframes buk-fall{0%{transform:translateY(-30px) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(360deg);opacity:0}}@media (prefers-reduced-motion:reduce){.buk-confetti{display:none}}`}</style>
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} aria-hidden="true" className="buk-confetti pointer-events-none absolute top-0 text-2xl" style={{ left: `${(i * 37) % 96}%`, animation: `buk-fall ${2 + (i % 5) * 0.4}s ease-in ${(i % 7) * 0.15}s infinite` }}>{["🎉", "⭐", "🎊", "✨"][i % 4]}</span>
          ))}
          <div className="text-6xl">🎉</div>
          <p className="text-xl font-bold">เก่งมาก! จำครบ {total} คำแล้ว</p>
          <button onClick={restart} className={BIG + " bg-amber-500 text-gray-950"}>ท่องอีกรอบ</button>
          <button onClick={onBack} className={BIG + " bg-white text-sky-900 border-2 border-sky-200"}>เลือกบทอื่น</button>
        </div>
      )}
    </div>
  );
}

export default function FlashcardsPage() {
  const [pick, setPick] = useState<number | "all" | null>(null);
  const [custom, setCustom] = useState<Card[] | null>(null);

  useEffect(() => {
    // ชุดการ์ดที่สร้างจากคลังคำศัพท์ (เก็บในเครื่องนี้) — เปิดด้วย ?deck=custom
    try {
      if (new URLSearchParams(window.location.search).get("deck") !== "custom") return;
      const raw = JSON.parse(localStorage.getItem("buk-custom-deck") ?? "[]") as Card[];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(raw) && raw.length > 0) setCustom(raw);
    } catch { /* ไม่มีชุดที่บันทึกไว้ = แสดงหน้าเลือกบทตามปกติ */ }
  }, []);

  if (custom) {
    return <Deck key="custom" title={`ชุดที่เลือก (${custom.length} คำ)`} words={custom} onBack={() => { setCustom(null); window.history.replaceState(null, "", "/play/flashcards"); }} />;
  }

  if (pick !== null) {
    const lessons = pick === "all" ? HSK1_LESSONS : [HSK1_LESSONS[pick]];
    const words: Card[] = lessons.flatMap((l) => l.words.map((w) => ({ ...w, unit: l.unit })));
    const title = pick === "all" ? "ทุกบท (150 คำ)" : HSK1_LESSONS[pick].title;
    // key เปลี่ยนเมื่อเลือกบทใหม่ เพื่อรีเซ็ตกองการ์ด
    return <Deck key={String(pick)} title={title} words={words} onBack={() => setPick(null)} />;
  }

  return (
    <div className="mx-auto grid max-w-xl gap-3 p-4">
      <Link href="/play" className="justify-self-start text-sky-800 underline">← กลับหน้าเรียน</Link>
      <h1 className="text-2xl font-bold">🀄 Flashcard ท่องศัพท์ HSK1</h1>
      <p className="text-gray-600">เลือกบทที่อยากท่อง · ฝึกเล่นได้ไม่จำกัด ไม่นับโควตาโจทย์ประจำวัน</p>
      <Link href="/play/vocab" className={BIG + " flex items-center justify-center bg-orange-50 text-orange-900"}>📖 เปิดคลังคำศัพท์</Link>
      <button onClick={() => setPick("all")} className={BIG + " bg-amber-500 text-gray-950"}>ท่องทุกบท (150 คำ) 🎲</button>
      {HSK1_LESSONS.map((l, i) => (
        <button key={l.title} onClick={() => setPick(i)} className={BIG + " flex items-center justify-between bg-white text-left"}>
          <span>{l.title.replace("HSK1 ", "")}</span>
          <span className="text-sm font-normal text-gray-500">{l.words.length} คำ</span>
        </button>
      ))}
    </div>
  );
}
