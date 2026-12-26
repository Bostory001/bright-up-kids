"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type M1ReviewItem, ReviewList } from "@/components/M1";
import { M1Figure } from "@/components/M1Figure";
import { OnetFigure } from "@/components/OnetFigure";
import type { M1FigureKey } from "@/lib/m1-figures";
import { BIG, Dots, Ring, Segmented, TopicFocus, TopicTiles } from "@/components/M1Kit";
import { canEmbed, M1Pdf } from "@/components/M1Pdf";
import { ErrorText } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import { M1_EMOJI, M1_SUBJECT_SHORT, M1_SUBJECT_TH, M1_SUBJECTS, type M1Stat, type M1Subject, type M1TopicKey, topicsOf } from "@/lib/m1";
import type { OnetDraw } from "@/lib/onet-math";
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
  minutes: number | null;
  last?: { correct: number; total: number; finishedAt: string } | null;
}
interface Paper {
  me: string;
  exam: Exam;
  items: { kind: "choice" | "number" | "yn3"; no?: number; prompt?: string; passage?: string; figure?: M1FigureKey; draw?: OnetDraw; points?: number; choices?: string[]; statements?: string[] }[];
}
interface Outcome {
  correct: number;
  total: number;
  items: M1ReviewItem[];
  stats: M1Stat[];
  solution: string | null;
}

const CARD = "m1-glass rounded-3xl p-4";

