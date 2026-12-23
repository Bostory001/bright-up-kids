import type { CSSProperties, ReactNode } from "react";
import { A, ArrowDefs, At, Bx, C, E, Hi, INK, P, Sun, T } from "@/components/M1Doodle";
import { Bob, Em, Kid } from "@/components/M1SceneKit";

// ภาพประกอบชีท ป.4-6 วาดเองทั้งหมด ขยับด้วย CSS ชุดเดียวกับตะลุยโจทย์ (หยุดเองเมื่อเครื่องตั้งลดการเคลื่อนไหว)
const F = ["#ffe27a", "#b9e3a4", "#a9d6f5", "#ffb9ae", "#d9c5f5"];
const later = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
const Pulse = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="m1-glow" style={later(d)}>{children}</g>;
const Float = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="m1-bob" style={later(d)}>{children}</g>;

/** การ์ดภาพเรียงแถว arrows = มีลูกศรลำดับ */
const Row = ({ y = 10, items, arrows }: { y?: number; items: [emoji: string, title: string, sub?: string][]; arrows?: boolean }) => {
  const w = 420 / items.length;
  return <>{items.map(([e, a, b], i) => <g key={a + i}>
    <rect x={i * w + (arrows ? 10 : 5)} y={y} width={w - (arrows ? 20 : 10)} height="112" rx="18" fill={F[i % F.length]} stroke={INK} strokeWidth="2.5" />
    <Float d={i * 0.25}><Em x={(i + 0.5) * w} y={y + 50} s={[...e].length > 2 ? 24 : 34}>{e}</Em></Float>
    <T x={(i + 0.5) * w} y={y + 76} s={14}>{a}</T>{b && <T x={(i + 0.5) * w} y={y + 98} s={13} c="#a3432a">{b}</T>}
    {arrows && i > 0 && <A d={`M${i * w - 9} ${y + 56}H${i * w + 5}`} w={3} />}
  </g>)}</>;
};

/** กล่องคำเรียงเป็นประโยค [คำ, สี] */
const Words = ({ y, w: words }: { y: number; w: [word: string, color?: string][] }) => {
  const size = words.map(([t]) => Math.max(26, [...t].length * 8.6 + 14));
  const start = (420 - size.reduce((a, b) => a + b + 6, -6)) / 2;
  return <>{words.map(([t, c], i) => { const x = start + size.slice(0, i).reduce((a, b) => a + b + 6, 0); return <Bx key={i} x={x} y={y} w={size[i]} h={32} f={c ?? "#fff"} s={15}>{t}</Bx>; })}</>;
};

