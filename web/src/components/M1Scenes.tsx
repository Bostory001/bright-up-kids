import type { ReactNode } from "react";
import { A, ArrowDefs, At, Bx, C, E, Hi, HOLY, INK, P, Sun, T } from "@/components/M1Doodle";

// ภาพเคลื่อนไหวของหน้าตะลุยโจทย์ (viewBox 420×270) · วาดเอง · ขยับด้วย CSS ตามเลขจังหวะ s
const On = ({ s, at, to = 9, children }: { s: number; at: number; to?: number; children: ReactNode }) => (s >= at && s <= to ? <g className="m1-in">{children}</g> : null);
/** เลื่อน/หมุน/ย่อไปหาค่าใหม่อย่างนุ่มเมื่อจังหวะเปลี่ยน */
const Mv = ({ x, y, k = 1, r = 0, o = 1, children }: { x: number; y: number; k?: number; r?: number; o?: number; children: ReactNode }) => <g className="m1-mv" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${k})`, opacity: o }}>{children}</g>;
const Bob = ({ children }: { children: ReactNode }) => <g className="m1-bob">{children}</g>;
/** แถบป้ายล่าง จังหวะปัจจุบันสว่าง */
const Chips = ({ s, y, labels, f }: { s: number; y: number; labels: string[]; f: string[] }) => <>{labels.map((l, i) => { const w = 396 / labels.length; return <g key={l} className="m1-mv" style={{ opacity: s >= i ? 1 : 0.28 }}><rect x={12 + i * w + 4} y={y} width={w - 8} height="34" rx="12" fill={f[i]} stroke={s === i ? "#e2574c" : INK} strokeWidth={s === i ? 4.5 : 2} /><T x={12 + i * w + w / 2} y={y + 23} s={16}>{l}</T></g>; })}</>;
const PAL = ["#ffb9ae", "#ffe27a", "#b9e3a4", "#a9d6f5"];

const Kid = ({ f, sad, hair = "#5b3a29" }: { f: string; sad?: boolean; hair?: string }) => <><P d="M-17 40V8Q-17 -5 0 -5Q17 -5 17 8V40Z" f={f} /><C x={0} y={-22} r={18} f="#ffe0c2" /><P d="M-18 -23Q-18 -43 0 -43Q18 -43 18 -23Q8 -33 -18 -23Z" f={hair} /><C x={-6} y={-20} r={1.8} f={INK} /><C x={6} y={-20} r={1.8} f={INK} /><P d={sad ? "M-6 -9Q0 -15 6 -9" : "M-6 -13Q0 -7 6 -13"} w={2} /></>;
const Bag = () => <><P d="M-9 -8Q-9 -20 0 -20Q9 -20 9 -8" /><rect x="-16" y="-9" width="32" height="24" rx="6" fill="#ff9fc0" stroke={INK} strokeWidth="2.5" /><C x={0} y={2} r={3} f="#ffe27a" w={1.5} /></>;
const Thief = () => <><Kid f="#7d8597" hair="#3c4457" /><P d="M-18 -21H18" c="#3c4457" w={8} /><C x={-6} y={-21} r={2.4} f="#fff" w={0} /><C x={6} y={-21} r={2.4} f="#fff" w={0} /></>;
const Lotus = ({ f = "#ffb3cf" }: { f?: string }) => <><P d="M0 8Q-24 8 -25 -9Q-12 -8 0 8Q12 -8 25 -9Q24 8 0 8Z" f={f} /><P d="M0 8Q-15 -7 0 -23Q15 -7 0 8Z" f={f} /></>;
const Wheel = ({ r = 18 }: { r?: number }) => <><C x={0} y={0} r={r} f="#ffe27a" w={3.5} />{[0, 45, 90, 135].map((a) => <path key={a} d={`M${-r} 0H${r}`} transform={`rotate(${a})`} stroke={INK} strokeWidth="2.2" />)}<C x={0} y={0} r={4} f="#fff" /></>;
const Paper = ({ f = "#fff" }: { f?: string }) => <><P d="M-14 -18H8L14 -11V18H-14Z" f={f} /><P d="M-8 -7H7M-8 1H8M-8 9H4" w={2} /></>;
const Bang = () => <><C x={0} y={0} r={13} f="#e2574c" w={0} /><P d="M-5 -5L5 5M5 -5L-5 5" c="#fff" w={4} /></>;
const Tick = () => <><C x={0} y={0} r={13} f="#3f9b56" w={0} /><P d="M-6 0L-1 5L7 -5" c="#fff" w={4} /></>;
const Hall = ({ f, children }: { f: string; children: ReactNode }) => <><P d="M-46 -24L0 -52L46 -24Z" f={f} /><rect x="-40" y="-24" width="80" height="54" fill="#fffdf5" stroke={INK} strokeWidth="2.5" /><P d="M-28 -18V26M28 -18V26" c={f} w={8} /><rect x="-48" y="30" width="96" height="8" rx="2" fill={f} stroke={INK} strokeWidth="2.5" />{children}</>;

const SCENES: Record<string, (s: number) => ReactNode> = {
  truths: (s) => <>
    <P d="M20 206H400" c="#c9a27c" w={4} />
    <At x={92} y={164}><Kid f="#a9d6f5" sad={s < 2} /></At>
    <P d="M196 164H264L256 204H204Z" f="#e79a6b" /><P d="M202 164Q230 154 258 164Z" f={s < 3 ? "#c9a27c" : "#7a553c"} />
    <g className="m1-mv" style={{ transformOrigin: "230px 158px", transform: `rotate(${s < 3 ? 34 : 0}deg)` }}>
      <P d="M230 158V88" c={s < 3 ? "#a58b4f" : "#4f9d4a"} w={5} /><P d="M230 132Q202 130 198 108Q224 106 230 132ZM230 118Q258 116 262 94Q236 92 230 118Z" f={s < 3 ? "#d9c27c" : "#8fd17f"} />
      <At x={230} y={80}>{s < 3 ? <P d="M-10 4Q0 -14 10 4Q4 12 -10 4Z" f="#d9b08c" /> : <Bob>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-13" rx="8" ry="11" transform={`rotate(${a})`} fill="#ff9fc0" stroke={INK} strokeWidth="2" />)}<C x={0} y={0} r={7} f="#ffe27a" /></Bob>}</At>
    </g>
    <On s={s} at={0} to={0}><Hi x={92} y={96} w={104} c="#ffd0c7">ทำไมเหี่ยว</Hi></On>
    <On s={s} at={1} to={1}><C x={230} y={168} r={34} w={5} /><P d="M254 192L282 220" w={9} /><Hi x={330} y={140} w={104}>ลืมรดน้ำ!</Hi></On>
    <On s={s} at={2} to={2}><P d="M300 40Q296 16 326 20Q344 2 364 20Q396 18 392 46Q402 74 370 76Q346 92 326 76Q294 74 300 40Z" f="#fff" /><C x={290} y={92} r={6} f="#fff" /><C x={278} y={106} r={3.5} f="#fff" /><At x={346} y={46}><Bob>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-12" rx="7" ry="10" transform={`rotate(${a})`} fill="#ff9fc0" stroke={INK} strokeWidth="2" />)}<C x={0} y={0} r={6} f="#ffe27a" /></Bob></At></On>
    <Mv x={s < 3 ? 356 : 304} y={s < 3 ? 184 : 92} r={s < 3 ? 0 : -28}><P d="M-20 -16H18V18H-20Z" f="#7fc4ee" /><P d="M-20 6L-44 -12M-48 -6L-40 -18" w={4} /><P d="M18 -10Q36 -8 34 4Q32 14 18 12" /></Mv>
    <On s={s} at={3}><g className="m1-drip"><P d="M256 104V112M248 118V126M260 128V136M252 142V150" c="#3b9bd6" w={4} /></g></On>
    <Chips s={s} y={222} labels={["ทุกข์", "สมุทัย", "นิโรธ", "มรรค"]} f={PAL} />
  </>,
  places: (s) => {
    const p = [[62, 176], [160, 92], [258, 176], [356, 92]];
    return <>
      <P d="M62 176Q96 84 160 92T258 176T356 92" c="#d8c9bb" w={14} /><path d="M62 176Q96 84 160 92T258 176T356 92" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="8 10" />
      {[["ลุมพินีวัน", "ประสูติ"], ["พุทธคยา", "ตรัสรู้"], ["สารนาถ", "สอนครั้งแรก"], ["กุสินารา", "ปรินิพพาน"]].map(([a, b], i) => <g key={a} className="m1-mv" style={{ opacity: s >= i ? 1 : 0.3 }}>
        <C x={p[i][0]} y={p[i][1]} r={33} f={PAL[i]} w={s === i ? 5 : 2.5} />
        <At x={p[i][0]} y={p[i][1]}>{[<Lotus key="a" />, <g key="b"><P d="M0 22V4" w={6} /><P d="M-24 4Q-26 -20 0 -24Q26 -20 24 4Q0 12 -24 4Z" f="#8fd17f" /></g>, <g key="c" className={s === 2 ? "m1-turn" : undefined}><Wheel /></g>, <P key="d" d="M0 -26V-18Q18 -8 17 14H-17Q-18 -8 0 -18M-22 14H22V21H-22Z" f="#fff" />][i]}</At>
        <T x={p[i][0]} y={p[i][1] + 53} s={16}>{a}</T><T x={p[i][0]} y={p[i][1] + 71} s={14} c="#c2563a">{b}</T><Bx x={p[i][0] - 44} y={p[i][1] - 42} w={24} h={24} f="#fff" s={14}>{i + 1}</Bx>
      </g>)}
      <Mv x={p[s][0] + 30} y={p[s][1] - 34}><Bob><P d="M0 14Q-15 -4 -12 -14Q0 -28 12 -14Q15 -4 0 14Z" f="#e2574c" /><C x={0} y={-10} r={4.5} f="#fff" w={0} /></Bob></Mv>
      <On s={s} at={3}><Hi x={108} y={26} w={190}>เกิด → รู้ → สอน → ดับ</Hi></On>
    </>;
  },
  moons: (s) => <>
    <rect x="10" y="6" width="400" height="86" rx="18" fill="#2f3a68" /><g className="m1-glow" fill="#fff3b0">{[[36, 24], [60, 70], [150, 20], [178, 74], [300, 20], [384, 30], [396, 76]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}</g>
    <Mv x={[104, 224, 246, 304][s]} y={49}><circle r="34" fill="#fff3b0" opacity=".22" className="m1-glow" /><C x={0} y={0} r={25} f="#fff3b0" />{s === 2 ? <path d="M0 -25A25 25 0 0 1 0 25Z" fill="#5d6791" /> : <><circle cx="-8" cy="-6" r="4.5" fill="#f0dc8a" /><circle cx="8" cy="8" r="6" fill="#f0dc8a" /></>}</Mv>
    <On s={s} at={2} to={2}><Bx x={284} y={18} w={118} h={30} f="#d9c5f5" s={14}>+ 8 วัน</Bx><T x={343} y={66} s={14} c="#fff">อัฏฐมีบูชา</T><T x={343} y={83} s={12} c="#fff">ถวายพระเพลิง</T></On>
    <On s={s} at={3}><Bx x={62} y={32} w={130} h={34} f="#fff08a" s={18}>6 + 2 = 8</Bx></On>
    <P d="M24 116H396" w={4} /><T x={30} y={138} s={12}>เดือน</T>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => <g key={m}><C x={m * 40 - 16} y={116} r={[3, 6, 8].includes(m) ? 14 : 6} f={m === 3 || (m === 6 && s >= 1) || (m === 8 && s >= 3) ? "#ffe27a" : "#fff"} />{[3, 6, 8].includes(m) && <T x={m * 40 - 16} y={121} s={14}>{m}</T>}</g>)}
    {([["magha", "มาฆบูชา", "พระ 1,250 รูป", 0], ["visakha", "วิสาขบูชา", "เกิด รู้ ดับ", 1], ["asanha", "อาสาฬหบูชา", "เทศน์ครั้งแรก", 3]] as const).map(([k, a, b, at], i) => <On key={k} s={s} at={at}><At x={10 + i * 135} y={146} k={0.76}>{HOLY[k]}</At><Hi x={75 + i * 135} y={230} w={114} c={["#fff08a", "#ffd0c7", "#d2f0d8"][i]}>{a}</Hi><T x={75 + i * 135} y={254} s={13}>{b}</T></On>)}
  </>,
  faiths: (s) => <>
    {[["พุทธ", "พระพุทธเจ้า", "พระไตรปิฎก"], ["คริสต์", "พระเยซู", "ไบเบิล"], ["อิสลาม", "นบีมุฮัมมัด", "อัลกุรอาน"], ["พราหมณ์-ฮินดู", "ไม่มีศาสดา", "พระเวท"]].map(([a, b, c], i) => <Mv key={a} x={60 + i * 100} y={s >= i ? 0 : 40} o={s >= i ? 1 : 0}>
      <rect x="-46" y="12" width="92" height="246" rx="16" fill={PAL[i]} stroke={s === i ? "#e2574c" : INK} strokeWidth={s === i ? 4.5 : 2.5} />
      <C x={0} y={54} r={31} f="#fff" /><At x={0} y={54}>{[<g key="a" className={s === 0 ? "m1-turn" : undefined}><Wheel r={20} /></g>, <P key="b" d="M0 -20V21M-13 -7H13" c="#c2563a" w={7} />, <g key="c"><path d="M7 -19A20 20 0 1 0 7 19A15.5 15.5 0 1 1 7 -19Z" fill="#3f9b56" /><path d="M12 -8L14 -2L20 -2L15 2L17 8L12 4L7 8L9 2L4 -2L10 -2Z" fill="#3f9b56" /></g>, <T key="d" x={0} y={8} s={20} c="#e8743b">โอม</T>][i]}</At>
      <T x={0} y={108} s={i === 3 ? 12.5 : 17}>{a}</T><rect x="-41" y="120" width="82" height="30" rx="10" fill="#fff" /><T x={0} y={140} s={12.5} c={i === 3 ? "#c2352b" : INK}>{b}</T>
      <P d="M0 178Q-16 168 -34 174V214Q-16 208 0 218Q16 208 34 214V174Q16 168 0 178V218" f="#fff" /><P d="M-26 184Q-16 181 -8 185M-26 194Q-16 191 -8 195M26 184Q16 181 8 185M26 194Q16 191 8 195" w={1.6} /><T x={0} y={242} s={14}>{c}</T>
    </Mv>)}
  </>,
  ovada: (s) => <>
    {[["ละชั่ว", "ไม่แกล้งเพื่อน"], ["ทำดี", "ช่วยงานส่วนรวม"], ["ใจผ่องใส", "ฝึกใจให้สงบ"]].map(([a, b], i) => { const on = s >= i; return <g key={a}>
      <Mv x={76 + i * 134} y={72} k={s === i || (i === 2 && s === 3) ? 1.12 : 1} o={on ? 1 : 0.3}><C x={0} y={0} r={48} f={["#ffb9ae", "#b9e3a4", "#ffe27a"][i]} w={3} />{[<P key="a" d="M-15 26V-10Q-15 -17 -10 -17Q-6 -17 -6 -10V-20Q-6 -27 -1 -27Q4 -27 4 -20V-17Q4 -23 9 -23Q14 -23 14 -16V8Q14 26 0 28Z" f="#ffe0c2" />, <Bob key="b"><P d="M0 26Q-32 2 -24 -14Q-14 -30 0 -12Q14 -30 24 -14Q32 2 0 26Z" f="#3f9b56" /></Bob>, <g key="c" className="m1-glow"><Sun r={20} /><P d="M-7 -3V-1M7 -3V-1M-7 6Q0 12 7 6" w={2.5} /></g>][i]}</Mv>
      <T x={76 + i * 134} y={149} s={18}>{a}</T>
      <rect x={14 + i * 134} y="162" width="124" height="76" rx="14" fill="#fff" stroke={INK} strokeWidth="2.5" strokeDasharray={i === 2 && s < 3 ? "8 7" : undefined} />
      {i < 2 ? <On s={s} at={i}><T x={76 + i * 134} y={196} s={14}>{b}</T><At x={76 + i * 134} y={218}><g transform="scale(.8)"><Tick /></g></At></On> : <><On s={s} at={0} to={2}><T x={344} y={214} s={36} c="#e8743b">?</T></On><On s={s} at={3}><T x={344} y={188} s={15}>{b}</T><T x={344} y={206} s={13}>ไม่คิดร้ายใคร</T><At x={344} y={223}><g transform="scale(.75)"><Tick /></g></At></On></>}
    </g>; })}
  </>,
  rites: (s) => {
    const bins = [["กุศลพิธี", "ฝึกตัวเอง"], ["บุญพิธี", "งานในชีวิต"], ["ทานพิธี", "การให้"]];
    const art = [
      <g key="a"><Lotus /><P d="M0 -22V-38" c="#e8743b" w={4} /><g className="m1-glow"><P d="M0 -40Q-7 -48 0 -57Q7 -48 0 -40Z" f="#ffb347" w={1.5} /></g></g>,
      <g key="b"><P d="M-24 -8L0 -32L24 -8Z" f="#e79a6b" /><P d="M-18 -8H18V14H-18Z" f="#fff" /><P d="M-5 14V0H5V14" f="#c9a27c" /></g>,
      <g key="c"><P d="M-24 -10H24Q22 18 0 18Q-22 18 -24 -10Z" f="#5f6470" /><P d="M-20 -11Q-12 -28 0 -22Q12 -30 20 -11Z" f="#fff" /></g>,
    ];
    return <>
      {bins.map(([a, b], i) => <g key={a} className="m1-mv" style={{ opacity: s > i ? 1 : 0.55 }}><P d={`M${22 + i * 134} 156H${130 + i * 134}L${120 + i * 134} 226H${32 + i * 134}Z`} f={PAL[i]} /><T x={76 + i * 134} y={188} s={18}>{a}</T><T x={76 + i * 134} y={211} s={14} c="#c2563a">{b}</T></g>)}
      {[0, 1, 2].map((i) => <Mv key={i} x={s > i ? 76 + i * 134 : [344, 76, 210][i]} y={s > i ? 134 : i ? 46 : 74} k={s > i ? 0.85 : 1.1}>{s === 0 ? <Bob>{art[i]}</Bob> : art[i]}</Mv>)}
      <On s={s} at={0} to={0}><T x={76} y={108} s={14}>ขึ้นบ้านใหม่</T><T x={210} y={108} s={14}>ตักบาตร</T><T x={344} y={108} s={14}>เวียนเทียน</T></On>
      <On s={s} at={1}><T x={76} y={250} s={13}>เวียนเทียน รักษาศีล</T></On><On s={s} at={2}><T x={210} y={250} s={13}>ขึ้นบ้านใหม่ งานแต่ง</T></On><On s={s} at={3}><T x={344} y={250} s={13}>ตักบาตร สังฆทาน</T></On>
    </>;
  },
  powers: (s) => <>
    {[["รัฐสภา", "นิติบัญญัติ", "ออกกฎหมาย"], ["ครม.", "บริหาร", "นำไปใช้"], ["ศาล", "ตุลาการ", "ตัดสินคดี"]].map(([a, b, c], i) => <g key={a} className="m1-mv" style={{ opacity: s === 0 || s > i ? 1 : 0.35 }}>
      <At x={76 + i * 134} y={138}><Hall f={["#ffb9ae", "#b9e3a4", "#a9d6f5"][i]}><T x={0} y={10} s={16}>{a}</T></Hall></At><T x={76 + i * 134} y={200} s={17}>{b}</T><On s={s} at={i + 1}><Hi x={76 + i * 134} y={228} w={100}>{c}</Hi></On>
    </g>)}
    <On s={s} at={2}><A d="M124 146H158" /></On><On s={s} at={3}><A d="M258 146H292" /></On>
    <Mv x={s === 0 ? 210 : 76 + (s - 1) * 134} y={42} k={s === 0 ? 1.3 : 1.05}><Bob><Paper f="#fff3c4" />{s === 3 && <At x={26} y={0}><g transform="scale(1.1)"><P d="M-8 -14L6 0L0 6L-14 -8Z" f="#c9a27c" /><P d="M2 0L16 16" w={5} /></g></At>}</Bob></Mv>
    <T x={210} y={260} s={14} c="#c2563a">{["กฎหมาย 1 ฉบับ ผ่านใครบ้าง", "สภาออก", "สภาออก · รัฐบาลใช้", "สภาออก · รัฐบาลใช้ · ศาลตัดสิน"][s]}</T>
  </>,
  constitution: (s) => <>
    <On s={s} at={0}><P d="M150 8L203 86H97Z" f="#ffe27a" w={3} /><T x={150} y={78} s={12.5}>รัฐธรรมนูญ</T><g className="m1-glow"><P d="M110 24L119 31M190 24L181 31" c="#f2a33a" w={4} /></g></On>
    <On s={s} at={1}><P d="M94 91H206L238 148H62Z" f="#b9e3a4" w={3} /><T x={150} y={127} s={16}>พระราชบัญญัติ</T></On>
    <On s={s} at={2}><P d="M59 153H241L282 214H18Z" f="#a9d6f5" w={3} /><T x={150} y={181} s={15}>กฎกระทรวง</T><T x={150} y={202} s={15}>ข้อบัญญัติท้องถิ่น</T></On>
    <A d="M306 206V34" /><T x={322} y={28} s={14} a="start">สูงสุด</T>{s < 3 && <T x={322} y={216} s={14} a="start">ต่ำกว่า</T>}
    <On s={s} at={3}><g className="m1-fall"><At x={362} y={92}><g transform="scale(1.35)"><Paper f="#ffd0c7" /></g></At><At x={380} y={70}><Bang /></At><T x={362} y={140} s={14} c="#c2352b">ข้อที่ขัด</T></g><Hi x={150} y={248} w={236} c="#ffd0c7">ขัดรัฐธรรมนูญ = ใช้ไม่ได้</Hi></On>
  </>,
  levels: (s) => <>
    {[["ส่วนกลาง", ["กระทรวง", "กรม"]], ["ภูมิภาค", ["จังหวัด", "อำเภอ"]], ["ท้องถิ่น", ["เทศบาล อบต.", "อบจ. กทม."]]].map(([a, list], i) => <Mv key={a as string} x={76 + i * 134} y={s >= i ? 0 : 30} o={s >= i ? 1 : 0.15}>
      <P d="M-62 70L0 18L62 70Z" f={["#ffb9ae", "#ffe27a", "#b9e3a4"][i]} w={3} /><rect x="-54" y="70" width="108" height="104" rx="4" fill="#fffdf5" stroke={INK} strokeWidth="3" /><T x={0} y={60} s={16}>{a as string}</T>
      {(list as string[]).map((t, k) => <g key={t}><rect x="-47" y={82 + k * 44} width="94" height="34" rx="10" fill={["#ffe3dd", "#fff3c4", "#e2f5da"][i]} /><T x={0} y={104 + k * 44} s={t.length > 10 ? 11.5 : 15}>{t}</T></g>)}
    </Mv>)}
    <On s={s} at={3}><A d="M100 192Q140 220 186 194" /><T x={146} y={234} s={14} c="#c2563a">แต่งตั้งส่งไป</T><P d="M322 200H366V236H322Z" f="#a9d6f5" /><P d="M334 200H354" c="#fff" w={4} /><g className="m1-bob"><P d="M336 180H352V198H336Z" f="#fff" /><P d="M340 189L343 192L349 185" c="#3f9b56" w={2.5} /></g><T x={344} y={256} s={14} c="#2f7d46">คนพื้นที่เลือกตั้ง</T></On>
  </>,
  regions: (s) => <>
    {([[104, 12, "เหนือ", "ฟ้อนเล็บ"], [312, 12, "อีสาน", "หมอลำ แคน"], [104, 142, "กลาง", "ลำตัด"], [312, 142, "ใต้", "โนรา หนังตะลุง"]] as const).map(([x, y, a, b], i) => <Mv key={a} x={x} y={y} o={s >= i ? 1 : 0.22}>
      <rect x="-94" y="0" width="188" height="118" rx="20" fill={PAL[i]} stroke={s === i ? "#e2574c" : INK} strokeWidth={s === i ? 5 : 2.5} /><T x={34} y={48} s={22}>{a}</T><T x={34} y={78} s={14} c="#c2563a">{b}</T>
      <At x={-52} y={60}><g className={s === i ? "m1-sway" : undefined}>{[
        <g key="a"><P d="M-5 16Q-22 12 -20 -10M5 16Q22 12 20 -10" w={7} c="#ffe0c2" /><P d="M-22 -14L-26 -38M-17 -14L-17 -40M-12 -14L-8 -37M22 -14L26 -38M17 -14L17 -40M12 -14L8 -37" c="#e0a030" w={3.5} /><P d="M-15 44L-6 12H6L15 44Z" f="#e2574c" /><C x={0} y={0} r={11} f="#ffe0c2" /><P d="M-11 -2Q0 -20 11 -2Q0 -8 -11 -2Z" f="#5b3a29" w={2} /><C x={0} y={-14} r={4} f="#5b3a29" w={1} /></g>,
        <g key="b">{[-15, -9, -3, 3, 9, 15].map((v, k) => <path key={v} d={`M${v} ${-38 + k * 4}V${38 - k * 3}`} stroke="#b5793c" strokeWidth="5" strokeLinecap="round" />)}<rect x="-20" y="-4" width="40" height="13" rx="6" fill="#7a4a24" stroke={INK} strokeWidth="2" /><T x={26} y={-26} s={20} c="#e2574c">♪</T></g>,
        <g key="c"><E x={0} y={-16} rx={27} ry={10} f="#fff3e0" /><P d="M-27 -16L-20 22Q0 34 20 22L27 -16" f="#c9703a" /><E x={0} y={-16} rx={27} ry={10} f="#fff3e0" /><P d="M-22 6L0 -6L22 6M-20 18L0 6L20 18" w={2} c="#ffe27a" /></g>,
        <g key="d"><P d="M0 -42L13 -10H-13Z" f="#ffe27a" /><P d="M-7 -20H7M-10 -12H10" c="#e2574c" w={3} /><C x={0} y={2} r={13} f="#ffe0c2" /><C x={-4} y={1} r={1.6} f={INK} /><C x={5} y={1} r={1.6} f={INK} /><P d="M-4 8Q0 11 5 8" w={2} /><P d="M-20 38Q-18 16 0 16Q18 16 20 38Z" f="#e2574c" /><P d="M-14 28H14" c="#8fd17f" w={4} /></g>,
      ][i]}</g></At>
    </Mv>)}
  </>,
  asean: (s) => {
    const list: [string, number][] = [["ไทย", 0], ["มาเลเซีย", 0], ["สิงคโปร์", 0], ["อินโดนีเซีย", 0], ["ฟิลิปปินส์", 0], ["บรูไน", 1], ["เวียดนาม", 2], ["ลาว", 2], ["เมียนมา", 2], ["กัมพูชา", 2], ["ติมอร์ฯ", 3]];
    return <>
      <E x={210} y={134} rx={92} ry={58} f="#fff" w={3} /><g key={s} className="m1-in"><T x={210} y={146} s={54} c="#e2574c">{[5, 6, 10, 11][s]}</T></g><T x={210} y={172} s={15}>{["พ.ศ. 2510", "พ.ศ. 2527", "พ.ศ. 2542", "พ.ศ. 2568"][s]}</T>
      {list.map(([n, at], i) => { const a = -Math.PI / 2 + (i / list.length) * Math.PI * 2; const x = 210 + Math.cos(a) * 158, y = 134 + Math.sin(a) * 104; return <On key={n} s={s} at={at}><rect x={(x - 41).toFixed(1)} y={(y - 16).toFixed(1)} width="82" height="32" rx="16" fill={["#ffe27a", "#b9e3a4", "#a9d6f5", "#ffb9ae"][at]} stroke={INK} strokeWidth="2.5" /><T x={Math.round(x)} y={Math.round(y) + 5} s={13.5}>{n}</T></On>; })}
    </>;
  },
  theft: (s) => <>
    {[["ลักทรัพย์", "แอบเอาไป"], ["วิ่งราว", "ฉวยต่อหน้า"], ["ชิงทรัพย์", "ขู่ / ทำร้าย"], ["ปล้นทรัพย์", "ชิง + 3 คนขึ้นไป"]].map(([a, b], i) => { const x = 12 + i * 100, y = 204 - i * 32; return <g key={a} className="m1-mv" style={{ opacity: s >= i ? 1 : 0.35 }}><rect x={x} y={y} width="98" height={264 - y} rx="8" fill={PAL[i]} stroke={s === i ? "#e2574c" : INK} strokeWidth={s === i ? 4.5 : 2.5} /><T x={x + 49} y={y + 25} s={16}>{a}</T><T x={x + 49} y={y + 45} s={i === 3 ? 11 : 13} c="#c2563a">{b}</T></g>; })}
    <Mv x={s === 3 ? 361 : 60 + s * 100} y={164 - s * 32} k={0.92}><g className={s === 1 ? "m1-sway" : undefined}><Thief /></g><At x={22} y={18}><Bag /></At></Mv>
    <On s={s} at={3}><At x={324} y={70}><g transform="scale(.7)"><Thief /></g></At><At x={394} y={70}><g transform="scale(.7)"><Thief /></g></At></On>
    <On s={s} at={0} to={0}><T x={96} y={104} s={15}>ชู่ว…</T></On>
    <On s={s} at={1} to={1}><P d="M100 100H124M94 114H122M102 128H124" c="#8a8f98" w={3} /><T x={222} y={92} s={15}>ฟิ้ว!</T></On>
    <On s={s} at={2} to={2}><P d="M292 24H378V56H322L306 70L308 56H292Z" f="#fff" /><T x={335} y={46} s={15} c="#c2352b">ส่งมานะ!</T></On>
    <T x={18} y={28} s={15} a="start">ความรุนแรงมากขึ้น</T><A d="M172 24H208" />
  </>,
};

export function M1Scene({ id, step, alt }: { id: string; step: number; alt: string }) {
  return <svg viewBox="0 0 420 270" role="img" aria-label={alt} className="block w-full" style={{ fontFamily: "inherit" }}><ArrowDefs />{SCENES[id](step)}</svg>;
}
