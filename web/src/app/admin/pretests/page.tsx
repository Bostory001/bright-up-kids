"use client";

import { Fragment, useState } from "react";
import { Badge, Button, ErrorText, Table } from "@/components/ui";
import { api, todayStr, useLoad } from "@/lib/client/api";
import { gradeLabel } from "@/lib/grade";
import { Guests } from "./Guests";
import type { Subject } from "@/lib/types";

interface Item {
  prompt: string;
  picked: string;
  correctAnswer: string;
  correct: boolean;
}
interface Row {
  id: string;
  studentId: string;
  code: string;
  nickname: string;
  grade: number;
  exerciseId: string;
  title: string;
  subject: Subject;
  date: string;
  correct: number;
  total: number;
  durationSec: number;
  items: Item[];
}
interface Group {
  key: string;
  studentId: string;
  code: string;
  nickname: string;
  grade: number;
  subject: Subject;
  base: string;
  date: string;
  parts: Row[]; // ส่วนละ 1 รอบ (รอบล่าสุด)
  correct: number;
  total: number;
}

// ชุด Pre-test หลายส่วนตั้งชื่อ "... ส่วนที่ N: ..." → รวมเป็นข้อสอบชุดเดียวต่อเด็ก (ใช้รอบล่าสุดของแต่ละส่วน)
function group(rows: Row[]): Group[] {
  const map = new Map<string, Group>();
  const seen = new Set<string>();
  for (const r of rows) {
    // rows เรียงใหม่→เก่า: เก็บรอบแรกที่เจอของแต่ละส่วนต่อเด็ก = รอบล่าสุด
    const partKey = `${r.studentId}|${r.exerciseId}`;
    if (seen.has(partKey)) continue;
    seen.add(partKey);
    const base = r.title.split(" ส่วนที่")[0];
    const key = `${r.studentId}|${base}`;
    const g = map.get(key) ?? { key, studentId: r.studentId, code: r.code, nickname: r.nickname, grade: r.grade, subject: r.subject, base, date: r.date, parts: [], correct: 0, total: 0 };
    g.parts.push(r);
    g.correct += r.correct;
    g.total += r.total;
    if (r.date > g.date) g.date = r.date;
    map.set(key, g);
  }
  return [...map.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export default function PretestsPage() {
  const { data, error, reload } = useLoad<{ rows: Row[] }>("admin/pretests");
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [actionError, setActionError] = useState("");
  const groups = group(data?.rows ?? []);

  async function record(g: Group) {
    setActionError("");
    setMsg("");
    try {
      await api("admin/assessments", {
        studentId: g.studentId,
        subject: g.subject,
        kind: "pre",
        date: todayStr(),
        score: g.correct,
        maxScore: g.total,
        note: `${g.base} (${g.parts.length} ส่วน)`,
      });
      setMsg(`บันทึกคะแนนก่อนเรียนของ ${g.nickname} แล้ว (${g.correct}/${g.total}) · ดูที่หน้า "คะแนนก่อน-หลัง"`);
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">ผล Pre-test</h1>
      <h2 className="text-xl font-bold">นักเรียนในระบบ</h2>
      <p className="text-sm text-gray-600">
        น้องทำ Pre-test แล้วระบบ<b>ไม่แสดงคะแนนหรือเฉลยให้น้อง</b> เก็บคำตอบไว้ที่นี่ให้ครูดูและประเมิน · ข้อสอบหลายส่วนรวมคะแนนให้เป็นชุดเดียวต่อน้อง (ใช้รอบล่าสุดของแต่ละส่วน)
      </p>
      <ErrorText>{error || actionError}</ErrorText>
      {msg && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</p>}
      {data && groups.length === 0 && <p className="text-gray-500">ยังไม่มีน้องคนไหนทำ Pre-test</p>}
      {!!groups.length && (
        <Table head={["นักเรียน", "ชั้น", "ชุด", "คะแนนรวม", "ส่วนที่ทำ", "วันที่", ""]}>
          {groups.map((g) => {
            const pct = g.total ? Math.round((g.correct / g.total) * 100) : 0;
            return (
              <Fragment key={g.key}>
                <tr className="border-t">
                  <td className="px-3 py-2">
                    <b>{g.nickname}</b> <span className="text-gray-500">{g.code}</span>
                  </td>
                  <td className="px-3 py-2">{gradeLabel(g.grade as never)}</td>
                  <td className="px-3 py-2">{g.base}</td>
                  <td className="px-3 py-2">
                    <Badge color={pct >= 70 ? "green" : pct >= 40 ? "amber" : "red"}>
                      {g.correct}/{g.total} ({pct}%)
                    </Badge>
                  </td>
                  <td className="px-3 py-2">{g.parts.length}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{g.date}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <Button variant="ghost" onClick={() => setOpen(open === g.key ? null : g.key)}>
                      {open === g.key ? "ซ่อนรายข้อ" : "ดูรายข้อ"}
                    </Button>{" "}
                    <Button onClick={() => record(g)}>บันทึกเป็นคะแนนก่อนเรียน</Button>
                  </td>
                </tr>
                {open === g.key && (
                  <tr className="border-t bg-gray-50">
                    <td colSpan={7} className="px-3 py-3">
                      {g.parts.map((p) => (
                        <div key={p.id} className="mb-3">
                          <div className="font-bold">
                            {p.title} — {p.correct}/{p.total} ข้อ · ใช้เวลา {Math.round(p.durationSec / 60)} นาที
                          </div>
                          <ol className="mt-1 grid gap-1 text-sm">
                            {p.items.map((it, i) => (
                              <li key={i} className={it.correct ? "text-green-800" : "text-red-700"}>
                                {it.correct ? "✓" : "✗"} <span className="whitespace-pre-line">{it.prompt.split("\n")[0].slice(0, 90)}</span>
                                {" → "}น้องตอบ <b>{it.picked}</b>
                                {!it.correct && (
                                  <>
                                    {" "}· เฉลย <b>{it.correctAnswer}</b>
                                  </>
                                )}
                              </li>
                            ))}
                          </ol>
                        </div>
                      ))}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </Table>
      )}
      <Guests />
    </div>
  );
}
