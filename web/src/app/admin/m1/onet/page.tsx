"use client";

import Link from "next/link";
import { useState } from "react";
import { OnetDrillPaper, OnetExamPaper } from "@/components/OnetPaper";
import { Button } from "@/components/ui";
import { ONET_UNITS, onetExam } from "@/lib/onet-math";

export default function AdminOnetPage() {
  const [pick, setPick] = useState("e1");
  const [round, setRound] = useState(0);
  const n = Number(pick.slice(1));
  return (
    <div className="grid gap-4 print:block">
      <div className="grid gap-3 print:hidden">
        <h1 className="text-2xl font-bold">แนว O-NET คณิต ป.6</h1>
        <p className="text-gray-700">โจทย์แต่งใหม่ทั้งหมด จำนวนข้อและคะแนนตามผังข้อสอบปีการศึกษา 2569 ของ <a href="https://www.niets.or.th/th/catalog/view/212" target="_blank" rel="noopener noreferrer" className="font-semibold underline">สทศ.</a> · พิมพ์ได้โจทย์ กระดาษคำตอบ และเฉลย แยกหน้ากัน</p>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="เลือกใบที่จะพิมพ์" value={pick} onChange={(e) => { setPick(e.target.value); setRound(0); }} className="min-h-11 rounded-xl border border-gray-300 bg-white px-3">
            <optgroup label="ข้อสอบเสมือนจริง">{[1, 2, 3, 4, 5].map((s) => <option key={s} value={`e${s}`}>ข้อสอบ ชุดที่ {s}</option>)}</optgroup>
            <optgroup label="แบบฝึกรายตัวชี้วัด">{ONET_UNITS.map((u, i) => <option key={u.ind} value={`d${i}`}>{u.title}</option>)}</optgroup>
          </select>
          {pick[0] === "d" && <Button variant="ghost" onClick={() => setRound(round + 1)}>เปลี่ยนตัวเลขชุดใหม่ (ใบที่ {round + 1})</Button>}
          <Button onClick={() => window.print()}>🖨️ พิมพ์</Button>
          <Link href="/admin/m1" className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold">กลับไปเปิดชุดให้เด็กทำบนจอ</Link>
        </div>
      </div>
      {pick[0] === "e" ? <OnetExamPaper set={n} items={onetExam(n)} /> : <OnetDrillPaper unit={n} round={round} />}
    </div>
  );
}
