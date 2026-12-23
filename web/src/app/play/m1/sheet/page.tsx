"use client";

import { Mali } from "next/font/google";
import Link from "next/link";
import type { CSSProperties } from "react";
import { hasDoodle, M1Doodle } from "@/components/M1Doodle";
import { ErrorText } from "@/components/ui";
import { M1Scene } from "@/components/M1Scenes";
import { useLoad } from "@/lib/client/api";
import { M1_EMOJI, M1_SUBJECT_TH, M1_SUBJECTS, M1_TOPICS, type M1TopicKey, topicsOf } from "@/lib/m1";
import { SOCIAL_FACTS } from "@/lib/m1-facts-social";
import { LESSONS } from "@/lib/m1-lessons";

const mali = Mali({ weight: ["500", "700"], subsets: ["thai", "latin"] });
// สีปากกาไฮไลต์ + สีกล่อง วนไปตามหัวข้อ
const PENS = [["#ffe66b", "#fffbe3"], ["#ffc9a6", "#fff3ea"], ["#b5e6bf", "#effaf1"], ["#b4dcf7", "#eef7fe"], ["#d9c5f5", "#f7f2fe"]];

const TIPS = [
  "ดูทั้งฉบับก่อน 1 นาที ทำข้อที่ถนัดก่อน ข้อยากทำเครื่องหมายแล้วข้ามไป",
  "ขีดเส้นใต้คำว่า ไม่ / ยกเว้น / NOT / มากที่สุด ทุกครั้ง",
  "คณิตที่ให้เติมตัวเลข ไม่มีตัวเลือกช่วย ให้ตรวจหน่วยและคิดทวนกลับ",
  "ตัดตัวเลือกที่ผิดแน่ออกก่อน แล้วค่อยเลือกจากที่เหลือ",
  "เหลือ 5 นาทีสุดท้าย เช็กว่าฝนครบทุกข้อและตรงเลขข้อ",
];

/** “คำ = ความหมาย” หรือ “คำ: รายละเอียด” → ไฮไลต์คำ · คั่นด้วย “ · ” = ขึ้นบรรทัดใหม่ */
function Point({ text }: { text: string }) {
  return (
    <li className="relative pl-6 before:absolute before:left-0 before:text-[#e8743b] before:content-['✿']">
      {text.split(" · ").map((line) => {
        const m = line.match(/^(.{1,30}?)( = |(?<! ): )(.+)$/);
        return <span key={line} className="block">{m ? <><b className="m1-pen">{m[1]}</b>{m[2] === " = " ? " = " : " "}{m[3]}</> : line}</span>;
      })}
    </li>
  );
}

/** เรื่องที่ข้อสอบจริงถาม พร้อมชื่อข้อสอบและเลขข้อให้เปิดเทียบได้ */
function FactBank() {
  return (
    <section id="social-facts" className="scroll-mt-4">
      <h3 className="mb-1 text-center text-2xl font-bold"><span className="m1-pen">🔎 เรื่องที่ข้อสอบจริงถาม</span></h3>
      <p className="mb-4 text-center text-sm">อ่านจากข้อสอบสังคม 7 ชุด 192 ข้อ · 📌 บอกชื่อข้อสอบ ปี และเลขข้อ เปิดเทียบได้ · “เสริม” คือเรื่องในหลักสูตรที่ยังไม่พบเป็นคำตอบใน 7 ชุดนี้</p>
      {SOCIAL_FACTS.map(([emoji, title, rows], i) => {
        const [pen, box] = PENS[i % PENS.length];
        return (
          <article key={title} className="m1-box mb-4 p-4" style={{ "--pen": pen, "--box": box } as CSSProperties}>
            <h4 className="text-xl font-bold leading-relaxed"><span className="m1-pen">{emoji} {title}</span></h4>
            <ul className="mt-3 grid gap-3 leading-relaxed sm:grid-cols-2 print:grid-cols-2">
              {rows.trim().split("\n").map((row) => {
                const [icon, name, text, from] = row.split("|").map((x) => x.trim());
                return (
                  <li key={name} className="flex break-inside-avoid items-start gap-3 rounded-2xl bg-white p-3">
                    <span aria-hidden className="w-12 shrink-0 text-center text-4xl leading-tight">{icon}</span>
                    <div className="min-w-0"><b className="m1-pen">{name}</b>{text.split(" · ").map((line) => <span key={line} className="block">{line}</span>)}<small className="block text-[#a3432a]">📌 {from || "เสริม"}</small></div>
                  </li>
                );
              })}
            </ul>
          </article>
        );
      })}
    </section>
  );
}

