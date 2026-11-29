"use client";

import { useState } from "react";
import { Button, Card, ErrorText, Field, Input, Select } from "@/components/ui";
import { api } from "@/lib/client/api";

interface Part {
  exerciseId: string;
  title: string;
  teach: { title: string; text: string; example?: string }[];
  questions: { prompt: string; choices: string[]; passage?: { title?: string; text: string } }[];
}

const SUBJECT_LABEL: Record<string, string> = { english: "ภาษาอังกฤษ", math: "คณิตศาสตร์", science: "วิทยาศาสตร์" };
const EMPTY = { nickname: "", fullName: "", subject: "english", grade: "3", school: "", targetSchool: "", parentName: "", phone: "" };
const LABELS = ["ก", "ข", "ค", "ง"];

// Pre-test อังกฤษ สำหรับน้องที่ยังไม่ได้เป็นนักเรียน — ไม่ต้องล็อกอิน · น้องไม่เห็นคะแนน ครูเป็นคนดูผลและติดต่อกลับ
export default function PretestPage() {
  const [form, setForm] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<{ submissionId: string; nickname: string; subject?: string; parts: Part[] } | null>(null);
  const [partIdx, setPartIdx] = useState(0);
  const [reading, setReading] = useState(true); // true = อ่านการ์ดก่อนเริ่มส่วนนี้
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  async function start(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api<{ submissionId: string; nickname: string; subject?: string; parts: Part[] }>("public/pretest/start", { ...form, grade: Number(form.grade), consent });
      setSession(res);
      setPartIdx(0);
      setReading(false); // ข้อสอบเรียงข้อ 1-20 ต่อเนื่อง เรื่องให้อ่านอยู่ในโจทย์ข้อที่เกี่ยวข้อง
      setQIdx(0);
      setAnswers([]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function next() {
    if (!session || selected === null) return;
    const part = session.parts[partIdx];
    const nextAnswers = [...answers, selected];
    setSelected(null);
    if (qIdx + 1 < part.questions.length) {
      setAnswers(nextAnswers);
      setQIdx(qIdx + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("public/pretest/part", { submissionId: session.submissionId, exerciseId: part.exerciseId, answers: nextAnswers });
      if (partIdx + 1 < session.parts.length) {
        setPartIdx(partIdx + 1);
        setReading(false);
        setQIdx(0);
        setAnswers([]);
      } else {
        setDone(true);
      }
    } catch (err) {
      setError((err as Error).message);
      setSelected(nextAnswers[nextAnswers.length - 1] ?? null); // ให้กดส่งซ้ำได้
    } finally {
      setBusy(false);
    }
  }

  if (done && session) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-6 text-center">
        <Card>
          <div className="text-5xl">🎉</div>
          <h1 className="mt-2 text-xl font-bold">ส่งข้อสอบแล้ว เก่งมากน้อง{session.nickname}!</h1>
          <p className="mt-2 text-gray-600">ครูจะตรวจผลและติดต่อผู้ปกครองกลับ เพื่อแนะนำบทเรียนที่เหมาะกับน้องค่ะ</p>
          <Button className="mt-4 w-full py-3 text-base" onClick={() => { setDone(false); setSession(null); setPartIdx(0); setQIdx(0); setAnswers([]); setSelected(null); setError(""); }}>
            ทำวิชาอื่นต่อ (ข้อมูลเดิมไม่ต้องกรอกใหม่)
          </Button>
        </Card>
      </main>
    );
  }

  if (session) {
    const part = session.parts[partIdx];
    if (reading) {
      return (
        <main className="mx-auto w-full max-w-2xl flex-1 p-4 sm:p-6">
          <p className="text-sm font-bold text-amber-700">ส่วนที่ {partIdx + 1} จาก {session.parts.length}</p>
          <h1 className="text-xl font-bold">{part.title}</h1>
          <div className="mt-3 grid gap-3">
            {part.teach.map((c, i) => (
              <Card key={i}>
                <h2 className="font-bold text-amber-800">{c.title}</h2>
                <p className="mt-1 whitespace-pre-line text-lg leading-relaxed">{c.text}</p>
                {c.example && <p className="mt-2 rounded-xl bg-amber-50 p-3 font-bold text-amber-950">{c.example}</p>}
              </Card>
            ))}
          </div>
          <Button className="mt-4 w-full py-3 text-base" onClick={() => { setReading(false); setQIdx(0); setAnswers([]); setSelected(null); }}>
            เริ่มทำข้อสอบส่วนนี้ ✏️
          </Button>
        </main>
      );
    }
    const q = part.questions[qIdx];
    const last = qIdx + 1 === part.questions.length;
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 p-4 pb-28 sm:p-6">
        <p className="text-sm font-bold text-gray-600">{SUBJECT_LABEL[form.subject]} · ข้อ {qIdx + 1} / {part.questions.length}</p>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-amber-100">
          <div className="h-full bg-amber-500" style={{ width: `${((qIdx + (selected !== null ? 1 : 0)) / part.questions.length) * 100}%` }} />
        </div>
        <Card className="mt-3">
          {q.passage && (
            <div className="mb-3 max-h-60 overflow-y-auto whitespace-pre-line rounded-2xl border-2 border-sky-200 bg-sky-50 p-3 text-base leading-relaxed" tabIndex={0} aria-label="เรื่องให้อ่าน เลื่อนอ่านได้">
              {q.passage.title && <p className="mb-1 font-bold text-sky-900">📖 {q.passage.title}</p>}
              {q.passage.text}
            </div>
          )}
          <h1 className="whitespace-pre-line text-xl font-bold leading-relaxed sm:text-2xl">{q.prompt}</h1>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="group" aria-label="ตัวเลือกคำตอบ">
            {q.choices.map((c, i) => (
              <button
                key={i}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                className={"flex min-h-14 items-center gap-3 rounded-2xl border-2 p-3 text-left text-lg font-bold " + (selected === i ? "border-amber-500 bg-amber-50" : "border-amber-200 bg-white")}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-200 text-sm">{LABELS[i]}</span>
                <span>{c}</span>
              </button>
            ))}
          </div>
        </Card>
        <ErrorText>{error}</ErrorText>
        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-amber-50 p-4">
          <Button className="mx-auto block w-full max-w-2xl py-3 text-base" disabled={busy || selected === null} onClick={next}>
            {busy ? "กำลังส่ง..." : last ? "ส่งข้อสอบ ✓" : "ข้อต่อไป →"}
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <h1 className="text-2xl font-bold text-amber-600">Pre-test วัดระดับก่อนเรียน</h1>
      <p className="mt-1 text-gray-600">เลือกวิชาที่อยากทดสอบ (ทำได้ทีละวิชา) ใช้เวลาประมาณ 15–30 นาทีต่อวิชา ไม่ต้องกลัวผิด ข้อไหนไม่รู้เดาได้เลย ครูจะดูผลและแนะนำบทเรียนที่เหมาะกับน้อง</p>
      <form onSubmit={start} className="mt-4 grid gap-3">
        <Card className="grid gap-3">
          <Field label="วิชาที่ทดสอบ">
            <Select value={form.subject} onChange={set("subject")}>
              <option value="english">ภาษาอังกฤษ</option>
              <option value="math">คณิตศาสตร์</option>
              {Number(form.grade) >= 4 && <option value="science">วิทยาศาสตร์ (ป.4-6)</option>}
            </Select>
          </Field>
          <Field label="ชื่อเล่นน้อง">
            <Input value={form.nickname} onChange={set("nickname")} required />
          </Field>
          <Field label="ชื่อ-นามสกุลน้อง (ไม่บังคับ)">
            <Input value={form.fullName} onChange={set("fullName")} />
          </Field>
          <Field label="ชั้นที่เรียนอยู่">
            <Select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value, subject: Number(e.target.value) < 4 && form.subject === "science" ? "english" : form.subject })}>
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={g}>ป.{g}</option>
              ))}
            </Select>
          </Field>
          <Field label="โรงเรียน (ไม่บังคับ)">
            <Input value={form.school} onChange={set("school")} />
          </Field>
          <Field label="โรงเรียนมัธยมที่อยากสอบเข้า (ไม่บังคับ)">
            <Input value={form.targetSchool} onChange={set("targetSchool")} placeholder="เช่น โรงเรียนที่แข่งขันสูง" />
          </Field>
          <Field label="ชื่อผู้ปกครอง">
            <Input value={form.parentName} onChange={set("parentName")} required />
          </Field>
          <Field label="เบอร์โทรผู้ปกครอง">
            <Input value={form.phone} onChange={set("phone")} inputMode="tel" required />
          </Field>
        </Card>
        <label className="flex items-start gap-3 rounded-2xl bg-white p-4 text-sm shadow-sm">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>ผู้ปกครองยินยอมให้สถาบันเก็บข้อมูลของน้องและผลสอบนี้ เพื่อประเมินระดับ แนะนำบทเรียน และติดต่อกลับ (ขอลบข้อมูลได้ทุกเมื่อ)</span>
        </label>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={!consent || busy} className="py-3 text-base">
          {busy ? "กำลังเตรียมข้อสอบ..." : "เริ่มทำข้อสอบ"}
        </Button>
      </form>
    </main>
  );
}
