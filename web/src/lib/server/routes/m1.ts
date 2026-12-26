import "server-only";
import { analyzeM1, M1_SUBJECTS, type M1Subject, type M1TopicKey } from "../../m1";
import { drillTopic, itemsOf, LESSONS } from "../../m1-lessons";
import { ONET_DRILL, ONET_UNITS, onetDrill } from "../../onet-math";
import type { M1DrillResult, M1ExamSetting, M1Result, Student } from "../../types";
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

const meta = (e: M1Exam) => ({ id: e.id, subject: e.subject, type: e.type, title: e.title, note: e.note ?? null, pdf: e.pdf ?? null, pages: M1_PAGES[e.id] ?? null, minutes: e.minutes ?? null, count: e.items.length });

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
  // ชุดที่เพิ่มข้อภายหลัง: ผลเก่านับเฉพาะข้อที่มีตอนสอบ
  return exam ? exam.items.slice(0, r.answers.length).map((q, i) => ({ topic: q.topic, correct: r.answers[i] === q.answer })) : [];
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

/** ผลตะลุยโจทย์รายข้อ (ข้อที่ถูกถอดออกจากบทแล้วไม่นับ) */
const drillMarks = (drills: M1DrillResult[]): { subject: M1Subject; q: string; topic: M1TopicKey; correct: boolean }[] => drills.flatMap((r) => {
  if (r.lessonId === ONET_DRILL) return Object.entries(r.marks).map(([key, correct]) => { const u = ONET_UNITS[parseInt(key)]; return { subject: "math" as const, q: u.title, topic: u.topic, correct }; });
  const lesson = LESSONS.find((l) => l.id === r.lessonId);
  return lesson ? itemsOf(lesson).filter((d) => d.id in r.marks).map((d) => ({ subject: lesson.subject, q: d.q, topic: drillTopic(lesson, d.id), correct: r.marks[d.id] })) : [];
});

function overall(results: M1Result[], drills: M1DrillResult[]) {
  const last = latest(results);
  const practice = drillMarks(drills);
  return Object.fromEntries(M1_SUBJECTS.map((s) => [s, analyzeM1([...marksOf(last.filter((r) => M1_EXAMS.find((e) => e.id === r.examId)?.subject === s)), ...practice.filter((m) => m.subject === s)])])) as Record<M1Subject, ReturnType<typeof analyzeM1>>;
}

route("GET", "play/m1", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  const [results, drills, open] = await Promise.all([ctx.store.list<M1Result>("m1_results", { studentId: student.id }), ctx.store.list<M1DrillResult>("m1_drills", { studentId: student.id }), openIds(ctx.store)]);
  const last = new Map(latest(results).map((r) => [r.examId, r]));
  return {
    exams: M1_EXAMS.filter((e) => open.has(e.id)).map((e) => {
      const r = last.get(e.id);
      return { ...meta(e), topics: topicCounts(e), last: r ? { correct: r.correct, total: r.total, finishedAt: r.finishedAt } : null };
    }),
    overall: overall(results, drills),
    drilled: Object.fromEntries(M1_SUBJECTS.map((s) => [s, drillMarks(drills).filter((m) => m.subject === s).length])),
  };
});

route("GET", "play/m1-drill", STUDENT, async (ctx) => {
  const drills = await ctx.store.list<M1DrillResult>("m1_drills", { studentId: studentOf(ctx).id });
  return { marks: Object.assign({}, ...drills.map((d) => d.marks)) };
});

// บันทึกทีละข้อที่ตอบ เด็กเลิกกลางบทก็ยังได้ผลวิเคราะห์
route("POST", "play/m1-drill/:id", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  rateLimit(ctx.req, `m1-drill:${student.id}`, 200, 10 * 60_000);
  const lesson = LESSONS.find((l) => l.id === ctx.params.id);
  const item = lesson && itemsOf(lesson).find((d) => d.id === ctx.body.item);
  if (!lesson || !item) throw new HttpError(404, "ไม่พบข้อนี้");
  const picked = ctx.body.picked;
  if (typeof picked !== "number" || !item.choices[picked]) throw new HttpError(400, "คำตอบไม่ถูกต้อง");
  const correct = picked === item.answer;
  const id = `${student.id}_${lesson.id}`;
  await ctx.store.update<M1DrillResult>("m1_drills", id, (cur) => ({ id, studentId: student.id, lessonId: lesson.id, marks: { ...cur?.marks, [item.id]: correct }, updatedAt: nowIso() }));
  return { correct };
});

