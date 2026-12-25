"use client";

import Link from "next/link";
import { useState } from "react";
import { answerText, type M1ReviewItem, ReviewList, StatBars } from "@/components/M1";
import { Badge, Button, Card, ErrorText } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import { gradeLabel } from "@/lib/grade";
import { M1_SUBJECT_TH, M1_SUBJECTS, M1_TOPICS, type M1Stat, type M1Subject, type M1TopicKey } from "@/lib/m1";
import type { Grade } from "@/lib/types";

interface Data {
  exams: { id: string; subject: M1Subject; type: "mock" | "onet" | "school"; title: string; count: number; pdf: string | null; solution: string | null; draft: string | null; published: boolean }[];
  rows: {
    id: string; code: string; nickname: string; grade: Grade; overall: Record<M1Subject, M1Stat[]>;
    drills: { id: string; title: string; correct: number; total: number; at: string; wrong: string[] }[];
    results: { id: string; title: string; correct: number; total: number; finishedAt: string; wrong: { no: number; picked: string | null; answer: string; topic: M1TopicKey }[] }[];
  }[];
}

// เดาชนิดจากรูปเฉลย ใช้แสดงผลอย่างเดียว
const short = (a: string | null, answer: string) => answerText({ kind: /^[YN]{3}$/.test(answer) ? "yn3" : "number" }, a);

export default function AdminM1Page() {
  const { data, error, reload } = useLoad<Data>("admin/m1");
  const [preview, setPreview] = useState<{ id: string; items: M1ReviewItem[] } | null>(null);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setActionError("");
    try {
      await fn();
    } catch (err) {
      setActionError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">สอบเข้า ม.1</h1>
        <Link href="/play/m1/sheet" className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold">📒 ชีทสรุป (เปิดอ่าน/พิมพ์)</Link>
        <Link href="/play/m1/show" className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold">🧪 สื่อหน้าห้อง: ลอยหรือจม</Link>
        <Link href="/admin/m1/onet" className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold">🖨️ แนว O-NET คณิต ป.6 (พิมพ์ข้อสอบ/แบบฝึก)</Link>
      </div>
      <ErrorText>{error || actionError}</ErrorText>

      <Card>
        <h2 className="text-lg font-bold">ชุดข้อสอบ</h2>
        <p className="text-sm text-gray-600">ข้อสอบจำลองเป็นโจทย์แต่งใหม่ กรุณาตรวจก่อนเปิดให้เด็กทำ · ข้อสอบโรงเรียนใช้เฉลยจากไฟล์ต้นทาง ถ้าพบเฉลยผิดให้ปิดชุดนั้นไว้ก่อน · ชุดที่มีป้าย “เฉลยโดย AI” ต้องตรวจเฉลยก่อนเปิด</p>
        <ul className="mt-2 divide-y">
          {data?.exams.map((e) => (
            <li key={e.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <b className="min-w-0 flex-1">{e.title} <span className="font-normal text-gray-500">({e.count} ข้อ)</span></b>
                <Badge color={e.published ? "green" : "gray"}>{e.published ? "เปิดอยู่" : "ปิดอยู่"}</Badge>
                {e.pdf && <a href={e.pdf} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline">PDF</a>}
                {e.solution && <a href={e.solution} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline">ไฟล์เฉลย</a>}
                <Button variant="ghost" disabled={busy} onClick={() => (preview?.id === e.id ? setPreview(null) : act(async () => setPreview({ id: e.id, items: (await api<{ items: M1ReviewItem[] }>(`admin/m1/${e.id}`)).items })))}>{preview?.id === e.id ? "ซ่อน" : e.type === "mock" ? "ดูข้อสอบและเฉลย" : "ดูเฉลย"}</Button>
                <Button variant={e.published ? "ghost" : "primary"} disabled={busy} onClick={() => act(async () => { await api(`admin/m1/${e.id}`, { published: !e.published }); reload(); })}>{e.published ? "ปิด" : "เปิดให้เด็กทำ"}</Button>
              </div>
              {e.draft && <p className="mt-1 text-sm text-amber-900"><Badge color="amber">เฉลยโดย AI รอครูตรวจ</Badge> ดูก่อน: {e.draft}</p>}
              {preview?.id === e.id && <div className="mt-3"><ReviewList items={preview.items} preview /></div>}
            </li>
          ))}
        </ul>
      </Card>

      <h2 className="text-xl font-bold">ผลของนักเรียน</h2>
      {data && !data.rows.length && <p className="text-gray-500">ยังไม่มีนักเรียนทำข้อสอบหรือตะลุยโจทย์</p>}
      {data?.rows.map((r) => (
        <Card key={r.id}>
          <details>
            <summary className="cursor-pointer">
              <b>{r.nickname}</b> <span className="text-gray-500">{r.code} · {gradeLabel(r.grade)}</span> · ข้อสอบ {r.results.length} รอบ · ตะลุยโจทย์ {r.drills.reduce((n, x) => n + x.total, 0)} ข้อ
              <span className="mt-1 block text-sm text-red-800">
                ควรทบทวน: {M1_SUBJECTS.flatMap((s) => r.overall[s]).filter((x) => x.level === "weak").map((x) => M1_TOPICS[x.topic].name).join(" · ") || "ยังไม่พบ"}
              </span>
            </summary>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {M1_SUBJECTS.filter((s) => r.overall[s].length).map((s) => <section key={s}><h3 className="mb-2 font-bold">{M1_SUBJECT_TH[s]}</h3><StatBars stats={r.overall[s]} /></section>)}
            </div>
            {!!r.drills.length && <>
              <h3 className="mt-4 font-bold">🎬 ตะลุยโจทย์ (คำตอบล่าสุดของแต่ละข้อ)</h3>
              <ul className="mt-1 grid gap-2 text-sm">
                {r.drills.map((x) => (
                  <li key={x.id} className="rounded-xl bg-gray-50 p-3">
                    <b>{x.title}</b> {x.correct}/{x.total} · {new Date(x.at).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" })}
                    {!!x.wrong.length && <p className="mt-1 text-gray-700">ผิด: {x.wrong.join(" · ")}</p>}
                  </li>
                ))}
              </ul>
            </>}
            <h3 className="mt-4 font-bold">ประวัติข้อสอบ</h3>
            <ul className="mt-1 grid gap-2 text-sm">
              {r.results.map((x) => (
                <li key={x.id} className="rounded-xl bg-gray-50 p-3">
                  <b>{x.title}</b> {x.correct}/{x.total} · {new Date(x.finishedAt).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" })}
                  {!!x.wrong.length && <p className="mt-1 text-gray-700">ผิด: {x.wrong.map((w) => `ข้อ ${w.no} (ตอบ ${short(w.picked, w.answer)} · เฉลย ${short(w.answer, w.answer)})`).join(", ")}</p>}
                </li>
              ))}
            </ul>
          </details>
        </Card>
      ))}
    </div>
  );
}
