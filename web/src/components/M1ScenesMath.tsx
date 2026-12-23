import type { ReactNode } from "react";
import { A, At, Bx, C, E, Hi, INK, P, T } from "@/components/M1Doodle";
import { Bob, Em, Mv, On, PAL } from "@/components/M1SceneKit";

const RED = "#e2574c";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const PIPS: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-14, -14], [14, 14]], 5: [[-15, -15], [15, -15], [0, 0], [-15, 15], [15, 15]], 6: [[-14, -17], [14, -17], [-14, 0], [14, 0], [-14, 17], [14, 17]] };

export const MATH_SCENES: Record<string, (s: number) => ReactNode> = {
  "num-nine": (s) => <>
    {["4", "7", s > 2 ? "7" : "?", "1", "8"].map((d, i) => <Bx key={i} x={48 + i * 66} y={22} w={58} h={66} f={i === 2 ? (s > 2 ? "#b9e3a4" : "#ffd0c7") : "#ffe27a"} s={36}>{d}</Bx>)}
    <On s={s} at={1}><Hi x={210} y={124} w={230}>4 + 7 + 1 + 8 = 20</Hi></On>
    <On s={s} at={2}><P d="M34 206H388" w={4} />{range(10).map((i) => { const v = 18 + i, x = 42 + i * 37; return <g key={v}><C x={x} y={206} r={v % 9 ? 5 : 16} f={v % 9 ? "#fff" : "#a9d6f5"} />{v % 9 ? <T x={x} y={230} s={13}>{v}</T> : <T x={x} y={211} s={14}>{v}</T>}</g>; })}<A d="M116 196Q245 128 366 186" c={RED} /><T x={242} y={176} s={20} c={RED}>+7</T></On>
    <On s={s} at={3}><Hi x={210} y={256} w={250} c="#d2f0d8">27 ÷ 9 = 3 ลงตัวพอดี</Hi></On>
  </>,
  "num-pairs": (s) => <>
    {([[1, 24, 14], [2, 12, 46], [3, 8, 92], [4, 6, 150]] as const).map(([h, w, y], i) => <Mv key={h} x={s >= i ? 20 : -40} y={y} o={s >= i ? 1 : 0}><rect width={w * 11.500} height={h * 13} fill={PAL[i]} stroke={INK} strokeWidth="2.5" />{range(w - 1).map((k) => <path key={k} d={`M${(k + 1) * 11.5} 0V${h * 13}`} stroke={INK} strokeWidth="1" />)}{range(h - 1).map((k) => <path key={k} d={`M0 ${(k + 1) * 13}H${w * 11.5}`} stroke={INK} strokeWidth="1" />)}<T x={350} y={h * 6.5 + 6} s={19} c={s === i ? RED : INK}>{h} × {w}</T></Mv>)}
    <On s={s} at={3}><Hi x={210} y={246} w={260} c="#d2f0d8">ต่อไป 5 หารไม่ลงตัว · ครบ 4 แบบ</Hi></On>
  </>,
  "num-gift": (s) => <>
    <Bx x={36} y={12} w={150} h={46} f="#ffe27a" s={18}>✏️ 24 แท่ง</Bx><rect x="234" y="12" width="150" height="46" rx="10" fill="#ffd0c7" stroke={INK} strokeWidth="2.5" /><rect x="252" y="24" width="30" height="20" rx="5" fill="#ff9fc0" stroke={INK} strokeWidth="2" /><T x={334} y={42} s={18}>36 ก้อน</T>
    <On s={s} at={1}><T x={111} y={86} s={17} c={RED}>÷ 12 = 2</T><T x={309} y={86} s={17} c={RED}>÷ 12 = 3</T><Hi x={210} y={86} w={82}>ห.ร.ม.</Hi></On>
    <On s={s} at={2}>{range(12).map((i) => <At key={i} x={44 + (i % 6) * 66} y={134 + Math.floor(i / 6) * 74}><P d="M-10 -20Q-10 -34 0 -34Q10 -34 10 -20" /><rect x="-26" y="-20" width="52" height="46" rx="8" fill={PAL[(i % 6) % 4]} stroke={INK} strokeWidth="2.5" />{s > 2 ? <><Em x={-10} y={-1} s={13}>✏️</Em><Em x={8} y={-1} s={13}>✏️</Em>{[-15, 0, 15].map((x) => <rect key={x} x={x - 6} y="8" width="12" height="9" rx="3" fill="#ff9fc0" stroke={INK} strokeWidth="1.5" />)}</> : <T x={0} y={9} s={17}>{i + 1}</T>}</At>)}</On>
    <On s={s} at={3}><Hi x={210} y={258} w={300} c="#d2f0d8">12 ถุง · ถุงละ ดินสอ 2 ยางลบ 3</Hi></On>
  </>,
  "num-lights": (s) => <>
    <On s={s} at={3}><rect x="372" y="22" width="30" height="180" rx="14" fill="#fff08a" stroke={RED} strokeWidth="3" /></On>
    {([[4, "#ffb9ae"], [6, "#ffe27a"], [8, "#a9d6f5"]] as const).map(([g, f], r) => <g key={g}><T x={30} y={57 + r * 58} s={14}>ทุก {g}</T><path d={`M62 ${52 + r * 58}H388`} stroke="#d8c9bb" strokeWidth="4" />{range(24 / g + 1).filter((k) => k * g <= [0, 12, 20, 24][s]).map((k) => <g key={k} className="m1-in"><C x={62 + k * g * 13.5} y={52 + r * 58} r={12} f={f} /><T x={62 + k * g * 13.5} y={57 + r * 58} s={11.5}>{k * g}</T></g>)}</g>)}
    <T x={62} y={218} s={14}>เริ่มพร้อมกัน</T>
    <On s={s} at={1} to={2}><T x={250} y={218} s={15} c={RED}>ยังไม่ตรงกันครบ 3 ดวง</T></On>
    <On s={s} at={3}><Hi x={210} y={250} w={320} c="#d2f0d8">ค.ร.น. ของ 4, 6, 8 = 24 วินาที</Hi></On>
  </>,
  "geo-sticks": (s) => <>
    <On s={s} at={0} to={0}><P d="M90 100H186" c="#e79a6b" w={12} /><T x={138} y={82} s={18}>4 ซม.</T><P d="M220 100H340" c="#7fc4ee" w={12} /><T x={280} y={82} s={18}>5 ซม.</T><P d="M120 180H300" c="#d8c9bb" w={12} /><T x={210} y={216} s={24} c={RED}>? ซม.</T></On>
    <On s={s} at={1}><P d="M40 58H280" c="#b9e3a4" w={8} /><P d="M40 50L133 28" c="#e79a6b" w={8} /><P d="M280 50L163 26" c="#7fc4ee" w={8} /><T x={160} y={80} s={14}>10</T><T x={354} y={48} s={16} c={RED}>✗ ต่อไม่ถึง</T></On>
    <On s={s} at={2}><P d="M52 128H268" c="#b9e3a4" w={8} /><P d="M52 116H144" c="#e79a6b" w={8} /><P d="M152 116H268" c="#7fc4ee" w={8} /><T x={160} y={150} s={14}>9</T><T x={354} y={128} s={16} c={RED}>✗ แบนราบ</T></On>
    <On s={s} at={3}><P d="M76 236L144.600 169L244 236" f="#d2f0d8" w={0} /><P d="M76 236H244" c="#6fae58" w={8} /><P d="M76 236L144.600 169" c="#e79a6b" w={8} /><P d="M144.600 169L244 236" c="#7fc4ee" w={8} /><T x={96} y={194} s={15}>4</T><T x={212} y={194} s={15}>5</T><T x={160} y={260} s={15}>7</T><T x={344} y={206} s={17} c="#2f7d46">✓ ได้รูป</T><T x={344} y={230} s={15}>4 + 5 &gt; 7</T></On>
  </>,
  "geo-slide": (s) => <>
    <path d="M30 54H400" stroke="#0369a1" strokeWidth="2.5" strokeDasharray="8 7" /><P d="M30 194H400" c="#0369a1" />
    {([[130, 0], [220, 1], [330, 2]] as const).map(([x, i]) => (s === i || s === 3) && <g key={i} className="m1-in"><P d={`M90 194L${x} 54L290 194Z`} f={s === 3 ? "none" : PAL[i]} c={s === 3 ? ["#c2352b", "#b07d00", "#2f7d46"][i] : INK} w={4} /><C x={x} y={54} r={7} f={RED} /></g>)}
    {s > 0 && s < 3 && <A d={`M${[0, 136, 226][s]} 34H${[0, 210, 320][s]}`} />}
    <path d="M62 60V188" stroke={INK} strokeWidth="2.5" /><T x={38} y={130} s={15}>สูง 6</T><T x={190} y={218} s={16}>ฐาน 10</T>
    <Hi x={210} y={250} w={300} c={s === 3 ? "#d2f0d8" : "#fff08a"}>{s === 3 ? "½ × 10 × 6 = 30 เท่ากันทุกรูป" : "พื้นที่ = 30 ตร.ซม."}</Hi>
  </>,
  "geo-trap": (s) => <>
    <P d="M30 170H210L174 98H66Z" f="#ffe27a" w={3.5} /><T x={120} y={90} s={17}>6</T><T x={120} y={194} s={17}>10</T><path d="M80 100V168" stroke={INK} strokeWidth="2" strokeDasharray="5 5" /><T x={96} y={140} s={16}>4</T>
    <Mv x={s ? 384 : 430} y={s ? 268 : 210} r={s ? 180 : 90} o={s ? 1 : 0}><P d="M30 170H210L174 98H66Z" f="#a9d6f5" w={3.5} /></Mv>
    <On s={s} at={1}><T x={264} y={90} s={17}>10</T><T x={264} y={194} s={17}>6</T></On>
    <On s={s} at={1}><Hi x={192} y={36} w={250}>คว่ำอีกใบมาต่อกัน</Hi></On>
    <On s={s} at={2}><T x={192} y={222} s={18} c="#0369a1">ฐาน 6 + 10 = 16 → 16 × 4 = 64</T></On>
    <On s={s} at={3}><Hi x={192} y={254} w={270} c="#d2f0d8">ใบเดียว = 64 ÷ 2 = 32</Hi></On>
  </>,
  "geo-wheel": (s) => <>
    <P d="M20 122H400" c="#c9a27c" w={5} />
    <Mv x={s ? 280 : 60} y={84} r={s ? 360 : 0}><C x={0} y={0} r={35} f="#fff" w={7} />{[0, 60, 120].map((a) => <path key={a} d="M-32 0H32" transform={`rotate(${a})`} stroke={INK} strokeWidth="2" />)}<P d="M0 0H32" c={RED} w={5} /></Mv>
    <On s={s} at={0} to={0}><T x={160} y={80} s={17} c={RED}>รัศมี 35 ซม.</T></On>
    <On s={s} at={1}><P d="M60 122H280" c={RED} w={8} /><T x={150} y={52} s={16} c={RED}>หมุน 1 รอบ</T><T x={210} y={154} s={17}>2 × 22/7 × 35 = 220 ซม.</T></On>
    <On s={s} at={2}>{range(10).map((i) => <g key={i}><path d={`M${22 + i * 38} 190H${54 + i * 38}`} stroke={RED} strokeWidth="7" strokeLinecap="round" /><T x={38 + i * 38} y={180} s={13}>{i + 1}</T></g>)}<T x={210} y={216} s={17}>220 × 10 = 2,200 ซม.</T></On>
    <On s={s} at={3}><Hi x={210} y={250} w={250} c="#d2f0d8">2,200 ÷ 100 = 22 เมตร</Hi></On>
  </>,
  "word-bar": (s) => <>
    {range(7).map((i) => <Bx key={i} x={28 + i * 52} y={34} w={52} h={48} f={s < 1 ? "#fff" : i < 3 ? "#ffb9ae" : "#b9e3a4"} s={18}>{s > 2 ? "20" : ""}</Bx>)}
    <T x={210} y={24} s={15}>เงินทั้งหมด = 7 ส่วน</T><On s={s} at={1}><T x={106} y={104} s={16} c="#c2352b">ใช้ไป 3 ส่วน</T><T x={288} y={104} s={16} c="#2f7d46">เหลือ 4 ส่วน</T></On>
    <On s={s} at={2}>{range(3).map((i) => <Bx key={i} x={90 + i * 52} y={124} w={52} h={36} f="#ffb9ae">{""}</Bx>)}{range(4).map((i) => <Bx key={i} x={90 + i * 52} y={168} w={52} h={36} f={i === 3 ? "#ffe27a" : "#b9e3a4"} s={17}>{i === 3 ? "20" : ""}</Bx>)}<T x={56} y={148} s={14}>ใช้ไป</T><T x={56} y={192} s={14}>เหลือ</T><T x={356} y={186} s={15} c={RED}>มากกว่า</T><T x={356} y={206} s={15} c={RED}>1 ส่วน</T></On>
    <On s={s} at={3}><Hi x={210} y={242} w={260} c="#d2f0d8">7 ส่วน × 20 = 140 บาท</Hi></On>
  </>,
  "word-speed": (s) => <>
    <P d="M30 94H392" c="#8a8f98" w={16} /><path d="M34 94H390" stroke="#fff" strokeWidth="2.5" strokeDasharray="12 10" />
    {[0, 60, 120, 150].map((d, i) => <g key={d} className="m1-mv" style={{ opacity: s >= i ? 1 : 0.25 }}><P d={`M${40 + d * 2.2} 106V116`} /><T x={40 + d * 2.2} y={133} s={14}>{d} กม.</T><T x={40 + d * 2.2} y={152} s={14} c={RED}>{["08:00", "09:00", "10:00", "10:30"][i]}</T></g>)}
    <Mv x={40 + [0, 60, 120, 150][s] * 2.2} y={82}><g transform="scale(-1 1)"><Em x={0} y={0} s={40}>🚗</Em></g></Mv>
    <At x={92} y={216}><C x={0} y={0} r={46} f="#ffb9ae" w={3} /><P d="M-46 0H46M0 0V46" /><T x={0} y={-13} s={13}>ระยะทาง</T><T x={-20} y={22} s={11.5}>เร็ว</T><T x={20} y={22} s={11.5}>เวลา</T><P d="M-16 -43Q-22 -56 -30 -54M16 -43Q22 -56 30 -54" /></At>
    <On s={s} at={3}><T x={276} y={200} s={17}>เวลา = 150 ÷ 60</T><Hi x={276} y={234} w={222} c="#d2f0d8">2.5 ชม. = 2 ชม. 30 นาที</Hi></On>
  </>,
  "word-rock": (s) => { const h = s ? 143 : 104; return <>
    <rect x="50" y={226 - h} width="170" height={h} fill="#a9d6f5" />{s > 1 && <rect x="50" y="83" width="170" height="39" fill="#7fc4ee" stroke={RED} strokeWidth="3" strokeDasharray="7 6" />}
    <P d="M50 40V226H220V40" w={5} />
    <Mv x={135} y={s ? 198 : 28}><P d="M-32 24L-26 -8L-4 -22L22 -14L34 24Z" f="#b9b3aa" w={3} /></Mv>
    <path d="M40 122H50" stroke={INK} strokeWidth="4" /><T x={24} y={127} s={16}>8</T><On s={s} at={1}><path d="M40 83H50" stroke={RED} strokeWidth="4" /><T x={24} y={88} s={16} c={RED}>11</T></On><T x={135} y={250} s={15}>ฐาน 20 × 10 ซม.</T>
    <On s={s} at={0} to={0}><T x={318} y={80} s={18}>น้ำสูง 8 ซม.</T></On><On s={s} at={1}><T x={318} y={80} s={18}>น้ำสูงขึ้นเป็น 11</T></On>
    <On s={s} at={2}><T x={318} y={118} s={18} c={RED}>เพิ่ม 11 − 8 = 3 ซม.</T></On>
    <On s={s} at={3}><T x={318} y={160} s={18}>20 × 10 × 3</T><Hi x={318} y={194} w={170} c="#d2f0d8">= 600 ลบ.ซม.</Hi></On>
  </>; },
  "word-land": (s) => <>
    {[0, 1].map((r) => <g key={r}><rect x={24 + r * 136} y="36" width="120" height="120" rx="4" fill="#b9e3a4" stroke={INK} strokeWidth="4" /><T x={84 + r * 136} y={26} s={16}>1 ไร่</T>{s > 0 ? <g className="m1-in"><P d={`M${84 + r * 136} 36V156M${24 + r * 136} 96H${144 + r * 136}`} /></g> : <Em x={84 + r * 136} y={110} s={40}>🌾</Em>}</g>)}
    <rect x="308" y="36" width="60" height="60" rx="4" fill="#ffe27a" stroke={INK} strokeWidth="4" /><T x={338} y={26} s={16}>1 งาน</T>
    {s > 0 && [[54, 66], [114, 66], [54, 126], [114, 126], [190, 66], [250, 66], [190, 126], [250, 126], [338, 66]].map(([x, y], i) => <g key={i} className="m1-in"><T x={x} y={y + 6} s={s > 1 ? 16 : 20}>{s > 1 ? "400" : i + 1}</T></g>)}
    <On s={s} at={1}><T x={210} y={186} s={17}>1 ไร่ = 4 งาน → 4 + 4 + 1 = 9 งาน</T></On>
    <On s={s} at={2}><T x={210} y={214} s={17} c="#c2563a">1 งาน = 100 ตร.วา = 400 ตร.ม.</T></On>
    <On s={s} at={3}><Hi x={210} y={248} w={270} c="#d2f0d8">9 × 400 = 3,600 ตร.ม.</Hi></On>
  </>,
  "mix-dice": (s) => <>
    {[14, 154].map((y) => <rect key={y} x="135" y={y} width="70" height="70" rx="8" fill="#f3e8dc" stroke={INK} strokeWidth="2.5" />)}
    {[1, 2, 6, 5].map((n, i) => { const show = i < 2 || s >= i - 1; return <g key={n}><rect x={65 + i * 70} y="84" width="70" height="70" rx="8" fill={i % 2 ? "#a9d6f5" : "#ffe27a"} stroke={INK} strokeWidth="3" /><At x={100 + i * 70} y={119}>{show ? <g key="p" className="m1-in">{PIPS[n].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="6" fill={INK} />)}</g> : <T x={0} y={10} s={28} c={RED}>{i === 2 ? "ก" : "ข"}</T>}</At></g>; })}
    <On s={s} at={1}><A d="M100 80Q168 8 238 74" c="#b07d00" /><T x={300} y={44} s={16} c="#8a6200">1 + 6 = 7</T></On>
    <On s={s} at={2}><A d="M172 160Q240 226 308 162" c="#0369a1" /><T x={312} y={206} s={16} c="#0369a1">2 + 5 = 7</T></On>
    <On s={s} at={3}><Hi x={210} y={252} w={250} c="#d2f0d8">ก + ข = 6 + 5 = 11</Hi></On>
  </>,
  "mix-row": (s) => <>
    {[11, 13, 15, 17, 19].map((v, i) => { const h = (s < 2 ? 15 : v) * 7.5; return <g key={v}><rect className="m1-mv" x={44 + i * 68} y={196 - h} width="54" height={h} rx="8" fill={s > 2 && i === 4 ? "#b9e3a4" : i === 2 ? "#ffe27a" : "#a9d6f5"} stroke={s > 2 && i === 4 ? RED : INK} strokeWidth={s > 2 && i === 4 ? 5 : 2.5} /><T x={71 + i * 68} y={186} s={22}>{s === 0 ? "?" : s === 1 ? 15 : v}</T></g>; })}
    <On s={s} at={1}><path d="M30 83.500H394" stroke={RED} strokeWidth="3" strokeDasharray="8 7" /></On><P d="M30 196H394" w={4} />
    <On s={s} at={2}><T x={105} y={218} s={14} c={RED}>ลดทีละ 2</T><T x={310} y={218} s={14} c={RED}>เพิ่มทีละ 2</T></On><T x={207} y={218} s={14}>ตัวกลาง</T>
    <Hi x={210} y={252} w={270} c={s > 2 ? "#d2f0d8" : "#fff08a"}>{["5 จำนวน รวมกัน 75", "75 ÷ 5 = 15", "คี่ติดกัน ห่างกัน 2", "มากที่สุด = 19"][s]}</Hi>
  </>,
  "mix-coins": (s) => <>
    {range(20).map((i) => { const ten = s > 2 && i < 6; return <g key={i + (ten ? "t" : "")} className={ten ? "m1-in" : undefined}><C x={39 + (i % 10) * 38} y={52 + Math.floor(i / 10) * 46} r={ten ? 18 : 15} f={ten ? "#ffd34d" : s ? "#dfe5ec" : "#fff"} w={ten ? 3.5 : 2} /><T x={39 + (i % 10) * 38} y={58 + Math.floor(i / 10) * 46} s={14}>{ten ? 10 : s ? 5 : "?"}</T></g>; })}
    <T x={210} y={24} s={16}>20 เหรียญ รวม 130 บาท</T>
    <On s={s} at={1}><T x={210} y={146} s={17}>สมมุติเป็น 5 บาททั้งหมด → 100 บาท</T></On>
    <On s={s} at={2}><T x={210} y={178} s={17} c={RED}>ขาด 130 − 100 = 30 บาท</T><T x={210} y={208} s={16}>เปลี่ยนเป็นเหรียญ 10 ได้เพิ่มเหรียญละ 5</T></On>
    <On s={s} at={3}><Hi x={210} y={246} w={250} c="#d2f0d8">30 ÷ 5 = 6 เหรียญ</Hi></On>
  </>,
  "mix-sale": (s) => <>
    <P d="M24 206H400" w={4} />
    {([["ทุน", 100, "#a9d6f5"], ["ป้ายราคา", 160, "#ffe27a"], ["ขายจริง", 120, "#b9e3a4"]] as const).map(([n, v, f], i) => <On key={n} s={s} at={i}><rect x={44 + i * 122} y={206 - v} width="84" height={v} rx="8" fill={f} stroke={INK} strokeWidth="3" /><T x={86 + i * 122} y={196} s={24}>{v}</T><T x={86 + i * 122} y={228} s={16}>{n}</T></On>)}
    <On s={s} at={1}><T x={86} y={64} s={15} c={RED}>+60% ของ 100</T><A d="M100 82Q140 82 160 66" /></On>
    <On s={s} at={2}><T x={330} y={38} s={15} c={RED}>ลด 25% ของ 160</T><T x={330} y={60} s={15} c={RED}>= ลด 40</T></On>
    <On s={s} at={3}><path d="M44 106H400" stroke={RED} strokeWidth="2.5" strokeDasharray="7 6" /><Bob><E x={330} y={126} rx={32} ry={17} f="#fff" /><T x={330} y={132} s={15} c="#2f7d46">+20</T></Bob><Hi x={210} y={258} w={250} c="#d2f0d8">กำไร 20 จากทุน 100 = 20%</Hi></On>
  </>,
};
