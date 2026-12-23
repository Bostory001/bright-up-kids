"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type M1ReviewItem, ReviewList, StatBars } from "@/components/M1";
import { canEmbed, M1Pdf } from "@/components/M1Pdf";
import { ErrorText } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import { M1_EMOJI, M1_SUBJECT_TH, M1_SUBJECTS, type M1Stat, type M1Subject } from "@/lib/m1";
import { M1_LINKS } from "@/lib/m1-links";

interface Exam {
  id: string;
  subject: M1Subject;
  type: "mock" | "onet" | "school";
  title: string;
  note: string | null;
  pdf: string | null;
  pages: [number, number] | null;
  count: number;
  last?: { correct: number; total: number; finishedAt: string } | null;
}
interface Paper {
  me: string;
  exam: Exam;
  items: { kind: "choice" | "number" | "yn3"; no?: number; prompt?: string; passage?: string; choices?: string[]; statements?: string[] }[];
}
interface Outcome {
  correct: number;
  total: number;
  items: M1ReviewItem[];
  stats: M1Stat[];
  solution: string | null;
}

const CARD = "rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5";
const BIG = "min-h-16 rounded-2xl px-5 text-lg font-bold active:scale-95 disabled:opacity-40 focus-visible:outline-4 focus-visible:outline-sky-600";