// แบบฝึกแนว O-NET: server สร้างข้อเดิมจากเลขชุดแล้วตรวจเอง ไม่เชื่อผลจากเครื่องเด็ก
route("POST", "play/m1-onet", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  rateLimit(ctx.req, `m1-drill:${student.id}`, 200, 10 * 60_000);
  const { unit, round, no, picked } = ctx.body as Record<string, unknown>;
  const whole = (x: unknown, max: number): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max;
  if (!whole(unit, ONET_UNITS.length - 1) || !whole(round, 9999) || !whole(no, 3) || !whole(picked, 4) || !picked) throw new HttpError(400, "คำตอบไม่ถูกต้อง");
  const correct = onetDrill(unit, round)[no].answer === String(picked);
  const id = `${student.id}_${ONET_DRILL}`;
  await ctx.store.update<M1DrillResult>("m1_drills", id, (cur) => ({ id, studentId: student.id, lessonId: ONET_DRILL, marks: { ...cur?.marks, [`${unit}-${no}`]: correct }, updatedAt: nowIso() }));
  return { correct };
});

route("GET", "play/m1/:id", STUDENT, async (ctx) => {
  const exam = examOf(ctx.params.id);
  if (!(await openIds(ctx.store)).has(exam.id)) throw new HttpError(403, "ครูยังไม่เปิดชุดนี้");
  return {
    me: studentOf(ctx).id,
    exam: meta(exam),
    items: exam.items.map((q) => ({ kind: q.kind, no: q.no, prompt: q.prompt, passage: q.passage, figure: q.figure, draw: q.draw, points: q.points, choices: q.choices, statements: q.statements })),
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
  const [results, drills, students, open] = await Promise.all([store.list<M1Result>("m1_results"), store.list<M1DrillResult>("m1_drills"), store.list<Student>("students"), openIds(store)]);
  const byStudent = new Map<string, M1Result[]>();
  for (const r of results) byStudent.set(r.studentId, [...(byStudent.get(r.studentId) ?? []), r]);
  return {
    exams: M1_EXAMS.map((e) => ({ ...meta(e), solution: e.solution ?? null, draft: e.draft ?? null, published: open.has(e.id) })),
    rows: students.filter((s) => byStudent.has(s.id) || drills.some((d) => d.studentId === s.id)).map((s) => {
      const mine = (byStudent.get(s.id) ?? []).sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
      const practice = drills.filter((d) => d.studentId === s.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return {
        id: s.id, code: s.code, nickname: s.nickname, grade: s.grade, overall: overall(mine, practice),
        lastAt: [mine[0]?.finishedAt ?? "", practice[0]?.updatedAt ?? ""].sort()[1],
        drills: practice.map((p) => {
          const marks = drillMarks([p]);
          return { id: p.id, title: LESSONS.find((l) => l.id === p.lessonId)?.title ?? "แบบฝึกแนว O-NET คณิต ป.6", correct: marks.filter((m) => m.correct).length, total: marks.length, at: p.updatedAt, wrong: marks.filter((m) => !m.correct).map((m) => m.q) };
        }),
        results: mine.map((r) => ({
          id: r.id, title: M1_EXAMS.find((e) => e.id === r.examId)?.title ?? r.examId, correct: r.correct, total: r.total, finishedAt: r.finishedAt,
          wrong: (M1_EXAMS.find((e) => e.id === r.examId)?.items ?? []).slice(0, r.answers.length).flatMap((q, i) => (r.answers[i] === q.answer ? [] : [{ no: q.no ?? i + 1, picked: r.answers[i], answer: q.answer, topic: q.topic }])),
        })),
      };
    }).sort((a, b) => b.lastAt.localeCompare(a.lastAt)),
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
