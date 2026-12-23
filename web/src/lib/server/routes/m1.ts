import "server-only";
import { analyzeM1, M1_SUBJECTS, type M1Subject, type M1TopicKey } from "../../m1";
import type { M1ExamSetting, M1Result, Student } from "../../types";
import { cleanAnswer, M1_EXAMS, M1_PAGES, type M1Exam } from "../m1-exams";
import { route, STAFF, staffUser, studentOf } from "../router";
import type { Store } from "../store";
import { HttpError, newId, nowIso, rateLimit } from "../util";

// สอบเข้า ม.1: เนื้อหาอยู่ในโค้ด (m1-exams.ts) เก็บใน DB แค่ผลสอบกับสถานะเปิด/ปิด

const STUDENT = ["student"] as const;

const examOf = (id: string): M1Exam => {
  const exam = M1_EXAMS.find((e) => e.id === id);
  if (!exam) throw new HttpError(404, "ไม่พบชุดข้อสอบ");
  return exam;
};

// ข้อสอบจำลองเป็นโจทย์ใหม่ ต้องให้ครูตรวจก่อนจึงเปิด
const openByDefault = (e: M1Exam) => e.type !== "mock" && !e.draft;
async function openIds(store: Store): Promise<Set<string>> {
  const settings = new Map((await store.list<M1ExamSetting>("m1_exam_settings")).map((s) => [s.id, s.published]));
  return new Set(M1_EXAMS.filter((e) => settings.get(e.id) ?? openByDefault(e)).map((e) => e.id));
}

const meta = (e: M1Exam) => ({ id: e.id, subject: e.subject, type: e.type, title: e.title, note: e.note ?? null, pdf: e.pdf ?? null, pages: M1_PAGES[e.id] ?? null, count: e.items.length });

/** จำนวนข้อต่อหัวข้อทั้งชุด (ไม่บอกว่าข้อไหน) ใช้แนะนำชุดที่ฝึกจุดอ่อน */
const topicCounts = (e: M1Exam) => {
  const n: Partial<Record<M1TopicKey, number>> = {};
  for (const q of e.items) n[q.topic] = (n[q.topic] ?? 0) + 1;
  return n;
};

/** รายข้อพร้อมเฉลย — ส่งให้เด็กได้เฉพาะหลังส่งคำตอบแล้ว */
const review = (e: M1Exam, answers: (string | null)[]) =>
  e.items.map((q, i) => ({ ...q, picked: answers[i] ?? null, correct: answers[i] === q.answer }));

const marksOf = (results: M1Result[]) => results.flatMap((r) => {
  const exam = M1_EXAMS.find((e) => e.id === r.examId);
  return exam ? exam.items.map((q, i) => ({ topic: q.topic, correct: r.answers[i] === q.answer })) : [];
});

/** รอบล่าสุดของแต่ละชุด (ทำชุดเดิมซ้ำไม่นับซ้อน) */
function latest(results: M1Result[]): M1Result[] {
  const map = new Map<string, M1Result>();
  for (const r of results) {
    const cur = map.get(r.examId);
    if (!cur || r.finishedAt > cur.finishedAt) map.set(r.examId, r);
  }
  return [...map.values()];
}

function overall(results: M1Result[]) {
  const last = latest(results);
  return Object.fromEntries(M1_SUBJECTS.map((s) => [s, analyzeM1(marksOf(last.filter((r) => M1_EXAMS.find((e) => e.id === r.examId)?.subject === s)))])) as Record<M1Subject, ReturnType<typeof analyzeM1>>;
}

route("GET", "play/m1", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  const [results, open] = await Promise.all([ctx.store.list<M1Result>("m1_results", { studentId: student.id }), openIds(ctx.store)]);
  const last = new Map(latest(results).map((r) => [r.examId, r]));
  return {
    exams: M1_EXAMS.filter((e) => open.has(e.id)).map((e) => {
      const r = last.get(e.id);
      return { ...meta(e), topics: topicCounts(e), last: r ? { correct: r.correct, total: r.total, finishedAt: r.finishedAt } : null };
    }),
    overall: overall(results),
  };
});

