"use client";

import { Mali } from "next/font/google";
import Image from "next/image";
import { useEffect, useState } from "react";
import { BIG } from "@/components/M1Kit";
import { M1Scene } from "@/components/M1Scenes";
import { api, useLoad } from "@/lib/client/api";
import { M1_EMOJI, M1_SUBJECT_TH } from "@/lib/m1";
import { type Item, itemsOf, type Lesson, LESSONS } from "@/lib/m1-lessons";

const mali = Mali({ weight: ["500", "700"], subsets: ["thai", "latin"] });
const STEP_MS = 5000;
const QUICK_MS = 1600;
type Mark = "ok" | "miss";

const stepsOf = (d: Item) => ("steps" in d ? d.steps : d.pic.map((x, i) => (i === d.pic.length - 1 ? d.why : x[1])));

// เลือกบท → ลองตอบก่อน → ดูภาพเคลื่อนไหวทีละจังหวะ → สูตรจำ → ข้อแฝด
export default function M1DrillPage() {
  const [at, setAt] = useState(0);
  const saved = useLoad<{ marks: Record<string, boolean> }>("play/m1-drill");
  const [fresh, setFresh] = useState<Record<string, Mark>>({});
  const [saveError, setSaveError] = useState("");
  const marks: Record<string, Mark> = { ...Object.fromEntries(Object.entries(saved.data?.marks ?? {}).map(([id, ok]) => [id, ok ? "ok" : "miss"] as const)), ...fresh };
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const items = lesson ? itemsOf(lesson) : [];
  const done = items.filter((d) => marks[d.id]).length;
  const go = (i: number) => { setAt(i); window.scrollTo(0, 0); };
  function mark(d: Item, picked: number) {
    setFresh((all) => ({ ...all, [d.id]: picked === d.answer ? "ok" : "miss" }));
    if (saved.error) return;
    api(`play/m1-drill/${lesson!.id}`, { item: d.id, picked }).then(() => setSaveError(""), (e: Error) => setSaveError(e.message));
  }
  const missed = items.filter((d) => marks[d.id] === "miss");
  return (
    <main className={mali.className + " m1-note min-h-full flex-1 pb-24 font-medium"}>
      <div className="mx-auto grid w-full max-w-3xl gap-4 p-4 pr-20">
        <header className="flex flex-wrap items-center gap-3">
          {lesson ? <button type="button" onClick={() => setLesson(null)} className={BIG + " bg-white ring-2 ring-[#e6d8c9]"}>← เลือกบท</button> : <a href="/play/m1" className={BIG + " flex items-center bg-white ring-2 ring-[#e6d8c9]"}>← กลับ</a>}
          <h1 className="text-2xl font-bold">{lesson ? `${lesson.emoji} ${lesson.title}` : "🎬 ตะลุยโจทย์"}</h1>
          {lesson && <a href={`/play/m1/sheet#lesson-${lesson.id}`} className={BIG + " flex items-center bg-amber-300"}>📒 อ่านเนื้อหาบทนี้</a>}
        </header>
        {saved.error && <p role="status" className="rounded-2xl bg-amber-100 p-4"><b>ตอนนี้ลองทำได้ แต่ไม่เก็บผล</b> ถ้าอยากให้ขึ้นวิเคราะห์ เข้าด้วย<a href="/play/login" className="font-bold underline">รหัสนักเรียน</a>ก่อน</p>}
        {saveError && <p role="alert" className="rounded-2xl bg-red-100 p-4"><b>ข้อล่าสุดยังไม่ได้บันทึก</b> {saveError} กลับมาตอบข้อนี้อีกครั้งนะ</p>}
        {!lesson && (["social", "math"] as const).map((s) => (
          <section key={s} className="grid gap-3">
            <h2 className="text-xl font-bold">{M1_EMOJI[s]} {M1_SUBJECT_TH[s]}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {LESSONS.filter((l) => l.subject === s).map((l, i) => {
                const all = itemsOf(l);
                const n = all.filter((d) => marks[d.id]).length;
                return <button key={l.id} type="button" onClick={() => { setLesson(l); go(0); }} style={{ background: ["#ffe9a8", "#ffd9d0", "#d6efca", "#d3eafa"][i % 4] }} className="m1-press flex min-h-24 items-center gap-4 rounded-3xl p-4 text-left ring-2 ring-[#6b4a35]/20 focus-visible:outline-4 focus-visible:outline-sky-600"><span className="text-5xl" aria-hidden>{l.emoji}</span><span className="text-lg font-bold">{l.title}<span className="block text-sm font-medium">{all.length} ข้อ{n ? ` · ทำแล้ว ${n}` : ""}</span></span></button>;
              })}
            </div>
          </section>
        ))}
        {lesson && <>
        <nav aria-label="เลือกข้อ" className="flex flex-wrap gap-2">
          {items.map((d, i) => (
            <button key={d.id} type="button" aria-current={i === at ? "step" : undefined} aria-label={`ข้อ ${i + 1}${marks[d.id] === "ok" ? " ถูกแล้ว" : marks[d.id] ? " ควรทบทวน" : ""}`} onClick={() => go(i)} className={"size-16 rounded-2xl text-lg font-bold m1-press ring-2 focus-visible:outline-4 focus-visible:outline-sky-600 " + (i === at ? "ring-4 ring-[#e2574c] " : "ring-[#e6d8c9] ") + (marks[d.id] === "ok" ? "bg-green-200" : marks[d.id] ? "bg-amber-200" : "bg-white")}>{marks[d.id] === "ok" ? "✓" : marks[d.id] ? "↻" : i + 1}</button>
          ))}
        </nav>
        {at < items.length
          ? <Card key={at} no={at + 1} of={items.length} d={items[at]} onMark={(picked) => mark(items[at], picked)} onNext={() => go(at + 1)} />
          : (
            <section className="m1-in grid justify-items-center gap-4 rounded-3xl bg-white p-6 text-center ring-2 ring-[#e6d8c9]">
              <Image src="/characters/teacher-celebrate.png" alt="" width={220} height={201} />
              <h2 className="text-2xl font-bold">{done < items.length ? `ทำแล้ว ${done} จาก ${items.length} ข้อ` : `ครบแล้ว! ถูก ${items.length - missed.length} จาก ${items.length} ข้อ`}</h2>
              {!!missed.length && <><p>ข้อที่ควรดูภาพอีกรอบ</p><div className="flex flex-wrap justify-center gap-2">{missed.map((d) => <button key={d.id} type="button" onClick={() => go(items.indexOf(d))} className={BIG + " bg-amber-300"}>ข้อ {items.indexOf(d) + 1}</button>)}</div></>}
              <a href={`/play/m1#${lesson.subject}`} className={BIG + " flex items-center bg-sky-700 text-white"}>📊 ดูผลวิเคราะห์</a>
            </section>
          )}
        </>}
      </div>
    </main>
  );
}