// เปิดได้ทั้งเด็กและครู · พิมพ์แจกได้ (1 วิชาเริ่มหน้าใหม่)
export default function M1SheetPage() {
  const { data, error } = useLoad<{ seen: Partial<Record<M1TopicKey, [number, number]>> }>("m1/seen");
  return (
    <main className={mali.className + " m1-note mx-auto w-full max-w-5xl p-4 pr-16 pb-24 font-medium print:max-w-none print:p-0 print:text-[10pt]"}>
      <div className="mb-6 flex flex-wrap items-center gap-2 print:hidden">
        <button onClick={() => history.back()} className="min-h-16 rounded-2xl bg-white px-5 text-lg font-bold ring-2 ring-[#e6d8c9]">← กลับ</button>
        <button onClick={() => window.print()} className="min-h-16 rounded-2xl bg-amber-300 px-5 text-lg font-bold">🖨️ พิมพ์</button>
        {M1_SUBJECTS.map((s) => <Link key={s} href={`#${s}`} className="flex min-h-16 items-center rounded-2xl bg-white px-4 font-bold ring-2 ring-[#e6d8c9]">{M1_EMOJI[s]} {M1_SUBJECT_TH[s]}</Link>)}
      </div>
      <ErrorText>{error}</ErrorText>
      <h1 className="text-center text-4xl font-bold leading-snug"><span className="m1-wavy">โน้ตสรุป สอบเข้า ม.1</span> ✏️</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-sm">Bright Up Kids · จำนวนข้อนับจาก O-NET ป.6 ปี 2567 และ 2568 ใช้จัดลำดับการอ่าน ไม่ได้รับประกันว่าจะออก โรงเรียนที่จัดสอบเองอาจออกยากกว่าและมีวิชาอื่นเพิ่ม</p>
      <section className="m1-box mt-5 p-4" style={{ "--pen": "#ffe66b", "--box": "#fffbe3" } as CSSProperties}>
        <h2 className="text-xl font-bold"><span className="m1-pen">⏱️ เทคนิคในห้องสอบ</span></h2>
        <ul className="mt-2 grid gap-1">{TIPS.map((t) => <Point key={t} text={t} />)}</ul>
      </section>
      {M1_SUBJECTS.map((s) => (
        <section key={s} id={s} className={"mt-10 scroll-mt-4 " + (s === "math" ? "" : "break-before-page")}>
          <h2 className="mb-5 text-center text-3xl font-bold"><span className="m1-wavy">{M1_EMOJI[s]} {M1_SUBJECT_TH[s]}</span></h2>
          <div className={topicsOf(s).some(hasDoodle) ? "" : "gap-4 md:columns-2 print:columns-2"}>
            {topicsOf(s).map((key, i) => {
              const t = M1_TOPICS[key];
              const n = data?.seen[key];
              const [pen, box] = PENS[i % PENS.length];
              const art = hasDoodle(key);
              const tryIt = <p className="rounded-2xl border-2 border-dashed border-[#d8c3ad] bg-white p-3"><b>ลองดู:</b> {t.example[0]}<br /><b className="text-[#2f7d46]">ตอบ: {t.example[1]}</b></p>;
              return (
                <article key={key} id={key} className="m1-box mb-4 scroll-mt-4 break-inside-avoid p-4" style={{ "--pen": pen, "--box": box } as CSSProperties}>
                  <h3 className="text-xl font-bold leading-relaxed"><span className="m1-pen">{i + 1}. {t.name}</span></h3>
                  {n && <p className="text-sm font-bold text-[#c2563a]">ปี 67 ออก {n[0]} ข้อ · ปี 68 ออก {n[1]} ข้อ</p>}
                  <div className={"mt-3 grid gap-4 " + (art ? "items-start md:grid-cols-2 print:grid-cols-2" : "")}>
                    {art && <div className="grid content-start gap-3"><div className="rounded-3xl bg-white p-2"><M1Doodle topic={key} /></div>{tryIt}</div>}
                    <div className="grid content-start gap-3">
                      <ul className="grid gap-2 leading-relaxed">{t.points.map((p) => <Point key={p} text={p} />)}</ul>
                      {!art && tryIt}
                      <p className="text-[#b03a2e]"><b>❗ ระวัง:</b> {t.trap}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {s === "social" && <FactBank />}
          {/* เนื้อหาบทตะลุยโจทย์: ใช้ภาพจังหวะสุดท้ายที่เปิดครบแล้ว */}
          {LESSONS.filter((l) => l.subject === s).map((l, i) => {
            const [pen, box] = PENS[(i + 1) % PENS.length];
            return (
              <article key={l.id} id={`lesson-${l.id}`} className="m1-box mb-4 scroll-mt-4 p-4" style={{ "--pen": pen, "--box": box } as CSSProperties}>
                <h3 className="text-xl font-bold leading-relaxed"><span className="m1-pen">{l.emoji} จำเป็นภาพ: {l.title}</span></h3>
                <ul className="mt-3 grid gap-2 leading-relaxed sm:grid-cols-2 print:grid-cols-2">{l.facts.map((f) => { const cut = f.indexOf(" "); return <li key={f} className="flex items-start gap-3 rounded-2xl bg-white p-2"><span aria-hidden className="text-3xl leading-tight">{f.slice(0, cut)}</span><span>{f.slice(cut + 1)}</span></li>; })}</ul>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 print:grid-cols-2">
                  {l.drills.map((d) => <figure key={d.id} className="break-inside-avoid rounded-3xl bg-white p-3"><M1Scene id={d.id} step={3} alt={d.steps[3]} /><figcaption className="mt-2 text-center"><b className="m1-pen">{d.title}</b><span className="block">🧠 {d.trick}</span></figcaption></figure>)}
                </div>
                <p className="mt-4 text-center print:hidden"><Link href="/play/m1/drill" className="inline-flex min-h-16 items-center rounded-2xl bg-rose-200 px-5 text-lg font-bold">🎬 ไปตะลุยโจทย์</Link></p>
              </article>
            );
          })}
        </section>
      ))}
    </main>
  );
}
