"use client";

import QRCode from "qrcode";
import { useState } from "react";
import { Badge, Button, Card, ErrorText, Field, Input, SecretBox, Select, Table } from "@/components/ui";
import { BRAND, BRANCH } from "@/lib/brand";
import { api, useLoad } from "@/lib/client/api";
import { GRADES, gradeLabel } from "@/lib/grade";

interface Row {
  id: string;
  code: string;
  nickname: string;
  fullName: string;
  grade: number;
  extraGrades?: number[];
  school?: string;
  active: boolean;
  courseIds: string[];
  parentName?: string;
  parentPhone?: string;
  /** หมายเหตุของครู/แอดมิน */
  note?: string;
  referredBy?: string;
  referralDiscount?: number;
}
type Extras = {
  englishName: string; birthDate: string; program: string; targetSchool: string;
  addressLine: string; subdistrict: string; district: string; province: string; postcode: string;
  lineId: string; facebook: string; source: string; formNo: string; note: string;
  parentName: string; parentPhone: string;
  referredBy: string; referralDiscount: number | string;
};
interface Schedule {
  student: { nickname: string; fullName: string; grade: number };
  items: { name: string; weekday: number; startTime: string; endTime: string; startDate?: string; sessions?: number; online: boolean }[];
}
const DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const clock = (t: string) => t.replace(":", ".");
// ข้อความตารางเรียนพร้อมก๊อปส่ง LINE ผู้ปกครอง
function scheduleText(s: Schedule): string {
  const head = `ตารางเรียน น้อง${s.student.nickname} ชั้น${gradeLabel(s.student.grade)}`;
  if (s.items.length === 0) return `${head}\n\n(ยังไม่ได้ลงคอร์ส)`;
  const blocks = s.items.map((i) => {
    const lines = [`${i.name}${i.sessions ? ` ${i.sessions} ครั้ง` : ""}`, `วัน${DAYS[i.weekday]} ${clock(i.startTime)}-${clock(i.endTime)}${i.online ? " (ออนไลน์)" : ""}`];
    if (i.startDate) {
      const [, m, d] = i.startDate.split("-").map(Number);
      lines.push(`เริ่ม วัน${DAYS[i.weekday]}ที่ ${d} ${MONTHS[m - 1]}`);
    }
    return lines.join("\n");
  });
  return `${head}\n\n${blocks.join("\n\n")}`;
}
type Editing = { id?: string; nickname: string; fullName: string; grade: number; extraGrades: number[]; school: string; active: boolean; courseIds: string[]; pdpaConsent: boolean } & Extras;
const EMPTY_EXTRAS: Extras = {
  englishName: "", birthDate: "", program: "", targetSchool: "",
  addressLine: "", subdistrict: "", district: "", province: "", postcode: "",
  lineId: "", facebook: "", source: "", formNo: "", note: "", parentName: "", parentPhone: "",
  referredBy: "", referralDiscount: 500,
};
const EMPTY: Editing = { nickname: "", fullName: "", grade: 1, extraGrades: [], school: "", active: true, courseIds: [], pdpaConsent: false, ...EMPTY_EXTRAS };

