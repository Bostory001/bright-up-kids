"use client";

import { useState } from "react";
import Image from "next/image";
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

// โจทย์ตัวอย่าง 1 ข้อ ให้ผู้ปกครอง/น้องลองกดบนหน้าแรก (แต่งเอง ไม่ได้มาจาก HQ) — ไม่ส่งอะไรไป server
const DEMO = {
  prompt: "มีขนม 12 ชิ้น แบ่งให้เพื่อน 3 คนเท่า ๆ กัน ได้คนละกี่ชิ้น?",
  choices: [3, 4, 6],
  answer: 4,
  hint: "ลองแจกขนมทีละชิ้นให้เพื่อนครบ 3 คน วนไปจนหมด แล้วนับดูว่าแต่ละคนได้กี่ชิ้นนะ",
};

export function DemoQuestion() {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === DEMO.answer;
  const teacher = picked === null ? "teacher-ask" : correct ? "teacher-correct" : "teacher-wrong";
  return (
    <div className="grid items-center gap-6 rounded-3xl bg-white p-5 shadow-lg ring-1 ring-amber-100 sm:grid-cols-[180px_1fr] sm:p-8">
      <div className="relative mx-auto h-56 w-40 overflow-hidden rounded-2xl bg-[#f9d3c3]">
        {/* key เปลี่ยน = เล่นแอนิเมชันโผล่ใหม่ทุกครั้งที่ครูเปลี่ยนท่า */}
        <Image key={teacher} src={`/characters/${teacher}.png`} alt="" width={900} height={1350} sizes="160px" className="buk-pop absolute top-2 left-0 w-full" />
        {correct && <span className="buk-xp absolute top-3 right-2 rounded-full bg-amber-400 px-2 py-1 text-sm font-bold">⚡ +10</span>}
      </div>
      <div>
        <p className="text-sm font-semibold text-amber-700">ลองทำดู 1 ข้อ · ป.3</p>
        <p className="mt-1 text-xl font-bold">{DEMO.prompt}</p>
        <div className="mt-4 grid grid-cols-3 gap-3" role="group" aria-label="ตัวเลือก">
          {DEMO.choices.map((c) => (
            <button
              key={c}
              onClick={() => setPicked(c)}
              disabled={correct}
              aria-pressed={picked === c}
              className={
                "min-h-16 rounded-2xl border-2 text-2xl font-bold transition focus-visible:outline-4 focus-visible:outline-sky-600 " +
                (picked !== c ? "border-gray-100 bg-white hover:-translate-y-0.5" : c === DEMO.answer ? "border-green-500 bg-green-100" : "buk-shake border-red-400 bg-red-50")
              }
            >
              {c}
            </button>
          ))}
        </div>
        <div role="status" className="mt-4 min-h-12">
          {picked !== null &&
            (correct ? (
              <p className="font-bold text-green-700">ถูกต้อง! เก่งมาก ได้พลัง +10 🎉 ในระบบจริงน้องจะเก็บพลังแบบนี้ทุกข้อ</p>
            ) : (
              <p className="text-gray-700">
                <b className="text-red-600">ยังไม่ใช่ ไม่เป็นไรนะ</b> · {DEMO.hint}
              </p>
            ))}
        </div>
        {correct && (
          <Link href="/trial" className="mt-2 inline-block rounded-2xl bg-amber-500 px-5 py-3 font-bold text-gray-950 active:scale-95">
            อยากลองเพิ่ม → ทดลองเรียนฟรี
          </Link>
        )}
      </div>
    </div>
  );
}