export default function M1Page() {
  const home = useLoad<{ exams: (Exam & { topics: Partial<Record<M1TopicKey, number>> })[]; overall: Record<M1Subject, M1Stat[]>; drilled: Record<M1Subject, number> }>("play/m1");
  const [subject, setSubject] = useState<M1Subject>("math");
  const [topic, setTopic] = useState<M1TopicKey | null>(null);
  const [paper, setPaper] = useState<Paper | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [reading, setReading] = useState<(typeof M1_LINKS)[number] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // มาจากหน้าตะลุยโจทย์ (#social) → เปิดวิชานั้นเลย
  useEffect(() => {
    const s = M1_SUBJECTS.find((x) => location.hash === `#${x}`);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hash อ่านได้หลัง mount เท่านั้น
    if (s) setSubject(s);
  }, []);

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

  const all = home.data?.exams.filter((e) => e.subject === subject) ?? [];
  const exams = topic ? all.filter((e) => e.topics[topic]).sort((a, b) => b.topics[topic]! - a.topics[topic]!) : all;
  const links = M1_LINKS.filter((l) => l.subjects.includes(subject));
  const stats = home.data?.overall[subject] ?? [];
  const right = stats.reduce((n, s) => n + s.correct, 0);
  const total = stats.reduce((n, s) => n + s.total, 0);
  const wide = Boolean(reading || (paper?.exam.pdf && !outcome && canEmbed(paper.exam.pdf)));
  return (
    <div className="m1-bg flex-1">
      <main className={"mx-auto grid w-full content-start gap-4 p-4 pb-24 " + (wide ? "max-w-7xl" : "max-w-4xl")}>
        <header className="flex items-center gap-3">
          {/* ใช้ <a> เพราะต้องโหลดหน้าใหม่ให้ได้ CSP ของหน้านั้น (next.config.ts) */}
          {paper || reading ? <button onClick={back} className={BIG + " m1-glass shrink-0"}>← กลับ</button> : <a href="/play" className={BIG + " m1-glass flex shrink-0 items-center"}>← กลับ</a>}
          <h1 className="text-2xl font-bold">{paper?.exam.title ?? reading?.title ?? "🎯 เตรียมสอบเข้า ม.1"}</h1>
        </header>
        <ErrorText>{home.error || error}</ErrorText>
        {home.error && <p className="rounded-2xl bg-amber-50 p-4">หน้านี้แสดงผลของเด็กแต่ละคน ต้องเข้าด้วย<a href="/play/login" className="font-bold underline">รหัสนักเรียน</a> · ครูดูผลของเด็กทุกคนได้ที่ <a href="/admin/m1" className="font-bold underline">หน้าสอบเข้า ม.1 ของครู</a></p>}

        {reading && (
          <>
            <p>ระบบยังตรวจคะแนนชุดนี้ให้ไม่ได้ ทำลงกระดาษแล้วให้ครูช่วยตรวจ{reading.key && <b className="text-red-800"> · ในไฟล์มีเฉลยหรือรอยคำตอบ อย่าเพิ่งเลื่อนไปดูนะ</b>}</p>
            <div className="h-[calc(80*var(--dvh))]"><M1Pdf url={reading.url} /></div>
            <FullScreen url={reading.url} />
          </>
        )}

        {!paper && !reading && (
          <>
            <Segmented label="เลือกวิชา" value={subject} onChange={(s) => { setSubject(s); setTopic(null); }} options={M1_SUBJECTS.map((s) => ({ value: s, label: <><span aria-hidden className="block text-xl">{M1_EMOJI[s]}</span>{M1_SUBJECT_SHORT[s]}</> }))} />
            <div className="grid items-start gap-4 md:grid-cols-[15rem_1fr]">
              <section className={CARD + " flex flex-wrap items-center justify-center gap-4 md:flex-col"} aria-label={`ภาพรวม${M1_SUBJECT_TH[subject]}`}>
                <Ring value={right} total={total}><span className="block text-3xl font-bold text-sky-900">{total ? `${Math.round((right / total) * 100)}%` : "–"}</span><span className="text-sm text-gray-600">ตอบถูก</span></Ring>
                <p className="text-center font-bold">{M1_SUBJECT_TH[subject]}<span className="block text-sm font-normal text-gray-600">ทำแล้ว {all.filter((e) => e.last).length}/{all.length} ชุด{!!home.data?.drilled[subject] && <> · ตะลุยโจทย์ {home.data.drilled[subject]} ข้อ</>}</span></p>
                <Link href="/play/m1/sheet" className={BIG + " flex w-full items-center justify-center bg-amber-300 text-gray-950"}>📒 ชีทสรุป</Link>
                <Link href="/play/m1/drill" className={BIG + " flex w-full items-center justify-center bg-rose-200 text-gray-950"}>🎬 ตะลุยโจทย์</Link>
                {subject === "math" && <Link href="/play/m1/onet" className={BIG + " flex w-full items-center justify-center bg-teal-200 text-gray-950"}>✏️ แบบฝึก O-NET</Link>}
                {subject === "science" && <Link href="/play/m1/show" className={BIG + " flex w-full items-center justify-center bg-teal-200 text-gray-950"}>🧪 ทดลองเล่น</Link>}
              </section>
              <section className={CARD}>
                <h2 className="text-xl font-bold">📊 {stats.some((s) => s.level === "weak") ? "จุดที่ควรทบทวน" : "หัวข้อที่ออกสอบ"}</h2>
                <p className="mb-3 text-sm text-gray-600">แตะหัวข้อ แล้วดูสรุปกับชุดที่ฝึกเรื่องนั้น</p>
                <TopicTiles topics={topicsOf(subject)} stats={stats} picked={topic} onPick={setTopic} />
              </section>
            </div>
            {topic && <TopicFocus topic={topic} />}
            <section className="grid gap-3" aria-label="ชุดข้อสอบ">
              <div className="flex min-h-16 items-center justify-between gap-3">
                <h2 className="text-xl font-bold">{topic ? `ชุดที่ฝึกเรื่องนี้ (${exams.length})` : `ชุดข้อสอบ (${exams.length})`}</h2>
                {topic && <button type="button" onClick={() => setTopic(null)} className={BIG + " m1-glass shrink-0"}>ดูทั้งหมด</button>}
              </div>
              {home.data && !exams.length && <p className={CARD}>{all.length ? "ยังไม่มีชุดที่เปิดอยู่เรื่องนี้ อ่านชีทไปก่อนนะ" : "ครูกำลังเตรียมข้อสอบวิชานี้ให้"}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                {exams.map((e) => (
                  <button key={e.id} disabled={busy} onClick={() => open(e.id)} className="flex min-h-24 flex-col justify-between gap-2 rounded-3xl bg-white/80 p-4 text-left shadow-sm ring-1 ring-white m1-press disabled:opacity-50 focus-visible:outline-4 focus-visible:outline-sky-600">
                    <span className="text-lg font-bold leading-snug">{e.type === "mock" ? "✏️" : "📄"} {e.title}</span>
                    <span className="text-sm text-gray-600">{e.count} ข้อ{e.minutes && ` · ${e.minutes} นาที`}{topic && <b className="text-sky-800"> · เรื่องนี้ {e.topics[topic]} ข้อ</b>}{e.type === "mock" && " · มีเฉลยละเอียด"}</span>
                    <span className="w-full text-sm font-bold text-sky-800">
                      {e.last ? `ครั้งล่าสุด ${e.last.correct}/${e.last.total}` : "✨ ยังไม่เคยทำ"}
                      <span aria-hidden className="mt-1 block h-2 overflow-hidden rounded-full bg-sky-900/10"><span className="m1-bar block h-full rounded-full bg-sky-600" style={{ width: `${e.last ? (e.last.correct / e.last.total) * 100 : 0}%` }} /></span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
            {!!links.length && (
              <details className={CARD}>
                <summary className="min-h-16 cursor-pointer py-4 text-xl font-bold">📚 คลังข้อสอบ PDF เพิ่มเติม ({links.length})</summary>
                <p className="text-gray-700">ไฟล์จากเว็บอื่น ระบบยังตรวจคะแนนให้ไม่ได้ ให้ครูช่วยตรวจ</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" onClick={(ev) => { if (canEmbed(l.url)) { ev.preventDefault(); setReading(l); window.scrollTo(0, 0); } }} className="flex h-full min-h-16 flex-col justify-center rounded-2xl bg-white/80 px-4 py-2 text-sky-900 m1-press focus-visible:outline-4 focus-visible:outline-sky-600">
                        <b>📄 {l.title}</b>
                        <span className="text-sm">{l.key ? "มีเฉลยหรือรอยคำตอบในไฟล์" : "ไม่มีเฉลย"}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}

        {paper && !outcome && <Sheet key={paper.exam.id} paper={paper} onDone={(o) => { setOutcome(o); window.scrollTo(0, 0); }} />}
        {paper && outcome && <Result outcome={outcome} onBack={back} />}
      </main>
    </div>
  );
}

// แตะหัวข้อหรือสลับ "เฉพาะข้อผิด" แล้วจุดรายข้อกับเฉลยด้านล่างกรองตามกัน
function Result({ outcome, onBack }: { outcome: Outcome; onBack: () => void }) {
  const [topic, setTopic] = useState<M1TopicKey | null>(null);
  const [show, setShow] = useState<"all" | "wrong">("all");
  const items = outcome.items.map((q, i) => ({ ...q, no: q.no ?? i + 1 }));
  const visible = (q: M1ReviewItem) => (!topic || q.topic === topic) && (show === "all" || !q.correct);
  const shown = items.filter(visible);
  const sum = (list: M1ReviewItem[]) => list.reduce((n, q) => n + (q.points ?? 0), 0);
  const full = sum(items), got = sum(items.filter((q) => q.correct));
  return (
    <>
      <div className="grid items-start gap-4 md:grid-cols-[15rem_1fr]">
        <section className={CARD + " grid justify-items-center gap-4"} aria-label="คะแนน">
          <p className="text-lg font-bold">ได้คะแนน</p>
          <Ring value={outcome.correct} total={outcome.total}><span className="text-4xl font-bold text-sky-900">{outcome.correct}</span><span className="text-lg text-gray-600">/{outcome.total}</span></Ring>
          <Dots label={`ถูก ${outcome.correct} ข้อ ผิด ${outcome.total - outcome.correct} ข้อ`} colors={items.map((q) => (q.correct ? "bg-green-600" : "bg-red-500") + (visible(q) ? "" : " opacity-20"))} />
          {!!full && <p className="rounded-2xl bg-amber-100 px-4 py-2 text-center font-bold">คิดแบบ O-NET<span className="block text-2xl">{got.toFixed(2)} / {full}</span></p>}
          <p className="text-sm text-gray-600"><span className="text-green-700">■</span> ถูก · <span className="text-red-600">■</span> ผิด</p>
        </section>
        <section className={CARD}>
          <h2 className="text-xl font-bold">📊 ผลรายหัวข้อ</h2>
          <p className="mb-3 text-sm text-gray-600">แตะหัวข้อ แล้วดูเฉลยเฉพาะเรื่องนั้น</p>
          <TopicTiles topics={[]} stats={outcome.stats} picked={topic} onPick={setTopic} />
        </section>
      </div>
      {topic && <TopicFocus topic={topic} />}
      {outcome.solution && <a href={outcome.solution} target="_blank" rel="noopener noreferrer" className={BIG + " flex items-center justify-center bg-sky-700 text-white"}>📄 เปิดไฟล์เฉลย</a>}
      <h2 className="text-xl font-bold">เฉลยรายข้อ ({shown.length})</h2>
      <Segmented label="เลือกเฉลยที่จะดู" value={show} onChange={setShow} options={[{ value: "all", label: "ทั้งหมด" }, { value: "wrong", label: "เฉพาะข้อผิด" }]} />
      {shown.length ? <ReviewList items={shown} /> : <p className={CARD + " text-lg"}>🎉 ไม่มีข้อผิดตรงนี้เลย</p>}
      <button onClick={onBack} className={BIG + " bg-amber-400 text-gray-950"}>เลือกชุดอื่น</button>
    </>
  );
}

function FullScreen({ url }: { url: string }) {
  return <a href={url} target="_blank" rel="noopener noreferrer" className={BIG + " flex items-center justify-center bg-sky-700 text-white"}>📄 เปิดเต็มจอ (แท็บใหม่)</a>;
}

const blank = (a: string) => !a || a.includes("-");

/** จับเวลาแบบข้อสอบจริง ปิดหน้าแล้วกลับมายังนับต่อ · หมดเวลาแค่เตือน ไม่ตัดส่งเอง */
function Clock({ storageKey, minutes }: { storageKey: string; minutes: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let start = Date.now();
    try { start = Number(localStorage.getItem(storageKey)) || start; localStorage.setItem(storageKey, String(start)); } catch { /* นับจากตอนนี้ */ }
    const tick = () => setLeft(Math.max(0, Math.ceil(minutes * 60 - (Date.now() - start) / 1000)));
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [storageKey, minutes]);
  if (left === null) return null;
  return left ? <p className={"text-center text-lg font-bold " + (left < 300 ? "text-red-700" : "text-sky-900")}>⏱️ เหลือ {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p> : <p role="alert" className="rounded-2xl bg-red-100 p-3 text-center font-bold text-red-900">⏰ ครบเวลาแล้ว ส่งคำตอบได้เลย</p>;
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
  const left = answers.filter(blank).length;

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
      try { localStorage.removeItem(key); localStorage.removeItem(key + "-t"); } catch { /* ข้าม */ }
      onDone(outcome);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const pdf = paper.exam.pdf;
  const embed = Boolean(pdf && canEmbed(pdf));
  const option = (on: boolean) => "min-h-16 rounded-2xl border-2 px-4 py-2 text-left text-lg m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (on ? "border-sky-700 bg-sky-700 font-bold text-white shadow-lg" : "border-gray-200 bg-white");
  return (
    <div className={embed ? "grid items-start gap-4 lg:grid-cols-[3fr_2fr]" : "grid gap-4"}>
      {/* จอกว้าง = โจทย์ซ้าย คำตอบขวา · จอตั้ง = โจทย์ค้างอยู่ครึ่งบน เลื่อนตอบด้านล่าง */}
      {pdf && embed && <div className="sticky top-0 z-10 h-[calc(48*var(--dvh))] min-w-0 rounded-b-3xl bg-[#f5f7fd] py-2 shadow-lg lg:h-[calc(100*var(--dvh))] lg:bg-transparent lg:shadow-none"><M1Pdf url={pdf} pages={paper.exam.pages} /></div>}
      {/* pr = เว้นที่ให้ปุ่มขยายตัวอักษรที่ลอยอยู่ขอบขวา */}
      <div className="grid min-w-0 gap-4 pr-14 lg:pr-16">
      {pdf && (
        <section className={CARD}>
          <FullScreen url={pdf} />
          {!paper.exam.pages && <p className="mt-2 font-bold text-red-800">บางไฟล์มีเฉลยอยู่ใน PDF อย่าเพิ่งเลื่อนไปดูนะ</p>}
          {paper.exam.note && <p className="mt-1 text-sm text-gray-600">{paper.exam.note}</p>}
        </section>
      )}
      <ol className="grid gap-4">
        {paper.items.map((q, i) => (
          <li key={i} id={`q-${i}`} className="scroll-mb-44 rounded-3xl bg-white/85 p-4 shadow-sm ring-1 ring-white">
            <fieldset>
              <legend className="font-bold text-sky-900">ข้อ {q.no ?? i + 1}{q.points && <span className="font-normal text-gray-600"> · {q.points} คะแนน</span>}</legend>
              {q.passage && <p className="my-2 whitespace-pre-line rounded-2xl bg-amber-50 p-3 text-lg">{q.passage}</p>}
              {q.figure && <M1Figure name={q.figure} />}
              {q.draw && <OnetFigure draw={q.draw} />}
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
      {!pdf && paper.exam.note && <p className={CARD + " text-lg"}>✍️ {paper.exam.note}</p>}
      {/* แถบล่างค้างไว้: จุด = ข้อ ติดสีตามที่ตอบ */}
      <div className="m1-glass sticky bottom-2 z-10 grid gap-2 rounded-3xl p-3">
      <ErrorText>{error}</ErrorText>
      {paper.exam.minutes && <Clock storageKey={key + "-t"} minutes={paper.exam.minutes} />}
      {asking && <p role="alert" className="rounded-2xl bg-amber-100 p-3 font-bold">ยังเหลืออีก {left} ข้อที่ยังไม่ได้ตอบ กดอีกครั้งถ้าจะส่งเลย</p>}
      <Dots label={`ตอบแล้ว ${answers.length - left} จาก ${answers.length} ข้อ`} colors={answers.map((a) => (blank(a) ? "bg-sky-900/15" : "bg-sky-600"))} />
      <div className="grid grid-cols-2 gap-2">
      <button type="button" disabled={!left} onClick={() => document.getElementById(`q-${answers.findIndex(blank)}`)?.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className={BIG + " bg-sky-100 text-sky-900"}>ข้อที่ว่าง</button>
      <button disabled={busy} onClick={submit} className={BIG + " bg-green-700 text-white"}>{asking ? "ส่งเลย" : "ส่งคำตอบ"} ({paper.items.length - left}/{paper.items.length})</button>
      </div>
      </div>
      </div>
    </div>
  );
}
