"use client";

import { Mali } from "next/font/google";
import Link from "next/link";
import { useState } from "react";
import { Chibi } from "@/components/Chibi";
import { BIG } from "@/components/M1Kit";
import { OnetFigure } from "@/components/OnetFigure";
import { OnetDrillPaper } from "@/components/OnetPaper";
import { api, useLoad } from "@/lib/client/api";
import { ONET_UNITS, onetDrill, type OnetItem } from "@/lib/onet-math";

const mali = Mali({ weight: ["500", "700"], subsets: ["thai", "latin"] });
const CARD = "rounded-3xl border-2 border-stone-300 bg-white p-4 shadow-sm";

/** ตัวอย่าง: เปิดวิธีคิดทีละขั้น ให้เด็กคิดก่อนกด */
function Example({ q }: { q: OnetItem }) {
  const [open, setOpen] = useState(0);
  return (
    <section className={CARD}>
      <h2 className="text-xl font-bold">🔍 ดูตัวอย่าง</h2>
      <p className="mt-2 text-lg font-bold">{q.q}</p>
      <OnetFigure draw={q.draw} />
      <ol className="grid gap-2">{q.steps.slice(0, open).map((s, i) => <li key={s} className="buk-pop rounded-2xl bg-sky-50 px-4 py-2 text-lg"><b className="text-sky-800">ขั้น {i + 1}</b> {s}</li>)}</ol>
      {open < q.steps.length ? <button type="button" onClick={() => setOpen(open + 1)} className={BIG + " mt-3 w-full bg-sky-200"}>คิดก่อน แล้วแตะดูขั้นที่ {open + 1}</button> : <p className="buk-pop mt-3 rounded-2xl bg-green-100 px-4 py-3 text-xl font-bold">ตอบ {q.answerText}</p>}
    </section>
  );
}

