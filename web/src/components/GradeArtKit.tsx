import type { CSSProperties, ReactNode } from "react";
import { A, At, Bx, C, Hi, INK, Sun, T } from "@/components/M1Doodle";
import { Em } from "@/components/M1SceneKit";

// ชิ้นส่วนที่ภาพชีท ป.1-6 ใช้ร่วมกัน (GradeArt.tsx, GradeArtBasic.tsx)
export const F = ["#ffe27a", "#b9e3a4", "#a9d6f5", "#ffb9ae", "#d9c5f5"];
export const later = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
export const Pulse = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="m1-glow" style={later(d)}>{children}</g>;
export const Float = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="m1-bob" style={later(d)}>{children}</g>;

/** การ์ดภาพเรียงแถว arrows = มีลูกศรลำดับ */
export const Row = ({ y = 10, items, arrows }: { y?: number; items: [emoji: string, title: string, sub?: string][]; arrows?: boolean }) => {
  const w = 420 / items.length;
  return <>{items.map(([e, a, b], i) => <g key={a + i}>
    <rect x={i * w + (arrows ? 10 : 5)} y={y} width={w - (arrows ? 20 : 10)} height="112" rx="18" fill={F[i % F.length]} stroke={INK} strokeWidth="2.5" />
    <Float d={i * 0.25}><Em x={(i + 0.5) * w} y={y + 50} s={[...e].length > 2 ? 24 : 34}>{e}</Em></Float>
    <T x={(i + 0.5) * w} y={y + 76} s={[...a].length > 15 ? 12 : 14}>{a}</T>{b && <T x={(i + 0.5) * w} y={y + 98} s={13} c="#a3432a">{b}</T>}
    {arrows && i > 0 && <A d={`M${i * w - 9} ${y + 56}H${i * w + 5}`} w={3} />}
  </g>)}</>;
};

/** กล่องคำเรียงเป็นประโยค [คำ, สี] */
export const Words = ({ y, w: words }: { y: number; w: [word: string, color?: string][] }) => {
  const size = words.map(([t]) => Math.max(26, [...t].length * 8.6 + 14));
  const start = (420 - size.reduce((a, b) => a + b + 6, -6)) / 2;
  return <>{words.map(([t, c], i) => { const x = start + size.slice(0, i).reduce((a, b) => a + b + 6, 0); return <Bx key={i} x={x} y={y} w={size[i]} h={32} f={c ?? "#fff"} s={15}>{t}</Bx>; })}</>;
};

/** เส้นเวลา 1 แถวต่อ 1 tense · x: อดีต 0 - ตอนนี้ 50 - อนาคต 100 */
export const Time = ({ rows }: { rows: { name: string; dots?: number[]; bar?: [number, number]; star?: number }[] }) => {
  const X = (p: number) => 150 + p * 2.5;
  const end = 34 + rows.length * 52;
  return <>
    <T x={X(8)} y={20} s={14}>อดีต</T><Hi x={X(50)} y={20} w={64}>ตอนนี้</Hi><T x={X(92)} y={20} s={14}>อนาคต</T>
    <path d={`M${X(50)} 30V${end}`} stroke="#e2574c" strokeWidth="2" strokeDasharray="5 5" />
    {rows.map((r, i) => { const y = 58 + i * 52; return <g key={r.name}>
      <T x={6} y={y + 5} s={13} a="start">{r.name}</T><path d={`M${X(0)} ${y}H${X(100)}`} stroke="#d8c9bb" strokeWidth="4" strokeLinecap="round" />
      {r.bar && <Pulse d={i * 0.3}><path d={`M${X(r.bar[0])} ${y}H${X(r.bar[1])}`} stroke={["#f2a33a", "#3b9bd6", "#5f9f4a", "#a274d6"][i % 4]} strokeWidth="13" strokeLinecap="round" /></Pulse>}
      {r.dots?.map((d, k) => <Float key={d} d={k * 0.2}><C x={X(d)} y={y} r={8} f={F[i % F.length]} /></Float>)}
      {r.star !== undefined && <Float><Em x={X(r.star)} y={y + 9} s={24}>⚡</Em></Float>}
    </g>; })}
  </>;
};
export const Note = ({ y, children }: { y: number; children: ReactNode }) => <T x={210} y={y} s={14} c="#a3432a">{children}</T>;
export const Water = ({ y, h, x = 0, w = 420 }: { y: number; h: number; x?: number; w?: number }) => <rect x={x} y={y} width={w} height={h} fill="#a9d6f5" opacity=".75" />;
export const Mag = ({ x, y, flip }: { x: number; y: number; flip?: boolean }) => <At x={x} y={y}><rect x="-42" y="-15" width="42" height="30" fill={flip ? "#a9d6f5" : "#ff9c8f"} stroke={INK} strokeWidth="2.5" /><rect x="0" y="-15" width="42" height="30" fill={flip ? "#ff9c8f" : "#a9d6f5"} stroke={INK} strokeWidth="2.5" /><T x={-21} y={6}>{flip ? "S" : "N"}</T><T x={21} y={6}>{flip ? "N" : "S"}</T></At>;
export const Shore = ({ x, night }: { x: number; night?: boolean }) => {
  const d = night ? "M60 104Q62 60 104 60Q148 60 148 96" : "M150 104Q148 60 104 60Q62 60 60 96";
  return <At x={x} y={0}>
    <rect x="4" y="6" width="198" height="150" rx="16" fill={night ? "#3b4778" : "#dff1fd"} />
    <path d="M4 124H104V156H20Q4 156 4 140Z" fill="#f3d18f" /><path d="M104 124H202V140Q202 156 186 156H104Z" fill="#5fa8db" />
    <At x={34} y={58} k={0.62}>{night ? <C x={0} y={0} r={18} f="#fff3b0" /> : <Sun />}</At><Em x={34} y={124} s={26}>🏠</Em><Em x={176} y={132} s={24}>⛵</Em>
    <Pulse><A d={d} c={night ? "#ffe27a" : "#e8743b"} /><A d={night ? "M50 112H146" : "M158 112H62"} c={night ? "#a9d6f5" : "#3b9bd6"} /></Pulse>
    <T x={104} y={26} s={15} c={night ? "#fff" : INK}>{night ? "กลางคืน: ลมบก" : "กลางวัน: ลมทะเล"}</T>
  </At>;
};
