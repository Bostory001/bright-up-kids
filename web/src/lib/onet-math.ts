import type { M1TopicKey } from "./m1";

// แนว O-NET คณิต ป.6 · อิงผังข้อสอบ (Test Blueprint) ปีการศึกษา 2569 ของ สทศ. แค่ "ตัวชี้วัด จำนวนข้อ คะแนน" · โจทย์แต่งเองทั้งหมด ตัวเลขสุ่มจากเลขชุด
// ทุกบรรทัดใน steps ที่มีเครื่องหมาย = เขียนให้คิดซ้ำได้ (scripts/server.test.mjs คำนวณทวนทุกบรรทัด)

export type OnetDraw =
  | { k: "solid"; l: number; w: number; h1: number; l2: number; h2: number }
  | { k: "house"; a: number; b: number; h: number }
  | { k: "trap"; a: number; b: number; h: number }
  | { k: "circle"; r: number }
  | { k: "quad"; shape: number }
  | { k: "field"; w: number; l: number }
  | { k: "tri"; area: number; base: number }
  | { k: "line"; unit: string; data: [string, number][] }
  | { k: "pie"; data: [string, number][] }
  | { k: "row"; at: readonly (readonly [string, string])[] }
  | { k: "chain"; at: [string, string][] }
  | { k: "table"; rows: string[][] }
  | { k: "bars"; unit: string; data: [string, number][] }
  | { k: "force"; left: number[]; right: number[] }
  | { k: "circuit"; parallel: boolean }
  | { k: "layers"; at: string[] };

interface Raw { q: string; ans: number | string; wrong: (number | string)[]; unit: string; steps: string[]; draw?: OnetDraw }
export interface OnetItem { unit: number; q: string; unitWord: string; steps: string[]; draw: OnetDraw; /** มีค่า = ปรนัย */ choices?: string[]; /** ปรนัย = เลขตัวเลือก 1-4 · เติม = ตัวเลข */ answer: string; answerText: string }

