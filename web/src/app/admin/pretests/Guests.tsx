"use client";

import { Fragment, useState } from "react";
import { useMe } from "@/components/me";
import { Badge, Button, ErrorText, Input, Table } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";

interface Item {
  prompt: string;
  picked: string;
  correctAnswer: string;
  correct: boolean;
}
interface Guest {
  id: string;
  nickname: string;
  fullName: string;
  grade: number;
  subject: string;
  school: string;
  targetSchool: string;
  parentName: string;
  phone: string;
  status: "started" | "finished";
  date: string;
  correct: number;
  total: number;
  teacherNote: string;
  parts: { title: string; done: boolean; items: Item[] }[];
}

// น้องที่ทำ Pre-test ผ่านลิงก์ /pretest (ยังไม่เป็นนักเรียน) — ข้อมูลติดต่อ + คำตอบรายข้อ + ความเห็นครู
export function Guests() {
  const { me } = useMe();
  const { data, error, reload } = useLoad<{ rows: Guest[] }>("admin/pretest-guests");
  const [open, setOpen] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");

  async function run(fn: () => Promise<unknown>) {
    setErr("");
    try {
      await fn();
      reload();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  const rows = data?.rows ?? [];
  return (
    <div className="grid gap-3">
      <h2 className="text-xl font-bold">น้องที่ทำผ่านลิงก์ (ยังไม่ใช่นักเรียน)</h2>
      <p className="text-sm text-gray-600">
        ผู้ปกครองกรอกข้อมูลแล้วให้น้องทำข้อสอบที่ลิงก์ <b>/pretest</b> · ระบบสร้างรายชื่อในหน้า “ผู้สนใจ” ให้อัตโนมัติเพื่อโทรติดตาม · ถ้าผู้ปกครองขอลบข้อมูล เจ้าของกด “ลบข้อมูล” ได้
      </p>
      <ErrorText>{error || err}</ErrorText>
      {data && rows.length === 0 && <p className="text-gray-500">ยังไม่มีใครทำผ่านลิงก์</p>}
      {!!rows.length && (
        <Table head={["น้อง", "ชั้น", "ผู้ปกครอง / เบอร์", "สถานะ", "คะแนน", "วันที่", ""]}>
          {rows.map((r) => {
            const pct = r.total ? Math.round((r.correct / r.total) * 100) : 0;
            return (
              <Fragment key={r.id}>
                <tr className="border-t">
                  <td className="px-3 py-2">
                    <b>{r.nickname}</b>
                    {r.fullName ? <div className="text-xs text-gray-500">{r.fullName}</div> : null}
                    {r.school ? <div className="text-xs text-gray-500">{r.school}</div> : null}
                    {r.targetSchool ? <div className="text-xs font-bold text-amber-700">🎯 อยากสอบเข้า: {r.targetSchool}</div> : null}
                  </td>
                  <td className="px-3 py-2">ป.{r.grade}<div className="text-xs text-gray-500">{({ english: "อังกฤษ", math: "คณิต", science: "วิทย์" } as Record<string, string>)[r.subject] ?? r.subject}</div></td>
                  <td className="px-3 py-2">
                    {r.parentName}
                    <div className="text-xs text-gray-500">{r.phone}</div>
                  </td>
                  <td className="px-3 py-2">{r.status === "finished" ? <Badge color="green">ทำครบ</Badge> : <Badge color="amber">ทำไม่ครบ</Badge>}</td>
                  <td className="px-3 py-2">
                    {r.status === "finished" ? (
                      <Badge color={pct >= 70 ? "green" : pct >= 40 ? "amber" : "red"}>
                        {r.correct}/{r.total} ({pct}%)
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{r.date}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <Button variant="ghost" onClick={() => setOpen(open === r.id ? null : r.id)}>
                      {open === r.id ? "ซ่อน" : "ดูรายข้อ / ความเห็นครู"}
                    </Button>
                  </td>
                </tr>
                {open === r.id && (
                  <tr className="border-t bg-gray-50">
                    <td colSpan={7} className="px-3 py-3">
                      <div className="mb-3 flex flex-wrap items-end gap-2">
                        <label className="grid flex-1 gap-1 text-sm font-bold">
                          ความเห็นครู / ระดับที่แนะนำ
                          <Input value={notes[r.id] ?? r.teacherNote} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} placeholder="เช่น แนะนำเริ่มบท ... · ไวยากรณ์อดีตยังอ่อน" />
                        </label>
                        <Button onClick={() => run(() => api(`admin/pretest-guests/${r.id}`, { teacherNote: notes[r.id] ?? r.teacherNote }, "PATCH"))}>บันทึกความเห็น</Button>
                        {me?.role === "owner" && (
                          <Button
                            variant="ghost"
                            onClick={() => {
                              if (confirm(`ลบข้อมูลของน้อง${r.nickname} ถาวร?`)) run(() => api(`admin/pretest-guests/${r.id}`, {}, "DELETE"));
                            }}
                          >
                            ลบข้อมูล
                          </Button>
                        )}
                      </div>
                      {r.parts.map((p, pi) => (
                        <div key={pi} className="mb-3">
                          <div className="font-bold">
                            {p.title}
                            {p.done ? "" : " — ยังไม่ได้ส่ง"}
                          </div>
                          <ol className="mt-1 grid gap-1 text-sm">
                            {p.items.map((it, i) => (
                              <li key={i} className={it.correct ? "text-green-800" : "text-red-700"}>
                                {it.correct ? "✓" : "✗"} {it.prompt.split("\n")[0].slice(0, 90)} → น้องตอบ <b>{it.picked}</b>
                                {!it.correct && (
                                  <>
                                    {" "}
                                    · เฉลย <b>{it.correctAnswer}</b>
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
    </div>
  );
}
