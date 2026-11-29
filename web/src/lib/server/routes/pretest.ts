import "server-only";
import type { Exercise, Grade, Lead, PretestSubmission } from "../../types";
import { OWNER, route, STAFF } from "../router";
import type { Store } from "../store";
import { HttpError, newId, nowIso, oneOf, optStr, rateLimit, str, bkkDate } from "../util";

// ---------- Pre-test ผ่านลิงก์สาธารณะ /pretest ----------
// น้องที่ยังไม่ได้เป็นนักเรียนก็ทำได้ · เก็บข้อมูลติดต่อ+คำตอบไว้ให้ครู · เด็กไม่เห็นคะแนนหรือเฉลย
// ชุดข้อสอบ = ชุดวิชาอังกฤษที่หัวข้อ "Pre-test" ของชั้น ป.1 (ใช้กับ ป.1-3) หรือ ป.4 (ใช้กับ ป.4-6)

const SUBJECTS = ["english", "math", "science"] as const; // ข้อสอบแฟรนไช: อังกฤษ/คณิต ป.1-6 · วิทย์ ป.4-6
type PretestSubject = (typeof SUBJECTS)[number];
const isPretest = (e: Pick<Exercise, "topic">) => e.topic === "Pre-test";

function cleanPhone(v: unknown): string {
  const phone = str(v, "เบอร์โทร", 20).replace(/\D/g, "");
  if (phone.length < 9 || phone.length > 10) throw new HttpError(400, "เบอร์โทรไม่ถูกต้อง");
  return phone;
}

