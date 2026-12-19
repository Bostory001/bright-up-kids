"use client";

import { useState } from "react";
import { ProjectCard, ShareBox } from "@/components/Portfolio";
import { Badge, Button, Card, ErrorText, Select } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import type { Portfolio, Project } from "@/lib/types";

type Row = Project & { studentName: string };
interface StudentRow {
  id: string;
  label: string;
  name: string | null;
  draft: NonNullable<Portfolio["draft"]> | null;
  shareId: string | null;
}

export default function AdminProjectsPage() {
  const { data, error, reload } = useLoad<{ projects: Row[]; students: StudentRow[] }>("admin/projects");
  const [studentId, setStudentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  async function run(path: string, body: object) {
    setBusy(true);
    setActionError("");
    try {
      await api(path, body);
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusy(false);
      reload();
    }
  }
  const approve = (path: string, extra: object = {}) => run(path, { ...extra, status: "approved" });
  function askToFix(path: string, extra: object = {}) {
    const note = window.prompt("บอกน้องสั้น ๆ ว่าให้แก้อะไร");
    if (note?.trim()) run(path, { ...extra, status: "rejected", note });
  }
  function openShare(s: StudentRow) {
    if (window.confirm(`ยืนยันว่าผู้ปกครองของ ${s.label} ยินยอมให้แชร์ผลงานแล้ว (ใบเซ็นหรือข้อความ LINE)? ระบบจะบันทึกชื่อคุณเป็นผู้ยืนยัน`)) run(`admin/portfolios/${s.id}/share`, { on: true, consent: true });
  }
  function closeShare(s: StudentRow) {
    if (window.confirm("ปิดแชร์? ลิงก์และ QR เดิมจะใช้ไม่ได้อีก")) run(`admin/portfolios/${s.id}/share`, { on: false });
  }

  const pending = data?.projects.filter((p) => p.status === "pending") ?? [];
  const drafts = data?.students.filter((s) => s.draft) ?? [];
  const student = data?.students.find((s) => s.id === studentId);
  const reviewed = data?.projects.filter((p) => p.studentId === studentId && p.status !== "pending") ?? [];

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">ผลงานนักเรียน</h1>
      <ErrorText>{error || actionError}</ErrorText>
      <p className="rounded-2xl bg-amber-100 p-3 text-sm text-amber-950">
        ก่อนอนุมัติ เปิดผลงานดูจริง: ต้องไม่มี <b>ชื่อจริง ใบหน้า ชื่อโรงเรียน เบอร์โทร</b> ทั้งในข้อความ รูป หน้าเว็บ และหน้าลิงก์ (รวมชื่อบัญชี Scratch) · หน้าเว็บ HTML ให้กดเล่นจนจบทุกหน้า
      </p>

      <h2 className="text-lg font-bold">รอตรวจ ({pending.length + drafts.length})</h2>
      {data && pending.length + drafts.length === 0 && <p className="text-gray-600">ไม่มีงานค้างตรวจ</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {drafts.map((s) => {
          const path = `admin/portfolios/${s.id}/review`;
          const at = s.draft!.at;
          return (
            <Card key={s.id} className="grid content-start gap-2">
              <span className="text-sm text-gray-600">{s.label} · โปรไฟล์</span>
              <b className="text-lg break-words">{s.draft!.name}</b>
              {s.draft!.bio && <p className="whitespace-pre-line break-words">{s.draft!.bio}</p>}
              <div className="flex gap-2">
                <Button disabled={busy} onClick={() => approve(path, { at })}>อนุมัติโปรไฟล์</Button>
                <Button disabled={busy} variant="ghost" onClick={() => askToFix(path, { at })}>ให้แก้</Button>
              </div>
            </Card>
          );
        })}
        {pending.map((p) => (
          <ProjectCard key={p.id} project={p} imagePath={`admin/projects/${p.id}/image`} htmlPath={`admin/projects/${p.id}/html`}>
            <span className="text-sm text-gray-600">โดย {p.studentName}</span>
            <div className="flex gap-2">
              <Button disabled={busy} onClick={() => approve(`admin/projects/${p.id}/review`)}>อนุมัติผลงาน</Button>
              <Button disabled={busy} variant="ghost" onClick={() => askToFix(`admin/projects/${p.id}/review`)}>ให้แก้</Button>
            </div>
          </ProjectCard>
        ))}
      </div>

      <h2 className="text-lg font-bold">เปิดแชร์ / ดูรายคน</h2>
      <Select aria-label="เลือกนักเรียน" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
        <option value="">-- เลือกนักเรียน --</option>
        {data?.students.map((s) => <option key={s.id} value={s.id}>{s.label}{s.shareId ? " · เปิดแชร์อยู่" : ""}</option>)}
      </Select>
      {student && (
        <Card className="grid gap-3">
          <b>{student.label}{student.name && ` · ${student.name}`}</b>
          {student.shareId ? (
            <>
              <ShareBox shareId={student.shareId} />
              <Button variant="ghost" disabled={busy} onClick={() => closeShare(student)}>ปิดแชร์</Button>
            </>
          ) : (
            <Button disabled={busy} onClick={() => openShare(student)}>ผู้ปกครองยินยอมแล้ว เปิดแชร์</Button>
          )}
          {reviewed.length === 0 && <p className="text-sm text-gray-600">ยังไม่มีผลงานที่ตรวจแล้ว</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {reviewed.map((p) => (
              <ProjectCard key={p.id} project={p} imagePath={`admin/projects/${p.id}/image`} htmlPath={`admin/projects/${p.id}/html`}>
                <div className="flex items-center justify-between gap-2">
                  <Badge color={p.status === "approved" ? "green" : "red"}>{p.status === "approved" ? "อนุมัติแล้ว" : "ให้แก้"}</Badge>
                  {p.status === "approved" && <button disabled={busy} className="text-sm text-gray-600 underline" onClick={() => askToFix(`admin/projects/${p.id}/review`)}>ถอนออกจากหน้าแชร์</button>}
                </div>
                {p.reviewNote && <p className="text-sm text-red-700">{p.reviewNote}</p>}
              </ProjectCard>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
