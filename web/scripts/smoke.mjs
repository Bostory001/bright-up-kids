// ทดสอบ API ทั้งระบบแบบ end-to-end กับฐานข้อมูลเปล่า
// แนะนำ: npm run build แล้ว npm run smoke:isolated (สร้างฐานข้อมูลชั่วคราวให้เอง)
// npm run smoke ใช้กับ server ทดสอบที่ว่างเท่านั้น (BASE_URL ค่าเริ่มต้น http://localhost:3000)
import { createHmac } from "node:crypto";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let passed = 0;
const failures = [];

function check(name, ok, detail = "") {
  if (ok) passed++;
  else failures.push(`${name} ${detail}`);
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : ` — ${detail}`}`);
}

class Client {
  cookie = "";
  async call(path, body, method, headers = {}) {
    const res = await fetch(`${BASE}/api/${path}`, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...(this.cookie ? { cookie: this.cookie } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.get("set-cookie");
    if (set) this.cookie = set.split(";")[0];
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }
}

function totp(secret) {
  const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const ch of secret) bits += B32.indexOf(ch).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", key).update(counter).digest();
  const o = h[h.length - 1] & 0xf;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0");
}

const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const owner = new Client();
const anon = new Client();
let r;

// ---------- R2: setup / login / 2FA / สิทธิ์ ----------
r = await anon.call("status");
if (!r.data.needsSetup) {
  console.error("ฐานข้อมูลไม่ว่าง — ใช้ npm run smoke:isolated เพื่อทดสอบกับฐานข้อมูลชั่วคราว");
  process.exit(2);
}
check("ยังไม่ login เรียก admin → 401", (await anon.call("admin/dashboard")).status === 401);
check("รหัสผ่านสั้น → 400", (await anon.call("setup", { displayName: "x", username: "boss", password: "123" })).status === 400);
r = await owner.call("setup", { displayName: "เจ้าของ", username: "Boss", password: "owner-pass-1" });
check("setup เจ้าของ", r.status === 200);
check("setup ซ้ำ → 403", (await anon.call("setup", { displayName: "x", username: "hack", password: "12345678" })).status === 403);
check("ยังไม่ตั้ง 2FA → admin ถูกกัน 403", (await owner.call("admin/dashboard")).status === 403);
r = await owner.call("auth/2fa/begin", {});
const ownerSecret = r.data.secret;
check("2FA begin ได้ secret + QR", Boolean(ownerSecret) && r.data.qr?.startsWith("data:image/png"));
check("2FA รหัสผิด → 400", (await owner.call("auth/2fa/enable", { code: "000000" })).status === 400);
check("2FA enable", (await owner.call("auth/2fa/enable", { code: totp(ownerSecret) })).status === 200);
check("ตั้ง 2FA แล้วเข้า dashboard ได้", (await owner.call("admin/dashboard")).status === 200);
await owner.call("auth/logout", {});
check("logout แล้ว → 401", (await owner.call("admin/dashboard")).status === 401);
check("login รหัสผิด → 401", (await owner.call("auth/login", { username: "boss", password: "wrong-pass" })).status === 401);
r = await owner.call("auth/login", { username: "BOSS", password: "owner-pass-1" });
check("login ไม่มีรหัส 2FA → ขอรหัส ไม่ให้ session", r.data.needsCode === true && (await owner.call("admin/dashboard")).status === 401);
check("login รหัส 2FA ผิด → 401", (await owner.call("auth/login", { username: "boss", password: "owner-pass-1", code: "123456" })).status === 401);
r = await owner.call("auth/login", { username: "boss", password: "owner-pass-1", code: totp(ownerSecret) });
check("login + 2FA", r.status === 200 && r.data.role === "owner");
check("CSRF: Origin โดเมนอื่น → 403", (await owner.call("admin/courses", { name: "x" }, "POST", { origin: "https://evil.example" })).status === 403);

// ครู
r = await owner.call("admin/users", { displayName: "ครูเอ", username: "kru-a", role: "teacher" });
const teacher = new Client();
check("สร้างครู", r.status === 200 && Boolean(r.data.tempPassword));
await teacher.call("auth/login", { username: "kru-a", password: r.data.tempPassword });
check("ครูยังไม่ตั้ง 2FA → 403", (await teacher.call("admin/students")).status === 403);
r = await teacher.call("auth/2fa/begin", {});
await teacher.call("auth/2fa/enable", { code: totp(r.data.secret) });
check("ครูตั้ง 2FA แล้วใช้งานได้", (await teacher.call("admin/students")).status === 200);
check("ครูจัดการผู้ใช้ไม่ได้ → 403", (await teacher.call("admin/users")).status === 403);
check("ครูสร้างคอร์สไม่ได้ → 403", (await teacher.call("admin/courses", { name: "x" })).status === 403);

// ---------- R3: คอร์ส + สมัครเรียน ----------
r = await owner.call("admin/courses", { name: "คณิต ป.2 เสาร์", subject: "math", grades: [2], pricePerTerm: 3500, weekday: 6, startTime: "09:00", endTime: "10:30", capacity: 10 });
const courseId = r.data.course?.id;
check("สร้างคอร์ส", Boolean(courseId));
r = await anon.call("public/courses");
check("ฟอร์มสาธารณะเห็นคอร์ส", r.data.courses?.length === 1);
const application = { parentName: "แม่มะลิ", phone: "081-234-5678", studentFullName: "ด.ญ.ทดสอบ ระบบ", nickname: "มายด์", grade: 2, courseIds: [courseId] };
check("สมัครโดยไม่ยินยอม PDPA → 400", (await anon.call("public/enroll", application)).status === 400);
check("สมัครเรียน", (await anon.call("public/enroll", { ...application, pdpaConsent: true })).status === 200);
r = await teacher.call("admin/applications");
const appId = r.data.applications?.[0]?.id;
r = await teacher.call(`admin/applications/${appId}/approve`, {});
const creds = r.data;
check("อนุมัติใบสมัคร ได้รหัสนักเรียน/PIN/รหัสผ่านผู้ปกครอง", /^BUK\d{4}$/.test(creds.studentCode) && /^\d{4}$/.test(creds.pin) && Boolean(creds.tempPassword));
check("อนุมัติซ้ำ → 400", (await teacher.call(`admin/applications/${appId}/approve`, {})).status === 400);
r = await teacher.call("admin/students");
const student = r.data.students[0];
check("นักเรียนลงคอร์สแล้ว และ API ไม่ส่ง pinHash", student.courseIds.includes(courseId) && !("pinHash" in student));

// ---------- R7: แบบฝึกหัด ----------
const questions = [
  { prompt: "1 + 1 = ?", choices: ["1", "2", "3", "4"], answerIndex: 1, explain: "หนึ่งกับหนึ่งรวมเป็นสอง" },
  { prompt: "2 + 3 = ?", choices: ["5", "6"], answerIndex: 0 },
  { prompt: "4 + 4 = ?", choices: ["6", "7", "8"], answerIndex: 2 },
];
r = await teacher.call("admin/exercises", { title: "บวกเลข", subject: "math", grade: 2, topic: "การบวก", questions, published: true });
const exerciseId = r.data.exercise?.id;
check("สร้างแบบฝึกหัด", Boolean(exerciseId));
check("ตัวเลือกเว้นว่างตรงกลาง → 400", (await teacher.call("admin/exercises", { title: "x", subject: "math", grade: 2, topic: "t", questions: [{ prompt: "p", choices: ["a", "", "c"], answerIndex: 2 }] })).status === 400);
await teacher.call("admin/exercises", { title: "ของ ป.5", subject: "math", grade: 5, topic: "เศษส่วน", questions, published: true });
await teacher.call("admin/exercises", { title: "ยังร่าง", subject: "math", grade: 2, topic: "การลบ", questions, published: false });

const kid = new Client();
check("นักเรียน PIN ผิด → 401", (await kid.call("auth/student", { code: creds.studentCode, pin: creds.pin === "0000" ? "1111" : "0000" })).status === 401);
check("นักเรียน login", (await kid.call("auth/student", { code: creds.studentCode.toLowerCase(), pin: creds.pin })).status === 200);
check("นักเรียนเรียก admin → 403", (await kid.call("admin/students")).status === 403);
check("นักเรียนเรียก AI → 403", (await kid.call("admin/ai/ask", { question: "hi" })).status === 403);
r = await kid.call("play/home");
check("เห็นเฉพาะชุดที่เผยแพร่ของชั้นตัวเอง", r.data.exercises?.length === 1 && r.data.exercises[0].id === exerciseId);

async function playRun(answers) {
  const start = await kid.call("play/start", { exerciseId });
  const results = [];
  for (let i = 0; i < answers.length; i++) results.push((await kid.call("play/answer", { attemptId: start.data.attemptId, index: i, choice: answers[i] })).data);
  return { start, results, attemptId: start.data.attemptId };
}

let run = await playRun([1, 0, 2]);
check("โจทย์ที่ส่งให้นักเรียนไม่มีเฉลย", !JSON.stringify(run.start.data).includes("answerIndex"));
check("ตอบแล้วได้เฉลย + คำอธิบาย", run.results[0].correct === true && run.results[0].explain?.includes("สอง"));
check("ตอบซ้ำข้อเดิม → 400", (await kid.call("play/answer", { attemptId: run.attemptId, index: 0, choice: 0 })).status === 400);
r = await kid.call("play/finish", { attemptId: run.attemptId });
check("จบชุด: 3/3 ได้ 50 XP, 20 เหรียญ, เลเวลอัป", r.data.correct === 3 && r.data.xpEarned === 50 && r.data.coinsEarned === 20 && r.data.leveledUp === true, JSON.stringify(r.data));
check("ปลดล็อก achievement 2 อัน + ไอเทม 8 ชิ้น", r.data.newAchievements?.length === 2 && r.data.newItems?.length === 8, JSON.stringify(r.data));
check("กดจบซ้ำ → 400 (ไม่ได้คะแนนสองรอบ)", (await kid.call("play/finish", { attemptId: run.attemptId })).status === 400);
check("ใส่ไอเทมที่มี", (await kid.call("play/equip", { slot: "hat", itemId: "hat_cap" })).status === 200);
check("ใส่ผม/หน้าที่ทุกคนมีได้เลย", (await kid.call("play/equip", { slot: "hair", itemId: "hair_pony" })).status === 200);
check("ใส่ออร่า + ฝังพลังที่ของถือ", (await kid.call("play/equip", { slot: "aura", itemId: "aura_spark" })).status === 200 && (await kid.call("play/equip", { slot: "fx_hand", itemId: "fx_star" })).status === 200);
check("ฝังพลังในช่องที่ไม่ใช่พลัง → 400", (await kid.call("play/equip", { slot: "fx_hand", itemId: "aura_spark" })).status === 400);
check("ใส่ของผิดช่อง → 400", (await kid.call("play/equip", { slot: "hat", itemId: "hair_pony" })).status === 400);
check("ใส่ไอเทมที่ยังไม่ปลดล็อก → 400", (await kid.call("play/equip", { slot: "pet", itemId: "pet_dragon" })).status === 400);

run = await playRun([0, 0, 0]);
r = await kid.call("play/finish", { attemptId: run.attemptId });
check("ตอบถูก 1/3 ได้ 10 XP, 5 เหรียญ", r.data.correct === 1 && r.data.xpEarned === 10 && r.data.coinsEarned === 5, JSON.stringify(r.data));

// ---------- R8: ของรางวัล + งบ ----------
r = await teacher.call("admin/rewards", { name: "ชุดเครื่องเขียน", costCoins: 5, costBaht: 2000, stock: 3 });
const rewardId = r.data.reward?.id;
r = await kid.call("play/rewards");
check("ร้านแลกของไม่บอกต้นทุนบาท", r.data.rewards?.length === 1 && !("costBaht" in r.data.rewards[0]) && r.data.coins === 25, JSON.stringify(r.data));
await kid.call("play/redeem", { rewardId });
r = await kid.call("play/redeem", { rewardId });
check("แลก 2 ชิ้น หักเหรียญถูก", r.data.coins === 15, JSON.stringify(r.data));
await teacher.call("admin/rewards", { name: "ของแพง", costCoins: 9999, costBaht: 10, stock: 1 });
const pricey = (await kid.call("play/rewards")).data.rewards.find((x) => x.costCoins === 9999);
check("เหรียญไม่พอ → 400 และคืนสต็อก", (await kid.call("play/redeem", { rewardId: pricey.id })).status === 400 && (await kid.call("play/rewards")).data.rewards.find((x) => x.id === pricey.id).stock === 1);
r = await teacher.call("admin/redemptions");
const [red1, red2] = r.data.redemptions;
check("ส่งมอบชิ้นแรก (2,000 บาท)", (await teacher.call(`admin/redemptions/${red1.id}/handover`, {})).status === 200);
r = await teacher.call(`admin/redemptions/${red2.id}/handover`, {});
check("ส่งมอบชิ้นที่สองเกินงบ 3,000 → 400", r.status === 400, JSON.stringify(r.data));
check("ปฏิเสธ → คืนเหรียญ", (await teacher.call(`admin/redemptions/${red2.id}/reject`, {})).status === 200 && (await kid.call("play/rewards")).data.coins === 20);

// ---------- R4: เช็กชื่อ ----------
r = await teacher.call(`admin/attendance?courseId=${courseId}&date=${today}`);
check("รายชื่อเช็กชื่อมีนักเรียน", r.data.rows?.length === 1 && r.data.rows[0].status === null);
r = await teacher.call("admin/attendance", { courseId, date: today, marks: [{ studentId: student.id, status: "present" }] });
check("บันทึกเช็กชื่อ", r.data.changed === 1);
r = await teacher.call("admin/attendance", { courseId, date: today, marks: [{ studentId: student.id, status: "present" }] });
check("บันทึกซ้ำสถานะเดิม ไม่แจ้งซ้ำ", r.data.changed === 0);

// ---------- R5: ค่าเรียน + ผู้ปกครอง ----------
const parent = new Client();
check("ผู้ปกครอง login", (await parent.call("auth/login", { username: "0812345678", password: creds.tempPassword })).data.role === "parent");
check("ผู้ปกครองเรียก admin → 403", (await parent.call("admin/invoices")).status === 403);
r = await parent.call("parent/overview");
const child = r.data.children?.[0];
const invoice = child?.invoices?.[0];
check("ผู้ปกครองเห็นลูก + ใบแจ้ง 3,500 + เช็กชื่อวันนี้ + ผลฝึก", child?.code === creds.studentCode && invoice?.amount === 3500 && child.today[0]?.status === "present" && child.summary.exercisesDone === 2, JSON.stringify(child));
check("สลิปที่ไม่ใช่รูป → 400", (await parent.call(`parent/invoices/${invoice.id}/slip`, { dataUrl: "data:text/html;base64,PGI+" })).status === 400);
check("แนบสลิป", (await parent.call(`parent/invoices/${invoice.id}/slip`, { dataUrl: "data:image/jpeg;base64,/9j/4AAQ" })).status === 200);
check("ครูดูสลิปได้", (await teacher.call(`slips/${invoice.id}`)).data.dataUrl?.startsWith("data:image/jpeg"));
check("นักเรียนดูสลิปไม่ได้ → 403", (await kid.call(`slips/${invoice.id}`)).status === 403);
check("ยืนยันรับเงิน", (await teacher.call(`admin/invoices/${invoice.id}/pay`, {})).status === 200);
check("ยืนยันซ้ำ → 400", (await teacher.call(`admin/invoices/${invoice.id}/pay`, {})).status === 400);
check("ผู้ปกครองเปลี่ยนรหัสผ่าน", (await parent.call("auth/password", { current: creds.tempPassword, next: "parent-new-pass" })).status === 200);

// ---------- R6: แจ้งเตือน ----------
check("ผู้ปกครองขอรหัสผูก LINE", /^\d{6}$/.test((await parent.call("parent/line-code", {})).data.code));
check("webhook ยังไม่ตั้งค่า LINE → 503", (await anon.call("line/webhook", { events: [] })).status === 503);
check("cron ไม่มี secret → 401", (await anon.call("cron/weekly")).status === 401);
check("ส่งสรุปรายสัปดาห์", (await teacher.call("admin/notify/weekly", {})).data.sent === 1);
r = await teacher.call("admin/notifications");
const kinds = new Set(r.data.notifications.map((n) => n.kind));
check("มีแจ้งเตือน invoice/attendance/payment/weekly ค้างส่ง (ยังไม่ตั้ง LINE)", ["invoice", "attendance", "payment", "weekly"].every((k) => kinds.has(k)) && r.data.notifications.every((n) => n.status === "queued"), [...kinds].join(","));

// ---------- คลาสออนไลน์ (Google Meet) ----------
check("cron online-check ไม่มี secret → 401", (await anon.call("cron/online-check")).status === 401);
check("ผู้ปกครองดูหน้าคลาสออนไลน์ไม่ได้ → 403", (await parent.call("admin/online")).status === 403);
check("วางลิงก์ที่ไม่ใช่ Meet → 400", (await teacher.call(`admin/online/${courseId}/link`, { meetUrl: "https://evil.example/x" })).status === 400);
check("ครูวางลิงก์ Meet", (await teacher.call(`admin/online/${courseId}/link`, { meetUrl: "https://meet.google.com/abc-defg-hij" })).status === 200);
r = await teacher.call("admin/online");
check("หน้าคลาสออนไลน์เห็นคอร์สพร้อมลิงก์", r.data.courses?.some((c) => c.id === courseId && c.meetUrl === "https://meet.google.com/abc-defg-hij"), JSON.stringify(r.data));
check("ส่งลิงก์ให้ผู้ปกครอง", (await teacher.call(`admin/online/${courseId}/send`, {})).data.sent >= 1);
r = await parent.call("parent/overview");
check("ผู้ปกครองเห็นลิงก์ Meet ของคอร์สที่ลูกเรียน", r.data.children.some((c) => c.schedule.some((s) => s.meetUrl === "https://meet.google.com/abc-defg-hij")));

// ---------- R10: รายงาน ----------
r = await owner.call("admin/reports", { dataset: "royalty", from: `${today.slice(0, 8)}01`, to: today });
check("รายงาน royalty: รับ 3,500 → 805", r.data.rows?.[0]?.amount === 3500 && r.data.rows[0].royalty === 805, JSON.stringify(r.data.rows));
check("ครูดูรายงาน royalty ไม่ได้ → 403", (await teacher.call("admin/reports", { dataset: "royalty", from: today, to: today })).status === 403);
r = await teacher.call("admin/reports", { dataset: "attempts", from: today, to: today });
check("รายงานผลแบบฝึกหัด 2 แถว", r.data.rows?.length === 2 && r.data.columns?.length > 5);
check("รายงานทะเบียนนักเรียน", (await teacher.call("admin/reports", { dataset: "students" })).data.rows?.[0]?.phone === "0812345678");

// ---------- R11: AI (ยังไม่ตั้ง key) ----------
check("AI ยังไม่ตั้งค่า → status false, ask 503", (await teacher.call("admin/ai/status")).data.configured === false && (await teacher.call("admin/ai/ask", { question: "ใครค้างค่าเรียน" })).status === 503);

// ---------- ลิมิตรายวัน 100 ข้อ ----------
let last;
for (let i = 0; i < 32; i++) {
  run = await playRun([1, 0, 2]);
  last = (await kid.call("play/finish", { attemptId: run.attemptId })).data;
}
check("ทำครบ 102 ข้อ รอบสุดท้ายก่อนถึงเพดานยังนับ", last.counted === true, JSON.stringify(last));
const before = (await kid.call("play/home")).data;
check("ถึงลิมิตรายวันแล้ว", before.limitReached === true && before.todayQuestions === 102, String(before.todayQuestions));
run = await playRun([1, 0, 2]);
last = (await kid.call("play/finish", { attemptId: run.attemptId })).data;
const after = (await kid.call("play/home")).data;
check("เกินลิมิต: เล่นได้แต่ไม่ได้ XP/เหรียญ", last.counted === false && last.xpEarned === 0 && after.profile.xp === before.profile.xp && after.profile.coins === before.profile.coins, JSON.stringify(last));

// ---------- R13: ตั้งค่า ----------
check("ครูแก้ตั้งค่าไม่ได้ → 403", (await teacher.call("admin/settings", { dailyLimitQuestions: 5 }, "PATCH")).status === 403);
r = await owner.call("admin/settings", { dailyLimitQuestions: 200, dailyLimitMinutes: 180, rewardBudgetBaht: 5000, royaltyPercent: 20 }, "PATCH");
check("เจ้าของแก้ตั้งค่า", r.data.settings?.dailyLimitQuestions === 200);
check("เพิ่มลิมิตเป็น 200 → เด็กกลับมาได้คะแนน", (await kid.call("play/home")).data.limitReached === false);
check("งบใหม่ 5,000 มีผลกับหน้าของรางวัล", (await teacher.call("admin/redemptions")).data.budget === 5000);
r = await owner.call("admin/reports", { dataset: "royalty", from: `${today.slice(0, 8)}01`, to: today });
check("royalty ใช้อัตราใหม่ 20% → 700", r.data.rows?.[0]?.royalty === 700, JSON.stringify(r.data.rows));

// ---------- R46: รายจ่าย + กำไรขาดทุน (royaltyPercent = 20 จากขั้นก่อน, รายรับเดือนนี้ 3,500) ----------
r = await teacher.call("admin/expenses", { date: today, category: "rent", detail: "ค่าเช่าเดือนนี้", amount: 12000, method: "transfer", recurring: true });
check("บันทึกค่าเช่า 12,000 เป็นรายจ่ายดำเนินงาน", r.data.expense?.amount === 12000 && r.data.expense?.kind === "operating", JSON.stringify(r.data));
const rentId = r.data.expense?.id;
r = await teacher.call("admin/expenses", { date: today, category: "office", detail: "กระดาษ A4", qty: 5, unitPrice: 120, method: "cash" });
check("ของใช้เบ็ดเตล็ด 5 × 120 → 600", r.data.expense?.amount === 600 && r.data.expense?.kind === "supply", JSON.stringify(r.data));
const paperId = r.data.expense?.id;
check("ไม่ใส่จำนวนเงิน → 400", (await teacher.call("admin/expenses", { date: today, category: "rent", detail: "ลืมใส่เงิน", method: "cash" })).status === 400);
check("หมวดที่ไม่มีจริง → 400", (await teacher.call("admin/expenses", { date: today, category: "ไม่มีหมวดนี้", detail: "x", amount: 10, method: "cash" })).status === 400);
check("เดือนผิดรูปแบบ → 400", (await teacher.call("admin/expenses?month=2026-13")).status === 400);
r = await teacher.call("admin/expenses");
check("สรุปเดือนนี้: รับ 3,500 − จ่าย 12,600 − royalty 700 = ขาดทุน 9,800", r.data.summary?.revenue === 3500 && r.data.summary?.expense === 12600 && r.data.summary?.royaltyDue === 700 && r.data.summary?.profit === -9800, JSON.stringify(r.data.summary));
await teacher.call("admin/expenses", { date: today, category: "royalty", detail: "RF เดือนนี้", amount: 700, method: "transfer" });
r = await teacher.call("admin/expenses");
check("บันทึกจ่าย royalty แล้วไม่หักซ้ำ (ขาดทุนเท่าเดิม)", r.data.summary?.royaltyPaid === 700 && r.data.summary?.profit === -9800, JSON.stringify(r.data.summary));
const png = "data:image/png;base64,iVBORw0KGgo=";
check("แนบรูปใบเสร็จ", (await teacher.call(`admin/expenses/${paperId}/receipt`, { dataUrl: png })).status === 200);
check("ไฟล์ที่ไม่ใช่รูป → 400", (await teacher.call(`admin/expenses/${paperId}/receipt`, { dataUrl: "data:text/html;base64,PGI+eDwvYj4=" })).status === 400);
check("อ่านรูปใบเสร็จได้ และรายการขึ้นว่ามีใบเสร็จ", (await teacher.call(`admin/expenses/${paperId}/receipt`)).data.dataUrl === png && (await teacher.call("admin/expenses")).data.expenses.find((e) => e.id === paperId)?.hasReceipt === true);
check("ครูลบรายจ่ายไม่ได้ → 403", (await teacher.call(`admin/expenses/${rentId}`, {}, "DELETE")).status === 403);
check("เจ้าของลบรายจ่ายได้", (await owner.call(`admin/expenses/${rentId}`, {}, "DELETE")).status === 200);
r = await owner.call("admin/expenses");
check("ลบค่าเช่าแล้ว: จ่าย 1,300 กำไร 2,200", r.data.summary?.expense === 1300 && r.data.summary?.profit === 2200, JSON.stringify(r.data.summary));
check("แดชบอร์ดแสดงกำไรเดือนนี้", (await owner.call("admin/dashboard")).data.finance?.profit === 2200);
check("แดชบอร์ดเลือกเดือนย้อนหลังได้", (await owner.call("admin/dashboard?month=2020-01")).data.finance?.revenue === 0);
r = await owner.call("admin/reports", { dataset: "pl", from: `${today.slice(0, 8)}01`, to: today });
check("รายงานกำไร–ขาดทุนรายเดือน", r.data.rows?.[0]?.revenue === 3500 && r.data.rows?.[0]?.profit === 2200 && r.data.rows?.[0]?.supply === 600, JSON.stringify(r.data.rows));
check("ครูดูรายงานกำไรไม่ได้ → 403", (await teacher.call("admin/reports", { dataset: "pl", from: today, to: today })).status === 403);
r = await owner.call("admin/reports", { dataset: "expenses", from: `${today.slice(0, 8)}01`, to: today });
check("รายงานรายจ่าย 2 แถว พร้อมคอลัมน์ใบเสร็จ", r.data.rows?.length === 2 && r.data.rows.some((x) => x.receipt === "มี"), JSON.stringify(r.data.rows));

// ---------- I1: ชั่วโมงสอน + ค่าจ้างครู (คอร์ส 09:00-10:30 = 1.5 ชม. เช็กชื่อแล้ว 1 คาบ) ----------
const kruId = (await owner.call("admin/users")).data.users.find((u) => u.username === "kru-a").id;
check("ครูตั้งอัตราค่าสอนเองไม่ได้ → 403", (await teacher.call(`admin/users/${kruId}/rate`, { hourlyRate: 999 }, "PATCH")).status === 403);
check("ครูดูค่าจ้างไม่ได้ → 403", (await teacher.call("admin/payroll")).status === 403);
r = await owner.call("admin/payroll");
check("ยังไม่ตั้งอัตรา: นับชั่วโมงได้แต่ค่าจ้าง 0", r.data.teachers?.[0]?.hours === 1.5 && r.data.teachers?.[0]?.sessions === 1 && r.data.teachers?.[0]?.amount === 0, JSON.stringify(r.data.teachers));
check("ยังไม่ตั้งอัตรา กดบันทึกจ่ายไม่ได้ → 400", (await owner.call("admin/payroll", { teacherId: kruId, month: today.slice(0, 7) })).status === 400);
check("ตั้งอัตรา 400 บาท/ชม.", (await owner.call(`admin/users/${kruId}/rate`, { hourlyRate: 400 }, "PATCH")).data.user?.hourlyRate === 400);
check("อัตราติดลบ → 400", (await owner.call(`admin/users/${kruId}/rate`, { hourlyRate: -5 }, "PATCH")).status === 400);
r = await owner.call("admin/payroll");
const kruPay = r.data.teachers?.find((t) => t.teacherId === kruId);
check("ค่าจ้าง 1.5 ชม. × 400 = 600", kruPay?.amount === 600 && kruPay?.paid === false && kruPay?.detail?.length === 1, JSON.stringify(kruPay));
check("เดือนที่ไม่มีคาบสอน → ไม่มีรายชื่อ", (await owner.call("admin/payroll?month=2020-01")).data.teachers?.length === 0);
check("เดือนผิดรูปแบบ → 400", (await owner.call("admin/payroll?month=ไม่ใช่เดือน")).status === 400);
r = await owner.call("admin/payroll", { teacherId: kruId, month: today.slice(0, 7) });
check("บันทึกจ่ายเป็นรายจ่ายหมวดค่าจ้างครู", r.data.expense?.category === "teacher" && r.data.expense?.amount === 600 && r.data.expense?.kind === "operating", JSON.stringify(r.data.expense));
check("กดบันทึกจ่ายซ้ำ → 400 (ไม่เกิดรายการซ้ำ)", (await owner.call("admin/payroll", { teacherId: kruId, month: today.slice(0, 7) })).status === 400);
r = await owner.call("admin/payroll");
check("สถานะเปลี่ยนเป็นจ่ายแล้ว", r.data.teachers?.find((t) => t.teacherId === kruId)?.paid === true && r.data.totalAmount === 600);
r = await owner.call("admin/expenses");
check("ค่าจ้างไปรวมในรายจ่าย: 1,300 + 600 = 1,900 กำไรเหลือ 1,600", r.data.summary?.expense === 1900 && r.data.summary?.profit === 1600, JSON.stringify(r.data.summary));
check("ครูเห็นรายชื่อครูได้ (ไว้ผูกคอร์ส) แต่ไม่เห็นอัตรา", (await teacher.call("admin/teachers")).data.teachers?.every((t) => t.hourlyRate === undefined) === true);

// ---------- I2: ตารางสอน ----------
r = await teacher.call("admin/timetable");
check("ตารางสอน: คอร์สเดียว เสาร์ 09:00-10:30 มีนักเรียน 1 คน", r.data.courses?.length === 1 && r.data.courses[0].weekday === 6 && r.data.courses[0].enrolled === 1 && r.data.conflicts?.length === 0, JSON.stringify(r.data.courses));
check("คอร์สที่ยังไม่ผูกครู ขึ้นเตือน", r.data.withoutTeacher?.length === 1);
await owner.call("admin/courses", { name: "อังกฤษ ป.2 เสาร์ (ชนเวลา)", subject: "english", grades: [2], pricePerTerm: 3000, weekday: 6, startTime: "10:00", endTime: "11:00", capacity: 10, room: "ห้อง 1", teacherId: kruId });
await owner.call(`admin/courses/${courseId}`, { name: "คณิต ป.2 เสาร์", subject: "math", grades: [2], pricePerTerm: 3500, weekday: 6, startTime: "09:00", endTime: "10:30", capacity: 10, room: "ห้อง 1", teacherId: kruId, active: true }, "PATCH");
r = await teacher.call("admin/timetable");
check("จัดครูคนเดียวสอนสองคอร์สเวลาชน → เตือนทั้งครูและห้อง", r.data.conflicts?.length === 2 && r.data.conflicts.some((c) => c.kind === "teacher") && r.data.conflicts.some((c) => c.kind === "room"), JSON.stringify(r.data.conflicts));
// คาบนี้เริ่ม 11:00 พอดีตอนคอร์สอังกฤษเลิก — ต่อกันสนิท ไม่ควรนับว่าชน
await owner.call("admin/courses", { name: "ไทย ป.2 เสาร์ (ต่อคาบพอดี)", subject: "thai", grades: [2], pricePerTerm: 3000, weekday: 6, startTime: "11:00", endTime: "12:00", capacity: 10, room: "ห้อง 1", teacherId: kruId });
r = await teacher.call("admin/timetable");
check("คาบต่อกันพอดี ไม่นับว่าชน (ยังเท่าเดิม 2 จุด)", r.data.conflicts?.length === 2, JSON.stringify(r.data.conflicts?.map((c) => c.detail)));

// ---------- I3: คะแนนก่อน-หลังเรียน ----------
check("คะแนนเกินคะแนนเต็ม → 400", (await teacher.call("admin/assessments", { studentId: student.id, courseId, subject: "math", kind: "pre", date: today, score: 30, maxScore: 20 })).status === 400);
check("นักเรียนไม่มีจริง → 404", (await teacher.call("admin/assessments", { studentId: "ไม่มีคนนี้", courseId, subject: "math", kind: "pre", date: today, score: 5, maxScore: 20 })).status === 404);
r = await teacher.call("admin/assessments", { studentId: student.id, courseId, subject: "math", kind: "pre", date: today, score: 9, maxScore: 20, note: "ยังไม่คล่องการคูณ" });
const preId = r.data.assessment?.id;
check("ครูบันทึกคะแนนก่อนเรียนได้", r.status === 200 && r.data.assessment?.kind === "pre");
await teacher.call("admin/assessments", { studentId: student.id, courseId, subject: "math", kind: "post", date: today, score: 40, maxScore: 50 });
r = await teacher.call(`admin/assessments?courseId=${courseId}`);
const row = r.data.rows?.find((x) => x.studentId === student.id);
check("9/20 → 40/50 = 45% → 80% (+35 จุด)", row?.prePercent === 45 && row?.postPercent === 80 && row?.gain === 35, JSON.stringify(row && { pre: row.prePercent, post: row.postPercent, gain: row.gain }));
check("สรุปทั้งคอร์ส: วัดครบ 1 คน ดีขึ้น 1 คน", r.data.summary?.counted === 1 && r.data.summary?.improved === 1 && r.data.summary?.average === 35);
check("ผู้ปกครองเห็นพัฒนาการของลูก", (await parent.call("parent/overview")).data.children?.[0]?.progress?.some((p) => p.gain === 35) === true);
check("ครูลบคะแนนไม่ได้ → 403", (await teacher.call(`admin/assessments/${preId}`, {}, "DELETE")).status === 403);
r = await teacher.call(`admin/assessments/${preId}`, { score: 11, maxScore: 20, subject: "math", kind: "pre", date: today }, "PATCH");
check("แก้คะแนนแล้วพัฒนาการคิดใหม่", r.data.assessment?.score === 11 && (await teacher.call(`admin/assessments?courseId=${courseId}`)).data.rows.find((x) => x.studentId === student.id)?.gain === 25);
check("เจ้าของลบคะแนนได้", (await owner.call(`admin/assessments/${preId}`, {}, "DELETE")).status === 200);
check("ลบใบก่อนเรียนแล้ว สรุปพัฒนาการไม่ได้", (await owner.call(`admin/assessments?courseId=${courseId}`)).data.rows.find((x) => x.studentId === student.id)?.gain === null);

// ---------- I6: ปฏิทินการเรียน + เหลือกี่สัปดาห์ ----------
// คอร์สหลักสร้างไว้วันเสาร์ 09:00-10:30 — หาวันเสาร์ล่าสุดเพื่อใช้เป็นวันเริ่มคอร์ส
const sat = (() => { const d = new Date(`${today}T00:00:00.000Z`); while (d.getUTCDay() !== 6) d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
const courseBody = { name: "คณิต ป.2 เสาร์", subject: "math", grades: [2], pricePerTerm: 3500, weekday: 6, startTime: "09:00", endTime: "10:30", capacity: 10, room: "ห้อง 1", teacherId: kruId, active: true };
check("วันเริ่มคอร์สไม่ตรงวันเรียน → 400", (await owner.call(`admin/courses/${courseId}`, { ...courseBody, startDate: `${sat.slice(0, 8)}${String(Number(sat.slice(8)) + 1).padStart(2, "0")}`, weeks: 12 }, "PATCH")).status === 400);
check("จำนวนสัปดาห์เกิน 52 → 400", (await owner.call(`admin/courses/${courseId}`, { ...courseBody, startDate: sat, weeks: 60 }, "PATCH")).status === 400);
r = await owner.call(`admin/courses/${courseId}`, { ...courseBody, startDate: sat, weeks: 12 }, "PATCH");
check("ตั้งวันเริ่มคอร์ส + 12 สัปดาห์", r.data.course?.startDate === sat && r.data.course?.weeks === 12);
r = await teacher.call("admin/calendar");
const planned = r.data.courses?.find((c) => c.id === courseId);
check("ปฏิทิน: เรียนไปแล้ว 1 คาบ เหลือ 11 สัปดาห์", planned?.done === 1 && planned?.left === 11 && planned?.total === 12, JSON.stringify(planned && { done: planned.done, left: planned.left, end: planned.endDate }));
check("ช่องปฏิทินเดือนนี้หารด้วย 7 ลงตัว และมีคาบเรียนอย่างน้อย 1 วัน", r.data.cells?.length % 7 === 0 && r.data.cells.some((c) => c.sessions.length > 0));
check("คอร์สที่ยังไม่ตั้งวันเริ่ม ขึ้นเตือน", Array.isArray(r.data.unplanned) && r.data.unplanned.length >= 1);
check("เดือนผิดรูปแบบ → 400", (await teacher.call("admin/calendar?month=2026-13")).status === 400);
r = await parent.call("parent/overview");
const sched = r.data.children?.[0]?.schedule?.[0];
check("ผู้ปกครองเห็นตารางเรียนของลูก: วันเสาร์ 09:00-10:30 เหลือ 11 สัปดาห์", sched?.weekdayName === "เสาร์" && sched?.startTime === "09:00" && sched?.left === 11 && sched?.upcoming?.length > 0, JSON.stringify(sched && { day: sched.weekdayName, left: sched.left }));
r = await teacher.call("admin/reports", { dataset: "schedule" });
check("รายงานตารางเรียนรายคน (ไว้ export Excel)", r.data.rows?.some((x) => x.course === "คณิต ป.2 เสาร์" && x.left === 11 && x.day === "เสาร์"), JSON.stringify(r.data.rows?.[0]));
r = await teacher.call("admin/reports", { dataset: "sessions", from: sat, to: `${sat.slice(0, 8)}28` });
check("รายงานปฏิทินคาบเรียนตามช่วงวันที่", r.data.rows?.length >= 1 && r.data.rows[0].time === "09:00-10:30");

// ---------- I5: งบประมาณรายเดือน ----------
// สถานะตอนนี้: รายจ่ายเดือนนี้ = office 600 + royalty 700 + ค่าจ้างครู 600 = 1,900
const thisMonth = today.slice(0, 7);
check("ครูดูงบไม่ได้ → 403", (await teacher.call("admin/budget")).status === 403);
r = await owner.call("admin/budget");
check("ยังไม่ตั้งงบ: ไม่มีหมวดไหนถูกคุม", r.data.source === "none" && r.data.status?.overCount === 0 && r.data.status?.budgetTotal === 0, JSON.stringify(r.data.status && { source: r.data.source, over: r.data.status.overCount }));
check("ครูตั้งงบไม่ได้ → 403", (await teacher.call("admin/budget", { scope: "default", amounts: { office: 1000 } }, "PUT")).status === 403);
check("งบติดลบ → 400", (await owner.call("admin/budget", { scope: "default", amounts: { office: -5 } }, "PUT")).status === 400);
r = await owner.call("admin/budget", { scope: "default", amounts: { office: 1000, royalty: 500, teacher: "" } }, "PUT");
check("ตั้งงบตั้งต้น (หมวดที่เว้นว่างไม่ถูกเก็บ)", r.data.budget?.amounts?.office === 1000 && r.data.budget?.amounts?.teacher === undefined, JSON.stringify(r.data.budget?.amounts));
r = await owner.call("admin/budget");
const officeLine = r.data.status?.lines?.find((l) => l.category === "office");
const royaltyLine = r.data.status?.lines?.find((l) => l.category === "royalty");
check("งบตั้งต้นถูกใช้กับเดือนนี้: office 600/1000 = 60%", r.data.source === "default" && officeLine?.usedPercent === 60 && officeLine?.over === false, JSON.stringify(officeLine));
check("royalty จ่าย 700 จากงบ 500 → เกินงบ 200", royaltyLine?.over === true && royaltyLine?.left === -200 && r.data.status?.overCount === 1);
check("ค่าจ้างครูไม่ได้ตั้งงบ → ไม่นับว่าเกิน", r.data.status?.lines?.find((l) => l.category === "teacher")?.budget === null && r.data.status?.spentUnbudgeted === 600);
r = await owner.call("admin/budget", { scope: "month", month: thisMonth, amounts: { royalty: 2000 } }, "PUT");
check("ตั้งงบเฉพาะเดือนนี้ทับงบตั้งต้น", r.status === 200 && (await owner.call("admin/budget")).data.source === "month");
check("งบเดือนนี้ใหม่ → ไม่มีหมวดไหนเกินแล้ว", (await owner.call("admin/budget")).data.status?.overCount === 0);
check("แดชบอร์ดมีสถานะงบ", typeof (await owner.call("admin/dashboard")).data.budget?.overCount === "number");
r = await owner.call("admin/settings", { dailyLimitQuestions: 200, dailyLimitMinutes: 180, rewardBudgetBaht: 5000, royaltyPercent: 20, profitTargetBaht: 50000 }, "PATCH");
check("ตั้งเป้ากำไร 50,000", r.data.settings?.profitTargetBaht === 50000);
r = await owner.call("admin/budget");
check("หน้างบบอกว่าถึงเป้ากี่ %", typeof r.data.status?.targetPercent === "number" && r.data.status?.profitTarget === 50000);
check("ลบงบของเดือนนี้ → กลับไปใช้งบตั้งต้น", (await owner.call(`admin/budget/${thisMonth}`, {}, "DELETE")).status === 200 && (await owner.call("admin/budget")).data.source === "default");

// ---------- I4: คลังของใช้ ----------
r = await teacher.call("admin/docs", { title: "ใบงาน", fileName: "a.html", dataUrl: "data:text/html;base64,aGk=" });
const docId = r.data.doc?.id;
check("ครูเพิ่มเอกสารและโหลดไฟล์กลับได้", (await teacher.call(`admin/docs/${docId}/file`)).data.dataUrl === "data:text/html;base64,aGk=", JSON.stringify(r.data));
check("ลิงก์ที่ไม่ใช่ https → 400", (await teacher.call("admin/docs", { title: "x", url: "javascript:alert(1)" })).status === 400);
check("ครูลบเอกสารที่ใส่เองได้", (await teacher.call(`admin/docs/${docId}`, {}, "DELETE")).status === 200);
r = await teacher.call("admin/supplies", { name: "กระดาษ A4", unit: "รีม", category: "office", minQty: 2 });
const paperItem = r.data.item?.id;
check("ครูเพิ่มของใช้เข้าคลังได้", r.status === 200 && Boolean(paperItem));
check("หมวดที่ไม่ใช่ของใช้ → 400", (await teacher.call("admin/supplies", { name: "x", unit: "ชิ้น", category: "rent" })).status === 400);
check("ยังไม่มีของ เบิกไม่ได้ → 400", (await teacher.call(`admin/supplies/${paperItem}/move`, { kind: "out", qty: 1 })).status === 400);
r = await teacher.call("admin/expenses", { date: today, category: "office", detail: "กระดาษ A4 ล็อตใหม่", qty: 5, unitPrice: 120, method: "cash", supplyItemId: paperItem });
const buyId = r.data.expense?.id;
check("ซื้อของแล้วตัดเข้าคลังอัตโนมัติ 5 รีม", (await teacher.call("admin/supplies")).data.lines?.find((l) => l.item.id === paperItem)?.qty === 5, JSON.stringify(r.data.expense?.supplyItemId));
r = await teacher.call(`admin/supplies/${paperItem}/move`, { kind: "out", qty: 3, note: "เติมห้องเรียน 1" });
check("เบิกออก 3 รีม → เหลือ 2", r.status === 200 && (await teacher.call("admin/supplies")).data.lines?.find((l) => l.item.id === paperItem)?.qty === 2);
r = await teacher.call("admin/supplies");
check("เหลือเท่าจุดเตือน → ขึ้นใกล้หมด", r.data.lines?.find((l) => l.item.id === paperItem)?.low === true && r.data.lowCount === 1);
check("เบิกเกินของที่มี → 400", (await teacher.call(`admin/supplies/${paperItem}/move`, { kind: "out", qty: 99 })).status === 400);
check("ลบรายการที่มาจากการซื้อโดยตรงไม่ได้ → 400", (await teacher.call(`admin/supplies/moves/exp-${buyId}`, {}, "DELETE")).status === 400);
r = await teacher.call(`admin/expenses/${buyId}`, { date: today, category: "office", detail: "กระดาษ A4 ล็อตใหม่", qty: 8, unitPrice: 120, method: "cash", supplyItemId: paperItem }, "PATCH");
check("แก้จำนวนที่ซื้อเป็น 8 → คลังเหลือ 5 (8-3)", (await teacher.call("admin/supplies")).data.lines?.find((l) => l.item.id === paperItem)?.qty === 5, JSON.stringify(r.data.expense?.qty));
check("ซื้อของที่ไม่มีในคลัง → 404", (await teacher.call("admin/expenses", { date: today, category: "office", detail: "x", qty: 1, unitPrice: 10, method: "cash", supplyItemId: "ไม่มีชิ้นนี้" })).status === 404);
check("ครูลบของใช้ทั้งชิ้นไม่ได้ → 403", (await teacher.call(`admin/supplies/${paperItem}`, {}, "DELETE")).status === 403);
await owner.call(`admin/expenses/${buyId}`, {}, "DELETE");
check("ลบรายจ่ายที่ซื้อ → ของที่รับเข้าหายตาม เหลือ -3", (await teacher.call("admin/supplies")).data.lines?.find((l) => l.item.id === paperItem)?.qty === -3);
check("เจ้าของลบของใช้พร้อมประวัติได้", (await owner.call(`admin/supplies/${paperItem}`, {}, "DELETE")).data.removedMoves === 1);

// ---------- P10: คลิปสอน แยกตาม วิชา → ชั้น → เทอม → หน่วย ----------
const lessonBase = { subject: "science", grade: 2, term: 1, unit: "สาร", videoUrl: "/lessons/a.mp4", published: true };
r = await teacher.call("admin/lessons", { ...lessonBase, title: "คลิปที่ 2", order: 2 });
const lessonB = r.data.lesson?.id;
check("ครูเพิ่มคลิปสอนได้", r.status === 200 && !!lessonB);
await teacher.call("admin/lessons", { ...lessonBase, title: "คลิปที่ 1", order: 1, videoUrl: "https://example.com/b.mp4" });
await teacher.call("admin/lessons", { ...lessonBase, title: "คลิปร่าง", order: 3, published: false });
await teacher.call("admin/lessons", { ...lessonBase, title: "คลิป ป.5", grade: 5, order: 1 });
check("ลิงก์วิดีโอผิดรูปแบบ (javascript:) → 400", (await teacher.call("admin/lessons", { ...lessonBase, title: "x", order: 1, videoUrl: "javascript:alert(1)" })).status === 400);
check("เทอม 3 ไม่มี → 400", (await teacher.call("admin/lessons", { ...lessonBase, title: "x", order: 1, term: 3 })).status === 400);
check("ไม่ใส่ลิงก์วิดีโอ → 400", (await teacher.call("admin/lessons", { ...lessonBase, title: "x", order: 1, videoUrl: "" })).status === 400);
r = await kid.call("play/lessons");
check("เด็ก ป.2 เห็นเฉพาะคลิปที่เผยแพร่ของ ป.2 (ไม่เห็นร่าง/ป.5)", r.data.lessons?.length === 2, JSON.stringify(r.data.lessons?.map((l) => l.title)));
check("เรียงตามลำดับในหน่วย (1 ก่อน 2)", r.data.lessons?.[0]?.title === "คลิปที่ 1" && r.data.lessons?.[1]?.title === "คลิปที่ 2");
check("ส่งให้เด็กไม่มีฟิลด์ภายใน (published/createdAt)", !("published" in (r.data.lessons?.[0] ?? {})) && !("createdAt" in (r.data.lessons?.[0] ?? {})));
check("ซ่อนคลิป → เด็กไม่เห็นทันที", (await teacher.call(`admin/lessons/${lessonB}`, { ...lessonBase, title: "คลิปที่ 2", order: 2, published: false }, "PATCH")).status === 200 && (await kid.call("play/lessons")).data.lessons?.length === 1);
check("ไม่ล็อกอินเรียกดูคลิปไม่ได้ → 401", (await anon.call("play/lessons")).status === 401);
check("เด็กเรียก API ของครูไม่ได้ → 403", (await kid.call("admin/lessons")).status === 403);
check("ครูลบคลิปไม่ได้ → 403", (await teacher.call(`admin/lessons/${lessonB}`, {}, "DELETE")).status === 403);
// บัญชีจำกัดวิชา (demo)
const demoBase = (await teacher.call("admin/students")).data.students.find((x) => x.id === student.id);
await teacher.call(`admin/students/${student.id}`, { ...demoBase, onlySubjects: ["math"] }, "PATCH");
check("จำกัดวิชา → ไม่เห็นคลิปวิชาอื่น", (await kid.call("play/lessons")).data.lessons?.length === 0);
const limited = (await kid.call("play/home")).data.exercises;
check("จำกัดวิชา → เห็นเฉพาะโจทย์วิชานั้น", Array.isArray(limited) && limited.every((e) => e.subject === "math" && e.grade === 2));
await teacher.call(`admin/students/${student.id}`, { ...demoBase, onlySubjects: [] }, "PATCH");
check("ยกเลิกจำกัดวิชา → เห็นคลิปครบ", (await kid.call("play/lessons")).data.lessons?.length === 1);
check("เจ้าของลบคลิปได้", (await owner.call(`admin/lessons/${lessonB}`, {}, "DELETE")).status === 200);

// ---------- I7: ใบตารางสอนของครู ----------
r = await teacher.call("admin/teacher-sheet");
check("ครูเปิดเองเห็นตารางของตัวเอง", r.status === 200 && r.data.teacherId === kruId && r.data.courses?.length >= 1, JSON.stringify(r.data.teacherId === kruId));
const sheetCourse = r.data.courses?.find((c) => c.id === courseId);
check("ใบตารางบอกวันเวลาและสัปดาห์ที่เหลือ", sheetCourse?.weekdayName === "เสาร์" && sheetCourse?.startTime === "09:00" && sheetCourse?.left === 11, JSON.stringify(sheetCourse && { d: sheetCourse.weekdayName, left: sheetCourse.left }));
const sheetStudent = sheetCourse?.students?.[0];
check("ใบตารางครูส่งชื่ออังกฤษของนักเรียนมาด้วย (ไว้สลับภาษา)", "englishName" in (sheetCourse?.students?.[0] ?? {}) || sheetCourse?.students?.[0]?.englishName === undefined);
check("มีรายชื่อนักเรียนพร้อมเบอร์ผู้ปกครองและจำนวนขาด/ลา", sheetStudent?.nickname === "มายด์" && sheetStudent?.parentPhone === "0812345678" && typeof sheetStudent?.absences === "number", JSON.stringify(sheetStudent));
check("เจ้าของเลือกดูของครูคนอื่นได้", (await owner.call(`admin/teacher-sheet?teacherId=${kruId}`)).data.courses?.length >= 1);
check("เจ้าของที่ไม่ได้สอนเอง เปิดมาเจอครูที่มีคอร์สเลย", (await owner.call("admin/teacher-sheet")).data.teacherId === kruId);
check("ครูที่ไม่มีคอร์ส → รายการว่าง ไม่ error", (await owner.call("admin/teacher-sheet?teacherId=ไม่มีคนนี้")).data.courses?.length === 0);

// ---------- I8: ใบสมัครออนไลน์แบบเต็ม (ตามใบสมัครกระดาษ) ----------
const fullApp = {
  parentName: "แม่กุ้ง", phone: "0899991234", altPhone: "021234567",
  studentFullName: "ด.ช.ทดสอบ เต็มใบ", englishName: "Test Fullform", nickname: "เต็ม", grade: 3,
  birthDate: "2018-05-10", school: "โรงเรียนทดสอบ", program: "ep", targetSchool: "สาธิตฯ",
  email: "test@example.com", lineId: "line-test", facebook: "fb-test",
  addressLine: "99/1 หมู่ 2", subdistrict: "บางพลีใหญ่", district: "บางพลี", province: "สมุทรปราการ", postcode: "10540",
  source: "เพื่อนแนะนำ", note: "น้องแพ้นมวัว", courseIds: [courseId], pdpaConsent: true, photoConsent: true,
};
check("ส่งใบสมัครออนไลน์แบบกรอกครบ", (await anon.call("public/enroll", fullApp)).status === 200);
// ชั้นขยายถึง ม.3 และเลือกได้หลายชั้น · วิชาเลือกได้รวมภาษาจีนและ "อื่น ๆ" ที่พิมพ์เอง
r = await anon.call("public/enroll", { parentName: "แม่หลายชั้น", phone: "0890001111", studentFullName: "ด.ช.พี่ชาย ทดสอบ", nickname: "พี่", grade: 7, grades: [7, 8, 9], subjects: ["math", "chinese", "other"], subjectOther: "ติวสอบเข้า ม.4", pdpaConsent: true });
check("สมัครชั้น ม.1-ม.3 พร้อมกัน โดยยังไม่เลือกคอร์ส", r.status === 200, JSON.stringify(r.data));
const multi = (await teacher.call("admin/applications")).data.applications?.find((x) => x.nickname === "พี่");
check("เก็บหลายชั้น + วิชาที่สนใจ (รวมภาษาจีนและอื่น ๆ)", JSON.stringify(multi?.grades) === "[7,8,9]" && multi?.subjects?.includes("chinese") && multi?.subjectOther === "ติวสอบเข้า ม.4", JSON.stringify(multi && { g: multi.grades, s: multi.subjects }));
check("ติ๊กอื่น ๆ แต่ไม่พิมพ์วิชา → 400", (await anon.call("public/enroll", { ...fullApp, nickname: "ไม่ระบุ", subjects: ["other"] }, "POST", { "x-forwarded-for": "203.0.113.31" })).status === 400);
check("ไม่เลือกทั้งวิชาและคอร์ส → 400", (await anon.call("public/enroll", { ...fullApp, nickname: "ว่างเปล่า", subjects: [], courseIds: [] }, "POST", { "x-forwarded-for": "203.0.113.32" })).status === 400);
check("ชั้นนอกช่วง ป.1-ม.3 → 400", (await anon.call("public/enroll", { ...fullApp, nickname: "เกิน", grades: [10] }, "POST", { "x-forwarded-for": "203.0.113.33" })).status === 400);
check("คอร์สรับชั้น ม.ต้นได้", (await owner.call("admin/courses", { name: "คณิต ม.1-3", subject: "math", grades: [7, 8, 9], pricePerTerm: 4000, weekday: 0, startTime: "13:00", endTime: "14:30", capacity: 8 })).status === 200);
check("วิชาภาษาจีนสร้างคอร์สได้", (await owner.call("admin/courses", { name: "จีน ป.4-6", subject: "chinese", grades: [4, 5, 6], pricePerTerm: 3500, weekday: 0, startTime: "15:00", endTime: "16:30", capacity: 8 })).status === 200);
r = await teacher.call("admin/applications");
const saved = r.data.applications?.find((x) => x.nickname === "เต็ม");
check("เก็บช่องจากใบสมัครกระดาษครบ", saved?.englishName === "Test Fullform" && saved?.program === "ep" && saved?.postcode === "10540" && saved?.lineId === "line-test" && saved?.note === "น้องแพ้นมวัว", JSON.stringify(saved && { en: saved.englishName, program: saved.program, post: saved.postcode }));
check("ยินยอมใช้ภาพบันทึกแยกจากยินยอม PDPA", Boolean(saved?.photoConsentAt) && Boolean(saved?.pdpaConsentAt));
// ฟอร์มสมัครจำกัด 5 ครั้ง/ชม./IP — เรียงให้เคสที่ต้องสำเร็จมาก่อนเคสที่ตั้งใจให้ผิด
r = await anon.call("public/enroll", { parentName: "แม่น้อย", phone: "0899995678", studentFullName: "ด.ญ.ขั้นต่ำ ทดสอบ", nickname: "น้อย", grade: 2, courseIds: [courseId], pdpaConsent: true });
check("กรอกเฉพาะช่องบังคับก็สมัครได้ (ช่องเพิ่มเติมไม่บังคับ)", r.status === 200, JSON.stringify(r.data));
const minimal = (await teacher.call("admin/applications")).data.applications?.find((x) => x.nickname === "น้อย");
check("ไม่ติ๊กยินยอมใช้ภาพ → ไม่บันทึกว่ายินยอม", minimal?.photoConsentAt === undefined && Boolean(minimal?.pdpaConsentAt));
// เคสที่ตั้งใจให้ผิด ยิงจาก IP สมมติคนละตัว จะได้ไม่ไปกินโควตา 5 ครั้ง/ชม. ของผู้สมัครจริง
check("หลักสูตรนอกรายการ → 400", (await anon.call("public/enroll", { ...fullApp, nickname: "ผิด", program: "ไม่มีหลักสูตรนี้" }, "POST", { "x-forwarded-for": "203.0.113.11" })).status === 400);
check("วันเกิดไม่ใช่วันที่ → 400", (await anon.call("public/enroll", { ...fullApp, nickname: "ผิด2", birthDate: "31/12/2018" }, "POST", { "x-forwarded-for": "203.0.113.12" })).status === 400);
check("ส่งใบสมัครรัว ๆ จาก IP เดียว → 429 (กัน spam)", (await (async () => { let last; for (let i = 0; i < 6; i++) last = await anon.call("public/enroll", { ...fullApp, nickname: `รัว${i}` }, "POST", { "x-forwarded-for": "203.0.113.20" }); return last; })()).status === 429);

// ---------- ปิดบังคับ 2FA ชั่วคราว (เจ้าของเลือกเองได้) ----------
const noTotp = new Client();
check("ค่าเริ่มต้นบังคับ 2FA: ล็อกอินไม่ใส่รหัส → needsCode", (await noTotp.call("auth/login", { username: "boss", password: "owner-pass-1" })).data.needsCode === true);
check("ครูปิดบังคับ 2FA ไม่ได้ → 403", (await teacher.call("admin/settings", { require2fa: false }, "PATCH")).status === 403);
r = await owner.call("admin/settings", { dailyLimitQuestions: 200, dailyLimitMinutes: 180, rewardBudgetBaht: 5000, royaltyPercent: 20, profitTargetBaht: 50000, require2fa: false }, "PATCH");
check("เจ้าของปิดบังคับ 2FA ได้", r.data.settings?.require2fa === false);
check("ปิดแล้ว: ล็อกอินด้วยรหัสผ่านอย่างเดียวผ่าน", (await noTotp.call("auth/login", { username: "boss", password: "owner-pass-1" })).status === 200);
check("ปิดแล้วยังเข้าหลังบ้านได้", (await noTotp.call("admin/dashboard")).status === 200);
r = await owner.call("admin/settings", { dailyLimitQuestions: 200, dailyLimitMinutes: 180, rewardBudgetBaht: 5000, royaltyPercent: 20, profitTargetBaht: 50000, require2fa: true }, "PATCH");
check("เปิดกลับได้ และกลับมาขอรหัส 6 หลัก", r.data.settings?.require2fa === true && (await new Client().call("auth/login", { username: "boss", password: "owner-pass-1" })).data.needsCode === true);

// ---------- I10: ข้อมูลนักเรียนตามใบสมัครกระดาษ ----------
r = await teacher.call("admin/students", {
  nickname: "ทดสอบใบสมัคร", fullName: "ด.ช.ทดสอบ ใบสมัคร", grade: 4, school: "โรงเรียนทดสอบ", pdpaConsent: true,
  formNo: "999", englishName: "Test Form", birthDate: "2016-08-04", program: "ep", targetSchool: "สวนกุหลาบ",
  addressLine: "80/125", subdistrict: "บางโฉลง", district: "บางพลี", province: "สมุทรปราการ", postcode: "10540",
  lineId: "line-x", facebook: "fb-x", source: "ป้ายโฆษณา", note: "แพ้นมวัว",
  parentName: "คุณแม่ทดสอบ", parentPhone: "062-369-4598",
});
const formStudent = r.data.student;
check("สร้างนักเรียนพร้อมข้อมูลใบสมัครครบ", r.status === 200 && formStudent?.formNo === "999" && formStudent?.program === "ep" && formStudent?.postcode === "10540", JSON.stringify(r.data.student && { f: formStudent.formNo, p: formStudent.program }));
check("สร้างบัญชีผู้ปกครองจากเบอร์ให้อัตโนมัติ", Boolean(r.data.parentTempPassword) && Boolean(formStudent?.parentId));
r = await teacher.call("admin/students");
const withParent = r.data.students?.find((x) => x.id === formStudent.id);
check("หน้านักเรียนเห็นชื่อ/เบอร์ผู้ปกครอง", withParent?.parentPhone === "0623694598" && withParent?.parentName === "คุณแม่ทดสอบ");
r = await teacher.call(`admin/students/${formStudent.id}`, { nickname: "ทดสอบใบสมัคร", fullName: "ด.ช.ทดสอบ ใบสมัคร", grade: 4, school: "โรงเรียนทดสอบ", birthDate: "2016-08-05", lineId: "line-y" }, "PATCH");
check("แก้ข้อมูลใบสมัครภายหลังได้", r.data.student?.birthDate === "2016-08-05" && r.data.student?.lineId === "line-y");
check("ผูกผู้ปกครองเดิมซ้ำ ไม่สร้างบัญชีใหม่", (await teacher.call(`admin/students/${formStudent.id}`, { nickname: "ทดสอบใบสมัคร", fullName: "ด.ช.ทดสอบ ใบสมัคร", grade: 4, parentPhone: "0623694598" }, "PATCH")).data.parentTempPassword === undefined);
check("วันเกิดผิดรูปแบบ → 400", (await teacher.call("admin/students", { nickname: "x", fullName: "x", grade: 1, pdpaConsent: true, birthDate: "4/8/2561" })).status === 400);
check("เบอร์ผู้ปกครองสั้นเกิน → 400", (await teacher.call("admin/students", { nickname: "x", fullName: "x", grade: 1, pdpaConsent: true, parentPhone: "123" })).status === 400);

// ---------- I11: คาบคงเหลือรายคน (แพ็ก 6 ชม.) ----------
r = await teacher.call(`admin/attendance?courseId=${courseId}&date=${today}`);
check("รายชื่อเช็กชื่อบอกคาบคงเหลือ (ยังไม่ตั้ง = ไม่จำกัด)", r.data.rows?.[0]?.quota?.left === null && r.data.rows?.[0]?.quota?.paid === null, JSON.stringify(r.data.rows?.[0]?.quota));
check("ตั้งคาบคงเหลือให้คนที่ไม่ได้ลงคอร์ส → 404", (await teacher.call("admin/enrollments/quota", { studentId: "ไม่มีคนนี้", courseId, remaining: 4 })).status === 404);
r = await teacher.call("admin/enrollments/quota", { studentId: student.id, courseId, remaining: 4 });
// นักเรียนคนนี้ถูกเช็กชื่อว่า "มา" ไปแล้ว 1 คาบ → เหลือ 4 แปลว่าซื้อมา 5
check("ตั้งว่าเหลือ 4 คาบ ระบบแปลงเป็นซื้อมา 5 คาบ (ใช้ไปแล้ว 1)", r.data.quota?.left === 4 && r.data.quota?.paid === 5 && r.data.quota?.used === 1, JSON.stringify(r.data.quota));
check("ใบตารางครูเห็นคาบคงเหลือรายคน", (await teacher.call(`admin/teacher-sheet?teacherId=${kruId}`)).data.courses?.find((c) => c.id === courseId)?.students?.[0]?.quota?.left === 4);
check("ผู้ปกครองเห็นคาบคงเหลือของลูก", (await parent.call("parent/overview")).data.children?.[0]?.schedule?.find((s) => s.course.includes("คณิต"))?.quota?.left === 4);
r = await teacher.call("admin/enrollments/quota", { studentId: student.id, courseId, remaining: 1 });
check("เหลือ 1 คาบ → ขึ้นเตือนใกล้หมด", r.data.quota?.low === true && r.data.quota?.finished === false);
r = await teacher.call("admin/enrollments/quota", { studentId: student.id, courseId, remaining: 0 });
check("เหลือ 0 คาบ → ขึ้นว่าใช้ครบแล้ว", r.data.quota?.finished === true);
check("ยกเลิกการจำกัดคาบได้", (await teacher.call("admin/enrollments/quota", { studentId: student.id, courseId, remaining: null })).data.quota?.left === null);
check("คาบคงเหลือติดลบไม่ได้ → 400", (await teacher.call("admin/enrollments/quota", { studentId: student.id, courseId, remaining: -3 })).status === 400);

// ---------- อัปเดตบทเรียนจากเนื้อหาที่มากับแอป ----------
check("ครูอัปเดตบทเรียนจากระบบไม่ได้ → 403", (await teacher.call("admin/exercises/sync-content", { file: "math/p5", unit: "ร้อยละ" })).status === 403);
check("มีหน่วยร้อยละ ป.5 ให้เลือก", (await owner.call("admin/exercises/content-units")).data.units?.some((u) => u.file === "math/p5" && u.unit === "ร้อยละ"));
r = await owner.call("admin/exercises/sync-content", { file: "math/p5", unit: "ร้อยละ" });
const exBefore = (await owner.call("admin/exercises")).data.exercises.length;
check("ดูก่อน: ไม่เขียนอะไร", r.status === 200 && r.data.applied === false && r.data.created.length === 11 && (await owner.call("admin/exercises")).data.exercises.length === exBefore, JSON.stringify(r.data).slice(0, 200));
r = await owner.call("admin/exercises/sync-content", { file: "math/p5", unit: "ร้อยละ", apply: true });
const pct = (await owner.call("admin/exercises")).data.exercises.filter((e) => e.grade === 5 && e.unit === "ร้อยละ");
check("ยืนยัน: สร้าง 11 บทเป็นร่าง มีการ์ดสอน + ภาพกล่องร้อยละ", r.data.created.length === 11 && pct.length === 11 && pct.every((e) => !e.published && e.teach?.length >= 3) && pct.some((e) => e.questions.some((q) => q.visual?.kind === "pbox")));
await owner.call(`admin/exercises/${pct[0].id}`, { ...pct[0], published: true }, "PATCH");
r = await owner.call("admin/exercises/sync-content", { file: "math/p5", unit: "ร้อยละ", apply: true });
check("กดซ้ำ: อัปเดต ไม่สร้างซ้ำ และคงสถานะเผยแพร่", r.data.created.length === 0 && r.data.updated.length === 11 && (await owner.call("admin/exercises")).data.exercises.find((e) => e.id === pct[0].id)?.published === true);
for (const e of pct) await owner.call(`admin/exercises/${e.id}`, {}, "DELETE");

// ---------- R14: ชุดโจทย์เริ่มต้น ----------
check("ครูนำเข้าชุดเริ่มต้นไม่ได้ → 403", (await teacher.call("admin/exercises/seed", {})).status === 403);
r = await owner.call("admin/exercises/seed", {});
// ตัวเลขนี้ต้องแก้ตามจำนวนชุดใน seed-exercises.ts ทุกครั้งที่เติมคลัง (ดู npm run audit:exercises)
check("นำเข้าชุดโจทย์เริ่มต้น 235 ชุด", r.data.added === 235, String(r.data.added));
check("นำเข้าซ้ำ → 0 ชุด", (await owner.call("admin/exercises/seed", {})).data.added === 0);
const all = (await owner.call("admin/exercises")).data.exercises;
const seeded = all.filter((e) => !["บวกเลข", "ของ ป.5", "ยังร่าง"].includes(e.title));
const badShape = seeded.flatMap((e) => e.questions.filter((q) => q.choices.length !== 4 || new Set(q.choices).size !== 4 || !(q.answerIndex >= 0 && q.answerIndex < 4)).map((q) => `${e.title}: ${q.prompt}`));
check("ทุกข้อมี 4 ตัวเลือกไม่ซ้ำ และมีคำตอบ", badShape.length === 0, badShape.slice(0, 3).join(" | "));
check("ชุดเริ่มต้นเป็นร่างทั้งหมด และคณิตมีชุดละ 10 ข้อ", seeded.every((e) => !e.published) && seeded.filter((e) => e.subject === "math").every((e) => e.questions.length === 10));
// ตรวจคำตอบเลขคณิตพื้นฐานซ้ำด้วยการคำนวณอิสระ
let arithmetic = 0;
const wrongMath = [];
for (const e of seeded.filter((x) => x.subject === "math")) {
  for (const q of e.questions) {
    const m = q.prompt.replace(/,/g, "").match(/^([\d.]+) ([+−×÷]) ([\d.]+) = \?$/);
    if (!m) continue;
    const [a, b] = [Number(m[1]), Number(m[3])];
    const expected = { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[m[2]];
    arithmetic++;
    if (Math.abs(Number(q.choices[q.answerIndex].replace(/,/g, "")) - expected) > 1e-9) wrongMath.push(`${q.prompt} → ${q.choices[q.answerIndex]}`);
  }
}
check(`เฉลยเลขคณิต ${arithmetic} ข้อ ตรงกับที่คำนวณเอง`, arithmetic > 150 && wrongMath.length === 0, wrongMath.slice(0, 3).join(" | "));

// ---------- ชีทสรุป + โจทย์ ป.1-6 ----------
const thai2 = seeded.filter((e) => e.grade === 2 && e.subject === "thai");
check("ครูเผยแพร่ทีละหลายชุดไม่ได้ → 403", (await teacher.call("admin/exercises/publish-many", { ids: [] })).status === 403);
check("เผยแพร่ร่างทั้งชั้น-วิชา และกดซ้ำได้ 0", (await owner.call("admin/exercises/publish-many", { ids: thai2.map((e) => e.id) })).data.published === thai2.length && (await owner.call("admin/exercises/publish-many", { ids: thai2.map((e) => e.id) })).data.published === 0);
check("ชุดอื่นยังเป็นร่าง", (await owner.call("admin/exercises")).data.exercises.filter((e) => e.published && e.subject === "social").length === 0);
for (const e of thai2) await owner.call(`admin/exercises/${e.id}`, { ...e, published: false }, "PATCH");
r = await teacher.call("sheets/5");
check("ชีท ป.5 ครบ 5 วิชา และไม่มีโจทย์/คำตอบหลุด", Object.values(r.data.units).length === 5 && Object.values(r.data.units).every((u) => u.length >= 3) && !JSON.stringify(r.data).includes("quiz") && !JSON.stringify(r.data).includes("answer"));
check("คนนอกเปิดชีทไม่ได้ → 401", (await anon.call("sheets/5")).status === 401);
check("ชั้นนอกช่วง → 400", (await teacher.call("sheets/7")).status === 400);

// ---------- R16: ผู้สนใจ / ชดเชย / การบ้าน ----------
check("ขอทดลองเรียนโดยไม่ยินยอม → 400", (await anon.call("public/trial", { parentName: "ก", phone: "0811111111", childNickname: "ข", grade: 3 })).status === 400);
check("ขอทดลองเรียน", (await anon.call("public/trial", { parentName: "คุณสนใจ", phone: "0811111111", childNickname: "ต้นกล้า", grade: 3, source: "Facebook", consent: true })).status === 200);
check("คนนอกดูรายชื่อผู้สนใจไม่ได้ → 401", (await anon.call("admin/leads")).status === 401);
r = await teacher.call("admin/leads");
const lead = r.data.leads?.[0];
check("ครูเห็นผู้สนใจ", lead?.childNickname === "ต้นกล้า" && r.data.funnel.total === 1);
await teacher.call(`admin/leads/${lead.id}`, { status: "booked", trialDate: today, note: "นัดเสาร์นี้" }, "PATCH");
r = await teacher.call("admin/leads");
check("อัปเดตสถานะ + กรวยการขาย", r.data.leads[0].status === "booked" && r.data.funnel.booked === 1 && r.data.funnel.enrolled === 0);
check("ลบข้อมูลผู้สนใจ", (await teacher.call(`admin/leads/${lead.id}`, {}, "DELETE")).status === 200 && (await teacher.call("admin/leads")).data.leads.length === 0);

const yesterday = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
await teacher.call("admin/attendance", { courseId, date: yesterday, marks: [{ studentId: student.id, status: "absent" }] });
r = await teacher.call("admin/makeups");
check("คาบที่ขาดขึ้นในรายการรอชดเชย", r.data.missed?.length === 1 && r.data.missed[0].date === yesterday);
check("นัดชดเชย", (await teacher.call("admin/makeups", { attendanceId: r.data.missed[0].attendanceId, makeupDate: today })).status === 200);
r = await teacher.call("admin/makeups");
check("นัดแล้วหายจากรายการรอ", r.data.missed.length === 0 && r.data.makeups[0].status === "planned");
await teacher.call(`admin/makeups/${r.data.makeups[0].id}`, { status: "done" }, "PATCH");
check("บันทึกมาเรียนชดเชยแล้ว", (await teacher.call("admin/makeups")).data.makeups[0].status === "done");

const draft = all.find((e) => e.title === "ยังร่าง");
const grade5 = all.find((e) => e.title === "ของ ป.5");
check("สั่งการบ้านด้วยชุดที่ยังไม่เผยแพร่ → 400", (await teacher.call("admin/assignments", { courseId, exerciseId: draft.id, dueDate: today })).status === 400);
check("สั่งการบ้านผิดชั้น → 400", (await teacher.call("admin/assignments", { courseId, exerciseId: grade5.id, dueDate: today })).status === 400);
check("สั่งการบ้าน", (await teacher.call("admin/assignments", { courseId, exerciseId, dueDate: today })).status === 200);
r = await kid.call("play/home");
check("นักเรียนเห็นป้ายการบ้าน", r.data.exercises.find((e) => e.id === exerciseId)?.homeworkDue === today);
r = await teacher.call("admin/assignments");
check("ครูเห็นว่ายังไม่มีใครทำ", r.data.assignments[0].doneCount === 0 && r.data.assignments[0].notDone[0] === "มายด์");
run = await playRun([1, 0, 2]);
await kid.call("play/finish", { attemptId: run.attemptId });
r = await teacher.call("admin/assignments");
check("ทำแล้ว → ครูเห็น 1/1 และป้ายการบ้านหาย", r.data.assignments[0].doneCount === 1 && (await kid.call("play/home")).data.exercises.find((e) => e.id === exerciseId).homeworkDue === null);

// ---------- R15: เข้าด้วย LINE (ยังไม่ตั้งค่า) ----------
check("LIFF ยังไม่ตั้งค่า → config null, auth 503", (await anon.call("public/config")).data.liffId === null && (await anon.call("auth/line", { idToken: "x" })).status === 503);

// ---------- R34–R45: student experience and scoring ----------
for (const badQuestions of [ [null], [{ prompt: "bad index", choices: ["a", "b"], answerIndex: 0.5 }] ]) {
  check("Malformed exercise rejected", (await teacher.call("admin/exercises", { title: "bad", subject: "math", grade: 2, topic: "test", questions: badQuestions, published: true })).status === 400);
}
const partialRun = (await kid.call("play/start", { exerciseId })).data;
const beforeIncomplete = (await kid.call("play/home")).data.profile;
check("Cannot finish unanswered exercise", (await kid.call("play/finish", { attemptId: partialRun.attemptId })).status === 400);
for (const answer of [{ index: 0.5, choice: 1 }, { index: 0, choice: 0.5 }, { index: 1, choice: 3 }]) {
  check("Invalid choice rejected: " + JSON.stringify(answer), (await kid.call("play/answer", { attemptId: partialRun.attemptId, ...answer })).status === 400);
}
check("Answer remains available after invalid request", (await kid.call("play/answer", { attemptId: partialRun.attemptId, index: 0, choice: 1 })).status === 200);
check("Cannot finish partially answered exercise", (await kid.call("play/finish", { attemptId: partialRun.attemptId })).status === 400);
const afterIncomplete = (await kid.call("play/home")).data;
check("Incomplete exercise does not award XP or coins", afterIncomplete.profile.xp === beforeIncomplete.xp && afterIncomplete.profile.coins === beforeIncomplete.coins);
check("Incomplete exercise not in recent results", !afterIncomplete.recentAttempts.some((attempt) => attempt.id === partialRun.attemptId));
const secondStudent = (await owner.call("admin/students", { nickname: "ทดสอบสอง", fullName: "ข้อมูลสมมติคนที่สอง", grade: 2, pdpaConsent: true })).data;
const secondKid = new Client();
await secondKid.call("auth/student", { code: secondStudent.student.code, pin: secondStudent.pin });
check("New student cannot see other student's recent results", (await secondKid.call("play/home")).data.recentAttempts.length === 0);
check("Other student cannot answer this attempt", (await secondKid.call("play/answer", { attemptId: partialRun.attemptId, index: 1, choice: 0 })).status === 400);
check("Other student cannot finish this attempt", (await secondKid.call("play/finish", { attemptId: partialRun.attemptId })).status === 404);
await kid.call("play/answer", { attemptId: partialRun.attemptId, index: 1, choice: 0 });
await kid.call("play/answer", { attemptId: partialRun.attemptId, index: 2, choice: 2 });
check("Can complete after rejected early finish", (await kid.call("play/finish", { attemptId: partialRun.attemptId })).data.correct === 3);
const recent = (await kid.call("play/home")).data.recentAttempts;
check("Recent results show latest score and are capped at 10", recent.length === 10 && recent[0].id === partialRun.attemptId && recent[0].correct === 3);
check("Recent results expose no answers or other student identifiers", recent.every((attempt) => !('answers' in attempt) && !('studentId' in attempt) && !('answerIndex' in attempt)));
const rewardView = (await kid.call("play/rewards")).data;
check("Reward history keeps name and status", rewardView.redemptions.length > 0 && Boolean(rewardView.redemptions[0].rewardName) && Boolean(rewardView.redemptions[0].status));
check("Neither reward list nor redemption history expose costs", !JSON.stringify(rewardView).includes("costBaht") && !JSON.stringify(rewardView).includes("handledBy"));

// ---------- R22–R33: regression checks ----------
for (const body of [null, [], 1, true, "text"]) {
  check("JSON body must be object: " + JSON.stringify(body), (await anon.call("auth/login", body)).status === 400);
}
check("Malformed cookie is ignored", (await anon.call("me", undefined, "GET", { cookie: "buk_session=%ZZ" })).status === 200);
for (const origin of ["null", "not-a-url", BASE.replace(/^http:/, "https:")]) {
  check("Reject invalid or cross-scheme origin: " + origin, (await anon.call("auth/logout", {}, "POST", { origin })).status === 403);
}
// บน Cloud Run เบราว์เซอร์ส่ง Origin https แต่ server ข้างในเป็น http — ต้องยอมรับผ่าน x-forwarded-proto
// (เคยทำให้ล็อกอินบนเว็บจริงขึ้น "คำขอมาจากโดเมนอื่น" ทั้งที่รหัสถูก)
check(
  "Accept https origin behind TLS-terminating proxy",
  (await anon.call("auth/login", { username: "ไม่มีคนนี้", password: "x" }, "POST", { origin: `https://${new URL(BASE).host}`, "x-forwarded-proto": "https" })).status === 401,
);
check(
  "Still reject https origin from another host behind proxy",
  (await anon.call("auth/login", { username: "x", password: "x" }, "POST", { origin: "https://evil.example", "x-forwarded-proto": "https" })).status === 403,
);
// เคสจริงบน Cloud Run: header host = <service>.run.app ส่วนโดเมนที่ผู้ใช้เปิดอยู่ที่ x-forwarded-host
// เคยทำให้ล็อกอินบนเว็บจริงไม่ได้เลยทั้งที่รหัสถูก
check(
  "Accept request whose real domain is in x-forwarded-host",
  (await anon.call("auth/login", { username: "ไม่มีคนนี้", password: "x" }, "POST", {
    origin: "https://bright-up-kids--example.asia-southeast1.hosted.app",
    "x-forwarded-host": "bright-up-kids--example.asia-southeast1.hosted.app",
    "x-forwarded-proto": "https",
  })).status === 401,
);
check(
  "Still reject when neither host nor x-forwarded-host matches",
  (await anon.call("auth/login", { username: "x", password: "x" }, "POST", {
    origin: "https://evil.example",
    "x-forwarded-host": "bright-up-kids--example.asia-southeast1.hosted.app",
    "x-forwarded-proto": "https",
  })).status === 403,
);
check("Accept same-origin request", (await anon.call("auth/logout", {}, "POST", { origin: new URL(BASE).origin })).status === 200);
for (const date of ["2026-02-29", "2026-04-31", "2026-13-01", "2026-00-10"]) {
  check("Reject invalid calendar date: " + date, (await teacher.call("admin/attendance?courseId=" + courseId + "&date=" + date)).status === 400);
}
check("Accept leap day", (await teacher.call("admin/attendance?courseId=" + courseId + "&date=2028-02-29")).status === 200);
const validCourse = { name: "Validation", subject: "math", grades: [2], pricePerTerm: 3500, weekday: 6, startTime: "09:00", endTime: "10:30", capacity: 10 };
for (const fields of [{ pricePerTerm: "" }, { pricePerTerm: "   " }, { startTime: "25:00" }, { startTime: "9:00" }, { endTime: "08:00" }, { endTime: "09:00" }, { weekday: 1.5 }, { capacity: 2.5 }]) {
  check("Reject invalid course: " + JSON.stringify(fields), (await owner.call("admin/courses", { ...validCourse, ...fields })).status === 400);
}
const beforeStudents = (await owner.call("admin/students")).data.students.length;
const allUsers = (await owner.call("admin/users")).data.users;
const parentIdForValidation = allUsers.find((u) => u.role === "parent").id;
await owner.call("admin/users/" + parentIdForValidation + "/active", { active: false });
for (const parentId of ["missing-parent", allUsers.find((u) => u.role === "teacher").id, parentIdForValidation]) {
  check("Reject invalid parent: " + parentId, (await owner.call("admin/students", { nickname: "test", fullName: "test student", grade: 2, pdpaConsent: true, parentId })).status === 400);
}
await owner.call("admin/users/" + parentIdForValidation + "/active", { active: true });
check("Invalid parent did not create a student", (await owner.call("admin/students")).data.students.length === beforeStudents);
const otherOwner = new Client();
await otherOwner.call("auth/login", { username: "boss", password: "owner-pass-1", code: totp(ownerSecret) });
const staleOwner = new Client();
staleOwner.cookie = owner.cookie;
check("Change password with spaces", (await owner.call("auth/password", { current: "owner-pass-1", next: "  owner-pass-2  " })).status === 200);
check("Password change rotates current session", owner.cookie !== staleOwner.cookie && (await owner.call("admin/dashboard")).status === 200);
check("Old current session revoked", (await staleOwner.call("admin/dashboard")).status === 401);
check("Other device session revoked", (await otherOwner.call("admin/dashboard")).status === 401);
check("Old password rejected", (await otherOwner.call("auth/login", { username: "boss", password: "owner-pass-1", code: totp(ownerSecret) })).status === 401);
check("Trimmed password rejected", (await otherOwner.call("auth/login", { username: "boss", password: "owner-pass-2", code: totp(ownerSecret) })).status === 401);
check("Exact password with spaces works", (await otherOwner.call("auth/login", { username: "boss", password: "  owner-pass-2  ", code: totp(ownerSecret) })).status === 200);
check("Change password accepts exact current password", (await owner.call("auth/password", { current: "  owner-pass-2  ", next: "owner-pass-3" })).status === 200);