async function partsFor(store: Store, subject: PretestSubject, grade: number): Promise<Exercise[]> {
  const rep = grade <= 3 ? 1 : 4; // ข้อสอบแฟรนไชแบ่งเป็น 2 ระดับ: ป.1-3 และ ป.4-6
  return (await store.list<Exercise>("exercises"))
    .filter((e) => e.subject === subject && isPretest(e) && e.grade === rep)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

route("POST", "public/pretest/start", "public", async ({ store, body, req }) => {
  rateLimit(req, "pretest", 20, 3600_000);
  if (body.consent !== true) throw new HttpError(400, "ต้องยินยอมให้สถาบันเก็บข้อมูลและติดต่อกลับก่อน");
  const grade = Number(body.grade);
  if (!Number.isInteger(grade) || grade < 1 || grade > 6) throw new HttpError(400, "ตอนนี้มีข้อสอบสำหรับ ป.1-ป.6");
  const subject = oneOf(body.subject ?? "english", SUBJECTS, "วิชา") as PretestSubject;
  if (subject === "science" && grade < 4) throw new HttpError(400, "วิทยาศาสตร์มีข้อสอบสำหรับ ป.4-ป.6");
  const parts = await partsFor(store, subject, grade);
  if (!parts.length) throw new HttpError(404, "ยังไม่มีข้อสอบสำหรับชั้นนี้");

  const now = nowIso();
  const nickname = str(body.nickname, "ชื่อเล่นน้อง", 30);
  const parentName = str(body.parentName, "ชื่อผู้ปกครอง", 80);
  const phone = cleanPhone(body.phone);
  const submissionId = newId();
  const lead: Lead = {
    id: newId(),
    parentName,
    phone,
    childNickname: nickname,
    grade: grade as Grade,
    source: "Pre-test ออนไลน์",
    note: "ทำ Pre-test ออนไลน์ผ่านลิงก์ (ดูผลที่ ผล Pre-test)",
    status: "new",
    consentAt: now,
    createdAt: now,
  };
  const submission: PretestSubmission = {
    id: submissionId,
    nickname,
    fullName: optStr(body.fullName, 80),
    grade: grade as Grade,
    school: optStr(body.school, 80),
    targetSchool: optStr(body.targetSchool, 80),
    parentName,
    phone,
    subject,
    exerciseIds: parts.map((p) => p.id),
    answers: {},
    status: "started",
    correct: 0,
    total: 0,
    leadId: lead.id,
    consentAt: now,
    createdAt: now,
  };
  // น้องคนเดิม (เบอร์+ชื่อเล่นเดียวกัน) ทำหลายวิชา → ใช้ Lead เดิม ไม่สร้างซ้ำ
  const existing = (await store.list<Lead>("leads")).find((l) => l.phone === phone && l.childNickname === nickname && l.source === lead.source);
  if (existing) submission.leadId = existing.id;
  else await store.set("leads", lead);
  await store.set("pretest_submissions", submission);
  return {
    submissionId,
    nickname,
    subject,
    parts: parts.map((p) => ({
      exerciseId: p.id,
      title: p.title,
      teach: p.teach ?? [],
      // ไม่ส่ง answerIndex/explain ออกไป
      questions: p.questions.map((q) => ({ prompt: q.prompt, choices: q.choices, ...(q.passage ? { passage: q.passage } : {}) })),
    })),
  };
});

// ส่งคำตอบทีละส่วน — ส่วนสุดท้ายครบแล้วระบบคิดคะแนนเก็บไว้ (ไม่ส่งคะแนนกลับ)
route("POST", "public/pretest/part", "public", async ({ store, body, req }) => {
  rateLimit(req, "pretest-part", 60, 3600_000);
  const id = str(body.submissionId, "รอบ", 40);
  const exerciseId = str(body.exerciseId, "ส่วนข้อสอบ", 40);
  const exercise = await store.get<Exercise>("exercises", exerciseId);
  if (!exercise) throw new HttpError(404, "ไม่พบข้อสอบ");
  const raw = body.answers;
  if (!Array.isArray(raw) || raw.length !== exercise.questions.length) throw new HttpError(400, "จำนวนคำตอบไม่ครบ");
  const answers = raw.map((a, i) => {
    if (a === null) return null;
    if (!Number.isInteger(a) || (a as number) < 0 || (a as number) >= exercise.questions[i].choices.length) throw new HttpError(400, "คำตอบไม่ถูกต้อง");
    return a as number;
  });
  const saved = await store.update<PretestSubmission>("pretest_submissions", id, (cur) => {
    if (!cur || cur.status !== "started" || !cur.exerciseIds.includes(exerciseId)) return null;
    const next = { ...cur, answers: { ...cur.answers, [exerciseId]: answers } };
    if (cur.exerciseIds.every((x) => next.answers[x])) {
      next.status = "finished";
      next.finishedAt = nowIso();
    }
    return next;
  });
  if (!saved) throw new HttpError(400, "รอบนี้ปิดไปแล้วหรือไม่พบ");
  if (saved.status === "finished") {
    // คิดคะแนนฝั่ง server เก็บไว้ให้ครู
    const exs = await Promise.all(saved.exerciseIds.map((x) => store.get<Exercise>("exercises", x)));
    let correct = 0;
    let total = 0;
    exs.forEach((e) => {
      if (!e) return;
      total += e.questions.length;
      (saved.answers[e.id] ?? []).forEach((a, i) => { if (a === e.questions[i]?.answerIndex) correct++; });
    });
    await store.set("pretest_submissions", { ...saved, correct, total });
  }
  return { ok: true, finished: saved.status === "finished" };
});

// ---------- ฝั่งครู ----------

async function guestRows(store: Store) {
  const [subs, exercises] = await Promise.all([store.list<PretestSubmission>("pretest_submissions"), store.list<Exercise>("exercises")]);
  const exMap = new Map(exercises.map((e) => [e.id, e]));
  return subs
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((s) => ({
      id: s.id,
      nickname: s.nickname,
      fullName: s.fullName ?? "",
      grade: s.grade,
      subject: s.subject,
      school: s.school ?? "",
      targetSchool: s.targetSchool ?? "",
      parentName: s.parentName,
      phone: s.phone,
      status: s.status,
      date: bkkDate(new Date(s.createdAt)),
      correct: s.correct,
      total: s.total,
      teacherNote: s.teacherNote ?? "",
      parts: s.exerciseIds.map((xid) => {
        const e = exMap.get(xid);
        const ans = s.answers[xid];
        const items = !e || !ans ? [] : e.questions.map((q, i) => ({
          prompt: q.prompt,
          picked: ans[i] === null || ans[i] === undefined ? "-" : q.choices[ans[i] as number],
          correctAnswer: q.choices[q.answerIndex],
          correct: ans[i] === q.answerIndex,
        }));
        return { title: e?.title ?? "(ชุดที่ถูกลบ)", done: Boolean(ans), items };
      }),
    }));
}

route("GET", "admin/pretest-guests", STAFF, async ({ store }) => ({ rows: await guestRows(store) }));

route("PATCH", "admin/pretest-guests/:id", STAFF, async ({ store, body, params }) => {
  const saved = await store.update<PretestSubmission>("pretest_submissions", params.id, (cur) => (cur ? { ...cur, teacherNote: optStr(body.teacherNote, 1000) } : null));
  if (!saved) throw new HttpError(404, "ไม่พบรายการ");
  return { ok: true };
});

// ผู้ปกครองขอลบข้อมูล (PDPA) — เฉพาะเจ้าของ
route("DELETE", "admin/pretest-guests/:id", OWNER, async ({ store, params }) => {
  await store.remove("pretest_submissions", params.id);
  return { ok: true };
});