function Try({ q, no, picked, onPick }: { q: OnetItem; no: number; picked?: number; onPick: (n: number) => void }) {
  const ok = String(picked) === q.answer;
  return (
    <li className={CARD}>
      <p className="text-lg font-bold">{no}. {q.q}</p>
      <OnetFigure draw={q.draw} />
      <div className="grid gap-2 sm:grid-cols-2">
        {q.choices!.map((c, i) => {
          const right = picked && String(i + 1) === q.answer, mine = picked === i + 1;
          return <button key={c} type="button" disabled={!!picked} onClick={() => onPick(i + 1)} className={"min-h-16 rounded-2xl border-2 px-4 py-2 text-left text-lg m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (right ? "border-green-700 bg-green-100 font-bold" : mine ? "border-amber-600 bg-amber-100" : "border-stone-300 bg-white")}>{i + 1}. {c}{right ? " ✓" : ""}</button>;
        })}
      </div>
      {!!picked && (
        <div role="status" className="buk-pop mt-3 flex items-center gap-3 rounded-2xl bg-sky-50 p-3">
          <Chibi yay={ok} girl={no % 2 === 0} className="!mx-0 h-20" />
          <div><b className="text-lg">{ok ? "ใช่เลย!" : "ลองดูวิธีคิดนะ"}</b>{q.steps.map((s) => <p key={s}>{s}</p>)}</div>
        </div>
      )}
    </li>
  );
}

export default function OnetPage() {
  const [unit, setUnit] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  // ครูเปิดดูได้โดยไม่ล็อกอินเป็นเด็ก แค่ไม่บันทึกผล
  const me = useLoad<{ marks: Record<string, boolean> }>("play/m1-drill");
  const items = unit === null ? [] : onetDrill(unit, round);
  const at = (u: number, r: number, i: number) => `${u}-${r}-${i}`;
  const done = items.filter((_, i) => picks[at(unit!, round, i)]).length;
  const right = items.filter((q, i) => String(picks[at(unit!, round, i)]) === q.answer).length;

  function pick(no: number, picked: number) {
    setPicks((all) => ({ ...all, [at(unit!, round, no)]: picked }));
    if (me.data) api("play/m1-onet", { unit, round, no, picked }).then(() => setError(""), (e: Error) => setError(e.message));
  }
  const go = (u: number | null, r = 0) => { setUnit(u); setRound(r); window.scrollTo(0, 0); };
  return (
    <div className={mali.className + " m1-bg flex-1 font-medium print:bg-white"}>
      <main className="mx-auto grid w-full max-w-4xl content-start gap-4 p-4 pr-[4.75rem] pb-24 print:hidden">
        <header className="flex flex-wrap items-center gap-3">
          {unit === null ? <Link href="/play/m1" className={BIG + " m1-glass flex items-center"}>← กลับ</Link> : <button type="button" onClick={() => go(null)} className={BIG + " m1-glass"}>← กลับ</button>}
          <h1 className="text-2xl font-bold">{unit === null ? "แบบฝึกแนว O-NET คณิต ป.6" : `${ONET_UNITS[unit].emoji} ${ONET_UNITS[unit].title}`}</h1>
        </header>
        {error && <p role="alert" className="rounded-2xl bg-red-100 p-3 text-red-900">ยังบันทึกผลไม่ได้: {error}</p>}
        {unit === null ? (
          <>
            <section className={CARD + " flex items-center gap-4"}>
              <Chibi yay className="!mx-0 h-24" />
              <p className="text-lg">เลือกเรื่องที่อยากฝึก ดูกฎ ดูตัวอย่าง แล้วลองทำ 4 ข้อ<span className="block text-gray-600">พร้อมแล้วไปทำข้อสอบจับเวลาได้ที่หน้าเตรียมสอบเข้า ม.1</span></p>
              <Chibi girl className="!mx-0 h-24 max-sm:hidden" />
            </section>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {ONET_UNITS.map((u, i) => (
                <li key={u.ind}><button type="button" onClick={() => go(i)} className={CARD + " m1-press flex h-full min-h-36 w-full flex-col items-center justify-center gap-1 text-center focus-visible:outline-4 focus-visible:outline-sky-600"}><span aria-hidden className="text-4xl">{u.emoji}</span><b className="text-lg leading-snug">{u.title}</b></button></li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <section className="flex items-center gap-4 rounded-3xl border-2 border-amber-400 bg-amber-50 p-4">
              <Chibi girl className="!mx-0 h-28 max-sm:h-20" />
              <div><h2 className="text-xl font-bold">📌 กฎสำคัญ</h2><ol className="list-decimal pl-6 text-lg">{ONET_UNITS[unit].tips.map((t) => <li key={t}>{t}</li>)}</ol></div>
            </section>
            <Example key={`${unit}-${round}`} q={onetDrill(unit, round + 5000)[0]} />
            <h2 className="text-xl font-bold">✏️ ลองทำ {done}/{items.length}</h2>
            <ol className="grid gap-4">{items.map((q, i) => <Try key={at(unit, round, i)} q={q} no={i + 1} picked={picks[at(unit, round, i)]} onPick={(n) => pick(i, n)} />)}</ol>
            {done === items.length && <p role="status" className="buk-pop rounded-3xl bg-green-100 p-4 text-center text-xl font-bold">ถูก {right} จาก {items.length} ข้อ {right === items.length ? "เก่งมาก!" : "ลองชุดใหม่อีกรอบนะ"}</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => go(unit, round + 1)} className={BIG + " bg-teal-300"}>🎲 เปลี่ยนตัวเลข ทำชุดใหม่</button>
              <button type="button" onClick={() => window.print()} className={BIG + " bg-amber-300"}>🖨️ พิมพ์ใบนี้ไประบายสี</button>
            </div>
          </>
        )}
      </main>
      {unit !== null && <div className="hidden print:block"><OnetDrillPaper unit={unit} round={round} /></div>}
    </div>
  );
}
