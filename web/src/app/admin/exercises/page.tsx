"use client";

import Link from "next/link";
import { useState } from "react";
import { useMe } from "@/components/me";
import { Badge, Button, Card, ErrorText, Field, Input, Select, Table } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import { GRADES, SUBJECT_TH, gradeLabel } from "@/lib/grade";
import type { Exercise, Question, Subject } from "@/lib/types";

const SUBJECTS = SUBJECT_TH;
type Editing = Omit<Exercise, "id" | "createdAt"> & { id?: string };
const EMPTY: Editing = { title: "", subject: "math", grade: 1, topic: "", questions: [], published: false };
const newQuestion = (): Question => ({ prompt: "", choices: ["", "", "", ""], answerIndex: 0, explain: "" });

// วางจาก Excel: แต่ละแถว = โจทย์ [tab] ตัวเลือก1..4 [tab] ลำดับคำตอบที่ถูก (1-4)
function parsePasted(text: string): Question[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.split("\t").map((c) => c.trim()))
    .filter((cells) => cells.length >= 4 && cells[0])
    .map((cells) => {
      const answer = Number(cells[cells.length - 1]);
      const choices = cells.slice(1, -1).filter(Boolean).slice(0, 4);
      return { prompt: cells[0], choices, answerIndex: Number.isInteger(answer) && answer >= 1 && answer <= choices.length ? answer - 1 : 0, explain: "" };
    });
}