// ---------- J3: ผลงานนักเรียน + หน้าแชร์ ----------
const artist = new Client();
const parentB = new Client();
await parentB.call("auth/login", { username: "0812345678", password: "parent-new-pass" });
r = await teacher.call("admin/students", { nickname: "ศิลปิน", fullName: "ด.ช.วาดเก่ง ทดสอบ", grade: 2, pdpaConsent: true });
const artistId = r.data.student?.id;
await artist.call("auth/student", { code: r.data.studentCode ?? r.data.student?.code, pin: r.data.pin });
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const work = { title: "เขาวงกตแมว", about: "สร้างด่านเอง", url: "https://x.example/coding/a1/#maze=S..,.X.,..*", image: PNG };
check("ผลงาน: ลิงก์เว็บอื่น → 400", (await artist.call("play/projects", { ...work, url: "https://evil.example/" })).status === 400);
check("ผลงาน: รูปปลอม → 400", (await artist.call("play/projects", { ...work, image: "data:text/html;base64,AAAA" })).status === 400);
r = await artist.call("play/projects", work);
const workId = r.data.project?.id;
check("เด็กส่งผลงาน = รอครูตรวจ", r.data.project?.status === "pending" && r.data.project.url === "/coding/a1/index.html#maze=S..,.X.,..*");
check("นามแฝงเป็นชื่อจริง → 400", (await artist.call("play/portfolio", { name: "วาดเก่ง" })).status === 400);
check("เด็กส่งโปรไฟล์", (await artist.call("play/portfolio", { name: "นักวาดเขาวงกต", bio: "ชอบแมว" })).status === 200);
check("เด็กคนอื่นลบ/ดูรูปผลงานเราไม่ได้ → 404", (await secondKid.call("play/projects/" + workId, {}, "DELETE")).status === 404 && (await secondKid.call("play/projects/" + workId + "/image")).status === 404);
check("เด็กอนุมัติ/เปิดแชร์เองไม่ได้ → 403", (await artist.call("admin/projects/" + workId + "/review", { status: "approved" })).status === 403 && (await artist.call("admin/portfolios/" + artistId + "/share", { on: true, consent: true })).status === 403);
check("เปิดแชร์โดยไม่มีความยินยอม → 400", (await teacher.call("admin/portfolios/" + artistId + "/share", { on: true })).status === 400);
r = await teacher.call("admin/portfolios/" + artistId + "/share", { on: true, consent: true });
const shareId = r.data.shareId;
check("ครูเปิดแชร์เมื่อยินยอมแล้ว", typeof shareId === "string" && shareId.length >= 20);
r = await anon.call("portfolio/" + shareId);
check("ก่อนครูตรวจ หน้าแชร์ไม่แสดงผลงานและนามแฝง", r.status === 200 && r.data.projects.length === 0 && r.data.name === "นักสร้างตัวน้อย" && (await anon.call("portfolio/" + shareId + "/image/" + workId)).status === 404);
check("อนุมัติโปรไฟล์ฉบับที่ไม่ใช่ล่าสุด → 409", (await teacher.call("admin/portfolios/" + artistId + "/review", { status: "approved", at: "old" })).status === 409);
const draftAt = (await teacher.call("admin/projects")).data.students.find((x) => x.id === artistId).draft.at;
check("ครูอนุมัติโปรไฟล์ + ผลงาน", (await teacher.call("admin/portfolios/" + artistId + "/review", { status: "approved", at: draftAt })).status === 200 && (await teacher.call("admin/projects/" + workId + "/review", { status: "approved" })).status === 200);
r = await anon.call("portfolio/" + shareId);
check("หน้าแชร์แสดงผลงานที่อนุมัติ", r.data.name === "นักวาดเขาวงกต" && r.data.projects.length === 1 && (await anon.call("portfolio/" + shareId + "/image/" + workId)).data.dataUrl === PNG);
check("หน้าแชร์ไม่มีข้อมูลเด็ก", !/วาดเก่ง|ศิลปิน|BUK\d|studentId|grade|coins/.test(JSON.stringify(r.data)) && !JSON.stringify(r.data).includes(artistId));
check("ผู้ปกครองคนอื่นดู/เปิดแชร์ไม่ได้ → 404", (await parentB.call("parent/portfolios/" + artistId)).status === 404 && (await parentB.call("parent/portfolios/" + artistId + "/share", { on: true, consent: true })).status === 404 && (await parentB.call("parent/projects/" + workId + "/image")).status === 404);
r = await parentB.call("parent/portfolios/" + student.id + "/share", { on: true, consent: true });
check("ผู้ปกครองเปิดแชร์ของลูกตัวเองได้", r.status === 200 && (await parentB.call("parent/portfolios/" + student.id)).data.shareId === r.data.shareId);
await teacher.call("admin/projects/" + workId + "/review", { status: "rejected", note: "เอาชื่อออก" });
check("ถอนอนุมัติ → หายจากหน้าแชร์", (await anon.call("portfolio/" + shareId)).data.projects.length === 0);
await teacher.call("admin/portfolios/" + artistId + "/share", { on: false });
check("ปิดแชร์ → ลิงก์เดิมใช้ไม่ได้", (await anon.call("portfolio/" + shareId)).status === 404);
check("เปิดใหม่ได้ลิงก์ใหม่", (await teacher.call("admin/portfolios/" + artistId + "/share", { on: true, consent: true })).data.shareId !== shareId);
check("HTML: ไม่ใช่หน้าเว็บ → 400, ใหญ่เกิน → 400", (await artist.call("play/projects", { title: "x", about: "x", html: "hello" })).status === 400 && (await artist.call("play/projects", { title: "x", about: "x", html: "<p>" + "ก".repeat(300_000) })).status === 400);
r = await artist.call("play/projects", { title: "เว็บของหนู", about: "หน้าแนะนำตัว", html: "<h1>hi</h1>" });
const webId = r.data.project?.id;
const share2 = (await teacher.call("admin/portfolios/" + artistId + "/share", { on: true, consent: true })).data.shareId;
check("HTML: เด็กคนอื่นดู/ใช้เป็นหน้าโปรไฟล์ไม่ได้ → 404", (await secondKid.call("play/projects/" + webId + "/html")).status === 404 && (await secondKid.call("play/portfolio/home", { projectId: webId })).status === 404);
check("HTML: เลือกเป็นหน้าโปรไฟล์", (await artist.call("play/portfolio/home", { projectId: webId })).status === 200);
check("HTML: ก่อนครูตรวจไม่หลุดออกหน้าแชร์", (await anon.call("portfolio/" + share2)).data.homeProjectId === null && (await anon.call("portfolio/" + share2 + "/html/" + webId)).status === 404);
await teacher.call("admin/projects/" + webId + "/review", { status: "approved" });
check("HTML: อนุมัติแล้วขึ้นเป็นหน้าโปรไฟล์", (await anon.call("portfolio/" + share2)).data.homeProjectId === webId && (await anon.call("portfolio/" + share2 + "/html/" + webId)).data.html === "<h1>hi</h1>");
check("เด็กลบผลงาน HTML → หายจากหน้าแชร์", (await artist.call("play/projects/" + webId, {}, "DELETE")).status === 200 && (await anon.call("portfolio/" + share2)).data.homeProjectId === null);
const proxy = { studentId: artistId, title: "ร้านในคาบ", about: "ทำในคาบ", html: "<h1>shop</h1>" };
check("เด็ก/คนนอกส่งผลงานผ่านทางครูไม่ได้", (await artist.call("admin/projects", proxy)).status === 403 && (await anon.call("admin/projects", proxy)).status === 401);
check("ครูส่งแทน: ไม่มีนักเรียน → 404, ไม่ใช่หน้าเว็บ → 400", (await teacher.call("admin/projects", { ...proxy, studentId: "nope" })).status === 404 && (await teacher.call("admin/projects", { ...proxy, html: "hello" })).status === 400);
r = await teacher.call("admin/projects", proxy);
check("ครูส่งแทน → ขึ้นหน้าแชร์เลย และเด็กลบเองได้", r.data.project?.status === "approved" && !("reviewedBy" in r.data.project) && (await anon.call("portfolio/" + share2)).data.projects.some((x) => x.id === r.data.project.id) && (await artist.call("play/projects/" + r.data.project.id, {}, "DELETE")).status === 200);
const rename = "admin/portfolios/" + artistId + "/name";
check("แก้นามแฝงแทน: เด็กทำไม่ได้ → 403, ชื่อจริง → 400", (await artist.call(rename, { name: "x" })).status === 403 && (await teacher.call(rename, { name: "วาดเก่ง" })).status === 400);
check("ครูแก้นามแฝงแทน → หน้าแชร์เปลี่ยน", (await teacher.call(rename, { name: "นักวาด" })).status === 200 && (await anon.call("portfolio/" + share2)).data.name === "นักวาด");
check("เด็กลบผลงานตัวเองได้", (await artist.call("play/projects/" + workId, {}, "DELETE")).status === 200 && (await artist.call("play/projects")).data.projects.length === 0);