export default function StudentsPage() {
  const { data, error, reload } = useLoad<{ students: Row[] }>("admin/students");
  const courses = useLoad<{ courses: { id: string; name: string; grades: number[] }[] }>("admin/courses");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [secret, setSecret] = useState<{ code: string; pin: string } | null>(null);
  const [card, setCard] = useState<{ row: Row; qr: string } | null>(null);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [schedule, setSchedule] = useState<Schedule | null>(null);

  const showSchedule = (row: Row) =>
    run(async () => {
      setSchedule(await api(`admin/students/${row.id}/schedule`));
    });

  async function run(fn: () => Promise<void>) {
    setFormError("");
    try {
      await fn();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  const save = () =>
    run(async () => {
      if (!editing) return;
      let id = editing.id;
      if (id) await api(`admin/students/${id}`, editing, "PATCH");
      else {
        const res = await api("admin/students", editing);
        id = res.student.id as string;
        setSecret({ code: res.student.code, pin: res.pin });
      }
      await api(`admin/students/${id}/courses`, { courseIds: editing.courseIds });
      setEditing(null);
      reload();
    });

  const resetPin = (row: Row) =>
    run(async () => {
      const res = await api(`admin/students/${row.id}/pin`, {});
      setSecret({ code: row.code, pin: res.pin });
    });

  const showCard = (row: Row) =>
    run(async () => {
      const url = `${window.location.origin}/play/login?code=${row.code}`;
      setCard({ row, qr: await QRCode.toDataURL(url, { margin: 1, width: 280 }) });
    });

  const rows = (data?.students ?? []).filter((s) => `${s.code} ${s.nickname} ${s.fullName} ${s.note ?? ""} ${s.referredBy ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  const courseName = (id: string) => courses.data?.courses.find((c) => c.id === id)?.name ?? "";

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <h1 className="text-2xl font-bold">นักเรียน</h1>
        <div className="flex gap-2">
          <Input placeholder="ค้นหา รหัส / ชื่อ" value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          <Button onClick={() => setEditing(EMPTY)}>เพิ่มนักเรียน</Button>
        </div>
      </div>
      <ErrorText>{error || formError}</ErrorText>
      {secret && (
        <SecretBox
          title="รหัสเข้าระบบของนักเรียน"
          lines={[
            ["รหัสนักเรียน", secret.code],
            ["PIN", secret.pin],
          ]}
          onClose={() => setSecret(null)}
        />
      )}

      {schedule && (
        <Card className="mx-auto w-full max-w-md">
          <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed">{scheduleText(schedule)}</pre>
          <div className="mt-3 flex gap-2 print:hidden">
            <Button onClick={() => navigator.clipboard.writeText(scheduleText(schedule))}>ก๊อปข้อความ</Button>
            <Button variant="ghost" onClick={() => window.print()}>พิมพ์</Button>
            <Button variant="ghost" onClick={() => setSchedule(null)}>ปิด</Button>
          </div>
        </Card>
      )}

      {card && (
        <Card className="mx-auto w-72 text-center">
          <div className="text-lg font-bold text-amber-600">{BRAND}</div>
          <div className="text-xs text-gray-500">{BRANCH}</div>
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL */}
          <img src={card.qr} alt="QR เข้าระบบ" className="mx-auto" />
          <div className="text-xl font-bold">น้อง{card.row.nickname}</div>
          <div className="font-mono text-lg">{card.row.code}</div>
          <p className="text-xs text-gray-500">สแกนแล้วใส่ PIN 4 หลัก</p>
          <div className="mt-2 flex justify-center gap-2 print:hidden">
            <Button onClick={() => window.print()}>พิมพ์</Button>
            <Button variant="ghost" onClick={() => setCard(null)}>
              ปิด
            </Button>
          </div>
        </Card>
      )}

      {editing && (
        <Card className="grid gap-3 sm:grid-cols-2 print:hidden">
          <Field label="ชื่อเล่น">
            <Input value={editing.nickname} onChange={(e) => setEditing({ ...editing, nickname: e.target.value })} />
          </Field>
          <Field label="ชื่อ-นามสกุล">
            <Input value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} />
          </Field>
          <Field label="ชั้น">
            <Select value={editing.grade} onChange={(e) => setEditing({ ...editing, grade: Number(e.target.value) })}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {gradeLabel(g)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="ชั้นอื่นที่ซื้อแพ็กเพิ่ม (เปิดแบบฝึกหัดให้)">
            <div className="flex flex-wrap gap-3">
              {GRADES.filter((g) => g !== editing.grade).map((g) => (
                <label key={g} className="flex items-center gap-1 text-sm">
                  <input type="checkbox" checked={editing.extraGrades.includes(g)} onChange={(e) => setEditing({ ...editing, extraGrades: e.target.checked ? [...editing.extraGrades, g] : editing.extraGrades.filter((x) => x !== g) })} />
                  {gradeLabel(g)}
                </label>
              ))}
            </div>
          </Field>
          <Field label="โรงเรียน">
            <Input value={editing.school} onChange={(e) => setEditing({ ...editing, school: e.target.value })} />
          </Field>
          <Field label="ชื่อผู้ปกครอง">
            <Input value={editing.parentName} onChange={(e) => setEditing({ ...editing, parentName: e.target.value })} placeholder="ชื่อ-สกุลผู้ปกครอง" />
          </Field>
          <Field label="เบอร์ผู้ปกครอง (ใช้เข้าระบบผู้ปกครอง)">
            <Input value={editing.parentPhone} onChange={(e) => setEditing({ ...editing, parentPhone: e.target.value })} inputMode="tel" placeholder="08xxxxxxxx" />
          </Field>
          <div className="grid gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 sm:col-span-2 sm:grid-cols-2">
            <Field label="แนะนำโดย (ชื่อ/รหัสน้องที่แนะนำเพื่อนมา)">
              <Input value={editing.referredBy} onChange={(e) => setEditing({ ...editing, referredBy: e.target.value })} placeholder="เช่น น้องมีมี่ BUK0003" />
            </Field>
            <Field label="ส่วนลดแนะนำเพื่อน (บาท)">
              <Input type="number" value={editing.referralDiscount} onChange={(e) => setEditing({ ...editing, referralDiscount: e.target.value })} inputMode="numeric" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="หมายเหตุ (Remark)">
              <textarea
                value={editing.note}
                onChange={(e) => setEditing({ ...editing, note: e.target.value })}
                rows={3}
                maxLength={500}
                placeholder="เช่น แพ้อาหาร · ผู้ปกครองรับส่งเอง · ต้องการเน้นไวยากรณ์ · จ่ายเงินสด"
                className="w-full rounded-xl border border-gray-300 bg-white p-2 text-sm"
              />
            </Field>
          </div>
          <details className="sm:col-span-2">
            <summary className="cursor-pointer text-sm font-medium text-gray-600">ข้อมูลจากใบสมัคร (ไม่บังคับ)</summary>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <Field label="เลขที่ใบสมัคร">
                <Input value={editing.formNo} onChange={(e) => setEditing({ ...editing, formNo: e.target.value })} placeholder="001" />
              </Field>
              <Field label="ชื่อ-สกุล ภาษาอังกฤษ">
                <Input value={editing.englishName} onChange={(e) => setEditing({ ...editing, englishName: e.target.value })} />
              </Field>
              <Field label="วันเกิด">
                <Input type="date" value={editing.birthDate} onChange={(e) => setEditing({ ...editing, birthDate: e.target.value })} />
              </Field>
              <Field label="หลักสูตรที่โรงเรียน">
                <Select value={editing.program} onChange={(e) => setEditing({ ...editing, program: e.target.value })}>
                  <option value="">— ไม่ระบุ —</option>
                  <option value="thai">ภาคสามัญ (ไทย)</option>
                  <option value="ep">English Program (EP)</option>
                  <option value="inter">Inter</option>
                </Select>
              </Field>
              <Field label="ตั้งใจสอบเข้า">
                <Input value={editing.targetSchool} onChange={(e) => setEditing({ ...editing, targetSchool: e.target.value })} />
              </Field>
              <Field label="รู้จักสถาบันจาก">
                <Input value={editing.source} onChange={(e) => setEditing({ ...editing, source: e.target.value })} />
              </Field>
              <Field label="ที่อยู่ (บ้านเลขที่ หมู่ ซอย)">
                <Input value={editing.addressLine} onChange={(e) => setEditing({ ...editing, addressLine: e.target.value })} />
              </Field>
              <Field label="แขวง / ตำบล">
                <Input value={editing.subdistrict} onChange={(e) => setEditing({ ...editing, subdistrict: e.target.value })} />
              </Field>
              <Field label="เขต / อำเภอ">
                <Input value={editing.district} onChange={(e) => setEditing({ ...editing, district: e.target.value })} />
              </Field>
              <Field label="จังหวัด">
                <Input value={editing.province} onChange={(e) => setEditing({ ...editing, province: e.target.value })} />
              </Field>
              <Field label="รหัสไปรษณีย์">
                <Input value={editing.postcode} onChange={(e) => setEditing({ ...editing, postcode: e.target.value })} inputMode="numeric" />
              </Field>
              <Field label="Line ID">
                <Input value={editing.lineId} onChange={(e) => setEditing({ ...editing, lineId: e.target.value })} />
              </Field>
              <Field label="Facebook">
                <Input value={editing.facebook} onChange={(e) => setEditing({ ...editing, facebook: e.target.value })} />
              </Field>
            </div>
          </details>
          <div className="sm:col-span-2">
            <div className="mb-1 text-sm font-medium text-gray-700">คอร์สที่ลง</div>
            <div className="flex flex-wrap gap-3">
              {courses.data?.courses
                .filter((c) => c.grades.includes(editing.grade) || editing.courseIds.includes(c.id))
                .map((c) => (
                  <label key={c.id} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={editing.courseIds.includes(c.id)}
                      onChange={(e) => setEditing({ ...editing, courseIds: e.target.checked ? [...editing.courseIds, c.id] : editing.courseIds.filter((x) => x !== c.id) })}
                    />
                    {c.name}
                  </label>
                ))}
            </div>
          </div>
          {editing.id ? (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> ยังเรียนอยู่
            </label>
          ) : (
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className="mt-1" checked={editing.pdpaConsent} onChange={(e) => setEditing({ ...editing, pdpaConsent: e.target.checked })} />
              ผู้ปกครองเซ็นยินยอมให้เก็บข้อมูลเด็ก (PDPA) บนเอกสารแล้ว
            </label>
          )}
          <div className="flex gap-2 sm:col-span-2">
            <Button onClick={save}>บันทึก</Button>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              ยกเลิก
            </Button>
          </div>
        </Card>
      )}

      <div className="print:hidden">
        <Table head={["รหัส", "ชื่อเล่น", "ชื่อ-นามสกุล", "ชั้น", "คอร์ส", "ผู้ปกครอง", "หมายเหตุ", "สถานะ", ""]}>
          {rows.map((s) => (
            <tr key={s.id}>
              <td className="font-mono">{s.code}</td>
              <td className="font-medium">{s.nickname}</td>
              <td>{s.fullName}</td>
              <td>{gradeLabel(s.grade)}</td>
              <td>{s.courseIds.map(courseName).filter(Boolean).join(", ")}</td>
              <td>
                {s.parentName} {s.parentPhone}
              </td>
              <td className="max-w-48 truncate text-xs text-gray-600" title={s.note ?? ""}>
                {s.referredBy && <div className="text-amber-700">แนะนำโดย {s.referredBy} (ลด {s.referralDiscount ?? 500})</div>}
                {s.note ?? ""}
              </td>
              <td>{s.active ? <Badge color="green">เรียนอยู่</Badge> : <Badge>พัก/ออก</Badge>}</td>
              <td className="flex gap-1">
                <Button variant="ghost" onClick={() => setEditing({ ...EMPTY, ...s, referredBy: s.referredBy ?? "", referralDiscount: s.referralDiscount ?? 500, extraGrades: s.extraGrades ?? [], school: s.school ?? "", parentName: s.parentName ?? "", parentPhone: s.parentPhone ?? "" })}>
                  แก้ไข
                </Button>
                <Button variant="ghost" onClick={() => showSchedule(s)}>
                  ตารางเรียน
                </Button>
                <Button variant="ghost" onClick={() => showCard(s)}>
                  บัตร
                </Button>
                <Button variant="ghost" onClick={() => resetPin(s)}>
                  PIN ใหม่
                </Button>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
