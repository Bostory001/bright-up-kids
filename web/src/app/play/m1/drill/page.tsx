"use client";

import { Mali } from "next/font/google";
import Image from "next/image";
import { useEffect, useState } from "react";
import { BIG } from "@/components/M1Kit";
import { M1Scene } from "@/components/M1Scenes";
import { type Drill, DRILLS } from "@/lib/m1-drill";

const mali = Mali({ weight: ["500", "700"], subsets: ["thai", "latin"] });
const STEP_MS = 5000;
type Mark = "ok" | "miss";

// ลองตอบก่อน → ดูภาพเคลื่อนไหวทีละจังหวะ → สูตรจำ → ข้อแฝด
export default function M1DrillPage() {
  const [at, setAt] = useState(0);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const done = DRILLS.filter((d) => marks[d.id]).length;
  const go = (i: number) => { setAt(i); window.scrollTo(0, 0); };
  const missed = DRILLS.filter((d) => marks[d.id] === "miss");
  return (
    <main className={mali.className + " m1-note min-h-full flex-1 pb-24 font-medium"}>
      <div className="mx-auto grid w-full max-w-3xl gap-4 p-4 pr-20">
        <header className="flex flex-wrap items-center gap-3">
          <a href="/play/m1" className={BIG + " flex items-center bg-white ring-2 ring-[#e6d8c9]"}>← กลับ</a>
          <h1 className="text-2xl font-bold">🎬 ตะลุยโจทย์สังคม</h1>
        </header>
        <nav aria-label="เลือกข้อ" className="flex flex-wrap gap-2">
          {DRILLS.map((d, i) => (
            <button key={d.id} type="button" aria-current={i === at ? "step" : undefined} aria-label={`ข้อ ${i + 1} ${d.title}${marks[d.id] === "ok" ? " ถูกแล้ว" : marks[d.id] ? " ควรทบทวน" : ""}`} onClick={() => go(i)} className={"size-16 rounded-2xl text-lg font-bold m1-press ring-2 focus-visible:outline-4 focus-visible:outline-sky-600 " + (i === at ? "ring-4 ring-[#e2574c] " : "ring-[#e6d8c9] ") + (marks[d.id] === "ok" ? "bg-green-200" : marks[d.id] ? "bg-amber-200" : "bg-white")}>{marks[d.id] === "ok" ? "✓" : marks[d.id] ? "↻" : i + 1}</button>
          ))}
        </nav>
        {at < DRILLS.length
          ? <Card key={at} no={at + 1} d={DRILLS[at]} onMark={(m) => setMarks((all) => ({ ...all, [DRILLS[at].id]: m }))} onNext={() => go(at + 1)} />
          : (
            <section className="m1-in grid justify-items-center gap-4 rounded-3xl bg-white p-6 text-center ring-2 ring-[#e6d8c9]">
              <Image src="/characters/teacher-celebrate.png" alt="" width={220} height={201} />
              <h2 className="text-2xl font-bold">{done < DRILLS.length ? `ทำแล้ว ${done} จาก ${DRILLS.length} ข้อ` : `ครบแล้ว! ถูกตั้งแต่ครั้งแรก ${DRILLS.length - missed.length} ข้อ`}</h2>
              {!!missed.length && <><p>ข้อที่ควรดูภาพอีกรอบ</p><div className="flex flex-wrap justify-center gap-2">{missed.map((d) => <button key={d.id} type="button" onClick={() => go(DRILLS.indexOf(d))} className={BIG + " bg-amber-300"}>{d.title}</button>)}</div></>}
              <a href="/play/m1" className={BIG + " flex items-center bg-sky-700 text-white"}>ไปทำข้อสอบจำลอง</a>
            </section>
          )}
      </div>
    </main>
  );
}