export default function ExercisesPage() {
  const { me } = useMe();
  const { data, error, reload } = useLoad<{ exercises: Exercise[] }>("admin/exercises");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [pasted, setPasted] = useState("");
  const [aiCount, setAiCount] = useState(5);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [fGrade, setFGrade] = useState("");
  const [fSubject, setFSubject] = useState("");

  async function run(fn: () => Promise<void>) {
    setFormError("");
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function setQuestion(i: number, patch: Partial<Question>) {
    if (!editing) return;
    setEditing({ ...editing, questions: editing.questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)) });
  }

  const save = () =>
    run(async () => {
      if (!editing) return;
      await api(editing.id ? `admin/exercises/${editing.id}` : "admin/exercises", editing, editing.id ? "PATCH" : "POST");
      setEditing(null);
      reload();
    });

  const aiDraft = () =>
    run(async () => {
      if (!editing) return;
      const res = await api("admin/ai/draft", { subject: editing.subject, grade: editing.grade, topic: editing.topic, count: aiCount });
      setEditing({ ...editing, questions: [...editing.questions, ...res.questions], published: false });
    });

  if (editing) {
    return (
      <div className="grid gap-4">
        <h1 className="text-2xl font-bold">{editing.id ? "แก้ไขชุดแบบฝึกหัด" : "สร้างชุดใหม่"}</h1>
        <Card className="grid gap-3 sm:grid-cols-2">
          <Field label="ชื่อชุด">
            <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </Field>
          <Field label="หัวข้อ (ใช้สรุปจุดอ่อน เช่น การบวก)">
            <Input value={editing.topic} onChange={(e) => setEditing({ ...editing, topic: e.target.value })} />
          </Field>
          <Field label="วิชา">
            <Select value={editing.subject} onChange={(e) => setEditing({ ...editing, subject: e.target.value as Exercise["subject"] })}>
              {Object.entries(SUBJECTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="ชั้น">
            <Select value={editing.grade} onChange={(e) => setEditing({ ...editing, grade: Number(e.target.value) as Exercise["grade"] })}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {gradeLabel(g)}
                </option>
              ))}
            </Select>
          </Field>
        </Card>

        {editing.questions.map((q, i) => (
          <Card key={i} className="grid gap-2">
            <div className="flex items-center justify-between">
              <b>ข้อ {i + 1}</b>
              <Button variant="ghost" onClick={() => setEditing({ ...editing, questions: editing.questions.filter((_, idx) => idx !== i) })}>
                ลบ
              </Button>
            </div>
            <Input placeholder="โจทย์" value={q.prompt} onChange={(e) => setQuestion(i, { prompt: e.target.value })} />
            <div className="grid gap-2 sm:grid-cols-2">
              {[0, 1, 2, 3].map((c) => (
                <label key={c} className="flex items-center gap-2">
                  <input type="radio" name={`answer-${i}`} checked={q.answerIndex === c} onChange={() => setQuestion(i, { answerIndex: c })} title="ข้อที่ถูก" />
                  <Input
                    placeholder={`ตัวเลือก ${c + 1}${c > 1 ? " (เว้นว่างได้)" : ""}`}
                    value={q.choices[c] ?? ""}
                    onChange={(e) => {
                      const choices = [0, 1, 2, 3].map((k) => (k === c ? e.target.value : (q.choices[k] ?? "")));
                      setQuestion(i, { choices });
                    }}
                  />
                </label>
              ))}
            </div>
            <Input placeholder="คำอธิบายเฉลย (ไม่บังคับ)" value={q.explain ?? ""} onChange={(e) => setQuestion(i, { explain: e.target.value })} />
            <p className="text-xs text-gray-500">จุดกลม = ข้อที่ถูก</p>
          </Card>
        ))}

        <Card className="grid gap-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setEditing({ ...editing, questions: [...editing.questions, newQuestion()] })}>
              + เพิ่มโจทย์
            </Button>
            <Button variant="ghost" disabled={busy || !editing.topic} onClick={aiDraft}>
              🤖 ให้ AI ร่าง
            </Button>
            <Input type="number" min={1} max={20} value={aiCount} onChange={(e) => setAiCount(Number(e.target.value))} className="w-20" />
            <span className="self-center text-sm text-gray-500">ข้อ (ต้องใส่หัวข้อก่อน และครูต้องตรวจทุกข้อ)</span>
          </div>
          <Field label="หรือวางจาก Excel — คอลัมน์: โจทย์ | ตัวเลือก 1-4 | ลำดับคำตอบที่ถูก (1-4)">
            <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} rows={3} className="w-full rounded-xl border border-gray-300 p-2 font-mono text-sm" />
          </Field>
          <Button
            variant="ghost"
            disabled={!pasted.trim()}
            onClick={() => {
              setEditing({ ...editing, questions: [...editing.questions, ...parsePasted(pasted)] });
              setPasted("");
            }}
          >
            นำเข้าที่วางไว้
          </Button>
        </Card>

        <label className="flex items-center gap-2 rounded-2xl bg-white p-4 shadow-sm">
          <input type="checkbox" className="h-5 w-5" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
          เผยแพร่ให้นักเรียน {gradeLabel(editing.grade)} เห็น (ตรวจโจทย์และเฉลยครบทุกข้อแล้ว)
        </label>
        <label className="flex items-center gap-2 rounded-2xl bg-white p-4 shadow-sm">
          <input type="checkbox" className="h-5 w-5" checked={editing.openToAll === true} onChange={(e) => setEditing({ ...editing, openToAll: e.target.checked })} />
          เปิดดูทุกชั้น: นักเรียนทุกคนเห็นชุดนี้ ไม่สนชั้นและสถานะเผยแพร่ (ไว้ตรวจเนื้อหา — ปิดก่อนเปิดใช้จริง)
        </label>
        <ErrorText>{formError}</ErrorText>
        <div className="flex gap-2">
          <Button onClick={save} disabled={busy}>
            บันทึก ({editing.questions.length} ข้อ)
          </Button>
          <Button variant="ghost" onClick={() => setEditing(null)}>
            ยกเลิก
          </Button>
        </div>
      </div>
    );
  }

  const shown = (data?.exercises ?? []).filter((e) => (!fGrade || e.grade === Number(fGrade)) && (!fSubject || e.subject === fSubject));
  const drafts = shown.filter((e) => !e.published);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">แบบฝึกหัด</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/play/sheet" className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold">📒 ชีทสรุป ป.1-6</Link>
          {me.role === "owner" && (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const res = await api("admin/exercises/seed", {});
                  setNotice(`นำเข้า ${res.added} ชุด เป็นร่าง — เลือกชั้นกับวิชาด้านล่าง ตรวจ แล้วกดเผยแพร่`);
                  reload();
                })
              }
            >
              นำเข้าชุดโจทย์เริ่มต้น
            </Button>
          )}
          {me.role === "owner" && (
            <>
              <Button variant="ghost" disabled={busy} onClick={() => run(async () => { const r = await api("admin/exercises/open-all", { open: true }); setNotice(`เปิดดูทุกชั้นให้ ${r.changed} ชุด — เด็กทุกคนเห็นทุกชุดแล้ว (ตรวจเสร็จอย่าลืมปิด)`); reload(); })}>
                เปิดดูทุกชุด
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => run(async () => { const r = await api("admin/exercises/open-all", { open: false }); setNotice(`ปิดการเปิดดูทุกชั้นแล้ว ${r.changed} ชุด`); reload(); })}>
                ปิดดูทุกชุด
              </Button>
            </>
          )}
          <Button onClick={() => setEditing(EMPTY)}>สร้างชุดใหม่</Button>
        </div>
      </div>
      <ErrorText>{error || formError}</ErrorText>
      {notice && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
      {me.role === "owner" && <ContentSync onDone={(msg) => { setNotice(msg); reload(); }} />}
      <Card className="flex flex-wrap items-end gap-3">
        <Field label="ชั้น">
          <Select value={fGrade} onChange={(e) => setFGrade(e.target.value)}>
            <option value="">ทุกชั้น</option>
            {GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}
          </Select>
        </Field>
        <Field label="วิชา">
          <Select value={fSubject} onChange={(e) => setFSubject(e.target.value)}>
            <option value="">ทุกวิชา</option>
            {Object.entries(SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <span className="pb-2 text-sm text-gray-600">{shown.length} ชุด · ร่าง {drafts.length} ชุด</span>
        {me.role === "owner" && fGrade && fSubject && drafts.length > 0 && (
          <Button
            disabled={busy}
            onClick={() =>
              window.confirm(`เผยแพร่ ${SUBJECTS[fSubject as Subject]} ${gradeLabel(Number(fGrade))} ที่เป็นร่าง ${drafts.length} ชุด ให้นักเรียนเห็น? (ควรตรวจโจทย์และเฉลยแล้ว)`) &&
              run(async () => {
                const r = await api("admin/exercises/publish-many", { ids: drafts.map((e) => e.id) });
                setNotice(`เผยแพร่แล้ว ${r.published} ชุด`);
                reload();
              })
            }
          >
            เผยแพร่ร่าง {drafts.length} ชุดนี้
          </Button>
        )}
      </Card>
      <Table head={["ชุด", "วิชา", "ชั้น", "หัวข้อ", "ข้อ", "สถานะ", ""]}>
        {shown.map((e) => (
          <tr key={e.id}>
            <td className="font-medium">{e.title}</td>
            <td>{SUBJECTS[e.subject]}</td>
            <td>{gradeLabel(e.grade)}</td>
            <td>{e.topic}</td>
            <td>{e.questions.length}</td>
            <td>{e.published ? <Badge color="green">เผยแพร่</Badge> : <Badge>ร่าง</Badge>}{e.openToAll && <Badge color="green">เปิดดูทุกชั้น</Badge>}</td>
            <td className="flex gap-1">
              <Button variant="ghost" onClick={() => setEditing(e)}>
                แก้ไข
              </Button>
              {me.role === "owner" && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    window.confirm(`ลบชุด "${e.title}"?`) &&
                    run(async () => {
                      await api(`admin/exercises/${e.id}`, {}, "DELETE");
                      reload();
                    })
                  }
                >
                  ลบ
                </Button>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

type Unit = { file: string; subject: Exercise["subject"]; grade: Exercise["grade"]; unit: string; lessons: number };
type SyncResult = { applied: boolean; created: string[]; updated: string[]; reordered: string[] };

/** อัปเดตบทเรียนจากเนื้อหาที่มากับแอปทีละหน่วย (เจ้าของ) — ดูก่อนแล้วค่อยกดยืนยัน */
function ContentSync({ onDone }: { onDone: (msg: string) => void }) {
  const { data } = useLoad<{ units: Unit[] }>("admin/exercises/content-units");
  const [pick, setPick] = useState("");
  const [preview, setPreview] = useState<SyncResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const units = data?.units ?? [];
  const chosen = units.find((u) => `${u.file}|${u.unit}` === pick);
  async function call(apply: boolean) {
    if (!chosen) return;
    setErr("");
    setBusy(true);
    try {
      const r: SyncResult = await api("admin/exercises/sync-content", { file: chosen.file, unit: chosen.unit, apply });
      if (apply) {
        setPreview(null);
        onDone(`อัปเดต "${chosen.unit}" แล้ว: สร้างร่างใหม่ ${r.created.length} บท · อัปเดต ${r.updated.length} บท · จัดลำดับ ${r.reordered.length} บท — บทใหม่เป็นร่าง ตรวจแล้วกดเผยแพร่`);
      } else setPreview(r);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  if (!units.length) return null;
  return (
    <Card className="grid gap-2">
      <b>อัปเดตบทเรียนจากระบบ</b>
      <p className="text-sm text-gray-600">ดึงเนื้อหาบทเรียนรุ่นล่าสุดเข้ามาทีละหน่วย · บทที่มีอยู่แล้วคงสถานะเผยแพร่เดิม · บทใหม่เข้าเป็นร่าง</p>
      <div className="flex flex-wrap gap-2">
        <Select value={pick} onChange={(e) => { setPick(e.target.value); setPreview(null); }}>
          <option value="">เลือกหน่วย…</option>
          {units.map((u) => (
            <option key={`${u.file}|${u.unit}`} value={`${u.file}|${u.unit}`}>
              {SUBJECTS[u.subject]} {gradeLabel(u.grade)} · {u.unit} ({u.lessons} บท)
            </option>
          ))}
        </Select>
        <Button variant="ghost" disabled={!chosen || busy} onClick={() => call(false)}>ดูก่อน</Button>
        {preview && <Button disabled={busy} onClick={() => call(true)}>ยืนยันอัปเดต</Button>}
      </div>
      {preview && (
        <ul className="list-disc pl-5 text-sm text-gray-700">
          <li>สร้างร่างใหม่ {preview.created.length} บท{preview.created.length ? `: ${preview.created.join(", ")}` : ""}</li>
          <li>อัปเดตเนื้อหา {preview.updated.length} บท{preview.updated.length ? `: ${preview.updated.join(", ")}` : ""}</li>
          <li>เลื่อนลำดับบทอื่น {preview.reordered.length} บท (ไม่แตะเนื้อหา)</li>
        </ul>
      )}
      <ErrorText>{err}</ErrorText>
    </Card>
  );
}
