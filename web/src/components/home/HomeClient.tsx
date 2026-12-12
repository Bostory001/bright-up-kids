"use client";

import { useState } from "react";
import Link from "next/link";
import { GRADES, gradeLabel } from "@/lib/grade";
import { useLoad } from "@/lib/client/api";

// ส่วนที่ต้องใช้ state/API ของหน้าแรก — ที่เหลือของหน้าเป็น server component ให้ Google อ่านได้

export function SetupBanner() {
  const { data } = useLoad<{ needsSetup: boolean }>("status");
  if (!data?.needsSetup) return null;
  return (
    <Link href="/setup" className="block rounded-2xl bg-amber-500 p-4 text-center font-bold text-white">
      เริ่มใช้งานครั้งแรก → สร้างบัญชีเจ้าของ
    </Link>
  );
}

// ตัวช่วยเลือกระดับชั้นสำหรับผู้ปกครองใหม่ — แตะชั้นแล้วไปฟอร์มทดลองเรียนที่เลือกชั้นไว้ให้
export function LevelPicker() {
  const [grade, setGrade] = useState<number | null>(null);
  return (
    <section aria-label="เลือกระดับชั้น" className="rounded-3xl bg-white p-5 shadow-lg ring-1 ring-amber-100 sm:p-8">
      <h2 className="text-center text-2xl font-bold">น้องเรียนชั้นไหนคะ? 👋</h2>
      <p className="mt-1 text-center text-sm text-gray-600">แตะเลือกชั้น ใช้เวลาไม่ถึง 1 นาที</p>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-9" role="group" aria-label="ชั้นเรียน">
        {GRADES.map((g) => (
          <button key={g} aria-pressed={grade === g} onClick={() => setGrade(g)} className={"min-h-16 rounded-2xl border-2 px-2 text-lg font-bold transition hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-sky-600 " + (grade === g ? "border-amber-500 bg-amber-100" : "border-gray-100 bg-white")}>
            {gradeLabel(g)}
          </button>
        ))}
      </div>
      {grade !== null && (
        <div role="status" className="mt-4 rounded-2xl bg-amber-50 p-4 text-center">
          <p className="font-bold">เริ่มจากทดลองเรียน {gradeLabel(grade)} ฟรีก่อนได้เลย</p>
          <p className="mt-1 text-sm text-gray-600">ตอบผิดไม่เป็นไร ครูจะอธิบายวิธีคิดให้ ไม่ต้องกดดัน</p>
          <Link href={`/trial?grade=${grade}`} className="mt-3 block min-h-16 rounded-2xl bg-amber-500 p-4 text-xl font-bold text-gray-950 active:scale-95">
            ขอทดลองเรียนฟรี {gradeLabel(grade)} →
          </Link>
        </div>
      )}
    </section>
  );
}