function Card({ no, d, onMark, onNext }: { no: number; d: Drill; onMark: (m: Mark) => void; onNext: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [twin, setTwin] = useState<number | null>(null);
  const last = step === d.steps.length - 1;
  const right = picked === d.answer;

  useEffect(() => {
    if (!playing || last) return;
    const t = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, last, step]);

  function answer(i: number) {
    setPicked(i);
    onMark(i === d.answer ? "ok" : "miss");
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function toggle() {
    if (last) setStep(0);
    setPlaying(last || !playing);
  }
  const running = playing && !last;
  return (
    <article className="grid gap-4">
      <section className="rounded-3xl p-5 ring-2 ring-[#6b4a35]/20" style={{ background: d.color }}>
        <p className="font-bold text-[#a3432a]">ข้อ {no} · {d.part} · {d.title}</p>
        <h2 className="mt-1 text-xl font-bold leading-relaxed">{d.q}</h2>
        <Choices ask={d} picked={picked} onPick={answer} />
      </section>
      {picked !== null && (
        <>
          <section className="buk-pop overflow-hidden rounded-3xl bg-white ring-2 ring-[#e6d8c9]">
            <div className="flex items-center gap-3 p-4" role="status">
              <Image src={right ? "/characters/teacher-correct.png" : "/characters/teacher-think.png"} alt="" width={64} height={70} className="rounded-2xl" />
              <p className="text-lg"><b className={right ? "text-green-800" : "text-[#b03a2e]"}>{right ? "ถูกต้อง! " : "ยังไม่ใช่ ไม่เป็นไร "}</b>มาดูภาพกันว่าทำไม</p>
            </div>
            <div style={{ background: `linear-gradient(${d.color}, #fffdf8)` }} className="p-3"><M1Scene id={d.id} step={step} alt={d.steps[step]} /></div>
            <p key={step} aria-live="polite" className="buk-pop min-h-20 px-5 py-3 text-center text-xl font-bold leading-relaxed">{d.steps[step]}</p>
            <div className="flex flex-wrap items-center justify-center gap-2 p-4 pt-0">
              <button type="button" onClick={toggle} className={BIG + " bg-amber-300"}>{running ? "⏸ หยุด" : last ? "↺ ดูอีกครั้ง" : "▶ เล่น"}</button>
              {d.steps.map((x, i) => <button key={x} type="button" aria-label={`จังหวะที่ ${i + 1}`} aria-pressed={i === step} onClick={() => { setStep(i); setPlaying(false); }} className={"size-16 rounded-full text-lg font-bold m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (i === step ? "bg-[#c2563a] text-white" : "bg-[#f3e8dc]")}>{i + 1}</button>)}
            </div>
          </section>
          <section className="grid gap-2 rounded-3xl bg-[#fffbe3] p-5 ring-2 ring-[#ffe66b]">
            <p className="text-lg"><b className="text-green-800">ตอบ {d.answer + 1}. {d.choices[d.answer]}</b><br />{d.why}</p>
            <p className="text-lg"><b>🧠 สูตรจำ:</b> {d.trick}</p>
          </section>
          <section className="rounded-3xl bg-white p-5 ring-2 ring-[#e6d8c9]">
            <p className="font-bold text-[#a3432a]">👯 ข้อแฝด ลองใหม่เลย</p>
            <h3 className="mt-1 text-xl font-bold leading-relaxed">{d.twin.q}</h3>
            <Choices ask={d.twin} picked={twin} onPick={setTwin} />
            {twin !== null && <p role="status" className="mt-3 text-lg font-bold">{twin === d.twin.answer ? "🎉 เยี่ยม เข้าใจแล้ว" : `คำตอบคือ “${d.twin.choices[d.twin.answer]}” ลองกดดูภาพอีกครั้งนะ`}</p>}
          </section>
          <button type="button" onClick={onNext} className={BIG + " bg-green-700 text-white"}>{no === DRILLS.length ? "ดูผลรวม" : "ข้อต่อไป →"}</button>
        </>
      )}
    </article>
  );
}

function Choices({ ask, picked, onPick }: { ask: { choices: string[]; answer: number }; picked: number | null; onPick: (i: number) => void }) {
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {ask.choices.map((c, i) => {
        const look = picked === null ? "bg-white" : i === ask.answer ? "bg-green-200 ring-green-700" : i === picked ? "buk-shake bg-red-100 ring-red-500" : "bg-white opacity-60";
        return <button key={c} type="button" disabled={picked !== null} onClick={() => onPick(i)} className={"min-h-16 rounded-2xl px-4 py-2 text-left text-lg font-bold ring-2 ring-[#6b4a35]/25 m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + look}>{picked !== null && i === ask.answer ? "✓ " : picked === i ? "✗ " : ""}{i + 1}. {c}</button>;
      })}
    </div>
  );
}
