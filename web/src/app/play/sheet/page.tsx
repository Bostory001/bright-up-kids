"use client";

import { Mali } from "next/font/google";
import { useState } from "react";
import { Diagram } from "@/components/Diagrams";
import { NoteFacts } from "@/components/NoteFacts";
import { ErrorText } from "@/components/ui";
import { useLoad } from "@/lib/client/api";
import { SUBJECT_TH, gradeLabel } from "@/lib/grade";
import type { GradeSheetUnit } from "@/lib/grades";
import type { Subject } from "@/lib/types";

const mali = Mali({ weight: ["500", "700"], subsets: ["thai", "latin"] });
const SUBJECTS: [Subject, string][] = [["math", "🔢"], ["science", "🔬"], ["thai", "📖"], ["english", "🔤"], ["social", "🌏"]];
const pick = (on: boolean) => "min-h-16 rounded-2xl px-4 text-lg font-bold ring-2 " + (on ? "bg-amber-300 ring-amber-500" : "bg-white ring-[#e6d8c9]");

// ชีทสรุป ป.1-6 เปิดได้ทั้งเด็กและครู · พิมพ์แจกได้ทีละชั้น-วิชา
export default function GradeSheetPage() {
  const [chosen, setChosen] = useState<number | null>(null);
  const [subject, setSubject] = useState<Subject>("math");
  // ยังไม่เลือกชั้น = เซิร์ฟเวอร์เปิดชั้นของเด็กที่ล็อกอินให้
  const { data, error } = useLoad<{ grade: number; units: Partial<Record<Subject, GradeSheetUnit[]>> }>(`sheets/${chosen ?? "me"}`);
  const grade = chosen ?? data?.grade;
  return (
    <main className={mali.className + " m1-note mx-auto min-h-dvh w-full max-w-5xl p-4 pr-16 pb-24 font-medium print:max-w-none print:p-0 print:text-[10pt]"}>
      <div className="mb-6 grid gap-3 print:hidden">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => history.back()} className={pick(false)}>← กลับ</button>
          <button onClick={() => window.print()} className={pick(false)}>🖨️ พิมพ์</button>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="เลือกชั้น">
          {[1, 2, 3, 4, 5, 6].map((g) => <button key={g} aria-pressed={g === grade} onClick={() => setChosen(g)} className={pick(g === grade)}>{gradeLabel(g)}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="เลือกวิชา">
          {SUBJECTS.map(([s, emoji]) => <button key={s} aria-pressed={s === subject} onClick={() => setSubject(s)} className={pick(s === subject)}>{emoji} {SUBJECT_TH[s]}</button>)}
        </div>
      </div>
      <ErrorText>{error}</ErrorText>
      {data && (
        <>
          <h1 className="mb-6 text-center text-4xl font-bold leading-snug"><span className="m1-wavy">{SUBJECT_TH[subject]} {gradeLabel(data.grade)}</span> ✏️</h1>
          {data.units[subject]?.map((u, i) => (
            <NoteFacts key={u.title} index={i} emoji={u.emoji} title={u.title} rows={u.facts}>
              {u.visual?.type === "diagram" && <Diagram kind={u.visual.kind} params={u.visual.params} />}
            </NoteFacts>
          ))}
          <p className="mt-6 text-center text-sm">Bright Up Kids · เนื้อหาเรียบเรียงเอง ย่อเฉพาะเรื่องหลักของแต่ละชั้น ใช้คู่กับหนังสือเรียน</p>
        </>
      )}
    </main>
  );
}