type R = { int: (a: number, b: number) => number; pick: <T>(a: readonly T[]) => T; mix: <T>(a: readonly T[]) => T[] };
function rng(seed: number): R {
  let a = (seed * 2654435761) >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (x: number, y: number) => x + Math.floor(next() * (y - x + 1));
  const mix = <T,>(list: readonly T[]) => { const o = [...list]; for (let i = o.length - 1; i > 0; i--) { const j = int(0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return { int, pick: (l) => l[int(0, l.length - 1)], mix };
}
const r3 = (x: number) => Math.round(x * 1000) / 1000;
export const fmt = (x: number) => r3(x).toLocaleString("en-US", { maximumFractionDigits: 3 });
const f = fmt;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")} น.`;
const span = (m: number) => `${Math.floor(m / 60)} ชั่วโมง${m % 60 ? ` ${m % 60} นาที` : ""}`;

export const QUADS = [
  { name: "รูปสี่เหลี่ยมจัตุรัส", clue: "เส้นทแยงมุมยาวเท่ากัน แบ่งครึ่งซึ่งกันและกัน และตัดกันเป็นมุมฉาก", why: "ด้านเท่ากันทุกด้านและเป็นมุมฉากทุกมุม" },
  { name: "รูปสี่เหลี่ยมผืนผ้า", clue: "มุมทุกมุมเป็นมุมฉาก แต่ด้านที่ติดกันยาวไม่เท่ากัน", why: "มุมฉาก 4 มุม ด้านตรงข้ามยาวเท่ากัน" },
  { name: "รูปสี่เหลี่ยมขนมเปียกปูน", clue: "ด้านทุกด้านยาวเท่ากัน แต่ไม่มีมุมใดเป็นมุมฉาก", why: "ด้านเท่ากันทุกด้าน แต่มุมไม่ฉาก" },
  { name: "รูปสี่เหลี่ยมด้านขนาน", clue: "ด้านตรงข้ามขนานกัน 2 คู่ ไม่มีมุมฉาก และด้านที่ติดกันยาวไม่เท่ากัน", why: "ขนานกัน 2 คู่ แต่ด้านติดกันไม่เท่ากันและมุมไม่ฉาก" },
  { name: "รูปสี่เหลี่ยมคางหมู", clue: "มีด้านขนานกันเพียงคู่เดียว", why: "ขนานกันคู่เดียวเท่านั้น" },
  { name: "รูปสี่เหลี่ยมรูปว่าว", clue: "ด้านที่ติดกันยาวเท่ากัน 2 คู่ แต่ด้านตรงข้ามยาวไม่เท่ากัน", why: "คู่ที่ยาวเท่ากันอยู่ติดกัน ไม่ได้อยู่ตรงข้ามกัน" },
] as const;

const BAR = ["จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์"];
const lineData = (r: R): [string, number][] => { const v = r.mix([20, 30, 40, 50, 60, 70, 80, 90]); return BAR.map((d, i) => [d, v[i]]); };
const pieData = (r: R): [string, number][] => {
  const p = r.pick([[40, 25, 20, 15], [35, 30, 25, 10], [45, 25, 20, 10], [50, 25, 15, 10], [40, 30, 20, 10], [45, 30, 20, 5]]);
  const n = r.pick([["การ์ตูน", "นิทาน", "สารคดี", "กีฬา"], ["ข้าวผัด", "ก๋วยเตี๋ยว", "ส้มตำ", "สลัด"], ["แมว", "สุนัข", "ปลา", "นก"], ["ทะเล", "ภูเขา", "สวนสัตว์", "น้ำตก"]]);
  return r.mix(n).map((x, i) => [x, p[i]]);
};

export interface OnetUnit { ind: string; title: string; emoji: string; topic: M1TopicKey; tips: [string, string, string]; gens: [(r: R) => Raw, (r: R) => Raw] }
export const ONET_UNITS: OnetUnit[] = [
  { ind: "ค 1.1 ป.4/10", title: "บวก ลบ คูณ หารระคน", emoji: "🧮", topic: "math-number", tips: ["ทำในวงเล็บก่อนเสมอ", "คูณกับหารก่อน แล้วค่อยบวกกับลบ จากซ้ายไปขวา", "โจทย์เรื่องยาว ให้เขียนเป็นขั้น ๆ ทีละบรรทัด"], gens: [
    (r) => { const b = r.int(100, 180) * 1000, x = r.int(12, 95) * 10, c = r.int(3, 9), d = r.int(12, 60) * 100, a = b + x; const y = x * c; return { q: `(${f(a)} − ${f(b)}) × ${c} + ${f(d)} มีค่าเท่าใด`, ans: y + d, wrong: [x * (c + d), y, y + d + x, Math.abs(y - d) || y + 10], unit: "", steps: [`${f(a)} − ${f(b)} = ${f(x)}`, `${f(x)} × ${c} = ${f(y)}`, `${f(y)} + ${f(d)} = ${f(y + d)}`] }; },
    (r) => { const p = r.pick([10, 12, 30]), n = r.int(15, 45), k = r.int(4, 28), s = p === 30 ? r.int(18, 26) * 5 : r.int(9, 13) * 5, N = p * n + k; return { q: `ฟาร์มเก็บไข่ได้ ${f(N)} ฟอง แตกไป ${k} ฟอง ที่เหลือจัดใส่แผง แผงละ ${p} ฟอง ขายแผงละ ${s} บาท ขายหมดได้เงินกี่บาท`, ans: n * s, wrong: [(n + 1) * s, n * p, (n - 1) * s, n * (s + p)], unit: "บาท", steps: [`${f(N)} − ${k} = ${f(p * n)} ฟอง`, `${f(p * n)} ÷ ${p} = ${n} แผง`, `${n} × ${s} = ${f(n * s)} บาท`] }; },
  ] },
  { ind: "ค 1.1 ป.5/8", title: "โจทย์ปัญหาทศนิยม", emoji: "🍊", topic: "math-number", tips: ["คูณทศนิยม นับจำนวนตำแหน่งทศนิยมรวมกัน", "หารด้วยทศนิยม เลื่อนจุดให้ตัวหารเป็นจำนวนเต็มก่อน", "บวกลบต้องตั้งจุดให้ตรงกัน"], gens: [
    (r) => { const a = r.int(2, 8) + 0.5, p = r.int(16, 45) * 2, b = r.int(3, 15) * 5; return { q: `ซื้อส้ม ${a} กิโลกรัม กิโลกรัมละ ${p} บาท และซื้อถุงผ้า 1 ใบ ราคา ${b} บาท ต้องจ่ายเงินทั้งหมดกี่บาท`, ans: a * p + b, wrong: [a * p, a * p + p + b, Math.floor(a) * p + b, a * (p + b)], unit: "บาท", steps: [`${a} × ${p} = ${f(a * p)} บาท`, `${f(a * p)} + ${b} = ${f(a * p + b)} บาท`] }; },
    (r) => { const c = r.pick([0.2, 0.25, 0.3]), n = r.int(8, 26), d = r.int(2, 9) / 10, left = r3(c * n), L = r3(left + d); return { q: `มีน้ำผลไม้ ${f(L)} ลิตร ดื่มไป ${d} ลิตร ที่เหลือรินใส่แก้ว แก้วละ ${c} ลิตร ได้พอดีกี่แก้ว`, ans: n, wrong: [n + 2, n * 10, n - 2, Math.round(L / c) + 1], unit: "แก้ว", steps: [`${f(L)} − ${d} = ${f(left)} ลิตร`, `${f(left)} ÷ ${c} = ${n} แก้ว`] }; },
  ] },
  { ind: "ค 1.1 ป.6/1", title: "เปรียบเทียบเศษส่วน", emoji: "🍕", topic: "math-fraction", tips: ["ทำตัวส่วนให้เท่ากันก่อน โดยใช้ ค.ร.น.", "ตัวส่วนเท่ากันแล้ว ตัวเศษมากกว่า = มากกว่า", "จำนวนคละ ดูจำนวนเต็มข้างหน้าก่อน"], gens: [
    (r) => { const { list, L, asc } = fracs(r, 0); const best = asc[3], most = r.int(0, 1); const a = most ? best : asc[0]; return { q: `เศษส่วนในข้อใดมีค่า${most ? "มาก" : "น้อย"}ที่สุด`, ans: a.t, wrong: list.filter((x) => x !== a).map((x) => x.t), unit: "", steps: [`ค.ร.น. ของตัวส่วนคือ ${L}`, list.map((x) => `${x.t} → ${x.v}/${L}`).join(" · "), `ดังนั้น ${a.t} มีค่า${most ? "มาก" : "น้อย"}ที่สุด`] }; },
    (r) => { const whole = r.int(1, 3); const { list, L, asc } = fracs(r, whole); const who = r.mix(["ปูน", "ฟ้า", "ต้น", "มุก"]); const name = (x: (typeof list)[number]) => who[list.indexOf(x)]; return { q: `เด็ก 4 คนเดินขึ้นเขาได้ระยะทางดังนี้ ${list.map((x) => `${name(x)} ${x.t} กม.`).join(", ")} ใครเดินได้ไกลเป็นอันดับสอง`, ans: name(asc[2]), wrong: [asc[3], asc[1], asc[0]].map(name), unit: "", steps: [`จำนวนเต็มเท่ากัน เทียบเฉพาะเศษส่วน ค.ร.น. คือ ${L}`, list.map((x) => `${name(x)} ${x.v}/${L}`).join(" · "), `ไกลที่สุดคือ${name(asc[3])} รองลงมาคือ${name(asc[2])}`] }; },
  ] },
  { ind: "ค 1.1 ป.6/11", title: "อัตราส่วนและมาตราส่วน", emoji: "⚖️", topic: "math-ratio", tips: ["หาก่อนว่า 1 ส่วนเท่ากับเท่าไร", "โจทย์บอกผลรวม ใช้จำนวนส่วนรวม · บอกผลต่าง ใช้จำนวนส่วนที่ต่างกัน", "แผนที่: ระยะจริง = ระยะในแผนที่ × มาตราส่วน"], gens: [
    (r) => { const [a, b] = r.pick([[5, 3], [7, 4], [5, 2], [7, 5], [8, 5], [9, 7]]), k = r.int(4, 18), d = (a - b) * k; return { q: `พี่กับน้องเก็บเปลือกหอยได้ในอัตราส่วน ${a} : ${b} พี่เก็บได้มากกว่าน้อง ${d} ชิ้น ทั้งสองคนเก็บได้รวมกันกี่ชิ้น`, ans: (a + b) * k, wrong: [a * k, b * k, (a + b) * d, (a + b + 1) * k], unit: "ชิ้น", steps: [`${a} − ${b} = ${a - b} ส่วน`, `${d} ÷ ${a - b} = ${k} ชิ้นต่อ 1 ส่วน`, `(${a} + ${b}) × ${k} = ${(a + b) * k} ชิ้น`] }; },
    (r) => { const x = r.int(3, 12) + 0.5, s = r.pick([2, 4, 5, 6, 8]) * 1; return { q: `แผนที่ใช้มาตราส่วน 1 ซม. : ${s} กม. วัดระยะจากบ้านไปโรงเรียนได้ ${x} ซม. ถ้าไปและกลับ 1 เที่ยว ระยะทางจริงกี่กิโลเมตร`, ans: x * s * 2, wrong: [x * s, x * 2 + s, x * 2, x * s * 2 + s], unit: "กิโลเมตร", steps: [`${x} × ${s} = ${f(x * s)} กม.`, `${f(x * s)} × 2 = ${f(x * s * 2)} กม.`] }; },
  ] },
  { ind: "ค 1.1 ป.6/12", title: "ร้อยละ 2-3 ขั้นตอน", emoji: "🏷️", topic: "math-ratio", tips: ["ลด 20% แปลว่าจ่าย 80%", "กำไรคิดจากราคาทุน ส่วนลดคิดจากราคาป้าย", "อ่านท้ายโจทย์อีกครั้ง ถามราคาขาย ส่วนลด หรือกำไร"], gens: [
    (r) => { const P = r.int(4, 18) * 50, d = r.pick([10, 20, 30, 40]), c = r.int(2, 9) * 5, off = (P * d) / 100, pay = P - off; return { q: `กระเป๋าติดราคา ${P} บาท ลดราคา ${d}% และใช้คูปองลดได้อีก ${c} บาท ต้องจ่ายเงินกี่บาท`, ans: pay - c, wrong: [pay, off, P - c, pay + c], unit: "บาท", steps: [`${P} × ${d} ÷ 100 = ${off} บาท`, `${P} − ${off} = ${pay} บาท`, `${pay} − ${c} = ${pay - c} บาท`] }; },
    (r) => { const C = r.int(4, 15) * 20, g = r.pick([10, 15, 20, 25, 30]), n = r.int(3, 8), one = (C * g) / 100; return { q: `แม่ค้าซื้อเสื้อมาตัวละ ${C} บาท ขายได้กำไร ${g}% ถ้าขายได้ ${n} ตัว จะได้กำไรทั้งหมดกี่บาท`, ans: one * n, wrong: [one, (C + one) * n, C * n, one * (n + 1)], unit: "บาท", steps: [`${C} × ${g} ÷ 100 = ${one} บาทต่อตัว`, `${one} × ${n} = ${f(one * n)} บาท`] }; },
  ] },
  { ind: "ค 1.2 ป.6/1", title: "แบบรูป", emoji: "🔢", topic: "math-pattern", tips: ["หาผลต่างของตัวที่อยู่ติดกันก่อน", "เพิ่มเท่ากันทุกครั้ง: ตัวแรก + (ลำดับ − 1) × ที่เพิ่ม", "ผลต่างไม่เท่ากัน ลองเทียบกับ ลำดับ × ลำดับ"], gens: [
    (r) => { const a = r.int(6, 20), d = r.int(3, 9), n = r.int(12, 30); return { q: `จัดเก้าอี้ในหอประชุม แถวที่ 1, 2, 3 มี ${a}, ${a + d}, ${a + 2 * d} ตัว ตามลำดับ ถ้าเพิ่มแบบนี้ไปเรื่อย ๆ แถวที่ ${n} มีเก้าอี้กี่ตัว`, ans: a + (n - 1) * d, wrong: [a + n * d, n * d, a + (n - 2) * d, a * n], unit: "ตัว", steps: [`${a + d} − ${a} = ${d} ตัว (เพิ่มแถวละเท่านี้)`, `${n} − 1 = ${n - 1} ครั้งที่เพิ่ม`, `${a} + ${n - 1} × ${d} = ${a + (n - 1) * d} ตัว`] }; },
    (r) => { const c = r.int(1, 6), n = r.int(9, 15), s = [1, 2, 3, 4].map((i) => i * i + c); return { q: `แบบรูป ${s.join(", ")}, … จำนวนที่ ${n} คือจำนวนใด`, ans: n * n + c, wrong: [n * n, s[3] + (n - 4) * 7, (n + 1) * (n + 1) + c, 2 * n + c], unit: "", steps: [`1 × 1 + ${c} = ${s[0]}`, `2 × 2 + ${c} = ${s[1]}`, `${n} × ${n} + ${c} = ${n * n + c}`] }; },
  ] },
  { ind: "ค 2.1 ป.4/1", title: "เวลา", emoji: "⏰", topic: "math-measure", tips: ["1 ชั่วโมง = 60 นาที ไม่ใช่ 100", "นาทีรวมเกิน 60 ให้เปลี่ยนเป็นชั่วโมง", "บวกทีละช่วง: ชั่วโมงก่อน แล้วค่อยนาที"], gens: [
    (r) => { const s = r.int(8, 13) * 60 + r.pick([15, 25, 35, 45]), a = 60 + r.pick([20, 35, 50]), b = r.pick([10, 15, 20, 25]), e = s + a + b; return { q: `ค่ายวิทยาศาสตร์เริ่มกิจกรรมเวลา ${clock(s)} ทำกิจกรรมแรก ${span(a)} พัก ${b} นาที แล้วเริ่มกิจกรรมที่สองทันที กิจกรรมที่สองเริ่มเวลาใด`, ans: clock(e), wrong: [clock(e - b), clock(e + 10), clock(e - 60), clock(e + 60)], unit: "", steps: [`${clock(s)} อีก ${span(a)} → ${clock(s + a)}`, `${clock(s + a)} อีก ${b} นาที → ${clock(e)}`] }; },
    (r) => { const m = r.pick([25, 35, 40, 45, 50, 55]), n = r.int(5, 9), t = (60 + m) * n; return { q: `ขิมซ้อมดนตรีวันละ 1 ชั่วโมง ${m} นาที ซ้อม ${n} วัน รวมเป็นเวลาเท่าใด`, ans: span(t), wrong: [span(t + 60), span(t - 60), span(t + 20), `${n} ชั่วโมง ${m} นาที`], unit: "", steps: [`60 + ${m} = ${60 + m} นาทีต่อวัน`, `${60 + m} × ${n} = ${t} นาที`, `${t} นาที เท่ากับ ${span(t)} (60 นาทีเป็น 1 ชั่วโมง)`] }; },
  ] },
  { ind: "ค 2.1 ป.5/1", title: "ความยาวและการเปลี่ยนหน่วย", emoji: "📏", topic: "math-measure", tips: ["1 เมตร = 100 ซม. · 1 กม. = 1,000 เมตร", "เปลี่ยนให้เป็นหน่วยเดียวกันก่อนคำนวณ", "ดูว่าโจทย์ถามหน่วยอะไรในตอนท้าย"], gens: [
    (r) => { const c = r.int(5, 14) * 5, n = r.int(5, 12), left = r.int(6, 48), L = c * n + left; return { q: `ริบบิ้นยาว ${f(L / 100)} เมตร ตัดเป็นเส้น เส้นละ ${c} เซนติเมตร จำนวน ${n} เส้น เหลือริบบิ้นกี่เซนติเมตร`, ans: left, wrong: [left + c, left + 10, c * n, L - c], unit: "เซนติเมตร", steps: [`${f(L / 100)} × 100 = ${f(L)} ซม.`, `${c} × ${n} = ${f(c * n)} ซม.`, `${f(L)} − ${f(c * n)} = ${left} ซม.`] }; },
    (r) => { const m = r.pick([80, 90, 120, 150]), n = r.int(2, 4), w = r.int(1, 3) * 100, t = m * n + w; return { q: `ปอวิ่งรอบสนาม รอบละ ${m} เมตร จำนวน ${n} รอบ แล้วเดินต่ออีก ${f(w / 1000)} กิโลเมตร รวมเป็นระยะทางกี่เมตร`, ans: t, wrong: [m * n, r3(m * n + w / 1000), m * n + w / 10, t + m], unit: "เมตร", steps: [`${m} × ${n} = ${f(m * n)} เมตร`, `${f(w / 1000)} × 1,000 = ${w} เมตร`, `${f(m * n)} + ${w} = ${f(t)} เมตร`] }; },
  ] },
  { ind: "ค 2.1 ป.5/2", title: "น้ำหนักและการเปลี่ยนหน่วย", emoji: "🥭", topic: "math-measure", tips: ["1 กิโลกรัม = 1,000 กรัม · 1 ขีด = 100 กรัม", "กรัมเป็นกิโลกรัม หารด้วย 1,000", "อย่าลืมน้ำหนักกล่องหรือภาชนะ"], gens: [
    (r) => { const e = r.int(4, 16) * 50, n = r.int(6, 18), g = r.int(5, 14) * 25, t = e + n * g; return { q: `กล่องเปล่าหนัก ${e} กรัม ใส่มะม่วง ${n} ผล หนักผลละ ${g} กรัม รวมทั้งกล่องหนักกี่กิโลกรัม`, ans: r3(t / 1000), wrong: [r3((n * g) / 1000), r3(t / 100), r3((t + g) / 1000), r3((e + g) / 1000)], unit: "กิโลกรัม", steps: [`${n} × ${g} = ${f(n * g)} กรัม`, `${f(n * g)} + ${e} = ${f(t)} กรัม`, `${f(t)} ÷ 1,000 = ${f(t / 1000)} กิโลกรัม`] }; },
    (r) => { const g = r.pick([200, 250, 500]), n = r.int(3, 15) * 2, p = r.int(4, 13) * 5, W = (g * n) / 1000; return { q: `ลูกอม ${f(W)} กิโลกรัม แบ่งใส่ถุง ถุงละ ${g} กรัม ขายถุงละ ${p} บาท ขายหมดได้เงินกี่บาท`, ans: n * p, wrong: [n * p + p, r3(W * p), n * p * 10, (n - 1) * p], unit: "บาท", steps: [`${f(W)} × 1,000 = ${f(g * n)} กรัม`, `${f(g * n)} ÷ ${g} = ${n} ถุง`, `${n} × ${p} = ${f(n * p)} บาท`] }; },
  ] },
  { ind: "ค 2.1 ป.6/1", title: "ปริมาตรและความจุ", emoji: "📦", topic: "math-geometry", tips: ["ปริมาตร = กว้าง × ยาว × สูง", "รูปซ้อนกัน แยกเป็นกล่อง ๆ แล้วบวก", "1,000 ลบ.ซม. = 1 ลิตร"], gens: [
    (r) => { const l = r.int(8, 14), l2 = r.int(3, l - 4), w = r.int(3, 6), h1 = r.int(3, 5), h2 = r.int(3, 6), a = l * w * h1, b = l2 * w * h2; return { q: "ก้อนไม้ประกอบจากทรงสี่เหลี่ยมมุมฉาก 2 ก้อนวางซ้อนกันดังภาพ มีปริมาตรทั้งหมดกี่ลูกบาศก์เซนติเมตร", ans: a + b, wrong: [a, l * w * (h1 + h2), l * h1 + l2 * h2, a + b + w * h1], unit: "ลบ.ซม.", steps: [`ก้อนล่าง ${l} × ${w} × ${h1} = ${a} ลบ.ซม.`, `ก้อนบน ${l2} × ${w} × ${h2} = ${b} ลบ.ซม.`, `${a} + ${b} = ${a + b} ลบ.ซม.`], draw: { k: "solid", l, w, h1, l2, h2 } }; },
    (r) => { const [w, l] = r.pick([[20, 50], [25, 40], [40, 50], [40, 25]]), up = r.int(3, 9), h = r.int(8, 20), V = w * l * up; return { q: `ตู้ปลาทรงสี่เหลี่ยมมุมฉาก ก้นตู้กว้าง ${w} ซม. ยาว ${l} ซม. มีน้ำสูง ${h} ซม. เติมน้ำเพิ่มอีก ${f(V / 1000)} ลิตรโดยน้ำไม่ล้น ระดับน้ำจะสูงกี่เซนติเมตร`, ans: h + up, wrong: [up, h + V / 1000 + 1, h, h + up + 2], unit: "เซนติเมตร", steps: [`${f(V / 1000)} × 1,000 = ${f(V)} ลบ.ซม.`, `${f(V)} ÷ (${w} × ${l}) = ${up} ซม. ที่เพิ่มขึ้น`, `${h} + ${up} = ${h + up} ซม.`] }; },
  ] },
  { ind: "ค 2.1 ป.6/2", title: "ความยาวรอบรูปและพื้นที่รูปหลายเหลี่ยม", emoji: "📐", topic: "math-geometry", tips: ["สามเหลี่ยม = ½ × ฐาน × สูง", "คางหมู = ½ × ผลบวกด้านคู่ขนาน × สูง", "รูปแปลก ๆ แบ่งเป็นรูปที่รู้สูตรก่อน"], gens: [
    (r) => { const a = r.int(4, 10) * 2, b = r.int(5, 12), h = r.int(3, 9), x = a * b, y = (a * h) / 2; return { q: "แผ่นป้ายเป็นรูปห้าเหลี่ยม ประกอบด้วยรูปสี่เหลี่ยมผืนผ้าและรูปสามเหลี่ยมดังภาพ มีพื้นที่กี่ตารางเซนติเมตร", ans: x + y, wrong: [x + a * h, x, x + y + a, a * (b + h) + a], unit: "ตร.ซม.", steps: [`สี่เหลี่ยมผืนผ้า ${a} × ${b} = ${x} ตร.ซม.`, `สามเหลี่ยม ${a} × ${h} ÷ 2 = ${y} ตร.ซม.`, `${x} + ${y} = ${x + y} ตร.ซม.`], draw: { k: "house", a, b, h } }; },
    (r) => { const a = r.int(6, 12), b = a + r.int(2, 5) * 2, h = r.int(4, 11), t = ((a + b) * h) / 2; return { q: "ที่ดินรูปสี่เหลี่ยมคางหมูมีขนาดดังภาพ มีพื้นที่กี่ตารางเมตร", ans: t, wrong: [(a + b) * h, a * h, b * h, a + b + h], unit: "ตร.ม.", steps: [`${a} + ${b} = ${a + b} เมตร`, `${a + b} × ${h} ÷ 2 = ${t} ตร.ม.`], draw: { k: "trap", a, b, h } }; },
  ] },
  { ind: "ค 2.1 ป.6/3", title: "ความยาวรอบรูปและพื้นที่วงกลม", emoji: "⭕", topic: "math-geometry", tips: ["รอบวง = 2 × π × รัศมี", "พื้นที่ = π × รัศมี × รัศมี", "ดูให้ดีว่าโจทย์ให้รัศมีหรือเส้นผ่านศูนย์กลาง"], gens: [
    (r) => { const rad = r.pick([7, 14, 21, 28, 35]), n = r.int(2, 6), one = 44 * (rad / 7); return { q: `สระน้ำรูปวงกลมมีเส้นผ่านศูนย์กลาง ${rad * 2} เมตร ดาวเดินรอบขอบสระ ${n} รอบ เป็นระยะทางกี่เมตร (กำหนด π ≈ 22/7)`, ans: one * n, wrong: [one, one * n * 2, one * (n + 1), rad * 2 * n], unit: "เมตร", steps: [`รัศมี ${rad * 2} ÷ 2 = ${rad} เมตร`, `รอบวง 2 × 22 × ${rad} ÷ 7 = ${one} เมตร`, `${one} × ${n} = ${f(one * n)} เมตร`] }; },
    (r) => { const rad = r.pick([7, 14, 21]), sq = 4 * rad * rad, ci = (22 * rad * rad) / 7; return { q: `กระดาษรูปสี่เหลี่ยมจัตุรัสถูกตัดวงกลมที่ใหญ่ที่สุดออกดังภาพ เหลือกระดาษส่วนที่ระบายสีกี่ตารางเซนติเมตร (กำหนด π ≈ 22/7)`, ans: sq - ci, wrong: [ci, sq, sq - ci + 14, sq - 44 * (rad / 7)], unit: "ตร.ซม.", steps: [`จัตุรัส ${rad * 2} × ${rad * 2} = ${f(sq)} ตร.ซม.`, `วงกลม 22 × ${rad} × ${rad} ÷ 7 = ${f(ci)} ตร.ซม.`, `${f(sq)} − ${f(ci)} = ${f(sq - ci)} ตร.ซม.`], draw: { k: "circle", r: rad } }; },
  ] },
  { ind: "ค 2.2 ป.5/2", title: "ชนิดและสมบัติของรูปสี่เหลี่ยม", emoji: "🔷", topic: "math-geometry", tips: ["ดู 3 อย่าง: ด้านเท่ากันไหม มุมฉากไหม ขนานกี่คู่", "ขนมเปียกปูน = ด้านเท่าทุกด้าน แต่มุมไม่ฉาก", "คางหมูขนานคู่เดียว · รูปว่าวด้านติดกันเท่ากัน"], gens: [
    (r) => { const s = r.pick(QUADS); return { q: `รูปสี่เหลี่ยมชนิดใด “${s.clue}”`, ans: s.name, wrong: r.mix(QUADS.filter((x) => x !== s)).map((x) => x.name), unit: "", steps: [`${s.name}: ${s.why}`] }; },
    (r) => { const i = r.int(0, 5), s = QUADS[i]; return { q: "จากภาพ (ขีดเหมือนกัน = ด้านยาวเท่ากัน, หัวลูกศร = ด้านขนานกัน, สี่เหลี่ยมเล็กที่มุม = มุมฉาก) เป็นรูปสี่เหลี่ยมชนิดใด", ans: s.name, wrong: r.mix(QUADS.filter((x) => x !== s)).map((x) => x.name), unit: "", steps: [`${s.name}: ${s.why}`], draw: { k: "quad", shape: i } }; },
  ] },
  { ind: "ค 3.1 ป.5/1", title: "กราฟเส้น", emoji: "📈", topic: "math-data", tips: ["อ่านชื่อกราฟและหน่วยก่อน", "เส้นชันลงมาก = ลดลงมาก", "ลากเส้นจากจุดไปแกนตั้ง แล้วอ่านค่า"], gens: [
    (r) => { let d = lineData(r); const drops = () => d.slice(1).map(([, v], i) => d[i][1] - v); const ok = () => { const x = [...drops()].sort((a, b) => b - a); return x[0] > 0 && x[0] > x[1]; }; while (!ok()) d = lineData(r); const m = Math.max(...drops()), at = drops().indexOf(m), name = (i: number) => `วัน${d[i][0]}ถึงวัน${d[i + 1][0]}`; return { q: "กราฟแสดงจำนวนขนมที่ขายได้ใน 5 วัน ช่วงใดขายได้ลดลงมากที่สุด", ans: name(at), wrong: [0, 1, 2, 3].filter((i) => i !== at).map(name), unit: "", steps: [`วัน${d[at][0]}ขายได้ ${d[at][1]} ชิ้น วัน${d[at + 1][0]}ขายได้ ${d[at + 1][1]} ชิ้น`, `${d[at][1]} − ${d[at + 1][1]} = ${m} ชิ้น ลดลงมากกว่าช่วงอื่น`], draw: { k: "line", unit: "ชิ้น", data: d } }; },
    (r) => { const d = lineData(r), v = d.map((x) => x[1]), hi = Math.max(...v), lo = Math.min(...v); return { q: "กราฟแสดงจำนวนผู้ใช้ห้องสมุดใน 5 วัน วันที่มีคนมากที่สุดกับวันที่มีคนน้อยที่สุดต่างกันกี่คน", ans: hi - lo, wrong: [hi, lo, hi - lo + 10, hi + lo], unit: "คน", steps: [`มากที่สุด ${hi} คน น้อยที่สุด ${lo} คน`, `${hi} − ${lo} = ${hi - lo} คน`], draw: { k: "line", unit: "คน", data: d } }; },
  ] },
  { ind: "ค 3.1 ป.6/1", title: "แผนภูมิรูปวงกลม", emoji: "🥧", topic: "math-data", tips: ["ทั้งวงเท่ากับ 100%", "โจทย์ให้ผลต่างเป็นคน ให้หาผลต่างเป็น % ก่อน", "จำนวน = % × ทั้งหมด ÷ 100"], gens: [
    (r) => { const d = pieData(r), k = r.int(2, 8), [a, b] = [d[0], d[r.int(1, 3)]], p = a[1] - b[1], n = p * k; return { q: `แผนภูมิแสดงสิ่งที่นักเรียนชอบ (เลือกคนละ 1 อย่าง) ถ้ามีคนชอบ${a[0]}มากกว่า${b[0]} ${n} คน มีนักเรียนทั้งหมดกี่คน`, ans: 100 * k, wrong: [a[1] * k, n, 100 * (k + 1), 100 * k - n], unit: "คน", steps: [`${a[1]} − ${b[1]} = ${p}%`, `${n} × 100 ÷ ${p} = ${100 * k} คน`], draw: { k: "pie", data: d } }; },
    (r) => { const d = pieData(r), N = r.int(2, 9) * 100, [a, b] = r.mix(d), t = ((a[1] + b[1]) * N) / 100; return { q: `สำรวจนักเรียน ${N} คน (เลือกคนละ 1 อย่าง) ได้ผลดังแผนภูมิ คนที่ชอบ${a[0]}และคนที่ชอบ${b[0]}รวมกันมีกี่คน`, ans: t, wrong: [(a[1] * N) / 100, N - t, (b[1] * N) / 100, t + 10], unit: "คน", steps: [`${a[1]} + ${b[1]} = ${a[1] + b[1]}%`, `${a[1] + b[1]} × ${N} ÷ 100 = ${t} คน`], draw: { k: "pie", data: d } }; },
  ] },
];

/** เศษส่วน 4 จำนวนที่ค่าไม่ซ้ำกัน ตัวส่วนไม่ซ้ำ ค.ร.น. ไม่เกิน 60 */
function fracs(r: R, whole: number) {
  for (;;) {
    const dens = r.mix([2, 3, 4, 5, 6, 8, 10, 12, 15]).slice(0, 4), L = dens.reduce(lcm);
    if (L > 60) continue;
    const list = dens.map((b) => { let a = r.int(1, b - 1); while (gcd(a, b) > 1) a = r.int(1, b - 1); return { t: `${whole ? `${whole} ` : ""}${a}/${b}`, v: (a * L) / b }; });
    if (new Set(list.map((x) => x.v)).size === 4) return { list, L, asc: [...list].sort((a, b) => a.v - b.v) };
  }
}

// ภาพเล่าลำดับเหตุการณ์ของโจทย์ที่ไม่มีรูปเฉพาะ [ตัวชี้วัด][รูปแบบ] · ห้ามบอกคำตอบ
const ROWS: Record<number, readonly (readonly [string, string])[][]> = {
  0: [[["🧺", "ในวงเล็บ"], ["✖️", "คูณ"], ["➕", "บวก"]], [["🥚", "ไข่ทั้งหมด"], ["💥", "แตก"], ["📦", "จัดใส่แผง"], ["💰", "ขาย"]]],
  1: [[["🍊", "ส้ม"], ["👜", "ถุงผ้า"], ["💵", "จ่ายเงิน"]], [["🧃", "น้ำผลไม้"], ["😋", "ดื่มไป"], ["🥛", "รินใส่แก้ว"]]],
  2: [[["🍕", "ถาด 1"], ["🍕", "ถาด 2"], ["🍕", "ถาด 3"], ["🍕", "ถาด 4"]], [["🧒", "ปูน"], ["👧", "ฟ้า"], ["👦", "ต้น"], ["👩", "มุก"], ["⛰️", "ยอดเขา"]]],
  3: [[["👧", "พี่"], ["🐚", "เปลือกหอย"], ["👦", "น้อง"]], [["🏠", "บ้าน"], ["🗺️", "แผนที่"], ["🏫", "โรงเรียน"]]],
  4: [[["🎒", "กระเป๋า"], ["🏷️", "ลดราคา"], ["🎟️", "คูปอง"], ["💵", "จ่ายเงิน"]], [["👕", "ราคาทุน"], ["📈", "กำไร"], ["💰", "ขายหลายตัว"]]],
  5: [[["🪑", "แถว 1"], ["🪑", "แถว 2"], ["🪑", "แถว 3"], ["❓", "แถวต่อไป"]], [["1️⃣", "ตัวที่ 1"], ["2️⃣", "ตัวที่ 2"], ["3️⃣", "ตัวที่ 3"], ["❓", "ตัวต่อไป"]]],
  6: [[["🔬", "กิจกรรม 1"], ["🍪", "พัก"], ["🧪", "กิจกรรม 2"]], [["🎻", "ซ้อมดนตรี"], ["⏰", "ทุกวัน"], ["📅", "หลายวัน"]]],
  7: [[["🎀", "ริบบิ้น"], ["✂️", "ตัดเป็นเส้น"], ["📏", "ที่เหลือ"]], [["🏃", "วิ่งรอบสนาม"], ["🚶", "เดินต่อ"], ["🏁", "รวมทั้งหมด"]]],
  8: [[["📦", "กล่องเปล่า"], ["🥭", "มะม่วง"], ["⚖️", "ชั่งรวม"]], [["🍬", "ลูกอม"], ["🛍️", "แบ่งใส่ถุง"], ["💰", "ขาย"]]],
  9: [[], [["🐠", "ตู้ปลา"], ["💧", "เติมน้ำ"], ["📏", "น้ำสูงขึ้น"]]],
  11: [[["🏊", "สระวงกลม"], ["👧", "เดินรอบขอบ"], ["🔁", "หลายรอบ"]], []],
  12: [[["📏", "ด้านเท่ากันไหม"], ["📐", "มุมฉากไหม"], ["🛤️", "ขนานกี่คู่"]], []],
};

/** pos = ตำแหน่งคำตอบ 1-4 · "fill" = แบบระบายตัวเลข (จำนวนเต็มไม่เกิน 3 หลัก เหมือนกระดาษคำตอบจริง) */
export function onetItem(unit: number, seed: number, pos: number | "fill", gen = seed % 2): OnetItem {
  const u = ONET_UNITS[unit];
  const r = rng(seed * 100 + unit);
  for (let i = 0; i < 500; i++) {
    const x = u.gens[gen](r);
    const text = (v: number | string) => (typeof v === "number" ? f(v) + (x.unit && ` ${x.unit}`) : v);
    const base = { unit, q: x.q, unitWord: x.unit, steps: x.steps, draw: x.draw ?? { k: "row" as const, at: ROWS[unit][gen] }, answerText: text(x.ans) };
    if (pos === "fill") {
      if (typeof x.ans === "number" && Number.isInteger(x.ans) && x.ans <= 999) return { ...base, answer: String(x.ans) };
      continue;
    }
    const wrong = [...new Set(x.wrong.filter((v) => typeof v === "string" || v > 0).map(text))].filter((t) => t !== base.answerText).slice(0, 3);
    if (wrong.length < 3) continue;
    const choices = r.mix(wrong);
    choices.splice(pos - 1, 0, base.answerText);
    return { ...base, choices, answer: String(pos) };
  }
  throw new Error(`onet ${u.ind} seed ${seed}`);
}

// ลำดับข้อตามผังปี 2569: ค1.1 = 4 ปรนัย + 2 เติม · ค1.2 = 1 · ค2.1 = 4 + 1 · ค2.2 = 1 · ค3.1 = 1 + 1 · ค2.1 มี 6 ตัวชี้วัดแต่ออก 5 ข้อ จึงสลับรูปหลายเหลี่ยมกับวงกลม
const MC = [0, 0, 2, 3, 5, 6, 8, 9, 10, 12, 13];
const FILL = [1, 4, 7, 14];
export const ONET_POINTS = { mc: 6.5, fill: 7.125 };
export function onetExam(set: number): OnetItem[] {
  const pos = rng(set + 7060).mix([1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3]);
  return [
    ...MC.map((u, i) => onetItem(u === 10 && set % 2 ? 11 : u, set + 7060, pos[i], u ? (set + i) % 2 : i)),
    ...FILL.map((u, i) => onetItem(u, set + 7060, "fill", (set + i) % 2)),
  ];
}
/** แบบฝึก 1 ใบ = 4 ข้อ (ปรนัย 2 รูปแบบ + อีก 2 ข้อสลับตัวเลข) */
export function onetDrill(unit: number, round: number): OnetItem[] {
  const out: OnetItem[] = [];
  const id = (q: OnetItem) => q.q + JSON.stringify(q.draw);
  for (let i = 0; i < 4; i++) {
    const make = (extra: number) => onetItem(unit, round * 4 + i + extra, rng(round * 40 + unit * 7 + i).int(1, 4), i % 2);
    let q = make(0);
    for (let k = 1; out.some((x) => id(x) === id(q)); k++) q = make(k * 100_000); // สุ่มได้โจทย์เดิมในใบเดียวกัน → สุ่มใหม่
    out.push(q);
  }
  return out;
}
/** รหัสบทของแบบฝึกนี้ในผลตะลุยโจทย์ · ช่อง "ตัวชี้วัด-ข้อ" เก็บผลล่าสุด ให้หน้าวิเคราะห์นับด้วย */
export const ONET_DRILL = "onet-math";