export default function M1Page() {
  const home = useLoad<{ exams: Exam[]; overall: Record<M1Subject, M1Stat[]> }>("play/m1");
  const [subject, setSubject] = useState<M1Subject>("math");
  const [paper, setPaper] = useState<Paper | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [reading, setReading] = useState<(typeof M1_LINKS)[number] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function open(id: string) {
    setBusy(true);
    setError("");
    try {
      setPaper(await api<Paper>(`play/m1/${id}`));
      setOutcome(null);
      window.scrollTo(0, 0);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }
  function back() {
    setPaper(null);
    setOutcome(null);
    setReading(null);
    home.reload();
    window.scrollTo(0, 0);
  }

  const exams = home.data?.exams.filter((e) => e.subject === subject) ?? [];
  const links = M1_LINKS.filter((l) => l.subjects.includes(subject));
  const stats = home.data?.overall[subject] ?? [];
  const weak = stats.filter((s) => s.level === "weak").length;
  const wide = Boolean(reading || (paper?.exam.pdf && !outcome && canEmbed(paper.exam.pdf)));
  return (
    <main className={"mx-auto grid w-full content-start gap-4 bg-amber-50/60 p-4 pb-24 " + (wide ? "max-w-7xl" : "max-w-3xl")}>
      <header className="flex items-center gap-3">
        {/* ใช้ <a> เพราะต้องโหลดหน้าใหม่ให้ได้ CSP ของหน้านั้น (next.config.ts) */}
        {paper || reading ? <button onClick={back} className={BIG + " shrink-0 bg-white"}>← กลับ</button> : <a href="/play" className={BIG + " flex shrink-0 items-center bg-white"}>← กลับ</a>}
        <h1 className="text-2xl font-bold">🎯 {paper?.exam.title ?? reading?.title ?? "เตรียมสอบเข้า ม.1"}</h1>
      </header>
      <ErrorText>{home.error || error}</ErrorText>

      {reading && (
        <>
          <p>ระบบยังตรวจคะแนนชุดนี้ให้ไม่ได้ ทำลงกระดาษแล้วให้ครูช่วยตรวจ{reading.key && <b className="text-red-800"> · ในไฟล์มีเฉลยหรือรอยคำตอบ อย่าเพิ่งเลื่อนไปดูนะ</b>}</p>
          <div className="h-[80dvh]"><M1Pdf url={reading.url} /></div>
          <FullScreen url={reading.url} />
        </>
      )}

      {!paper && !reading && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="เลือกวิชา">
            {M1_SUBJECTS.map((s) => (
              <button key={s} aria-pressed={subject === s} onClick={() => setSubject(s)} className={BIG + " border-2 " + (subject === s ? "border-sky-700 bg-sky-50 text-sky-900" : "border-gray-100 bg-white")}>{M1_EMOJI[s]} {M1_SUBJECT_TH[s]}</button>
            ))}
          </div>
          <Link href="/play/m1/sheet" className={BIG + " flex items-center justify-center bg-amber-300 text-gray-950"}>📒 ชีทสรุป อ่านก่อนสอบ</Link>
          {stats.length ? (
            <details key={subject} className={CARD}>
              <summary className="min-h-16 cursor-pointer py-4 text-xl font-bold">📊 {weak ? `ควรทบทวน ${weak} หัวข้อ` : "จุดแข็ง-จุดที่ควรทบทวน"} ({M1_SUBJECT_TH[subject]})</summary>
              <StatBars stats={stats} sheet />
              <p className="mt-3 text-sm text-gray-600">รวมผลรอบล่าสุดของทุกชุดที่ทำ ยิ่งทำหลายชุดยิ่งแม่น</p>
            </details>
          ) : home.data && <p className={CARD}>📊 ทำข้อสอบวิชานี้สัก 1 ชุด แล้วตรงนี้จะบอกว่าควรทบทวนเรื่องไหน</p>}
          <section className="grid gap-3" aria-label="ชุดข้อสอบ">
            {home.data && !exams.length && <p className={CARD}>ครูกำลังเตรียมข้อสอบวิชานี้ให้</p>}
            {exams.map((e) => (
              <button key={e.id} disabled={busy} onClick={() => open(e.id)} className={CARD + " min-h-24 text-left active:scale-[.98] disabled:opacity-50"}>
                <span className="block text-lg font-bold">{e.type === "mock" ? "✏️" : "📄"} {e.title}</span>
                <span className="block text-sm text-gray-600">{e.count} ข้อ · {e.type === "mock" ? "ทำบนจอได้เลย มีเฉลยละเอียด" : "ข้อสอบจริง ดูโจทย์กับตอบได้ในหน้าเดียว"}</span>
                <span className="mt-1 block text-sm font-bold text-sky-800">{e.last ? `ครั้งล่าสุด ${e.last.correct}/${e.last.total}` : "✨ ยังไม่เคยทำ"}</span>
              </button>
            ))}
          </section>
          <details className={CARD}>
            <summary className="min-h-16 cursor-pointer py-4 text-xl font-bold">📚 คลังข้อสอบ PDF เพิ่มเติม ({links.length})</summary>
            <p className="text-gray-700">ไฟล์จากเว็บอื่น ระบบยังตรวจคะแนนให้ไม่ได้ ให้ครูช่วยตรวจ</p>
            <ul className="mt-3 grid gap-2">
              {links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" onClick={(ev) => { if (canEmbed(l.url)) { ev.preventDefault(); setReading(l); window.scrollTo(0, 0); } }} className="flex min-h-16 flex-col justify-center rounded-2xl bg-sky-50 px-4 py-2 text-sky-900 focus-visible:outline-4 focus-visible:outline-sky-600">
                    <b>📄 {l.title}</b>
                    <span className="text-sm">{l.key ? "มีเฉลยหรือรอยคำตอบในไฟล์" : "ไม่มีเฉลย"}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}

      {paper && !outcome && <Sheet key={paper.exam.id} paper={paper} onDone={(o) => { setOutcome(o); window.scrollTo(0, 0); }} />}

      {paper && outcome && (
        <>
          <section className={CARD + " text-center"}>
            <p className="text-lg">ได้คะแนน</p>
            <p className="text-5xl font-bold text-sky-900">{outcome.correct}<span className="text-2xl">/{outcome.total}</span></p>
          </section>
          <section className={CARD}>
            <h2 className="mb-3 text-xl font-bold">📊 ผลรายหัวข้อ</h2>
            <StatBars stats={outcome.stats} sheet />
          </section>
          <h2 className="text-xl font-bold">เฉลยรายข้อ</h2>
          {outcome.solution && <a href={outcome.solution} target="_blank" rel="noopener noreferrer" className={BIG + " flex items-center justify-center bg-sky-700 text-white"}>📄 เปิดไฟล์เฉลย</a>}
          <ReviewList items={outcome.items} />
          <button onClick={back} className={BIG + " bg-amber-400 text-gray-950"}>เลือกชุดอื่น</button>
        </>
      )}
    </main>
  );
}

function FullScreen({ url }: { url: string }) {
  return <a href={url} target="_blank" rel="noopener noreferrer" className={BIG + " flex items-center justify-center bg-sky-700 text-white"}>📄 เปิดเต็มจอ (แท็บใหม่)</a>;
}

function Sheet({ paper, onDone }: { paper: Paper; onDone: (o: Outcome) => void }) {
  // เก็บคำตอบค้างไว้ในเครื่อง แยกตามเด็ก (แท็บเล็ตใช้ร่วมกัน) กันหน้าเว็บปิดกลางคัน
  const key = `buk-m1-${paper.me}-${paper.exam.id}`;
  const [answers, setAnswers] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (Array.isArray(saved) && saved.length === paper.items.length) return saved.map(String);
    } catch { /* เริ่มใหม่ */ }
    return paper.items.map(() => "");
  });
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const left = answers.filter((a) => !a || a.includes("-")).length;

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(answers)); } catch { /* ไม่จำก็ทำต่อได้ */ }
  }, [key, answers]);
  function set(i: number, v: string | ((cur: string) => string)) {
    setAnswers((all) => all.map((a, j) => (j !== i ? a : typeof v === "string" ? v : v(a))));
    setAsking(false);
  }
  async function submit() {
    if (left && !asking) return setAsking(true);
    setBusy(true);
    setError("");
    try {
      const outcome = await api<Outcome>(`play/m1/${paper.exam.id}`, { answers });
      try { localStorage.removeItem(key); } catch { /* ข้าม */ }
      onDone(outcome);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const pdf = paper.exam.pdf;
  const embed = Boolean(pdf && canEmbed(pdf));
  const option = (on: boolean) => "min-h-16 rounded-2xl border-2 px-4 py-2 text-left text-lg active:scale-[.98] focus-visible:outline-4 focus-visible:outline-sky-600 " + (on ? "border-sky-700 bg-sky-100 font-bold text-sky-950" : "border-gray-200 bg-white");
  return (
    <div className={embed ? "grid items-start gap-4 lg:grid-cols-[3fr_2fr]" : "grid gap-4"}>
      {/* จอกว้าง = โจทย์ซ้าย คำตอบขวา · จอตั้ง = โจทย์ค้างอยู่ครึ่งบน เลื่อนตอบด้านล่าง */}
      {pdf && embed && <div className="sticky top-0 z-10 h-[52dvh] min-w-0 bg-amber-50 py-2 lg:h-dvh"><M1Pdf url={pdf} pages={paper.exam.pages} /></div>}
      {/* pr = เว้นที่ให้ปุ่มขยายตัวอักษรที่ลอยอยู่ขอบขวา */}
      <div className={"grid min-w-0 gap-4 " + (embed ? "lg:pr-16" : "")}>
      {pdf && (
        <section className={CARD}>
          <FullScreen url={pdf} />
          {!paper.exam.pages && <p className="mt-2 font-bold text-red-800">บางไฟล์มีเฉลยอยู่ใน PDF อย่าเพิ่งเลื่อนไปดูนะ</p>}
          {paper.exam.note && <p className="mt-1 text-sm text-gray-600">{paper.exam.note}</p>}
        </section>
      )}
      <ol className="grid gap-4">
        {paper.items.map((q, i) => (
          <li key={i} className={CARD}>
            <fieldset>
              <legend className="font-bold text-sky-900">ข้อ {q.no ?? i + 1}</legend>
              {q.passage && <p className="my-2 whitespace-pre-line rounded-2xl bg-amber-50 p-3 text-lg">{q.passage}</p>}
              {q.prompt && <p className="my-2 whitespace-pre-line text-xl font-bold">{q.prompt}</p>}
              {q.kind === "choice" && (
                <div className={q.choices ? "grid gap-2 sm:grid-cols-2" : "grid grid-cols-4 gap-2"}>
                  {["1", "2", "3", "4"].map((v) => (
                    <button key={v} type="button" aria-pressed={answers[i] === v} onClick={() => set(i, v)} className={option(answers[i] === v) + (q.choices ? "" : " text-center")}>{v}{q.choices && `. ${q.choices[Number(v) - 1]}`}</button>
                  ))}
                </div>
              )}
              {q.kind === "number" && <input aria-label={`คำตอบข้อ ${q.no ?? i + 1}`} inputMode="decimal" maxLength={12} value={answers[i]} onChange={(e) => set(i, e.target.value.replace(/[^\d.,]/g, ""))} placeholder="พิมพ์ตัวเลข" className="min-h-16 w-full rounded-2xl border-2 border-gray-200 bg-white px-4 text-xl focus:border-sky-600 focus:outline-none" />}
              {q.kind === "yn3" && [0, 1, 2].map((k) => {
                const cur = (answers[i] || "---").split("");
                return (
                  <div key={k} className="mt-2 grid items-center gap-2 sm:grid-cols-[1fr_auto]">
                    <span className="text-lg">{k + 1}) {q.statements?.[k] ?? `ข้อย่อยที่ ${k + 1}`}</span>
                    <span className="grid grid-cols-2 gap-2">
                      {([["Y", "ใช่"], ["N", "ไม่ใช่"]] as const).map(([v, label]) => (
                        <button key={v} type="button" aria-pressed={cur[k] === v} aria-label={`ข้อย่อยที่ ${k + 1} ${label}`} onClick={() => set(i, (a) => [...(a || "---")].map((x, j) => (j === k ? v : x)).join(""))} className={option(cur[k] === v) + " text-center"}>{label}</button>
                      ))}
                    </span>
                  </div>
                );
              })}
            </fieldset>
          </li>
        ))}
      </ol>
      <ErrorText>{error}</ErrorText>
      {asking && <p role="alert" className="rounded-2xl bg-amber-100 p-4 text-lg font-bold">ยังเหลืออีก {left} ข้อที่ยังไม่ได้ตอบ กดอีกครั้งถ้าจะส่งเลย</p>}
      <button disabled={busy} onClick={submit} className={BIG + " bg-green-700 text-white"}>{asking ? "ส่งเลย" : "ส่งคำตอบ"} ({paper.items.length - left}/{paper.items.length})</button>
      </div>
    </div>
  );
}
