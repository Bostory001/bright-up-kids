import type { ReactNode } from "react";
import { M1_FIGURES, type M1FigureKey } from "@/lib/m1-figures";

// ภาพประกอบโจทย์ วาดเองทั้งหมด (viewBox กว้าง 400) · คำบรรยายภาพอยู่ใน lib/m1-figures.ts
const T = ({ x, y, children, size = 16, fill = "#1f2937", anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end" }) => <text x={x} y={y} fontSize={size} fontWeight="700" fill={fill} textAnchor={anchor}>{children}</text>;
const Arrow = ({ d, color = "#0369a1", w = 3 }: { d: string; color?: string; w?: number }) => <path d={d} fill="none" stroke={color} strokeWidth={w} markerEnd="url(#m1-arrow)" />;
const Line = ({ d, color = "#1f2937", w = 3 }: { d: string; color?: string; w?: number }) => <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Tag = ({ x, y, e, name }: { x: number; y: number; e: string; name: string }) => <g><rect x={x - 36} y={y - 26} width="72" height="56" rx="12" fill="#fff" stroke="#cbd5e1" strokeWidth="2" /><text x={x} y={y} fontSize="22" textAnchor="middle">{e}</text><T x={x} y={y + 22} size={15}>{name}</T></g>;
const Bulb = ({ x, y, name }: { x: number; y: number; name: string }) => <g><circle cx={x} cy={y} r="17" fill="#fde047" stroke="#1f2937" strokeWidth="3" /><Line d={`M${x - 11} ${y - 11}L${x + 11} ${y + 11}M${x + 11} ${y - 11}L${x - 11} ${y + 11}`} w={2} /><T x={x} y={y - 24}>{name}</T></g>;
const Cell = ({ x, y }: { x: number; y: number }) => <g><rect x={x - 12} y={y - 16} width="24" height="32" fill="#f0f9ff" /><Line d={`M${x - 7} ${y - 16}V${y + 16}`} /><Line d={`M${x + 7} ${y - 8}V${y + 8}`} w={6} /></g>;

const ART: Record<M1FigureKey, [height: number, art: ReactNode]> = {
  "food-web": [250, <>
    <Arrow d="M80 128L106 74" /><Arrow d="M80 152L106 196" /><Arrow d="M184 54H210" /><Arrow d="M252 88V108" /><Arrow d="M184 198L211 168" /><Arrow d="M184 216C280 236 342 224 354 176" /><Arrow d="M288 140H314" />
    <Tag x={44} y={140} e="🌾" name="ข้าว" /><Tag x={148} y={54} e="🦗" name="ตั๊กแตน" /><Tag x={252} y={56} e="🐸" name="กบ" /><Tag x={148} y={210} e="🐭" name="หนู" /><Tag x={252} y={140} e="🐍" name="งู" /><Tag x={356} y={140} e="🦅" name="เหยี่ยว" />
  </>],
  pots: [210, <>{["ก", "ข", "ค"].map((n, i) => { const x = 68 + i * 132; return <g key={n}>
    {i === 1 && <rect x={x - 52} y="30" width="104" height="122" rx="6" fill="#475569" />}
    <Line d={`M${x} 118V76`} color="#16a34a" w={5} /><ellipse cx={x - 13} cy="80" rx="14" ry="8" fill="#22c55e" /><ellipse cx={x + 13} cy="68" rx="14" ry="8" fill="#22c55e" />
    <path d={`M${x - 26} 112H${x + 26}L${x + 18} 148H${x - 18}Z`} fill="#c2703d" />
    <text x={x - 38} y="26" fontSize="22" textAnchor="middle">{i === 1 ? "" : "☀️"}</text>
    <T x={x} y={174} size={18}>กระถาง {n}</T><T x={x} y={197} size={14} fill="#475569">{["มีแสง · รดน้ำ", "กล่องทึบ · รดน้ำ", "มีแสง · ไม่รดน้ำ"][i]}</T>
  </g>; })}</>],
  "heat-graph": [260, <>
    <Line d="M62 20V220H385" /><Line d="M62 170H385M62 60H385" color="#cbd5e1" w={2} />
    <T x={54} y={65} size={14} anchor="end">100</T><T x={54} y={175} size={14} anchor="end">0</T><T x={54} y={206} size={14} anchor="end">−20</T><T x={66} y={14} size={13} anchor="start">อุณหภูมิ (°C)</T><T x={385} y={244} size={13} anchor="end">เวลา (นาที)</T>
    <Line d="M72 200L112 170H182L282 60H365" color="#dc2626" w={5} />
    {([["A", 72, 200, 84, 214], ["B", 112, 170, 108, 158], ["C", 182, 170, 192, 190], ["D", 282, 60, 276, 46], ["E", 365, 60, 365, 46]] as const).map(([n, x, y, tx, ty]) => <g key={n}><circle cx={x} cy={y} r="6" fill="#dc2626" /><T x={tx} y={ty}>{n}</T></g>)}
  </>],
  cylinder: [250, <>{[50, 65].map((v, i) => { const x = 115 + i * 170, y = 200 - v * 2; return <g key={v}>
    <rect x={x - 32} y={y} width="64" height={200 - y} fill="#7dd3fc" /><Line d={`M${x - 32} 30V200H${x + 32}V30`} />
    {[10, 20, 30, 40, 50, 60, 70, 80].map((m) => <g key={m}><Line d={`M${x - 32} ${200 - m * 2}h${m % 20 ? 10 : 18}`} w={2} />{m % 20 === 0 && <T x={x - 40} y={205 - m * 2} size={13} anchor="end">{m}</T>}</g>)}
    {i === 1 && <ellipse cx={x + 4} cy="184" rx="22" ry="14" fill="#78716c" />}<Line d={`M${x + 34} ${y}H${x + 46}`} color="#dc2626" /><T x={x + 50} y={y + 5} size={15} fill="#b91c1c" anchor="start">{v}</T>
    <T x={x} y={228} size={15}>{i ? "หลังใส่ก้อนหิน" : "ก่อนใส่ก้อนหิน"}</T>
  </g>; })}<T x={200} y={248} size={12} fill="#475569">หน่วย: ลูกบาศก์เซนติเมตร</T></>],
  forces: [150, <>
    <Line d="M20 126H380" color="#78716c" w={5} /><rect x="150" y="46" width="100" height="78" rx="8" fill="#fbbf24" stroke="#92400e" strokeWidth="3" /><T x={200} y={92}>กล่อง</T>
    <Arrow d="M148 84H44" w={5} /><T x={92} y={70}>25 N</T><Arrow d="M252 66H344" w={5} /><T x={298} y={52}>18 N</T><Arrow d="M252 104H300" w={5} /><T x={328} y={110}>7 N</T>
  </>],
  circuits: [220, <>
    <T x={100} y={22}>แบบที่ 1</T><Line d="M30 80H170V180H30Z" /><Bulb x={70} y={80} name="X" /><Bulb x={132} y={80} name="Y" /><Cell x={100} y={180} />
    <T x={300} y={22}>แบบที่ 2</T><Line d="M230 70H370V190H230ZM230 130H370" /><Bulb x={300} y={70} name="X" /><Bulb x={300} y={130} name="Y" /><Cell x={300} y={190} />
  </>],
  shadow: [200, <>
    <path d="M70 92L340 22V168L70 98Z" fill="#fef08a" opacity=".7" /><path d="M186 73L338 46V144L186 117Z" fill="#cbd5e1" /><rect x="14" y="78" width="46" height="34" rx="5" fill="#475569" /><path d="M58 74L74 66V124L58 116Z" fill="#334155" />
    <circle cx="190" cy="95" r="22" fill="#ef4444" /><rect x="338" y="14" width="12" height="162" fill="#94a3b8" /><rect x="334" y="46" width="5" height="98" fill="#1f2937" />
    <Arrow d="M182 138H122" w={5} /><T x={42} y={136} size={14}>ไฟฉาย</T><T x={196} y={166} size={14}>ลูกบอล</T><T x={344} y={194} size={14}>ฉาก</T>
  </>],
  moon: [250, <>
    <rect width="400" height="250" rx="14" fill="#0f172a" />{[50, 90, 130, 170, 210].map((y) => <Arrow key={y} d={`M14 ${y}H60`} color="#fde047" />)}<T x={62} y={26} size={14} fill="#fde047">แสงอาทิตย์</T>
    <circle cx="230" cy="130" r="82" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="6 6" /><circle cx="230" cy="130" r="28" fill="#1e3a8a" /><path d="M230 102a28 28 0 0 0 0 56Z" fill="#38bdf8" /><T x={230} y={136} size={14} fill="#fff">โลก</T>
    {([["A", 148, 130, 122, 136], ["B", 230, 48, 230, 28], ["C", 312, 130, 342, 136], ["D", 230, 212, 230, 244]] as const).map(([n, x, y, tx, ty]) => <g key={n}><circle cx={x} cy={y} r="13" fill="#475569" /><path d={`M${x} ${y - 13}a13 13 0 0 0 0 26Z`} fill="#f8fafc" /><T x={tx} y={ty} size={18} fill="#fff">{n}</T></g>)}
  </>],
  strata: [230, <>{([["A", "#a3e635", "🍂", "ซากใบไม้"], ["B", "#fcd34d", "🐟", "ซากปลา"], ["C", "#fdba74", "🐚", "ซากหอย"], ["D", "#d6a77a", "", "ซากไทรโลไบต์"]] as const).map(([n, col, e, name], i) => <g key={n}>
    <path d={`M40 ${16 + i * 50}q80 10 160 0t160 0v50q-80 -10 -160 0t-160 0Z`} fill={col} stroke="#78350f" strokeWidth="2" /><T x={66} y={48 + i * 50} size={20}>{n}</T>
    {e ? <text x="150" y={50 + i * 50} fontSize="24" textAnchor="middle">{e}</text> : <g stroke="#57534e" strokeWidth="2" fill="#a8a29e"><ellipse cx="150" cy="192" rx="20" ry="14" /><path d="M150 178V206M138 181V203M162 181V203" /></g>}<T x={260} y={48 + i * 50} size={15}>{name}</T>
  </g>)}</>],
  flow: [360, <>
    <rect x="140" y="8" width="120" height="38" rx="19" fill="#bbf7d0" stroke="#166534" strokeWidth="2" /><T x={200} y={33}>เริ่มต้น</T><Arrow d="M200 46V66" />
    <rect x="130" y="72" width="140" height="40" rx="6" fill="#fff" stroke="#0369a1" strokeWidth="2" /><T x={200} y={98}>N = 3</T><Arrow d="M200 112V138" />
    <rect x="130" y="144" width="140" height="40" rx="6" fill="#fff" stroke="#0369a1" strokeWidth="2" /><T x={200} y={170}>N = N × 2</T><Arrow d="M200 184V202" />
    <path d="M200 208L286 248L200 288L114 248Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" /><T x={200} y={254}>N &gt; 20 ?</T><Arrow d="M286 248H350V164H278" /><T x={318} y={240} size={14}>ไม่ใช่</T><Arrow d="M200 288V310" /><T x={222} y={305} size={14}>ใช่</T>
    <rect x="120" y="316" width="160" height="38" rx="19" fill="#bbf7d0" stroke="#166534" strokeWidth="2" /><T x={200} y={341}>แสดงค่า N แล้วจบ</T>
  </>],
  map: [240, <>
    <rect width="400" height="240" rx="14" fill="#dcfce7" /><rect y="96" width="400" height="48" fill="#94a3b8" /><path d="M8 120H392" stroke="#fff" strokeWidth="3" strokeDasharray="16 12" /><T x={200} y={114} size={13} fill="#fff">Main Street</T>
    {([["School", "🏫", 0, 0], ["Bakery", "🥐", 1, 0], ["Bank", "🏦", 2, 0], ["Park", "🌳", 0, 1], ["Library", "📚", 1, 1], ["Hospital", "🏥", 2, 1]] as const).map(([n, e, c, r]) => <g key={n}><rect x={14 + c * 128} y={r ? 154 : 12} width="116" height="74" rx="10" fill="#fff" stroke="#64748b" strokeWidth="2" /><text x={72 + c * 128} y={r ? 188 : 46} fontSize="26" textAnchor="middle">{e}</text><T x={72 + c * 128} y={r ? 216 : 74}>{n}</T></g>)}
  </>],
  weather: [150, <>{([["Mon", "🌧️", "Rain", 26], ["Tue", "⛈️", "Storm", 24], ["Wed", "☀️", "Sunny", 30], ["Thu", "💨", "Strong wind", 28]] as const).map(([d, e, w, t], i) => <g key={d}><rect x={6 + i * 98} y="6" width="92" height="138" rx="12" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2" /><T x={52 + i * 98} y={32}>{d}</T><text x={52 + i * 98} y="74" fontSize="32" textAnchor="middle">{e}</text><T x={52 + i * 98} y={104} size={13}>{w}</T><T x={52 + i * 98} y={132} size={18} fill="#0369a1">{t}°C</T></g>)}</>],
};

export function M1Figure({ name }: { name: M1FigureKey }) {
  const [h, art] = ART[name];
  return (
    <svg viewBox={`0 0 400 ${h}`} role="img" aria-label={M1_FIGURES[name]} className="mx-auto my-3 block w-full max-w-xl rounded-2xl bg-sky-50 p-2" style={{ fontFamily: "inherit" }}>
      <defs><marker id="m1-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke" /></marker></defs>
      {art}
    </svg>
  );
}