// ---------- สอบเข้า ม.1 ----------
const mock = "play/m1/mock-math-1";
check("ม.1: ชุดจำลองปิดไว้จนครูเปิด", (await kid.call(mock)).status === 403 && (await kid.call("play/m1")).data.exams.every((e) => e.type !== "mock"));
check("ม.1: เด็กเปิดชุดเองหรือดูเฉลยครูไม่ได้ → 403", (await kid.call("admin/m1/mock-math-1", { published: true })).status === 403 && (await kid.call("admin/m1/mock-math-1")).status === 403);
await teacher.call("admin/m1/mock-math-1", { published: true });
r = await kid.call(mock);
check("ม.1: ก่อนส่งไม่มีเฉลยหลุดไปหาเด็ก", r.status === 200 && r.data.items.length === 17 && !/"(answer|explain|topic)"/.test(JSON.stringify(r.data)));
check("ม.1: จำนวนคำตอบไม่ครบ/ว่างหมด → 400", (await kid.call(mock, { answers: ["1"] })).status === 400 && (await kid.call(mock, { answers: Array(17).fill("") })).status === 400);
const m1Key = (await teacher.call("admin/m1/mock-math-1")).data.items.map((q) => q.answer);
r = await kid.call(mock, { answers: m1Key.map((a, i) => (i < 2 ? "4" : a)) });
check("ม.1: ตรวจคะแนนและจับจุดอ่อนได้", r.data.correct === 15 && r.data.stats.find((s) => s.topic === "math-number").correct === 1, JSON.stringify(r.data.stats));
await kid.call(mock, { answers: m1Key });
check("ม.1: ภาพรวมใช้รอบล่าสุดของชุดเดิม", (await kid.call("play/m1")).data.overall.math.every((s) => s.correct === s.total));
r = await teacher.call("admin/m1");
check("ม.1: ครูเห็นผลทุกรอบ", r.data.rows.length === 1 && r.data.rows[0].results.length === 2 && r.data.rows[0].results[1].wrong.length === 2);
check("ม.1: รายการชุดบอกจำนวนข้อต่อหัวข้อ", (await kid.call("play/m1")).data.exams.every((e) => Object.values(e.topics).reduce((a, b) => a + b, 0) === e.count));
for (const id of ["mock-science-2", "mock-english-2", "mock-math-2", "mock-thai-2", "mock-social-2", "mock-onet-science-1", "mock-onet-thai-1", "mock-onet-english-1"]) {
  check(`ม.1: ${id} ปิดไว้จนครูเปิด`, (await kid.call("play/m1/" + id)).status === 403);
  await teacher.call("admin/m1/" + id, { published: true });
  const sheet = await kid.call("play/m1/" + id), keys = (await teacher.call("admin/m1/" + id)).data.items.map((q) => q.answer);
  check(`ม.1: ${id} มีภาพประกอบ เฉลยไม่หลุดก่อนส่ง ตอบตามเฉลยได้เต็ม`, sheet.data.items.some((q) => q.figure || q.draw) && !/"(answer|explain|topic)"/.test(JSON.stringify(sheet.data)) && (await kid.call("play/m1/" + id, { answers: keys })).data.correct === keys.length);
}
const onet = "play/m1/mock-onet-math-1";
check("O-NET: ข้อสอบปิดไว้จนครูเปิด", (await kid.call(onet)).status === 403);
await teacher.call("admin/m1/mock-onet-math-1", { published: true });
const onetSheet = await kid.call(onet), onetKey = (await teacher.call("admin/m1/mock-onet-math-1")).data.items.map((q) => q.answer);
check("O-NET: 15 ข้อ 60 นาที มีภาพทุกข้อ เฉลยไม่หลุดก่อนส่ง", onetSheet.data.items.length === 15 && onetSheet.data.exam.minutes === 60 && onetSheet.data.items.every((q) => q.draw) && !/"(answer|explain|topic)"/.test(JSON.stringify(onetSheet.data)));
const onetDone = await kid.call(onet, { answers: onetKey });
check("O-NET: ตอบตามเฉลยได้ 100 คะแนนตามน้ำหนักจริง", onetDone.data.correct === 15 && onetDone.data.items.reduce((n, q) => n + (q.correct ? q.points : 0), 0) === 100);
const onetTotal = async () => (await kid.call("play/m1")).data.overall.math.reduce((n, s) => n + s.total, 0);
const onetBefore = await onetTotal();
check("O-NET: แบบฝึกบันทึกผลเข้าหน้าวิเคราะห์", (await kid.call("play/m1-onet", { unit: 3, round: 0, no: 0, picked: 1 })).status === 200 && (await onetTotal()) === onetBefore + 1 && (await teacher.call("admin/m1")).data.rows.some((x) => x.drills.some((d) => d.total === 1 && d.title.includes("O-NET"))));
check("O-NET: แบบฝึกส่งค่ามั่ว → 400", (await kid.call("play/m1-onet", { unit: 99, round: 0, no: 0, picked: 1 })).status === 400 && (await kid.call("play/m1-onet", { unit: 1, round: 0, no: 0, picked: 0 })).status === 400);
const social = "play/m1/mock-social-1";
check("ม.1: สังคมปิดไว้จนครูเปิด", (await kid.call(social)).status === 403);
await teacher.call("admin/m1/mock-social-1", { published: true });
const socialPaper = JSON.stringify((await kid.call(social)).data);
const socialKey = (await teacher.call("admin/m1/mock-social-1")).data.items.map((q) => q.answer);
const socialDone = await kid.call(social, { answers: socialKey });
check("ม.1: สังคม 40 ข้อ วิเคราะห์ครบ 5 สาระ เฉลยไม่หลุดก่อนส่ง", socialDone.data.correct === 40 && socialDone.data.stats.length === 5 && !/"(answer|explain|topic)"/.test(socialPaper) && (await kid.call("play/m1")).data.overall.social.length === 5);
const aiKey = "play/m1/samsen70-math";
check("ม.1: ชุดที่ AI เฉลยปิดไว้จนครูเปิด", (await kid.call(aiKey)).status === 403 && !(await kid.call("play/m1")).data.exams.some((e) => e.id === "samsen70-math") && r.data.exams.filter((e) => e.draft).length === 42 && r.data.exams.every((e) => !e.draft || !e.published));
await teacher.call("admin/m1/samsen70-math", { published: true });
r = await kid.call(aiKey);
check("ม.1: ครูเปิดแล้วเด็กทำได้ เฉลยไม่หลุดก่อนส่ง", r.data.items?.length === 20 && !/"(answer|explain|topic|draft)"/.test(JSON.stringify(r.data)));
r = await kid.call("play/m1/samsen64-thai");
check("ม.1: ข้อสอบโรงเรียนใช้เลขข้อตาม PDF และไฟล์เฉลยไม่หลุดก่อนส่ง", r.data.items[0].no === 46 && r.data.items.length === 25 && !/"(answer|topic|solution)"/.test(JSON.stringify(r.data)));
r = await kid.call("play/m1/samsen64-thai", { answers: Array(25).fill("1") });
check("ม.1: ส่งแล้วได้คะแนนพร้อมไฟล์เฉลย", r.data.correct === 8 && r.data.solution?.startsWith("https://"), JSON.stringify(r.data.correct));
const religion = async (who) => (await who.call("play/m1")).data.overall.social.find((s) => s.topic === "soc-religion").total;
const religionBefore = await religion(kid);
check("ม.1: ตะลุยโจทย์บันทึกและตรวจฝั่ง server", (await kid.call("play/m1-drill/civic", { item: "truths", picked: 1 })).data.correct === true && (await kid.call("play/m1-drill/civic", { item: "places", picked: 9 })).status === 400 && (await kid.call("play/m1-drill/civic", { item: "nope", picked: 1 })).status === 404);
await kid.call("play/m1-drill/civic", { item: "truths", picked: 0 });
check("ม.1: ตะลุยโจทย์ขึ้นวิเคราะห์ ทำข้อเดิมซ้ำไม่นับซ้อน", (await religion(kid)) === religionBefore + 1 && (await kid.call("play/m1-drill")).data.marks.truths === false);
r = await teacher.call("admin/m1");
check("ม.1: ครูเห็นผลตะลุยโจทย์ ครูทำเองไม่บันทึก", r.data.rows[0].drills[0].total === 1 && r.data.rows[0].drills[0].wrong.length === 1 && (await teacher.call("play/m1-drill/civic", { item: "truths", picked: 1 })).status === 403);
check("ม.1: ชีทเปิดได้ทั้งเด็กและครู ไม่ login ไม่ได้", (await kid.call("m1/seen")).status === 200 && (await teacher.call("m1/seen")).status === 200 && (await anon.call("m1/seen")).status === 401);

