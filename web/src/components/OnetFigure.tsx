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
      const w = 400 / d.at.length;
      return [100, d.at.map(([e, n], i) => <g key={i}><rect x={i * w + 5} y="6" width={w - 10} height="88" rx="14" fill={c("#fff7e6")} stroke={INK} strokeWidth="2" /><text x={(i + 0.5) * w} y="52" fontSize="34" textAnchor="middle">{e}</text><T x={(i + 0.5) * w} y={82} size={d.at.length > 4 ? 13 : 15}>{n}</T></g>), d.at.map((x) => x[1]).join(" · ")];
    }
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
    case "quad":
      return [180, <Quad key="q" shape={d.shape} fill={c("#ddd6fe")} />, "รูปสี่เหลี่ยมที่มีเครื่องหมายบอกด้านเท่า มุมฉาก หรือด้านขนาน"];
    case "line": {
      const X = (i: number) => 78 + i * 72, Y = (v: number) => 210 - v * 1.8;
      return [250, <>
        {Array.from({ length: 11 }, (_, i) => <g key={i}><path d={`M50 ${Y(i * 10)}H384`} stroke="#cbd5e1" strokeWidth="1" />{i % 2 === 0 && <T x={44} y={Y(i * 10) + 5} size={13} anchor="end">{i * 10}</T>}</g>)}
        <path d="M50 24V210H384" fill="none" stroke={INK} strokeWidth="3" /><T x={50} y={16} size={14}>{d.unit}</T>
        <polyline points={pts(d.data.map(([, v], i) => [X(i), Y(v)]))} fill="none" stroke={line ? INK : "#0369a1"} strokeWidth="4" strokeLinejoin="round" />
        {d.data.map(([n, v], i) => <g key={n}><path d={`M${X(i)} ${Y(v)}V210`} stroke="#94a3b8" strokeDasharray="3 4" /><circle cx={X(i)} cy={Y(v)} r="6" fill={line ? "#fff" : "#f97316"} stroke={INK} strokeWidth="2.5" /><T x={X(i)} y={232} size={14}>{n}</T></g>)}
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
