"use client";

import Link from "next/link";
import { ErrorText } from "@/components/ui";
import { useLoad } from "@/lib/client/api";
import { SUBJECT_TH } from "@/lib/grade";
import { M1_EMOJI, M1_SUBJECTS, M1_TOPICS, type M1TopicKey, topicsOf } from "@/lib/m1";

const TIPS = [
  "ดูทั้งฉบับก่อน 1 นาที ทำข้อที่ถนัดก่อน ข้อยากทำเครื่องหมายแล้วข้ามไป",
  "ขีดเส้นใต้คำว่า ไม่ / ยกเว้น / NOT / มากที่สุด ทุกครั้ง",
  "คณิตที่ให้เติมตัวเลข ไม่มีตัวเลือกช่วย ให้ตรวจหน่วยและคิดทวนกลับ",
  "ตัดตัวเลือกที่ผิดแน่ออกก่อน แล้วค่อยเลือกจากที่เหลือ",
  "เหลือ 5 นาทีสุดท้าย เช็กว่าฝนครบทุกข้อและตรงเลขข้อ",
];

// เปิดได้ทั้งเด็กและครู · พิมพ์แจกได้ (1 วิชาเริ่มหน้าใหม่)
export default function M1SheetPage() {
  const { data, error } = useLoad<{ seen: Partial<Record<M1TopicKey, [number, number]>> }>("m1/seen");
  return (
    <main className="mx-auto w-full max-w-3xl bg-white p-4 pb-24 print:max-w-none print:p-0 print:text-[11pt]">
      <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
        <button onClick={() => history.back()} className="min-h-16 rounded-2xl bg-gray-100 px-5 text-lg font-bold">← กลับ</button>
        <button onClick={() => window.print()} className="min-h-16 rounded-2xl bg-amber-300 px-5 text-lg font-bold">🖨️ พิมพ์</button>
        {M1_SUBJECTS.map((s) => <Link key={s} href={`#${s}`} className="flex min-h-16 items-center rounded-2xl bg-sky-50 px-4 font-bold text-sky-900">{M1_EMOJI[s]} {SUBJECT_TH[s]}</Link>)}
      </div>
      <ErrorText>{error}</ErrorText>
      <h1 className="text-3xl font-bold">ชีทสรุป เตรียมสอบเข้า ม.1</h1>
      <p className="mt-1 text-gray-700">Bright Up Kids · จำนวนข้อในแต่ละหัวข้อนับจากข้อสอบ O-NET ป.6 ปี 2567 และ 2568 ใช้จัดลำดับการอ่าน ไม่ได้รับประกันว่าจะออก โรงเรียนที่จัดสอบเองอาจออกยากกว่าและมีวิชาอื่นเพิ่ม</p>
      <section className="mt-4 rounded-2xl border-2 border-amber-300 p-4">
        <h2 className="text-xl font-bold">⏱️ เทคนิคในห้องสอบ</h2>
        <ul className="mt-2 list-disc pl-6">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
      {M1_SUBJECTS.map((s) => (
        <section key={s} id={s} className={"mt-8 " + (s === "math" ? "" : "break-before-page")}>
          <h2 className="border-b-4 border-amber-300 pb-1 text-2xl font-bold">{M1_EMOJI[s]} {SUBJECT_TH[s]}</h2>
          {topicsOf(s).map((key) => {
            const t = M1_TOPICS[key];
            const n = data?.seen[key];
            return (
              <article key={key} id={key} className="mt-4 scroll-mt-4 break-inside-avoid rounded-2xl border border-gray-300 p-4">
                <h3 className="text-lg font-bold">{t.name}</h3>
                {n && <p className="text-sm font-bold text-sky-900">ปี 67 ออก {n[0]} ข้อ · ปี 68 ออก {n[1]} ข้อ</p>}
                <ul className="mt-2 list-disc pl-6">{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <p className="mt-2 rounded-xl bg-sky-50 p-2"><b>ตัวอย่าง:</b> {t.example[0]}<br /><b>ตอบ:</b> {t.example[1]}</p>
                <p className="mt-2 text-red-800"><b>⚠️ ระวัง:</b> {t.trap}</p>
              </article>
            );
          })}
        </section>
      ))}
    </main>
  );
}