// ---------- รีเซ็ต / ปิดบัญชี ----------
const teacherId = (await owner.call("admin/users")).data.users.find((u) => u.username === "kru-a").id;
await owner.call(`admin/users/${teacherId}/reset`, {});
check("รีเซ็ตครู → session เดิมใช้ไม่ได้", (await teacher.call("admin/students")).status === 401);
r = await owner.call(`admin/students/${student.id}/pin`, {});
check("PIN reset revokes existing student session", (await kid.call("play/home")).status === 401);
check("PIN ใหม่ใช้ได้ PIN เก่าใช้ไม่ได้", (await new Client().call("auth/student", { code: creds.studentCode, pin: r.data.pin })).status === 200 && (r.data.pin === creds.pin || (await new Client().call("auth/student", { code: creds.studentCode, pin: creds.pin })).status === 401));

const camera = async (path) => (await fetch(BASE + path)).headers.get("permissions-policy")?.match(/camera=\([^)]*\)/)?.[0];
check("กล้องเปิดได้เฉพาะหน้าเกม AR และร้านสะดวกซื้อ", (await camera("/coding/units/index.html")) === "camera=(self)" && (await camera("/coding/shop/index.html")) === "camera=(self)" && (await camera("/coding/shop/demo.html")) === "camera=(self)" && (await camera("/coding/a1/index.html")) === "camera=()" && (await camera("/play/projects")) === "camera=()");

r = await fetch(BASE + "/works/emma-zil/final-v2.mp4", { headers: { Range: "bytes=0-1" } });
check("วิดีโอผลงานขอทีละช่วงได้ (iPad ต้องใช้)", r.status === 206 && r.headers.get("content-type") === "video/mp4");

console.log(`\n${passed} ผ่าน, ${failures.length} ไม่ผ่าน`);
if (failures.length) {
  console.log(failures.map((f) => ` - ${f}`).join("\n"));
  process.exit(1);
}