route("GET", "play/m1/:id", STUDENT, async (ctx) => {
  const exam = examOf(ctx.params.id);
  if (!(await openIds(ctx.store)).has(exam.id)) throw new HttpError(403, "ครูยังไม่เปิดชุดนี้");
  return {
    me: studentOf(ctx).id,
    exam: meta(exam),
    items: exam.items.map((q) => ({ kind: q.kind, no: q.no, prompt: q.prompt, passage: q.passage, figure: q.figure, choices: q.choices, statements: q.statements })),
  };
});

route("POST", "play/m1/:id", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  rateLimit(ctx.req, `m1:${student.id}`, 20, 10 * 60_000);
  const exam = examOf(ctx.params.id);
  if (!(await openIds(ctx.store)).has(exam.id)) throw new HttpError(403, "ครูยังไม่เปิดชุดนี้");
  const raw: unknown = ctx.body.answers;
  if (!Array.isArray(raw) || raw.length !== exam.items.length) throw new HttpError(400, "จำนวนคำตอบไม่ตรงกับข้อสอบ");
  const answers = exam.items.map((q, i) => cleanAnswer(q.kind, raw[i]));
  if (answers.every((a) => a === null)) throw new HttpError(400, "ยังไม่ได้ตอบเลย ลองตอบก่อนนะ");
  const items = review(exam, answers);
  const result: M1Result = { id: newId(), studentId: student.id, examId: exam.id, answers, correct: items.filter((i) => i.correct).length, total: items.length, finishedAt: nowIso() };
  await ctx.store.set("m1_results", result);
  return { correct: result.correct, total: result.total, items, stats: analyzeM1(items), solution: exam.solution ?? null };
});

// จำนวนข้อที่ออกจริงต่อหัวข้อ [ปี 67, ปี 68] ใช้ในชีทสรุป
route("GET", "m1/seen", [...STUDENT, ...STAFF], async () => {
  const seen: Partial<Record<M1TopicKey, [number, number]>> = {};
  for (const e of M1_EXAMS.filter((x) => x.type === "onet"))
    for (const q of e.items) (seen[q.topic] ??= [0, 0])[e.id.startsWith("onet67") ? 0 : 1]++;
  return { seen };
});

route("GET", "admin/m1", STAFF, async ({ store }) => {
  const [results, students, open] = await Promise.all([store.list<M1Result>("m1_results"), store.list<Student>("students"), openIds(store)]);
  const byStudent = new Map<string, M1Result[]>();
  for (const r of results) byStudent.set(r.studentId, [...(byStudent.get(r.studentId) ?? []), r]);
  return {
    exams: M1_EXAMS.map((e) => ({ ...meta(e), solution: e.solution ?? null, draft: e.draft ?? null, published: open.has(e.id) })),
    rows: students.filter((s) => byStudent.has(s.id)).map((s) => {
      const mine = byStudent.get(s.id)!.sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
      return {
        id: s.id, code: s.code, nickname: s.nickname, grade: s.grade, overall: overall(mine),
        results: mine.map((r) => ({
          id: r.id, title: M1_EXAMS.find((e) => e.id === r.examId)?.title ?? r.examId, correct: r.correct, total: r.total, finishedAt: r.finishedAt,
          wrong: (M1_EXAMS.find((e) => e.id === r.examId)?.items ?? []).flatMap((q, i) => (r.answers[i] === q.answer ? [] : [{ no: q.no ?? i + 1, picked: r.answers[i], answer: q.answer, topic: q.topic }])),
        })),
      };
    }).sort((a, b) => b.results[0].finishedAt.localeCompare(a.results[0].finishedAt)),
  };
});

route("GET", "admin/m1/:id", STAFF, async ({ params }) => {
  const exam = examOf(params.id);
  return { exam: meta(exam), items: review(exam, []) };
});

route("POST", "admin/m1/:id", STAFF, async (ctx) => {
  const exam = examOf(ctx.params.id);
  if (typeof ctx.body.published !== "boolean") throw new HttpError(400, "ต้องระบุเปิดหรือปิด");
  const setting: M1ExamSetting = { id: exam.id, published: ctx.body.published, updatedBy: staffUser(ctx).id, updatedAt: nowIso() };
  await ctx.store.set("m1_exam_settings", setting);
  return { published: setting.published };
});