function Card({ no, of, d, onMark, onNext }: { no: number; of: number; d: Item; onMark: (picked: number) => void; onNext: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [twin, setTwin] = useState<number | null>(null);
  const steps = stepsOf(d);
  const last = step === steps.length - 1;
  const right = picked === d.answer;

  useEffect(() => {
    if (!playing || last) return;
    const t = setTimeout(() => setStep((s) => s + 1), "pic" in d ? QUICK_MS : STEP_MS);
    return () => clearTimeout(t);
  }, [playing, last, step, d]);

  function answer(i: number) {
    setPicked(i);
    onMark(i);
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
        <p className="font-bold text-[#a3432a]">ข้อ {no}{"title" in d && ` · ${d.title}`}</p>
        {"pic" in d && <p aria-hidden className="m1-bob w-fit text-6xl leading-tight">{d.pic[0][0]}</p>}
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
            <div style={{ background: `linear-gradient(${d.color}, #fffdf8)` }} className="p-3">{"pic" in d ? <Strip pic={d.pic} step={step} /> : <M1Scene id={d.id} step={step} alt={steps[step]} />}</div>
            <p key={step} aria-live="polite" className="buk-pop min-h-20 px-5 py-3 text-center text-xl font-bold leading-relaxed">{steps[step]}</p>
            <div className="flex flex-wrap items-center justify-center gap-2 p-4 pt-0">
              <button type="button" onClick={toggle} className={BIG + " bg-amber-300"}>{running ? "⏸ หยุด" : last ? "↺ ดูอีกครั้ง" : "▶ เล่น"}</button>
              {steps.map((x, i) => <button key={x} type="button" aria-label={`จังหวะที่ ${i + 1}`} aria-pressed={i === step} onClick={() => { setStep(i); setPlaying(false); }} className={"size-16 rounded-full text-lg font-bold m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (i === step ? "bg-[#c2563a] text-white" : "bg-[#f3e8dc]")}>{i + 1}</button>)}
            </div>
          </section>
          <section className="grid gap-2 rounded-3xl bg-[#fffbe3] p-5 ring-2 ring-[#ffe66b]">
            <p className="text-lg"><b className="text-green-800">ตอบ {d.answer + 1}. {d.choices[d.answer]}</b><br />{d.why}</p>
            {"trick" in d && <p className="text-lg"><b>🧠 สูตรจำ:</b> {d.trick}</p>}
          </section>
          {"twin" in d && <section className="rounded-3xl bg-white p-5 ring-2 ring-[#e6d8c9]">
            <p className="font-bold text-[#a3432a]">👯 ข้อแฝด ลองใหม่เลย</p>
            <h3 className="mt-1 text-xl font-bold leading-relaxed">{d.twin.q}</h3>
            <Choices ask={d.twin} picked={twin} onPick={setTwin} />
            {twin !== null && <p role="status" className="mt-3 text-lg font-bold">{twin === d.twin.answer ? "🎉 เยี่ยม เข้าใจแล้ว" : `คำตอบคือ “${d.twin.choices[d.twin.answer]}” ลองกดดูภาพอีกครั้งนะ`}</p>}
          </section>}
          <button type="button" onClick={onNext} className={BIG + " bg-green-700 text-white"}>{no === of ? "ดูผลรวม" : "ข้อต่อไป →"}</button>
        </>
      )}
    </article>
  );
}

/** ภาพข้อสั้น: เปิดทีละใบ ใบสุดท้ายคือคำตอบ */
function Strip({ pic, step }: { pic: [string, string][]; step: number }) {
  return (
    <div role="img" aria-label={pic.slice(0, step + 1).map((x) => x[1]).join(", ")} className="flex min-h-44 items-stretch justify-center gap-2 py-3">
      {pic.map(([e, label], i) => {
        const end = i === pic.length - 1;
        return <div key={label} className={"flex-1 " + (i <= step ? "" : "opacity-20")}><div key={String(i <= step)} className={"grid h-full content-center justify-items-center gap-2 rounded-3xl p-2 text-center font-bold leading-snug ring-2 " + (i <= step ? "m1-in " : "") + (end && i <= step ? "bg-green-200 ring-4 ring-green-700" : "bg-white ring-[#e6d8c9]")}><span className={"text-5xl leading-tight sm:text-6xl " + (i === step ? "m1-bob" : "")}>{i <= step ? e : "❔"}</span><span className="text-sm sm:text-base">{i <= step ? label : "…"}</span></div></div>;
      })}
    </div>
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
