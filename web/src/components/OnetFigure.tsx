import type { ReactNode } from "react";
import { type OnetDraw } from "@/lib/onet-math";

// ภาพประกอบโจทย์แนว O-NET วาดจากตัวเลขในโจทย์ · line = ลายเส้นขาวดำสำหรับพิมพ์ให้เด็กระบายสี
const INK = "#1f2937";
const T = ({ x, y, children, size = 17, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end" }) => <text x={x} y={y} fontSize={size} fontWeight="700" fill={INK} textAnchor={anchor} stroke="#fff" strokeWidth="4" paintOrder="stroke">{children}</text>;
const pts = (p: number[][]) => p.map((x) => x.map((n) => n.toFixed(1)).join(",")).join(" ");

// มุมเรียงตามเข็มนาฬิกา · marks = จำนวนขีดบนด้านที่ 1-4 · right = มุมฉาก · par = ด้านที่ใส่หัวลูกศร
const SHAPES: { p: number[][]; marks: number[]; right?: boolean; par?: boolean }[] = [
  { p: [[140, 30], [260, 30], [260, 150], [140, 150]], marks: [1, 1, 1, 1], right: true },
  { p: [[90, 40], [310, 40], [310, 150], [90, 150]], marks: [2, 1, 2, 1], right: true },
  { p: [[200, 25], [310, 90], [200, 155], [90, 90]], marks: [1, 1, 1, 1] },
  { p: [[140, 40], [330, 40], [260, 150], [70, 150]], marks: [2, 1, 2, 1] },
  { p: [[150, 40], [250, 40], [320, 150], [80, 150]], marks: [0, 0, 0, 0], par: true },
  { p: [[200, 15], [265, 65], [200, 165], [135, 65]], marks: [1, 2, 2, 1] },
];

function Quad({ shape, fill }: { shape: number; fill: string }) {
  const { p, marks, right, par } = SHAPES[shape];
  return <>
    <polygon points={pts(p)} fill={fill} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {right && p.map(([x, y], i) => { const a = p[(i + 1) % 4], b = p[(i + 3) % 4], u = (q: number[]) => { const d = Math.hypot(q[0] - x, q[1] - y); return [((q[0] - x) / d) * 14, ((q[1] - y) / d) * 14]; }; const [m, n] = [u(a), u(b)]; return <polyline key={i} points={pts([[x + m[0], y + m[1]], [x + m[0] + n[0], y + m[1] + n[1]], [x + n[0], y + n[1]]])} fill="none" stroke={INK} strokeWidth="2" />; })}
    {p.map((a, i) => { const b = p[(i + 1) % 4], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return Array.from({ length: marks[i] }, (_, k) => { const o = (k - (marks[i] - 1) / 2) * 7, m = [c[0] + u[0] * o, c[1] + u[1] * o]; return <line key={`${i}${k}`} x1={m[0] - u[1] * 8} y1={m[1] + u[0] * 8} x2={m[0] + u[1] * 8} y2={m[1] - u[0] * 8} stroke={INK} strokeWidth="3" />; }); })}
    {par && [40, 150].map((y) => <path key={y} d={`M194 ${y - 8}L206 ${y}L194 ${y + 8}`} fill="none" stroke={INK} strokeWidth="3" />)}
  </>;
}

function Box({ x, y, w, h, d, c }: { x: number; y: number; w: number; h: number; d: number; c: [string, string, string] }) {
  const s = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" } as const;
  return <g {...s}><rect x={x} y={y} width={w} height={h} fill={c[0]} /><polygon points={pts([[x, y], [x + d, y - d * 0.6], [x + w + d, y - d * 0.6], [x + w, y]])} fill={c[1]} /><polygon points={pts([[x + w, y], [x + w + d, y - d * 0.6], [x + w + d, y + h - d * 0.6], [x + w, y + h]])} fill={c[2]} /></g>;
}

function art(d: OnetDraw, line: boolean): [height: number, node: ReactNode, alt: string] {
  const c = (x: string) => (line ? "#fff" : x);
  switch (d.k) {
    case "row": {
      // ป้ายยาวย่อให้พอดีช่อง (ไม่นับสระบน-ล่างและวรรณยุกต์)
      const fit = (s: string, room: number, max: number) => Math.min(max, room / (s.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, "").length * 0.62));
      const alt = d.at.map((x) => x[1]).join(" · ");
      if (d.at.length === 4) return [136, d.at.map(([e, n], i) => { const x = (i % 2) * 200, y = i < 2 ? 0 : 68; return <g key={i}><rect x={x + 5} y={y + 4} width="190" height="60" rx="14" fill={c("#fff7e6")} stroke={INK} strokeWidth="2" /><text x={x + 34} y={y + 46} fontSize="34" textAnchor="middle">{e}</text><T x={x + 60} y={y + 42} size={fit(n, 130, 22)} anchor="start">{n}</T></g>; }), alt];
      const w = 400 / d.at.length;
      return [100, d.at.map(([e, n], i) => <g key={i}><rect x={i * w + 5} y="6" width={w - 10} height="88" rx="14" fill={c("#fff7e6")} stroke={INK} strokeWidth="2" /><text x={(i + 0.5) * w} y="52" fontSize="34" textAnchor="middle">{e}</text><T x={(i + 0.5) * w} y={82} size={fit(n, w - 16, 20)}>{n}</T></g>), alt];
    }
    case "chain": {
      const w = 400 / d.at.length;
      return [92, d.at.map(([e, n], i) => <g key={i}><text x={(i + 0.5) * w} y="46" fontSize="36" textAnchor="middle">{e}</text><T x={(i + 0.5) * w} y={80} size={20}>{n}</T>{i > 0 && <path d={`M${i * w - 13} 36h24m-8-7l8 7l-8 7`} fill="none" stroke={INK} strokeWidth="3" />}</g>), d.at.map((x) => x[1]).join(" → ")];
    }
    case "table": {
      const n = d.rows[0].length, w = 380 / n;
      return [d.rows.length * 40 + 8, d.rows.map((r, y) => r.map((x, i) => <g key={`${y}${i}`}><rect x={10 + i * w} y={4 + y * 40} width={w} height="40" fill={y ? "#fff" : c("#fde68a")} stroke={INK} strokeWidth="1.5" /><T x={10 + (i + 0.5) * w} y={31 + y * 40} size={21}>{x}</T></g>)), "ตาราง " + d.rows.map((r) => r.join(" ")).join(" / ")];
    }
    case "bars": {
      const top = Math.max(...d.data.map((x) => x[1])), w = 360 / d.data.length;
      return [226, <>{d.data.map(([n, v], i) => { const h = (v / top) * 130, x = 20 + (i + 0.5) * w; return <g key={n}><rect x={x - 26} y={192 - h} width="52" height={h} fill={c(["#fca5a5", "#fde68a", "#bae6fd", "#bbf7d0"][i % 4])} stroke={INK} strokeWidth="2.5" /><T x={x} y={186 - h} size={20}>{v}</T><T x={x} y={215} size={20}>{n}</T></g>; })}<path d="M20 192H380" stroke={INK} strokeWidth="3" /><T x={20} y={17} size={17} anchor="start">({d.unit})</T></>, `กราฟแท่ง หน่วยเป็น${d.unit} ${d.data.map(([n, v]) => `${n} ${v}`).join(", ")}`];
    }
    case "force": {
      const side = (list: number[], s: 1 | -1) => list.map((v, i) => { const y = 70 + (i - (list.length - 1) / 2) * 42, len = 40 + v * 1.6; return <g key={`${s}${v}`}><path d={`M${200 + s * 45} ${y}h${s * len}m${-s * 12} -9l${s * 12} 9l${-s * 12} 9`} fill="none" stroke={line ? INK : s > 0 ? "#dc2626" : "#0369a1"} strokeWidth="5" /><T x={200 + s * (50 + len / 2)} y={y - 8} size={18}>{v} นิวตัน</T></g>; });
      return [134, <><path d="M10 116H390" stroke={INK} strokeWidth="3" /><rect x="155" y="26" width="90" height="90" rx="6" fill={c("#fed7aa")} stroke={INK} strokeWidth="3" /><T x={200} y={78} size={22}>กล่อง</T>{side(d.left, -1)}{side(d.right, 1)}</>, `กล่องถูกดึงไปทางซ้าย ${d.left.join(" และ ")} นิวตัน ไปทางขวา ${d.right.join(" และ ")} นิวตัน`];
    }
    case "circuit": {
      const bulb = (x: number, y: number, n: string) => <g key={n}><circle cx={x} cy={y} r="19" fill={c("#fef08a")} stroke={INK} strokeWidth="3" /><T x={x} y={y + 6}>{n}</T></g>;
      return [180, <><path d={d.parallel ? "M80 150V40H320V150H80M80 95H320" : "M80 150V40H320V150H80"} fill="none" stroke={INK} strokeWidth="3" />{d.parallel ? [bulb(200, 40, "X"), bulb(200, 95, "Y")] : [bulb(145, 40, "X"), bulb(255, 40, "Y")]}<rect x="165" y="137" width="70" height="26" rx="4" fill={c("#86efac")} stroke={INK} strokeWidth="3" /><T x={200} y={156} size={15}>− ถ่าน +</T></>, d.parallel ? "ถ่านต่อกับหลอด X และหลอด Y แยกทางเดินกัน" : "ถ่าน หลอด X และหลอด Y ต่อกันเป็นทางเดินเดียว"];
    }
    case "layers":
      return [d.at.length * 48 + 12, <>{d.at.map((n, i) => <g key={n}><rect x="60" y={6 + i * 48} width="280" height="48" fill={c(["#a3e635", "#fcd34d", "#d6b48a", "#cbd5e1"][i % 4])} stroke={INK} strokeWidth="2.5" /><T x={200} y={37 + i * 48} size={22}>{n}</T></g>)}</>, "ชั้นหินจากบนลงล่าง " + d.at.join(", ")];
    case "solid": {
      const s = Math.min(210 / d.l, 125 / (d.h1 + d.h2)), z = d.w * s * 0.55, x = 200 - (d.l * s + z) / 2, y2 = z * 0.6 + 26, y1 = y2 + d.h2 * s, b = y1 + d.h1 * s;
      return [b + 30, <>
        <Box x={x} y={y1} w={d.l * s} h={d.h1 * s} d={z} c={[c("#fde68a"), c("#fef3c7"), c("#fbbf24")]} />
        <Box x={x} y={y2} w={d.l2 * s} h={d.h2 * s} d={z} c={[c("#a7f3d0"), c("#d1fae5"), c("#6ee7b7")]} />
        <T x={x + (d.l * s) / 2} y={b + 20}>{d.l} ซม.</T><T x={x + d.l * s + z / 2 + 10} y={b - z * 0.3 + 14} anchor="start">{d.w} ซม.</T><T x={x + d.l * s + z + 8} y={(y1 + b) / 2 - z * 0.6 + 6} anchor="start">{d.h1} ซม.</T>
        <T x={x + (d.l2 * s) / 2 + z} y={y2 - z * 0.6 - 8}>{d.l2} ซม.</T><T x={x - 8} y={(y1 + y2) / 2 + 6} anchor="end">{d.h2} ซม.</T>
      </>, `กล่องสองใบซ้อนกัน ใบล่างยาว ${d.l} กว้าง ${d.w} สูง ${d.h1} ซม. ใบบนยาว ${d.l2} กว้าง ${d.w} สูง ${d.h2} ซม.`];
    }
    case "house": {
      const s = Math.min(200 / d.a, 150 / (d.b + d.h)), x = 200 - (d.a * s) / 2, y = 14 + d.h * s, b = y + d.b * s;
      return [b + 30, <><rect x={x} y={y} width={d.a * s} height={d.b * s} fill={c("#bae6fd")} stroke={INK} strokeWidth="3" /><polygon points={pts([[x, y], [200, 14], [x + d.a * s, y]])} fill={c("#fecaca")} stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d={`M200 14V${y}M200 ${y - 10}h10v10`} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 4" /><T x={200} y={b + 21}>{d.a} ซม.</T><T x={x + d.a * s + 8} y={(y + b) / 2 + 6} anchor="start">{d.b} ซม.</T><path d={`M206 ${14 + (y - 14) * 0.6}L${x + d.a * s + 6} 28`} stroke={INK} strokeWidth="1.5" /><T x={x + d.a * s + 10} y={33} anchor="start">สูง {d.h} ซม.</T></>, `สี่เหลี่ยมผืนผ้ากว้าง ${d.b} ยาว ${d.a} ซม. มีสามเหลี่ยมสูง ${d.h} ซม. อยู่ด้านบน`];
    }
    case "trap": {
      const s = Math.min(240 / d.b, 130 / d.h), x = 200 - (d.b * s) / 2, o = ((d.b - d.a) * s) / 2, y = 30, b = y + d.h * s;
      return [b + 30, <><polygon points={pts([[x + o, y], [x + o + d.a * s, y], [x + d.b * s, b], [x, b]])} fill={c("#bbf7d0")} stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d={`M${x + o} ${y}V${b}M${x + o} ${b - 10}h10v10`} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 4" /><T x={200} y={21}>{d.a} ม.</T><T x={200} y={b + 21}>{d.b} ม.</T><T x={x + o + 14} y={(y + b) / 2 + 6} anchor="start">{d.h} ม.</T></>, `สี่เหลี่ยมคางหมู ด้านคู่ขนานยาว ${d.a} และ ${d.b} เมตร สูง ${d.h} เมตร`];
    }
    case "circle":
      return [190, <><rect x="125" y="10" width="150" height="150" fill={line ? "#d4d4d4" : "#fbcfe8"} stroke={INK} strokeWidth="3" /><circle cx="200" cy="85" r="75" fill="#fff" stroke={INK} strokeWidth="3" /><T x={200} y={182}>{d.r * 2} ซม.</T></>, `สี่เหลี่ยมจัตุรัสด้านละ ${d.r * 2} ซม. มีวงกลมใหญ่ที่สุดอยู่ข้างใน ส่วนที่ระบายสีคือนอกวงกลม`];
    case "field": {
      const s = 200 / d.l, h = d.w * s, y = 14;
      return [h + 46, <><path d={`M60 ${y}H260A${h / 2} ${h / 2} 0 0 1 260 ${y + h}H60Z`} fill={c("#bbf7d0")} stroke={INK} strokeWidth="3" /><path d={`M260 ${y}V${y + h}`} stroke={INK} strokeWidth="2" strokeDasharray="5 4" /><T x={160} y={y + h + 24}>{d.l} ม.</T><T x={52} y={y + h / 2 + 6} anchor="end">{d.w} ม.</T></>, `สนามสี่เหลี่ยมผืนผ้ากว้าง ${d.w} เมตร ยาว ${d.l} เมตร มีครึ่งวงกลมต่อออกไปทางขวา`];
    }
    case "tri":
      return [186, <><polygon points="90,152 310,152 230,16" fill={c("#fde68a")} stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M230 16V152M230 142h-10v10" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 4" /><T x={242} y={100} anchor="start">?</T><T x={166} y={140} size={17}>{d.area} ตร.ซม.</T><T x={200} y={176}>{d.base} ซม.</T></>, `สามเหลี่ยมฐาน ${d.base} ซม. พื้นที่ ${d.area} ตร.ซม. ไม่ทราบความสูง`];
    case "quad":
      return [180, <Quad key="q" shape={d.shape} fill={c("#ddd6fe")} />, "รูปสี่เหลี่ยมที่มีเครื่องหมายบอกด้านเท่า มุมฉาก หรือด้านขนาน"];
    case "line": {
      const X = (i: number) => 78 + i * 72, Y = (v: number) => 210 - v * 1.8;
      return [250, <>
        {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={`M50 ${Y(i * 10)}H384`} stroke="#cbd5e1" strokeWidth="1" />{i % 2 === 0 && <T x={44} y={Y(i * 10) + 5} size={15} anchor="end">{i * 10}</T>}</g>)}
        <path d="M50 24V210H384" fill="none" stroke={INK} strokeWidth="3" /><T x={50} y={16} size={14}>{d.unit}</T>
        <polyline points={pts(d.data.map(([, v], i) => [X(i), Y(v)]))} fill="none" stroke={line ? INK : "#0369a1"} strokeWidth="4" strokeLinejoin="round" />
        {d.data.map(([n, v], i) => <g key={n}><path d={`M${X(i)} ${Y(v)}V210`} stroke="#94a3b8" strokeDasharray="3 4" /><circle cx={X(i)} cy={Y(v)} r="6" fill={line ? "#fff" : "#f97316"} stroke={INK} strokeWidth="2.5" /><T x={X(i)} y={233} size={17}>{n}</T></g>)}
      </>, `กราฟเส้น หน่วยเป็น${d.unit} ${d.data.map(([n, v]) => `${n} ${v}`).join(", ")}`];
    }
    case "pie": {
      const at = (p: number, r: number) => [200 + r * Math.sin((p / 50) * Math.PI), 122 - r * Math.cos((p / 50) * Math.PI)];
      const from = d.data.map((_, i) => d.data.slice(0, i).reduce((n, x) => n + x[1], 0));
      return [226, d.data.map(([n, v], i) => { const [a, b, m] = [at(from[i], 95), at(from[i] + v, 95), at(from[i] + v / 2, v < 15 ? 104 : 60)]; return <g key={n}><path d={`M200 122L${a.map((z) => z.toFixed(1)).join(" ")}A95 95 0 ${v > 50 ? 1 : 0} 1 ${b.map((z) => z.toFixed(1)).join(" ")}Z`} fill={c(["#fca5a5", "#fde68a", "#bae6fd", "#bbf7d0"][i])} stroke={INK} strokeWidth="2.5" />{v < 15 ? <T x={m[0]} y={m[1]} size={14} anchor="end">{n} {v}%</T> : <><T x={m[0]} y={m[1]} size={14}>{n}</T><T x={m[0]} y={m[1] + 17} size={14}>{v}%</T></>}</g>; }), `แผนภูมิวงกลม ${d.data.map(([n, v]) => `${n} ${v}%`).join(", ")}`];
    }
  }
}

export function OnetFigure({ draw, line = false, className = "my-3 max-w-md" }: { draw: OnetDraw; line?: boolean; className?: string }) {
  const [h, node, alt] = art(draw, line);
  return <svg viewBox={`0 0 400 ${Math.ceil(h)}`} role="img" aria-label={alt} className={"mx-auto block w-full " + className}>{node}</svg>;
}