/** เส้นเวลา 1 แถวต่อ 1 tense · x: อดีต 0 - ตอนนี้ 50 - อนาคต 100 */
const Time = ({ rows }: { rows: { name: string; dots?: number[]; bar?: [number, number]; star?: number }[] }) => {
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
const Note = ({ y, children }: { y: number; children: ReactNode }) => <T x={210} y={y} s={14} c="#a3432a">{children}</T>;
const Water = ({ y, h, x = 0, w = 420 }: { y: number; h: number; x?: number; w?: number }) => <rect x={x} y={y} width={w} height={h} fill="#a9d6f5" opacity=".75" />;
const Mag = ({ x, y, flip }: { x: number; y: number; flip?: boolean }) => <At x={x} y={y}><rect x="-42" y="-15" width="42" height="30" fill={flip ? "#a9d6f5" : "#ff9c8f"} stroke={INK} strokeWidth="2.5" /><rect x="0" y="-15" width="42" height="30" fill={flip ? "#ff9c8f" : "#a9d6f5"} stroke={INK} strokeWidth="2.5" /><T x={-21} y={6}>{flip ? "S" : "N"}</T><T x={21} y={6}>{flip ? "N" : "S"}</T></At>;
const Shore = ({ x, night }: { x: number; night?: boolean }) => {
  const d = night ? "M60 104Q62 60 104 60Q148 60 148 96" : "M150 104Q148 60 104 60Q62 60 60 96";
  return <At x={x} y={0}>
    <rect x="4" y="6" width="198" height="150" rx="16" fill={night ? "#3b4778" : "#dff1fd"} />
    <path d="M4 124H104V156H20Q4 156 4 140Z" fill="#f3d18f" /><path d="M104 124H202V140Q202 156 186 156H104Z" fill="#5fa8db" />
    <At x={34} y={58} k={0.62}>{night ? <C x={0} y={0} r={18} f="#fff3b0" /> : <Sun />}</At><Em x={34} y={124} s={26}>🏠</Em><Em x={176} y={132} s={24}>⛵</Em>
    <Pulse><A d={d} c={night ? "#ffe27a" : "#e8743b"} /><A d={night ? "M50 112H146" : "M158 112H62"} c={night ? "#a9d6f5" : "#3b9bd6"} /></Pulse>
    <T x={104} y={26} s={15} c={night ? "#fff" : INK}>{night ? "กลางคืน: ลมบก" : "กลางวัน: ลมทะเล"}</T>
  </At>;
};

const ART: Record<string, [height: number, alt: string, art: ReactNode]> = {
  blood: [262, "สัตว์เลือดเย็น ปลา กบ งู และสัตว์เลือดอุ่น นก ช้าง โลมา", <>
    <Hi x={210} y={22} w={310} c="#d6ebfb">🌡️ เลือดเย็น: ตัวเปลี่ยนตามอากาศ</Hi><At x={0} y={0}><Row y={34} items={[["🐟", "ปลา"], ["🐸", "สะเทินน้ำฯ"], ["🐍", "เลื้อยคลาน"]]} /></At>
    <Hi x={210} y={172} w={300} c="#ffd9cc">❤️ เลือดอุ่น: ตัวอุ่นคงที่</Hi>
    {["🐔", "🐘", "🐬", "🦇"].map((e, i) => <Float key={e} d={i * 0.2}><Em x={60 + i * 100} y={222} s={36}>{e}</Em></Float>)}<T x={60} y={250} s={14}>นก</T><T x={260} y={250} s={14}>เลี้ยงลูกด้วยนม</T>
  </>],
  flower: [270, "ดอกไม้ผ่าครึ่ง ชี้กลีบดอก กลีบเลี้ยง เกสรเพศผู้ เกสรเพศเมีย และรังไข่", <>
    <P d="M210 206V264" c="#5f9f4a" w={8} />
    <P d="M206 190Q110 176 96 74Q180 86 206 190Z" f="#ffb3cf" /><P d="M214 190Q310 176 324 74Q240 86 214 190Z" f="#ffb3cf" />
    <P d="M206 206Q150 216 128 182Q176 172 206 206Z" f="#8fd17f" /><P d="M214 206Q270 216 292 182Q244 172 214 206Z" f="#8fd17f" />
    <P d="M204 180Q176 140 168 104M216 180Q244 140 252 104" c="#c9972b" w={3} /><Pulse><E x={167} y={96} rx={8} ry={12} f="#ffd23f" /><E x={253} y={96} rx={8} ry={12} f="#ffd23f" /></Pulse>
    <E x={210} y={186} rx={20} ry={24} f="#cdeeb5" /><P d="M210 162V84" c="#5f9f4a" w={6} /><E x={210} y={80} rx={11} ry={6} f="#b9e3a4" /><C x={204} y={186} r={5} f="#fff" /><C x={216} y={192} r={5} f="#fff" />
    <Float><Em x={274} y={60} s={28}>🐝</Em></Float>
    <T x={52} y={72}>กลีบดอก</T><T x={62} y={206}>กลีบเลี้ยง</T><T x={126} y={52}>เกสรเพศผู้</T><P d="M140 58L162 84" w={2} /><T x={214} y={30}>เกสรเพศเมีย</T><P d="M210 36V70" w={2} /><T x={342} y={226}>รังไข่ (ข้างในมีออวุล)</T><P d="M300 214L232 194" w={2} />
  </>],
  mass: [230, "มวล 6 กิโลกรัม บนโลกหนัก 60 นิวตัน บนดวงจันทร์หนัก 10 นิวตัน มวลเท่าเดิม", <>
    <rect x="6" y="8" width="200" height="214" rx="18" fill="#dff1fd" /><rect x="214" y="8" width="200" height="214" rx="18" fill="#3b4778" />
    <T x={106} y={34} s={18}>🌍 บนโลก</T><T x={314} y={34} s={18} c="#fff">🌙 บนดวงจันทร์</T>
    <Bx x={66} y={54} w={80} h={50} f="#ffb9ae">6 กก.</Bx><Bx x={274} y={54} w={80} h={50} f="#ffb9ae">6 กก.</Bx>
    <Pulse><A d="M106 112V172" w={9} /><A d="M314 112V128" c="#ffe27a" w={5} /></Pulse>
    <T x={106} y={208} s={17}>หนัก 60 นิวตัน</T><T x={314} y={176} s={17} c="#ffe27a">หนักแค่ 10 นิวตัน</T><T x={314} y={204} s={14} c="#fff">มวลยัง 6 กก. เท่าเดิม</T>
  </>],
  friction: [226, "กล่องไถลไปทางขวา แรงเสียดทานชี้ทางซ้าย เทียบพื้นขรุขระกับพื้นลื่น", <>
    <At x={0} y={0}><Bx x={160} y={38} w={76} h={54} f="#ffcfa8">กล่อง</Bx><A d="M242 60H304" c="#3b9bd6" w={7} /><T x={332} y={52} s={15}>ออกแรงผลัก</T><A d="M154 82H92" c="#e2574c" w={7} /><T x={70} y={66} s={15} c="#c2563a">แรงเสียดทาน</T><path d="M20 94H400" stroke={INK} strokeWidth="4" /></At>
    <rect x="8" y="116" width="198" height="100" rx="16" fill="#ffe0cc" /><rect x="214" y="116" width="198" height="100" rx="16" fill="#dff1fd" />
    <Em x={107} y={158} s={32}>👟</Em><P d="M24 172L36 164L48 172L60 164L72 172L84 164L96 172L108 164L120 172L132 164L144 172L156 164L168 172L180 164L190 172" /><T x={107} y={204}>ขรุขระ: ต้านมาก</T>
    <Float><Em x={313} y={158} s={32}>⛸️</Em></Float><path d="M230 170H396" stroke="#3b9bd6" strokeWidth="4" /><T x={313} y={204}>ลื่น: ต้านน้อย</T>
  </>],
  shadow: [250, "ไฟฉายส่องลูกบอล เกิดเงาบนฉากด้านหลัง และเปรียบเทียบวัตถุโปร่งใส โปร่งแสง ทึบแสง", <>
    <Em x={36} y={86} s={42}>🔦</Em><Pulse><path d="M62 72L340 14V130Z" fill="#fff3b0" /></Pulse><path d="M196 44L340 26V118L196 100Z" fill="#6b5b66" opacity=".65" /><C x={194} y={72} r={29} f="#ff9c8f" /><rect x="340" y="10" width="12" height="124" fill="#fff" stroke={INK} strokeWidth="2.5" /><rect x="340" y="26" width="12" height="92" fill="#4b3f47" />
    <T x={194} y={128}>วัตถุทึบแสง</T><T x={386} y={76} s={18}>เงา</T>
    <Row y={138} items={[["🪟", "โปร่งใส", "เห็นชัด"], ["🌫️", "โปร่งแสง", "เห็นมัว"], ["🧱", "ทึบแสง", "มองไม่เห็น"]]} />
  </>],
  skyangle: [250, "คนยืนมองดาว มุมเงยวัดจากขอบฟ้า 0 องศา ถึงเหนือศีรษะ 90 องศา", <>
    <rect x="6" y="6" width="408" height="238" rx="18" fill="#27315f" /><path d="M6 210H414V226Q414 244 396 244H24Q6 244 6 226Z" fill="#5d8a55" />
    <path d="M330 210A230 230 0 0 0 100 20" fill="none" stroke="#a9d6f5" strokeWidth="2" strokeDasharray="6 6" /><At x={92} y={172} k={0.9}><Kid f="#ffe27a" /></At>
    <path d="M100 150H320" stroke="#fff" strokeWidth="2" strokeDasharray="4 6" /><path d="M100 150L262 62" stroke="#ffe27a" strokeWidth="3" /><path d="M160 150A60 60 0 0 0 153 121" fill="none" stroke="#ff9c8f" strokeWidth="4" />
    <Pulse><Em x={276} y={64} s={34}>⭐</Em></Pulse><T x={206} y={140} c="#ffb9ae" s={16}>มุมเงย 30°</T><T x={362} y={155} c="#fff">ขอบฟ้า 0°</T><path d="M100 104V26" stroke="#fff" strokeWidth="2" strokeDasharray="4 6" /><T x={164} y={62} c="#fff">เหนือศีรษะ 90°</T>
    <T x={300} y={232} c="#fff" s={16}>✊ 1 กำปั้น ≈ 10°</T>
  </>],
  fruit: [150, "ผลเดี่ยวมะม่วง ผลกลุ่มสตรอว์เบอร์รี ผลรวมสับปะรด", <><Row y={6} items={[["🌸🥭", "ผลเดี่ยว", "1 ดอก 1 รังไข่"], ["🌸🍓", "ผลกลุ่ม", "1 ดอก หลายรังไข่"], ["🌸🌸🍍", "ผลรวม", "หลายดอกติดกัน"]]} /><Note y={142}>นับจำนวนดอกก่อน แล้วค่อยนับรังไข่</Note></>],
  metamorph: [290, "ผีเสื้อเปลี่ยนจากไข่ หนอน ดักแด้ เป็นตัวเต็มวัย ส่วนตั๊กแตนไม่มีดักแด้", <>
    <Hi x={210} y={22} w={220}>เปลี่ยนรูปร่างสมบูรณ์</Hi>
    <Row y={34} arrows items={[["🥚", "ไข่"], ["🐛", "หนอน"], ["", "ดักแด้"], ["🦋", "ตัวเต็มวัย"]]} /><Float d={0.5}><P d="M262 44V52" /><P d="M262 50Q280 62 272 82Q268 94 262 98Q256 94 252 82Q244 62 262 50Z" f="#a9c96a" /><P d="M250 68H274M252 80H272" w={1.8} /></Float>
    <Hi x={210} y={174} w={260} c="#d2f0d8">เปลี่ยนทีละน้อย: ไม่มีดักแด้</Hi>
    <Em x={60} y={240} s={30}>🥚</Em><A d="M96 230H138" /><Float><Em x={196} y={240} s={24}>🦗</Em></Float><A d="M240 230H282" /><Float d={0.4}><Em x={346} y={246} s={46}>🦗</Em></Float><T x={60} y={274}>ไข่</T><T x={196} y={274}>ตัวอ่อน ไม่มีปีก</T><T x={346} y={274}>ตัวเต็มวัย</T>
  </>],
  sound: [240, "คลื่นเสียงสูงสั่นถี่ เสียงต่ำสั่นห่าง เสียงดังคลื่นสูง เสียงค่อยคลื่นเตี้ย", <>
    {([["🎻 เสียงสูง: สั่นถี่", 24, 16], ["🐘 เสียงต่ำ: สั่นห่าง", 24, 64], ["📢 เสียงดัง: คลื่นสูง", 22, 36], ["🤫 เสียงค่อย: คลื่นเตี้ย", 7, 36]] as const).map(([t, amp, len], i) => {
      const x = i % 2 ? 214 : 6, y = i < 2 ? 6 : 124;
      return <g key={t}><rect x={x} y={y} width="200" height="110" rx="16" fill={F[i]} opacity=".55" /><T x={x + 100} y={y + 26} s={15}>{t}</T><Pulse d={i * 0.3}><P d={"M" + Array.from({ length: 87 }, (_, k) => `${x + 14 + k * 2} ${(y + 68 - amp * Math.sin((k * 4 * Math.PI) / len)).toFixed(1)}`).join("L")} c="#c2563a" w={3} /></Pulse></g>;
    })}
  </>],
  float: [250, "ไม้ลอย ไข่ลอยกลาง หินจม และขวดน้ำเจาะรู รูล่างพุ่งแรงสุด", <>
    <P d="M10 40V200Q10 214 24 214H236Q250 214 250 200V40" w={4} /><Water x={12} y={74} w={236} h={138} />
    <Bob><rect x="24" y="58" width="60" height="30" rx="6" fill="#c98f5a" stroke={INK} strokeWidth="2.5" /></Bob><Float d={0.4}><E x={130} y={136} rx={18} ry={23} f="#fff3e0" /></Float><P d="M176 210L186 178L214 172L236 210Z" f="#9aa3ad" />
    <A d="M54 128V96" c="#e2574c" w={5} /><T x={56} y={148} s={13}>แรงพยุง</T><T x={54} y={48}>ลอย</T><T x={130} y={184}>ลอยปริ่ม</T><T x={206} y={164}>จม</T><T x={130} y={240} s={14}>แน่นน้อยกว่าน้ำ → ลอย</T>
    <rect x="290" y="30" width="54" height="184" rx="10" fill="#a9d6f5" stroke={INK} strokeWidth="3" />
    <Pulse><P d="M344 72Q360 74 364 214" c="#3b9bd6" w={3} /><P d="M344 126Q376 130 384 214" c="#3b9bd6" w={4} /><P d="M344 180Q398 184 410 214" c="#3b9bd6" w={6} /></Pulse><T x={336} y={240} s={14}>ยิ่งลึก ยิ่งพุ่งแรง</T>
  </>],
  breeze: [250, "กลางวันลมพัดจากทะเลเข้าฝั่ง กลางคืนพัดจากฝั่งออกทะเล และทิศของลมมรสุม", <>
    <Shore x={2} /><Shore x={214} night />
    <rect x="6" y="168" width="200" height="74" rx="16" fill="#d2f0d8" /><rect x="214" y="168" width="200" height="74" rx="16" fill="#e3e6fb" />
    <Float><Em x={36} y={214} s={30}>🌧️</Em></Float><T x={124} y={198} s={14}>มรสุมตะวันตกเฉียงใต้</T><T x={124} y={224} s={14}>ชื้น ฝนชุก</T><Float d={0.5}><Em x={242} y={214} s={30}>🧣</Em></Float><T x={334} y={198} s={13}>มรสุมตะวันออกเฉียงเหนือ</T><T x={334} y={224} s={14}>หนาว แห้ง</T>
  </>],
  foodtest: [250, "ผลการทดสอบ แป้งสีน้ำเงินเข้ม โปรตีนสีม่วง น้ำตาลสีแดงอิฐ ไขมันกระดาษโปร่งแสง", <>
    {([["🍚 แป้ง", "ไอโอดีน", "#c98a3d", "#28306e"], ["🥚 โปรตีน", "ไบยูเร็ต", "#8fc7ee", "#8e5bc4"], ["🍇 น้ำตาล", "เบเนดิกต์+ต้ม", "#8fc7ee", "#b5452c"], ["🥜 ไขมัน", "ถูกระดาษ", "#f4ead8", "#fff6b8"]] as const).map(([food, by, a, b], i) => { const x = 54 + i * 104; return <g key={food}>
      <T x={x} y={24} s={14}>{food}</T><T x={x} y={46} s={12} c="#a3432a">{by}</T>
      {i < 3 ? <><P d={`M${x - 16} 60V110Q${x} 128 ${x + 16} 110V60Z`} f={a} /><A d={`M${x} 128V146`} /><Pulse d={i * 0.3}><P d={`M${x - 16} 154V204Q${x} 222 ${x + 16} 204V154Z`} f={b} /></Pulse></> : <><rect x={x - 22} y="62" width="44" height="54" fill={a} stroke={INK} strokeWidth="2.5" /><A d={`M${x} 124V146`} /><rect x={x - 22} y="156" width="44" height="54" fill={a} stroke={INK} strokeWidth="2.5" /><Pulse><C x={x} y={183} r={15} f={b} /></Pulse></>}
      <T x={x} y={242} s={13}>{["น้ำเงินเข้ม", "ม่วง", "แดงอิฐ", "โปร่งแสง"][i]}</T></g>; })}
  </>],
  heart: [270, "เลือดจากร่างกายเข้าหัวใจซีกขวา ไปปอดรับออกซิเจน กลับเข้าซีกซ้าย แล้วไปทั่วร่างกาย", <>
    <rect x="130" y="8" width="160" height="50" rx="22" fill="#ffd9e2" stroke={INK} strokeWidth="2.5" /><T x={210} y={40} s={17}>🫁 ปอด: รับ O₂</T>
    <rect x="130" y="212" width="160" height="50" rx="22" fill="#ffe8c8" stroke={INK} strokeWidth="2.5" /><T x={210} y={244} s={17}>🧍 ทั่วร่างกาย</T>
    <g className="m1-glow"><P d="M210 186Q132 140 140 104Q152 76 182 84Q202 88 210 104Z" f="#7fb4e6" /><P d="M210 186Q288 140 280 104Q268 76 238 84Q218 88 210 104Z" f="#ff8a80" /></g><P d="M210 104V184M144 124H276" /><T x={176} y={116} s={13}>บนขวา</T><T x={244} y={116} s={13}>บนซ้าย</T><T x={186} y={144} s={12}>ล่างขวา</T><T x={236} y={144} s={12}>ล่างซ้าย</T>
    <A d="M126 236Q66 210 74 146Q82 104 132 106" c="#3b7fc4" w={6} /><A d="M150 90Q120 76 132 54" c="#3b7fc4" w={6} /><A d="M292 34Q346 50 334 90Q322 112 288 106" c="#e2574c" w={6} /><A d="M280 136Q356 160 340 210Q328 238 298 238" c="#e2574c" w={6} />
    <T x={40} y={140} s={14} c="#3b7fc4">O₂ น้อย</T><T x={384} y={140} s={14} c="#c2563a">O₂ มาก</T><T x={210} y={204} s={12}>ภาพมองจากด้านหน้า</T>
  </>],
  eco: [250, "โซ่อาหารจากแดด หญ้า กระต่าย เสือ และผู้ย่อยสลายคืนแร่ธาตุให้ดิน", <>
        <Row y={40} arrows items={[["🌿", "ผู้ผลิต", "สร้างอาหาร"], ["🐇", "ผู้บริโภค 1", "กินพืช"], ["🐅", "ผู้บริโภค 2", "กินสัตว์"]]} /><At x={28} y={34} k={0.8}><Sun r={16} /></At>
    <Pulse><A d="M352 160Q350 204 262 210" /><A d="M160 210Q72 206 70 162" c="#5f9f4a" /></Pulse><rect x="164" y="170" width="94" height="72" rx="18" fill="#ead2b4" stroke={INK} strokeWidth="2.5" /><Em x={211} y={208} s={30}>🍄</Em><T x={211} y={232} s={13}>ผู้ย่อยสลาย</T><T x={346} y={228} s={13}>ซากตกลงดิน</T><T x={74} y={228} s={13}>คืนแร่ธาตุ</T>
  </>],
  matter: [284, "สารละลาย คอลลอยด์ สารแขวนลอย และการเปลี่ยนสถานะ", <>
    {([["สารละลาย", "ใส ไม่ตกตะกอน", "#cfe9fb"], ["คอลลอยด์", "ขุ่น ไม่ตกตะกอน", "#fbf6ea"], ["สารแขวนลอย", "ตกตะกอน", "#e8d3b4"]] as const).map(([a, b, f], i) => { const x = 70 + i * 140; return <g key={a}><P d={`M${x - 34} 14V84Q${x - 34} 96 ${x - 22} 96H${x + 22}Q${x + 34} 96 ${x + 34} 84V14`} w={3} /><rect x={x - 32} y="34" width="64" height="59" rx="8" fill={f} />{i === 1 && [[-18, 50], [6, 46], [-4, 66], [18, 62], [-20, 80], [10, 82]].map(([dx, y]) => <Float key={y} d={y / 60}><C x={x + dx} y={y} r={3} f="#fff" w={1.5} /></Float>)}{i === 2 && <P d={`M${x - 30} 92V80Q${x} 70 ${x + 30} 80V92Z`} f="#9a6a42" />}<T x={x} y={118}>{a}</T><T x={x} y={138} s={13} c="#a3432a">{b}</T></g>; })}
    <Bx x={14} y={194} w={92} h={44} f="#cfe9fb">🧊 ของแข็ง</Bx><Bx x={164} y={194} w={92} h={44} f="#a9d6f5">💧 ของเหลว</Bx><Bx x={314} y={194} w={92} h={44} f="#fff">☁️ แก๊ส</Bx>
    <A d="M112 204H154" c="#e2574c" /><A d="M262 204H304" c="#e2574c" /><A d="M158 228H116" c="#3b9bd6" /><A d="M308 228H266" c="#3b9bd6" />
    <T x={135} y={184} s={13} c="#c2563a">หลอมเหลว</T><T x={285} y={184} s={13} c="#c2563a">กลายเป็นไอ</T><T x={135} y={256} s={13} c="#2f7fb5">แข็งตัว</T><T x={285} y={256} s={13} c="#2f7fb5">ควบแน่น</T><T x={210} y={278} s={13}>แดง = ดูดความร้อน · ฟ้า = คายความร้อน</T>
  </>],
  chroma: [236, "การกลั่น โครมาโทกราฟี และกรวยแยก", <>
    <T x={92} y={22} s={16}>กลั่น</T><C x={50} y={120} r={30} f="#cfe9fb" /><P d="M42 92V62H58V92M58 70L136 104" w={4} /><Float><Em x={50} y={186} s={28}>🔥</Em></Float><g className="m1-drip"><E x={142} y={124} rx={4} ry={6} f="#3b9bd6" w={1} /></g><P d="M124 142V180H160V142" /><rect x="126" y="162" width="32" height="17" fill="#a9d6f5" /><T x={92} y={216} s={13}>จุดเดือดต่างกัน</T>
    <T x={238} y={22} s={16}>โครมาโทกราฟี</T><rect x="216" y="36" width="44" height="142" fill="#fff" stroke={INK} strokeWidth="2.5" /><Water x={204} y={164} w={68} h={26} /><P d="M204 140V190H272V140" />
    <Float><E x={238} y={64} rx={13} ry={7} f="#ffe27a" w={1} /></Float><Float d={0.3}><E x={238} y={94} rx={13} ry={7} f="#ff8a80" w={1} /></Float><Float d={0.6}><E x={238} y={126} rx={13} ry={7} f="#7fb4e6" w={1} /></Float><T x={238} y={216} s={13}>สีวิ่งไม่เท่ากัน</T>
    <T x={360} y={22} s={16}>กรวยแยก</T><P d="M326 46Q320 116 354 146V182H366V146Q400 116 394 46Z" f="#ffe27a" /><P d="M329 98Q336 130 354 146V182H366V146Q384 130 391 98Z" f="#a9d6f5" /><T x={360} y={78} s={13}>น้ำมัน</T><T x={360} y={120} s={13}>น้ำ</T><T x={360} y={216} s={13}>ไม่รวมกัน</T>
  </>],
  reflect: [236, "ซ้าย แสงสะท้อน มุมตกกระทบเท่ากับมุมสะท้อน ขวา แสงหักเหเมื่อลงน้ำ", <>
    <T x={104} y={22} s={16}>สะท้อน</T><T x={316} y={22} s={16}>หักเห</T><rect x="14" y="176" width="180" height="12" rx="4" fill="#b8c7d6" stroke={INK} strokeWidth="2.5" />
    <path d="M104 46V176" stroke={INK} strokeWidth="2" strokeDasharray="6 5" /><Pulse><A d="M24 56L98 166" /><A d="M110 166L180 62" c="#3b9bd6" /></Pulse><path d="M80 138A44 44 0 0 1 104 130M104 130A44 44 0 0 1 128 138" fill="none" stroke="#e2574c" strokeWidth="3" /><T x={84} y={122} s={13}>35°</T><T x={125} y={122} s={13}>35°</T><T x={144} y={44} s={12}>เส้นปกติ</T><T x={104} y={212} s={14}>มุมตก = มุมสะท้อน</T>
    <Water x={222} y={112} w={190} h={76} /><path d="M316 46V188" stroke={INK} strokeWidth="2" strokeDasharray="6 5" /><Pulse><A d="M240 40L312 108" /><A d="M316 112L350 180" c="#c2563a" /></Pulse><path d="M316 112L388 180" stroke="#fff" strokeWidth="3" strokeDasharray="6 6" /><T x={384} y={100} s={14}>อากาศ</T><T x={250} y={140} s={14}>น้ำ</T><T x={316} y={212} s={14}>แสงเปลี่ยนทิศที่ผิวน้ำ</T>
  </>],
  earth: [260, "โลกผ่าครึ่งแสดงเปลือกโลก เนื้อโลก แก่นโลก และวัฏจักรหินสามชนิด", <>
    <C x={100} y={122} r={92} f="#c98f5a" w={4} /><C x={100} y={122} r={82} f="#ff9c5a" /><g className="m1-glow"><C x={100} y={122} r={40} f="#ffe27a" /></g><T x={100} y={127}>แก่นโลก</T><T x={100} y={66}>เนื้อโลก</T><T x={100} y={238} s={14}>เปลือกโลก = ชั้นนอกบาง ๆ</T>
    <Bx x={256} y={14} w={110} h={48} f="#ffb9ae">🌋 อัคนี</Bx><Bx x={214} y={176} w={92} h={48} f="#f3d18f">🏜️ ตะกอน</Bx><Bx x={324} y={176} w={88} h={48} f="#d9c5f5">💎 แปร</Bx>
    <Pulse><A d="M284 70L256 166" /><A d="M312 200H320" /><A d="M372 168L338 72" /></Pulse><T x={232} y={114} s={13}>ผุพัง ทับถม</T><T x={390} y={106} s={13}>หลอม</T><T x={390} y={124} s={13}>แล้วเย็น</T><T x={314} y={248} s={13}>ร้อนและกดทับ</T>
  </>],
  soil: [226, "เทน้ำลงดินทราย ดินร่วน ดินเหนียว น้ำผ่านดินทรายมากที่สุด", <>
    {([["ดินทราย", "#f3d18f", 40, 9], ["ดินร่วน", "#a9764a", 24, 6], ["ดินเหนียว", "#7d5138", 7, 3]] as const).map(([t, f, h, r], i) => { const x = 70 + i * 140; return <g key={t}>
      <T x={x} y={20} s={16}>{t}</T><rect x={x - 40} y="32" width="80" height="66" fill={f} stroke={INK} strokeWidth="2.5" />{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <C key={k} x={x - 28 + (k % 4) * 19} y={50 + Math.floor(k / 4) * 28} r={r} f="#ffffff66" w={1.2} />)}
      {i < 2 && <g className="m1-drip" style={later(i * 0.3)}><E x={x} y={116} rx={i ? 4 : 6} ry={i ? 6 : 9} f="#3b9bd6" w={1} /></g>}<P d={`M${x - 32} 130V180H${x + 32}V130`} /><rect x={x - 30} y={179 - h} width="60" height={h} fill="#7fc1ee" /><T x={x} y={208} s={14}>{["ซึมเร็ว", "พอดี ปลูกผัก", "อุ้มน้ำ ทำนา"][i]}</T></g>; })}
  </>],
  eclipse: [280, "สุริยุปราคา จันทร์อยู่กลาง จันทรุปราคา โลกอยู่กลาง และน้ำขึ้นน้ำลง", <>
    <rect x="4" y="4" width="412" height="90" rx="16" fill="#27315f" /><rect x="4" y="102" width="412" height="90" rx="16" fill="#27315f" />
    {[0, 98].map((y, i) => <At key={y} x={0} y={y}><At x={50} y={42} k={0.85}><Sun r={24} /></At>
      {i === 0 ? <><path d="M196 32L330 44V50L196 54Z" fill="#000" opacity=".5" /><Float><C x={190} y={43} r={12} f="#c9cedd" /></Float><C x={336} y={46} r={25} f="#7fc1ee" /></> : <><path d="M212 20L372 30V60L212 70Z" fill="#000" opacity=".5" /><C x={204} y={45} r={25} f="#7fc1ee" /><Float><C x={336} y={45} r={12} f="#c96a4a" /></Float></>}
      <T x={i ? 336 : 190} y={82} s={13} c="#fff">จันทร์</T><T x={i ? 204 : 336} y={86} s={13} c="#fff">โลก</T><T x={i ? 118 : 118} y={24} s={13} c="#ffe27a">{i ? "จันทรุปราคา" : "สุริยุปราคา"}</T><T x={118} y={74} s={12} c="#fff">{i ? "ขึ้น 15 ค่ำ" : "แรม 15 ค่ำ"}</T></At>)}
    <C x={70} y={236} r={18} f="#b9e3a4" /><Pulse><E x={70} y={236} rx={40} ry={20} /></Pulse><Em x={136} y={244} s={24}>🌕</Em><T x={104} y={274} s={13}>น้ำเกิด: ต่างกันมาก</T><C x={290} y={236} r={18} f="#b9e3a4" /><Pulse d={0.5}><E x={290} y={236} rx={26} ry={23} /></Pulse><Em x={350} y={244} s={24}>🌓</Em><T x={316} y={274} s={13}>น้ำตาย: ต่างกันน้อย</T>
  </>],
  space: [250, "จรวดพ่นแก๊สลงแล้วพุ่งขึ้น ดาวเทียมโคจรรอบโลก", <>
    <rect x="4" y="4" width="412" height="242" rx="18" fill="#27315f" />
    <Bob><P d="M70 150V84Q84 40 98 84V150Z" f="#fff" /><C x={84} y={96} r={7} f="#7fc1ee" /><P d="M70 128L54 156H70M98 128L114 156H98" f="#ff8a80" /></Bob><g className="m1-drip"><Em x={84} y={192} s={34}>🔥</Em></g><A d="M36 150V80" c="#ffe27a" w={5} /><T x={84} y={232} c="#fff" s={14}>พ่นลง จึงพุ่งขึ้น</T>
    <C x={276} y={126} r={40} f="#7fc1ee" /><P d="M250 116Q268 92 286 108Q296 126 274 134Q256 138 250 116Z" f="#b9e3a4" w={1.5} /><circle cx="276" cy="126" r="84" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 7" /><g className="m1-turn" style={{ transformOrigin: "276px 126px", transformBox: "view-box", animationDuration: "9s" }}><Em x={276} y={52} s={32}>🛰️</Em></g><T x={276} y={236} c="#fff" s={14}>ดาวเทียมโคจรรอบโลก</T>
  </>],
  charge: [264, "ขั้วแม่เหล็กต่างกันดูด เหมือนกันผลัก และแม่เหล็กไฟฟ้าทำจากลวดพันตะปู", <>
    <Mag x={62} y={34} /><Mag x={160} y={34} /><Pulse><A d="M78 64H104" /><A d="M144 64H118" /></Pulse><T x={111} y={90}>ขั้วต่างกัน ดูด</T>
    <Mag x={268} y={34} /><Mag x={372} y={34} flip /><Pulse><A d="M304 64H280" c="#e2574c" /><A d="M336 64H360" c="#e2574c" /></Pulse><T x={320} y={90}>ขั้วเหมือนกัน ผลัก</T>
    <C x={40} y={140} r={20} f="#ff9c8f" /><T x={40} y={148} s={24}>+</T><C x={98} y={140} r={20} f="#a9d6f5" /><T x={98} y={147} s={24}>−</T><T x={69} y={186}>ดูด</T><C x={150} y={140} r={20} f="#ff9c8f" /><T x={150} y={148} s={24}>+</T><C x={208} y={140} r={20} f="#ff9c8f" /><T x={208} y={148} s={24}>+</T><T x={179} y={186}>ผลัก</T>
    <P d="M262 140H392L404 146L392 152H262Z" f="#c3cad2" />{[0, 1, 2, 3, 4, 5].map((i) => <P key={i} d={`M${282 + i * 14} 134L${290 + i * 14} 158`} c="#d9772b" w={4} />)}<P d="M282 134V206H298M360 158V206H342" c="#d9772b" /><Bx x={298} y={192} w={44} h={28} f="#ffe27a">− +</Bx><Float><Em x={398} y={186} s={22}>📎</Em></Float><T x={322} y={244}>แม่เหล็กไฟฟ้า</T><T x={110} y={228} s={14}>จำ: ต่างดูด เหมือนผลัก</T>
  </>],

  nouns: [250, "ตัวอย่างคำนามหนึ่งและหลาย", <><Row y={4} items={[["🦊", "fox"], ["🍃", "leaf"], ["👶", "child"], ["🐑", "sheep"]]} />{[52, 158, 262, 368].map((x) => <A key={x} d={`M${x} 118V130`} w={3} />)}<Row y={134} items={[["🦊🦊", "foxes", "+ es"], ["🍃🍃", "leaves", "f → ves"], ["👶👧", "children", "เปลี่ยนรูป"], ["🐑🐑", "sheep", "เหมือนเดิม"]]} /></>],
  articles: [150, "a banana, an hour, the sun", <><Row y={4} items={[["🍌", "a banana", "เสียงพยัญชนะ"], ["⏳", "an hour", "เสียงสระ"], ["☀️", "the sun", "มีสิ่งเดียว"], ["🎾", "play tennis", "ไม่ใส่"]]} /><Note y={142}>ฟัง “เสียง” ตัวแรก ไม่ใช่ดูตัวอักษร</Note></>],
  pronouns: [206, "She gives him her book.", <><T x={78} y={24}>ประธาน</T><T x={232} y={24}>กรรม</T><T x={318} y={24}>ของใคร</T><Words y={34} w={[["She", F[0]], ["gives"], ["him", F[2]], ["her", F[1]], ["book."]]} /><Float><Em x={110} y={132} s={46}>👧</Em></Float><A d="M146 118H262" /><Em x={204} y={106} s={28}>📕</Em><Float d={0.4}><Em x={304} y={132} s={46}>👦</Em></Float><Words y={156} w={[["The book is"], ["hers", F[1]], ["→ ไม่มีคำนามตาม"]]} /></>],
  svagree: [200, "The girl sings, the girls sing", <><Float><Em x={50} y={54} s={40}>👧</Em></Float><Words y={24} w={[["The girl"], ["sings", F[1]]]} /><T x={350} y={46}>คนเดียว + s</T><Float d={0.4}><Em x={50} y={118} s={30}>👧👧</Em></Float><Words y={88} w={[["The girls"], ["sing", F[2]]]} /><T x={350} y={110}>หลายคน ไม่มี s</T><Words y={148} w={[["One", F[0]], ["of the girls"], ["sings", F[1]]]} /></>],
  phrasal: [250, "ภาพของ look for, look after, look up, look out, keep on และ keep out", <><Row y={4} items={[["🔑🔍", "look for", "มองหา"], ["👶❤️", "look after", "ดูแล"], ["📖🔎", "look up", "ค้นหา"]]} /><Row y={128} items={[["⚠️🚲", "look out", "ระวัง"], ["🏃💨", "keep on", "ทำต่อไป"], ["🚧🐕", "keep out", "ห้ามเข้า"]]} /></>],
  adjorder: [230, "small, smaller, the smallest และลำดับคำคุณศัพท์", <><Em x={70} y={74} s={50}>🎁</Em><Em x={210} y={74} s={36}>🎁</Em><Float><Em x={350} y={74} s={22}>🎁</Em></Float><T x={70} y={102}>small</T><T x={210} y={102}>smaller</T><T x={350} y={102}>the smallest</T><P d="M10 116H410" c="#d8c9bb" /><Words y={140} w={[["a"], ["pretty", F[3]], ["small", F[0]], ["old", F[1]], ["red", F[4]], ["box"]]} /><T x={210} y={196} s={14}>ความเห็น → ขนาด → อายุ → สี → คำนาม</T><Em x={210} y={224} s={22}>🎁</Em></>],
  adverbs: [190, "The dog ran quickly in the park yesterday.", <><Float><Em x={210} y={52} s={46}>🐕💨</Em></Float><Words y={74} w={[["ran"], ["quickly", F[0]], ["in the park", F[1]], ["yesterday", F[2]]]} /><T x={122} y={128}>อย่างไร</T><T x={216} y={128}>ที่ไหน</T><T x={330} y={128}>เมื่อไร</T><Words y={148} w={[["She"], ["always", F[3]], ["smiles."], ["It is"], ["never", F[3]], ["late."]]} /></>],
  inonat: [284, "กรวยเวลา in กว้างสุด on แคบลง at แคบสุด และภาพ into across through", <><P d="M30 10H390L330 62H90Z" f={F[0]} /><P d="M90 66H330L274 112H146Z" f={F[1]} /><P d="M148 116H272L210 160Z" f={F[3]} /><T x={210} y={44} s={16}>in · May, 2020, Thailand</T><T x={210} y={96} s={16}>on · Monday</T><T x={210} y={134} s={16}>at · 7:00</T><Row y={166} items={[["🚪", "into"], ["🌉", "across"], ["🚇", "through"], ["🛣️", "along"]]} /></>],
  connect: [250, "because ชี้สาเหตุ so ชี้ผล although ขัดแย้ง", <><Bx x={14} y={14} w={130} h={56} f={F[2]}>🌧️ It rained</Bx><Bx x={276} y={14} w={130} h={56} f={F[1]}>🏠 stay home</Bx><Pulse><A d="M150 32H266" /><A d="M270 56H154" c="#3b9bd6" /></Pulse><T x={208} y={24} c="#c2563a">so = ผล</T><T x={210} y={78} c="#2f7fb5" s={14}>because = เหตุ</T><Row y={96} items={[["😫🏆", "although", "ขัดแย้ง"], ["➕", "besides", "เพิ่ม"], ["🍎🍌", "such as", "ตัวอย่าง"]]} /><Note y={236}>because + ประโยค · because of + คำนาม</Note></>],
  present: [250, "เส้นเวลา Present Tense 4 แบบ", <><Time rows={[{ name: "Simple", dots: [10, 30, 50, 70, 90] }, { name: "Continuous", bar: [42, 58] }, { name: "Perfect", dots: [22, 50] }, { name: "Perf. Continuous", bar: [16, 56] }]} /></>],
  past: [250, "เส้นเวลา Past Tense 4 แบบ", <><Time rows={[{ name: "Simple", dots: [28] }, { name: "Continuous", bar: [14, 40] }, { name: "ถูกแทรก (when)", bar: [14, 40], star: 28 }, { name: "Perfect + Simple", dots: [10, 32] }]} /></>],
  future: [250, "เส้นเวลา Future", <><Time rows={[{ name: "will + V", dots: [80] }, { name: "be going to", dots: [66] }, { name: "will be V-ing", bar: [70, 92] }, { name: "will have V3", bar: [54, 80], dots: [80] }]} /></>],
  passive: [216, "The cat ate the fish เปลี่ยนเป็น The fish was eaten by the cat", <><Em x={110} y={44} s={38}>🐱</Em><A d="M140 32H270" /><Float><Em x={310} y={44} s={38}>🐟</Em></Float><Words y={60} w={[["The cat", F[3]], ["ate"], ["the fish.", F[2]]]} /><Pulse><A d="M126 98Q140 128 268 150" /><A d="M296 98Q280 128 140 150" c="#3b9bd6" /></Pulse><Words y={158} w={[["The fish", F[2]], ["was eaten", F[0]], ["by"], ["the cat.", F[3]]]} /><Note y={210}>be + V3 = ถูกกระทำ</Note></>],
  modals: [250, "ภาพประกอบกริยาช่วย", <><Row y={4} items={[["💪", "can", "ทำได้"], ["💡", "should", "ควร"], ["🚨", "must", "ต้อง"]]} /><Row y={128} items={[["🤔☁️", "might", "อาจจะ"], ["⛔", "mustn't", "ห้าม"], ["😌", "don't have to", "ไม่จำเป็น"]]} /></>],
  relative: [250, "I know a man who cooks well.", <><Row y={4} items={[["🧑", "who", "คน"], ["🎒", "which", "สิ่งของ"], ["🏠", "where", "สถานที่"], ["🔑", "whose", "ของใคร"]]} /><Words y={134} w={[["I know a man."], ["He", F[3]], ["cooks well."]]} /><Pulse><A d="M210 172V194" /></Pulse><Words y={204} w={[["I know a man"], ["who", F[3]], ["cooks well."]]} /></>],
  speech: [236, "คำพูดตรง I am tired เปลี่ยนเป็น Tom said that he was tired", <><At x={50} y={62}><Kid f="#a9d6f5" sad /></At><P d="M100 30H340Q356 30 356 46V66Q356 82 340 82H120L96 96L102 78Q92 74 92 62V44Q92 30 100 30Z" f="#fff" /><T x={224} y={62} s={18}>“I am tired.”</T><Pulse><A d="M224 92V124" /></Pulse><Words y={134} w={[["Tom said that"], ["he", F[0]], ["was", F[3]], ["tired."]]} /><T x={210} y={192}>I → he · am → was</T><Note y={222}>เล่าต่อ = ถอยเวลา 1 ขั้น</Note></>],
  tags: [190, "It is hot, isn't it? และ You aren't sad, are you?", <><Float><Em x={40} y={50} s={36}>🥵</Em></Float><At x={24} y={0}><Words y={24} w={[["It is hot,", F[1]], ["isn't it?", F[3]]]} /></At><T x={234} y={78}>➕ บอกเล่า → ➖ ปฏิเสธ</T><Float d={0.4}><Em x={40} y={134} s={36}>🙂</Em></Float><At x={24} y={0}><Words y={106} w={[["You aren't sad,", F[3]], ["are you?", F[1]]]} /></At><T x={234} y={162}>➖ ปฏิเสธ → ➕ บอกเล่า</T></>],
  punct: [204, "เครื่องหมายวรรคตอนภาษาอังกฤษ", <>{([[".", "จบ"], [",", "คั่น"], ["?", "ถาม"], ["!", "ตกใจ"], ["'", "เจ้าของ / ย่อ"], [":", "รายการ"], [";", "เชื่อม"], ["“ ”", "คำพูด"]] as const).map(([m, t], i) => { const x = 54 + (i % 4) * 104, y = i < 4 ? 6 : 106; return <g key={t}><rect x={x - 47} y={y} width="94" height="92" rx="16" fill={F[i % 5]} stroke={INK} strokeWidth="2.5" /><Float d={i * 0.12}><T x={x} y={y + 54} s={44}>{m}</T></Float><T x={x} y={y + 80} s={13}>{t}</T></g>; })}</>],
  quantity: [250, "many ใช้กับแอปเปิล much ใช้กับนม", <><Row y={4} items={[["🍎🍎🍎", "many / a few", "นับได้"], ["🥛", "much / a little", "นับไม่ได้"]]} /><Row y={128} items={[["🍞", "a slice of", "แผ่น"], ["🍼", "a bottle of", "ขวด"], ["☕", "a cup of", "ถ้วย"], ["👟", "a pair of", "คู่"]]} /></>],
  gerund: [196, "คนรู้สึก -ed สิ่งที่ทำให้รู้สึก -ing", <><rect x="6" y="6" width="198" height="150" rx="18" fill={F[1]} opacity=".6" /><rect x="216" y="6" width="198" height="150" rx="18" fill={F[0]} opacity=".6" /><Float><Em x={105} y={72} s={50}>🤩</Em></Float><T x={105} y={106} s={18}>I am excited</T><T x={105} y={136}>คนรู้สึก = -ed</T><Float d={0.4}><Em x={315} y={72} s={50}>🎢</Em></Float><T x={315} y={106} s={17}>It is exciting</T><T x={315} y={136}>ตัวทำให้รู้สึก = -ing</T><Note y={184}>enjoy + V-ing · want + to + V</Note></>],
  ifwish: [250, "เงื่อนไข 4 แบบ", <>{([["🧊🔥", "จริงเสมอ", "If + V1, V1"], ["🌧️☔", "เป็นไปได้", "If + V1, will + V"], ["🦸💭", "สมมติ", "If + V2, would + V"], ["⏮️😢", "อดีตแก้ไม่ได้", "If + had V3, would have V3"]] as const).map(([e, a, b], i) => <g key={a}><rect x="6" y={4 + i * 61} width="408" height="54" rx="16" fill={F[i]} stroke={INK} strokeWidth="2.5" /><Float d={i * 0.2}><Em x={46} y={42 + i * 61} s={26}>{e}</Em></Float><T x={86} y={37 + i * 61} a="start">{a}</T><T x={404} y={37 + i * 61} a="end" s={15} c="#a3432a">{b}</T></g>)}</>],
  jobs: [250, "ภาพอาชีพ", <><Row y={4} items={[["🐶🩺", "vet", "สัตวแพทย์"], ["📐🏠", "architect", "สถาปนิก"], ["⚙️🌉", "engineer", "วิศวกร"]]} /><Row y={128} items={[["🔬", "scientist", "นักวิทย์"], ["🚒", "firefighter", "นักดับเพลิง"], ["🏅", "athlete", "นักกีฬา"]]} /></>],
  festival: [250, "ภาพเทศกาลและความรู้สึก", <><Row y={4} items={[["🎆", "fireworks", "ดอกไม้ไฟ"], ["🎀", "decorate", "ตกแต่ง"], ["🎉", "celebrate", "ฉลอง"]]} /><Row y={128} items={[["😤", "annoyed", "รำคาญ"], ["😎", "confident", "มั่นใจ"], ["🌞", "optimistic", "แง่ดี"]]} /></>],
};

export function GradeArt({ id }: { id: string }) {
  const art = Object.hasOwn(ART, id) ? ART[id] : undefined;
  if (!art) return null;
  return <svg viewBox={`0 0 420 ${art[0]}`} role="img" aria-label={art[1]} className="mx-auto w-full max-w-xl"><ArrowDefs />{art[2]}</svg>;
}
