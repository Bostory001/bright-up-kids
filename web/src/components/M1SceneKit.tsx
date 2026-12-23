import type { ReactNode } from "react";
import { At, C, INK, P, T } from "@/components/M1Doodle";

// ชิ้นส่วนภาพเคลื่อนไหวที่ทุกบทใช้ร่วมกัน · วาดเอง · ขยับด้วย CSS ตามเลขจังหวะ s
export const On = ({ s, at, to = 9, children }: { s: number; at: number; to?: number; children: ReactNode }) => (s >= at && s <= to ? <g className="m1-in">{children}</g> : null);
/** เลื่อน/หมุน/ย่อไปหาค่าใหม่อย่างนุ่มเมื่อจังหวะเปลี่ยน */
export const Mv = ({ x, y, k = 1, r = 0, o = 1, children }: { x: number; y: number; k?: number; r?: number; o?: number; children: ReactNode }) => <g className="m1-mv" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${k})`, opacity: o }}>{children}</g>;
export const Bob = ({ children }: { children: ReactNode }) => <g className="m1-bob">{children}</g>;
/** แถบป้ายล่าง จังหวะปัจจุบันสว่าง */
export const Chips = ({ s, y, labels, f }: { s: number; y: number; labels: string[]; f: string[] }) => <>{labels.map((l, i) => { const w = 396 / labels.length; return <g key={l} className="m1-mv" style={{ opacity: s >= i ? 1 : 0.28 }}><rect x={12 + i * w + 4} y={y} width={w - 8} height="34" rx="12" fill={f[i]} stroke={s === i ? "#e2574c" : INK} strokeWidth={s === i ? 4.5 : 2} /><T x={12 + i * w + w / 2} y={y + 23} s={16}>{l}</T></g>; })}</>;
export const PAL = ["#ffb9ae", "#ffe27a", "#b9e3a4", "#a9d6f5"];

export const Kid = ({ f, sad, hair = "#5b3a29" }: { f: string; sad?: boolean; hair?: string }) => <><P d="M-17 40V8Q-17 -5 0 -5Q17 -5 17 8V40Z" f={f} /><C x={0} y={-22} r={18} f="#ffe0c2" /><P d="M-18 -23Q-18 -43 0 -43Q18 -43 18 -23Q8 -33 -18 -23Z" f={hair} /><C x={-6} y={-20} r={1.8} f={INK} /><C x={6} y={-20} r={1.8} f={INK} /><P d={sad ? "M-6 -9Q0 -15 6 -9" : "M-6 -13Q0 -7 6 -13"} w={2} /></>;
export const Bag = () => <><P d="M-9 -8Q-9 -20 0 -20Q9 -20 9 -8" /><rect x="-16" y="-9" width="32" height="24" rx="6" fill="#ff9fc0" stroke={INK} strokeWidth="2.5" /><C x={0} y={2} r={3} f="#ffe27a" w={1.5} /></>;
export const Thief = () => <><Kid f="#7d8597" hair="#3c4457" /><P d="M-18 -21H18" c="#3c4457" w={8} /><C x={-6} y={-21} r={2.4} f="#fff" w={0} /><C x={6} y={-21} r={2.4} f="#fff" w={0} /></>;
export const Lotus = ({ f = "#ffb3cf" }: { f?: string }) => <><P d="M0 8Q-24 8 -25 -9Q-12 -8 0 8Q12 -8 25 -9Q24 8 0 8Z" f={f} /><P d="M0 8Q-15 -7 0 -23Q15 -7 0 8Z" f={f} /></>;
export const Wheel = ({ r = 18 }: { r?: number }) => <><C x={0} y={0} r={r} f="#ffe27a" w={3.5} />{[0, 45, 90, 135].map((a) => <path key={a} d={`M${-r} 0H${r}`} transform={`rotate(${a})`} stroke={INK} strokeWidth="2.2" />)}<C x={0} y={0} r={4} f="#fff" /></>;
export const Paper = ({ f = "#fff" }: { f?: string }) => <><P d="M-14 -18H8L14 -11V18H-14Z" f={f} /><P d="M-8 -7H7M-8 1H8M-8 9H4" w={2} /></>;
export const Bang = () => <><C x={0} y={0} r={13} f="#e2574c" w={0} /><P d="M-5 -5L5 5M5 -5L-5 5" c="#fff" w={4} /></>;
export const Tick = () => <><C x={0} y={0} r={13} f="#3f9b56" w={0} /><P d="M-6 0L-1 5L7 -5" c="#fff" w={4} /></>;
export const Hall = ({ f, children }: { f: string; children: ReactNode }) => <><P d="M-46 -24L0 -52L46 -24Z" f={f} /><rect x="-40" y="-24" width="80" height="54" fill="#fffdf5" stroke={INK} strokeWidth="2.5" /><P d="M-28 -18V26M28 -18V26" c={f} w={8} /><rect x="-48" y="30" width="96" height="8" rx="2" fill={f} stroke={INK} strokeWidth="2.5" />{children}</>;
export const Em = ({ x, y, s = 30, children }: { x: number; y: number; s?: number; children: string }) => <text x={x} y={y} fontSize={s} textAnchor="middle">{children}</text>;
/** การ์ด 4 ใบ เปิดทีละจังหวะ */
export const Cards = ({ s, items }: { s: number; items: [emoji: string, title: string, sub: string][] }) => <>{items.map(([e, a, b], i) => <Mv key={a} x={i % 2 ? 312 : 104} y={i < 2 ? 10 : 142} o={s >= i ? 1 : 0.22}><rect x="-96" y="0" width="192" height="120" rx="20" fill={PAL[i]} stroke={s === i ? "#e2574c" : INK} strokeWidth={s === i ? 5 : 2.5} /><g className={s === i ? "m1-bob" : undefined}><Em x={0} y={50} s={38}>{e}</Em></g><T x={0} y={82} s={19}>{a}</T><T x={0} y={105} s={13} c="#c2563a">{b}</T></Mv>)}</>;
/** วงกลม 3 วง เปิดทีละจังหวะ แล้วเน้นวงคำตอบในจังหวะสุดท้าย */
export const Trio = ({ s, items, star }: { s: number; items: [emoji: string, title: string, sub: string, eg: string][]; star: number }) => <>{items.map(([e, a, b, eg], i) => { const hot = s === 3 ? i === star : s === i; return <g key={a}><Mv x={76 + i * 134} y={70} k={hot ? 1.12 : 1} o={s >= i ? 1 : 0.25}><C x={0} y={0} r={48} f={PAL[i]} w={3} /><g className={hot ? "m1-bob" : undefined}><Em x={0} y={16} s={44}>{e}</Em></g></Mv><T x={76 + i * 134} y={148} s={18}>{a}</T><T x={76 + i * 134} y={169} s={13} c="#c2563a">{b}</T><On s={s} at={i}><rect x={14 + i * 134} y="182" width="124" height="70" rx="14" fill="#fff" stroke={s === 3 && i === star ? "#3f9b56" : INK} strokeWidth={s === 3 && i === star ? 4.5 : 2} /><T x={76 + i * 134} y={i === star ? 210 : 222} s={13}>{eg}</T></On>{i === star && <On s={s} at={3}><At x={76 + i * 134} y={232}><Tick /></At></On>}</g>; })}</>;
