"use client";

import { Mali } from "next/font/google";
import { useState } from "react";
import { A, ArrowDefs, At, Bx, C, INK, P, T } from "@/components/M1Doodle";
import { BIG, Segmented } from "@/components/M1Kit";

const mali = Mali({ weight: ["500", "700"], subsets: ["thai", "latin"] });

// สื่อหน้าห้อง: ทายก่อน → ลงมือทดลอง → ภาพสรุปใบเดียว → เกมเก็บกุญแจ → ใบงานเรื่องเดียวกัน · ครูฉายจอหรือเด็กกดเองได้ ไม่ต้องล็อกอิน
const STEPS = [
  { value: "guess", label: "ทาย" },
  { value: "tank", label: "ลอง" },
  { value: "poster", label: "สรุป" },
  { value: "game", label: "เกม" },
  { value: "paper", label: "ใบงาน" },
] as const;
/** นักวิทย์ตัวน้อยหัวโต · line = ลายเส้นขาวดำให้เด็กระบายสี · yay = หลับตายิ้มดีใจ */
function Chibi({ girl, yay, line, className = "h-28", style }: { girl?: boolean; yay?: boolean; line?: boolean; className?: string; style?: React.CSSProperties }) {
  const f = (c: string) => (line ? "#fff" : c);
  const k = line ? "#222" : "#5a3a2a";
  const hair = f(girl ? "#b5651d" : "#5b4034");
  const p = { stroke: k, strokeWidth: 2.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg viewBox="-60 -78 120 152" aria-hidden className={"mx-auto shrink-0 " + className} style={style}>
      <g {...p}>
        {girl && [-1, 1].map((m) => <g key={m} transform={`scale(${m} 1)`}><path d="M32 -34C56 -40 60 -8 46 6C44 -4 34 -8 30 -16Z" fill={hair} /><path d="M34 -40l12 -8v16zM34 -40l-10 -8v14z" fill={f("#ff7aa2")} /></g>)}
        <path d="M-13 48V66H-2V50H2V66H13V48Z" fill={f("#4b74b8")} /><path d="M-18 70q0 -9 9 -9h7v9zM18 70q0 -9 -9 -9h-7v9z" fill={f("#e2574c")} />
        <path d="M-15 14C-24 24 -26 40 -26 54H26C26 40 24 24 15 14Z" fill="#fff" /><path d="M-8 10L0 30L8 10Z" fill={f("#ffd23f")} /><path d="M0 30V54M9 38h9v8h-9z" fill="none" />
        <path d="M-17 20C-30 24 -34 32 -32 38C-26 42 -20 36 -16 32Z" fill="#fff" /><circle cx="-32" cy="39" r="5" fill={f("#ffe0c2")} />
        <path d={yay ? "M17 20C28 14 34 6 40 -2L48 4C44 18 32 30 18 34Z" : "M17 20C28 22 36 16 42 8L49 14C44 28 30 34 18 34Z"} fill="#fff" /><circle cx={yay ? 45 : 47} cy={yay ? -4 : 7} r="6" fill={f("#ffe0c2")} />
        <circle cx="-36" cy="-22" r="7" fill={f("#ffe0c2")} /><circle cx="36" cy="-22" r="7" fill={f("#ffe0c2")} />
        <path d="M0 -64C26 -64 38 -46 38 -26C38 -2 20 14 0 14C-20 14 -38 -2 -38 -26C-38 -46 -26 -64 0 -64Z" fill={f("#ffe0c2")} />
        <path d={girl ? "M-39 -20C-44 -54 -24 -72 0 -72C24 -72 44 -54 39 -20C34 -28 30 -36 26 -44C14 -34 -8 -32 -20 -42C-26 -36 -34 -30 -39 -20Z" : "M-39 -22C-44 -50 -28 -70 -8 -72L-4 -77L4 -72L14 -76L14 -70C34 -64 44 -46 39 -22C34 -28 31 -34 29 -42L18 -36L14 -44L0 -34L-6 -44L-18 -34L-26 -42C-32 -36 -36 -30 -39 -22Z"} fill={hair} />
        {yay ? <path d="M-21 -14q6 -9 12 0M9 -14q6 -9 12 0" fill="none" strokeWidth="3.4" /> : <g stroke="none"><ellipse cx="-15" cy="-15" rx="6" ry="8" fill={k} /><ellipse cx="15" cy="-15" rx="6" ry="8" fill={k} /><circle cx="-13" cy="-18" r="2.6" fill="#fff" /><circle cx="17" cy="-18" r="2.6" fill="#fff" /><circle cx="-17" cy="-11" r="1.4" fill="#fff" /><circle cx="13" cy="-11" r="1.4" fill="#fff" /></g>}
        <path d="M-7 -4Q0 -2 7 -4Q6 7 0 7Q-6 7 -7 -4Z" fill={f("#e2574c")} />
        {!line && <g stroke="none" fill="#ff9d9d" opacity=".65"><ellipse cx="-25" cy="-4" rx="6" ry="4" /><ellipse cx="25" cy="-4" rx="6" ry="4" /></g>}
      </g>
    </svg>
  );
}
type Step = (typeof STEPS)[number]["value"];

const Boat = () => <><P d="M-34 -4H34L22 26H-22Z" f="#7d8ea3" /><P d="M-12 -4V-20H12V-4Z" f="#fff" /><P d="M-5 -12H5" w={3} /></>;
const EggShape = ({ f = "#ffe6c9" }: { f?: string }) => <P d="M0 -26C16 -26 20 -2 20 6A20 20 0 0 1 -20 6C-20 -2 -16 -26 0 -26Z" f={f} />;
/** ทุกชิ้นวาดสูง 52 (−26 ถึง 26) เพื่อให้คำนวณส่วนที่จมน้ำได้ · d = ความหนาแน่นโดยประมาณ กรัม/ลบ.ซม. */
const THINGS = [
  { id: "apple", name: "แอปเปิล", d: 0.8, why: "เนื้อแอปเปิลมีอากาศแทรกอยู่", art: <><P d="M0 -14C-10 -22 -26 -16 -26 2C-26 18 -12 26 0 23C12 26 26 18 26 2C26 -16 10 -22 0 -14Z" f="#ef6a5b" /><P d="M0 -14V-26" w={4} /></> },
  { id: "ice", name: "น้ำแข็ง", d: 0.9, why: "น้ำกลายเป็นน้ำแข็งแล้วพองขึ้น จึงโผล่แค่นิดเดียว", art: <><rect x="-26" y="-26" width="52" height="52" rx="8" fill="#e3f5ff" stroke={INK} strokeWidth="2.5" /><P d="M-14 -12L-4 -18M-14 2L8 -14" c="#8cc9ea" w={4} /></> },
  { id: "egg", name: "ไข่ดิบ", d: 1.1, why: "หนาแน่นกว่าน้ำเปล่านิดเดียว ลองเติมเกลือดูสิ", art: <EggShape /> },
  { id: "stone", name: "ก้อนหิน", d: 2.7, why: "เนื้อหินแน่นกว่าน้ำเกือบ 3 เท่า", art: <P d="M-32 14L-24 -14L-4 -26L22 -18L32 6L20 26H-22Z" f="#b9b3ab" /> },
  { id: "iron", name: "เหล็กทั้งก้อน", d: 7.9, why: "เนื้อเหล็กแน่นกว่าน้ำเกือบ 8 เท่า", art: <><rect x="-30" y="-26" width="60" height="52" rx="4" fill="#7d8ea3" stroke={INK} strokeWidth="2.5" /><P d="M-20 -16H4" c="#c5d0dd" w={4} /></> },
  { id: "boat", name: "เรือเหล็กกลวง", d: 0.4, why: "เหล็กเหมือนกัน แต่ข้างในมีอากาศ คิดรวมทั้งลำแล้วแน่นน้อยกว่าน้ำ", art: <Boat /> },
];
const SURFACE = 128;
const FLOOR = 318;
const restAt = (d: number, water: number) => (d < water ? SURFACE + 26 - 52 * (1 - d / water) : FLOOR - 26);

function Guess({ next }: { next: () => void }) {
  const [open, setOpen] = useState<number[]>([]);
  const [told, setTold] = useState(false);
  return (
    <div className="grid items-center gap-4 md:grid-cols-[1fr_15rem]">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[calc(50*var(--dvh)*4/3)] overflow-hidden rounded-3xl border-4 border-white bg-sky-200 shadow-lg">
        <svg viewBox="0 0 400 300" role="img" aria-label={told ? "เรือเหล็กลำใหญ่ลอยอยู่ในทะเล" : "ภาพปริศนา"} className="absolute inset-0 size-full">
          <rect width="400" height="300" fill="#cfeafc" /><C x={334} y={56} r={26} f="#ffd23f" /><P d="M40 66q14 -24 34 -8q22 -8 26 14h-66q-8 -2 6 -6Z" f="#fff" w={0} />
          <g className="m1-bob"><P d="M46 168H362L326 244H92Z" f="#54708f" /><P d="M56 190H352" c="#e2574c" w={9} /><rect x="86" y="108" width="98" height="60" fill="#fff" stroke={INK} strokeWidth="3" />{[104, 134, 164].map((x) => <C key={x} x={x} y={134} r={9} f="#a9d6f5" />)}<rect x="112" y="68" width="32" height="40" fill="#e2574c" stroke={INK} strokeWidth="3" />{["#f2a33a", "#5f9f4a", "#3b7fc4", "#e2574c", "#ffd23f", "#a274d6"].map((f, i) => <rect key={f} x={200 + (i % 3) * 44} y={104 + Math.floor(i / 3) * 32} width="44" height="32" fill={f} stroke={INK} strokeWidth="3" />)}</g>
          <P d="M0 222q25 -16 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V300H0Z" f="#5fa8db" c="#3b7fc4" />
        </svg>
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }, (_, i) => (
            <button key={i} type="button" aria-label={`เปิดป้ายที่ ${i + 1}`} disabled={told || open.includes(i)} onClick={() => setOpen([...open, i])}
              className={"border-2 border-white text-5xl font-bold text-white transition duration-500 focus-visible:outline-4 focus-visible:outline-amber-400 motion-reduce:transition-none " + ["bg-sky-600", "bg-rose-500", "bg-amber-500"][(i + Math.floor(i / 3)) % 3] + (told || open.includes(i) ? " pointer-events-none scale-50 opacity-0" : "")}>{i + 1}</button>
          ))}
        </div>
      </div>
      <div className="grid justify-items-center gap-3 text-center" aria-live="polite">
        <div className="m1-bob flex"><Chibi yay={told} /><Chibi girl yay={told} /></div>
        {told ? <>
          <p className="buk-pop text-3xl font-bold text-rose-700">เรือเหล็ก! 🚢</p>
          <p className="text-xl font-bold">เหล็กทั้งก้อนจมน้ำ<br />แล้วทำไมเรือเหล็กลอย?</p>
          <button type="button" onClick={next} className={BIG + " w-full bg-amber-300"}>ไปทดลองกัน →</button>
        </> : <>
          <p className="text-2xl font-bold">อะไรเอ่ย?</p>
          <p className="text-lg">เลือกเลขเปิดทีละป้าย<br />ยิ่งเปิดน้อยยิ่งเก่ง</p>
          <p className="font-bold">เปิดแล้ว {open.length} ป้าย</p>
          <button type="button" onClick={() => setTold(true)} disabled={!open.length} className={BIG + " w-full bg-rose-600 text-white"}>เฉลย</button>
        </>}
      </div>
    </div>
  );
}

function Tank() {
  const [id, setId] = useState<string | null>(null);
  const [vote, setVote] = useState<boolean | null>(null);
  const [salt, setSalt] = useState(false);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const water = salt ? 1.2 : 1;
  const it = THINGS.find((t) => t.id === id);
  const floats = Boolean(it && it.d < water);
  const drop = (guess: boolean) => { setVote(guess); setDone({ ...done, [it!.id]: true }); };
  return (
    <div className="grid items-start gap-4 md:grid-cols-[1fr_17rem]">
      <div>
        <svg viewBox="0 14 420 346" role="img" aria-label={it && vote !== null ? `${it.name}${floats ? "ลอยน้ำ" : "จมน้ำ"}` : "ถังน้ำทดลอง"} className="mx-auto max-h-[calc(46*var(--dvh))] w-full">
          <rect x="50" y={SURFACE} width="320" height={FLOOR + 8 - SURFACE} fill={salt ? "#8fd3cf" : "#9fd2f5"} className="transition-[fill] duration-700" />
          {salt && Array.from({ length: 18 }, (_, i) => <rect key={i} x={66 + ((i * 67) % 290)} y={146 + ((i * 41) % 160)} width="6" height="6" fill="#fff" className="m1-in" />)}
          {it ? <g key={it.id + salt} className="m1-mv" style={{ transform: `translate(210px, ${vote === null ? 52 : restAt(it.d, water)}px)` }}>{it.art}</g> : <T x={210} y={64} s={20}>👉 เลือกของ 1 ชิ้น</T>}
          <rect x="50" y={SURFACE} width="320" height={FLOOR + 8 - SURFACE} fill={salt ? "#4fb3ad" : "#5fa8db"} opacity=".28" />
          <P d={`M50 ${SURFACE}H370`} c="#fff" w={4} /><P d={`M46 92V${FLOOR + 10}H374V92`} w={6} />
          <T x={210} y={FLOOR + 28} s={16}>{salt ? "🧂 น้ำเกลือเข้มข้น หนาแน่นราว 1.2" : "💧 น้ำเปล่า หนาแน่น 1"} กรัม/ลบ.ซม.</T>
        </svg>
        <div role="group" aria-label="เลือกของ" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {THINGS.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === id} onClick={() => { setId(t.id); setVote(null); }} className={"min-h-24 rounded-2xl p-1 text-sm font-bold leading-tight m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (t.id === id ? "bg-amber-300" : "bg-white")}>
              <svg viewBox="-38 -32 76 64" aria-hidden className="mx-auto h-12">{t.art}</svg>{t.name}{done[t.id] && " ✓"}
            </button>
          ))}
        </div>
      </div>
      <div className="m1-glass grid gap-3 rounded-3xl p-4 text-center" aria-live="polite">
        {(!it || vote === null) && <Chibi girl className="h-24" />}
        {!it && <p className="text-xl font-bold">ลองให้ครบ 6 ชิ้น<br />แล้วหาว่าของที่ลอยเหมือนกันตรงไหน</p>}
        {it && vote === null && <>
          <p className="text-2xl font-bold">{it.name}<br />จะลอยหรือจม?</p>
          <button type="button" onClick={() => drop(true)} className={BIG + " bg-sky-600 text-white"}>🙌 ลอย</button>
          <button type="button" onClick={() => drop(false)} className={BIG + " bg-indigo-900 text-white"}>👇 จม</button>
        </>}
        {it && vote !== null && <>
          <p className="buk-pop text-3xl font-bold">{floats ? "🙌 ลอย!" : "👇 จม!"}</p>
          <p className="font-bold text-rose-800">{vote === floats ? "ทายถูกแล้ว เก่งมาก" : "เซอร์ไพรส์ใช่ไหมล่ะ"}</p>
          <div className="grid gap-1 text-left text-sm font-bold">
            {[[it.name, it.d, "bg-rose-400"], [salt ? "น้ำเกลือ" : "น้ำเปล่า", water, "bg-sky-500"]].map(([n, d, c]) => <div key={n}>{n} {d}<span className="block h-5 rounded-full bg-gray-200"><span className={"m1-bar block h-5 rounded-full " + c} style={{ width: `${(Number(d) / Math.max(it.d, water)) * 100}%` }} /></span></div>)}
          </div>
          <p className="text-lg">{salt && it.id === "egg" ? "น้ำเกลือแน่นกว่าไข่ ไข่จึงลอยขึ้นมา" : it.why}</p>
        </>}
        <button type="button" aria-pressed={salt} onClick={() => setSalt(!salt)} className={BIG + " bg-teal-100"}>{salt ? "💧 เปลี่ยนเป็นน้ำเปล่า" : "🧂 เติมเกลือลงน้ำ"}</button>
      </div>
    </div>
  );
}

const Poster = () => (
  <svg viewBox="0 0 420 520" role="img" aria-label="ภาพสรุป แน่นน้อยกว่าน้ำลอย แน่นเท่าน้ำลอยปริ่ม แน่นกว่าน้ำจม พร้อมสูตรความหนาแน่น" className="mx-auto w-full max-w-2xl rounded-3xl border-4 border-white shadow-lg">
    <ArrowDefs /><rect width="420" height="520" fill="#dff3ff" /><C x={376} y={40} r={22} f="#ffd23f" /><P d="M22 60q10 -20 28 -8q18 -8 22 12h-54q-6 -2 4 -4Z" f="#fff" w={0} />
    <Bx x={92} y={12} w={236} h={42} f="#ffe27a" s={24}>ลอย หรือ จม?</Bx>
    <rect y="138" width="420" height="250" fill="#9fd2f5" /><P d="M0 138q26 -12 52 0t52 0t52 0t52 0t52 0t52 0t52 0t58 0" c="#fff" w={4} /><path d="M0 366Q110 344 210 364T420 356V392H0Z" fill="#f3d18f" stroke={INK} strokeWidth="2.5" />
    <g className="m1-bob"><At x={76} y={132} k={1.3}><Boat /></At></g><At x={210} y={164}><EggShape /></At><At x={344} y={330} k={1.2}>{THINGS[4].art}</At><At x={296} y={344} k={0.6}>{THINGS[3].art}</At>
    <T x={76} y={192} s={20}>ลอย</T><T x={76} y={214} s={15} c="#a3432a">แน่นน้อยกว่าน้ำ</T>
    <T x={210} y={224} s={20}>ปริ่มน้ำ</T><T x={210} y={246} s={15} c="#a3432a">แน่นเท่ากับน้ำ</T>
    <T x={344} y={258} s={20}>จม</T><T x={344} y={280} s={15} c="#a3432a">แน่นกว่าน้ำ</T><A d="M400 178V318" />
    <A d="M20 306C2 262 4 200 32 158" c="#3b7fc4" /><T x={124} y={308} s={15}>ข้างในกลวง มีอากาศ</T><T x={124} y={328} s={15}>เรือเหล็กจึงลอย</T>
    <rect x="12" y="400" width="244" height="108" rx="18" fill="#fff" stroke={INK} strokeWidth="2.5" /><T x={134} y={428} s={17}>ความหนาแน่น =</T><T x={134} y={452} s={16}>มวล (กรัม)</T><P d="M68 459H200" /><T x={134} y={477} s={16}>ปริมาตร (ลบ.ซม.)</T><T x={134} y={499} s={14} c="#a3432a">น้ำเปล่า = 1</T>
    <rect x="266" y="400" width="142" height="108" rx="18" fill="#c8efe9" stroke={INK} strokeWidth="2.5" /><At x={337} y={436} k={0.8}><EggShape /></At><P d="M276 432H314M360 432H398" c="#4fb3ad" w={4} /><T x={337} y={478} s={15}>🧂 เติมเกลือ</T><T x={337} y={498} s={15} c="#a3432a">ไข่ลอยขึ้น</T>
  </svg>
);

const QUEST = [
  { x: 13, y: 74, q: "ของชิ้นใดลอยในน้ำเปล่า", o: ["หิน 2.7", "แก้ว 2.5", "ไม้ 0.6", "เหล็ก 7.9"], a: 2, why: "0.6 น้อยกว่า 1 ไม้จึงลอย" },
  { x: 31, y: 30, q: "ของมวล 60 กรัม ปริมาตร 80 ลบ.ซม. หนาแน่นเท่าไร", o: ["0.75", "1.33", "20", "140"], a: 0, why: "มวล ÷ ปริมาตร = 60 ÷ 80 = 0.75" },
  { x: 49, y: 74, q: "ทำไมเรือเหล็กจึงลอยน้ำ", o: ["เนื้อเหล็กแน่นน้อยกว่าน้ำ", "เรือทาสีกันน้ำ", "น้ำทะเลเย็น", "ข้างในกลวง มีอากาศ"], a: 3, why: "คิดรวมทั้งลำแล้ว แน่นน้อยกว่าน้ำ" },
  { x: 67, y: 30, q: "ไข่ดิบจมในน้ำเปล่า ทำอย่างไรให้ลอย", o: ["เติมน้ำเปล่าอีก", "เติมเกลือให้เข้มข้น", "เปลี่ยนเป็นแก้วสูง", "ใส่ก้อนหินลงไป"], a: 1, why: "น้ำเกลือเข้มข้นแน่นกว่าไข่ ไข่จึงลอย" },
  { x: 85, y: 74, q: "ไม้หนาแน่น 0.6 ตัดเหลือครึ่งเดียว หนาแน่นเท่าไร", o: ["0.3", "1.2", "0.6 เท่าเดิม", "0"], a: 2, why: "มวลและปริมาตรลดลงครึ่งหนึ่งเท่ากัน ค่าจึงเท่าเดิม" },
];
/** แตะหีบ → ตัวละครเดินไปหา → ตอบถูกได้กุญแจ → ครบ 5 ดอกประตูเปิด */
function Quest() {
  const [at, setAt] = useState<number | null>(null);
  const [keys, setKeys] = useState<number[]>([]);
  const [tried, setTried] = useState<number[]>([]);
  const q = at === null ? null : QUEST[at];
  const got = at !== null && keys.includes(at);
  const win = keys.length === QUEST.length;
  const pos = win ? { left: "78%", top: "36%" } : q ? { left: `${q.x}%`, top: `${q.y}%` } : { left: "4%", top: "48%" };
  return (
    <div className="grid items-start gap-4 md:grid-cols-[1fr_19rem]">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-4 border-white bg-lime-200 shadow-lg sm:aspect-[5/3]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full"><path d="M0 50L13 74L31 30L49 74L67 30L85 74L93 28" fill="none" stroke="#f3d18f" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round" /></svg>
        {[[6, 14], [48, 16], [30, 86], [67, 88]].map(([x, y]) => <span key={x} aria-hidden className="absolute -translate-1/2 text-4xl" style={{ left: `${x}%`, top: `${y}%` }}>🌳</span>)}
        <span role="img" aria-label={win ? "ประตูเปิดแล้ว" : "ประตูล็อกอยู่"} className="absolute -translate-1/2 text-5xl" style={{ left: "92%", top: "16%" }}>{win ? "🏆" : "🔒"}</span>
        {QUEST.map((c, i) => (
          <button key={c.q} type="button" aria-label={`หีบที่ ${i + 1}${keys.includes(i) ? " ได้กุญแจแล้ว" : ""}`} aria-pressed={i === at} onClick={() => { setAt(i); setTried([]); }} style={{ left: `${c.x}%`, top: `${c.y}%` }}
            className={"absolute grid size-16 -translate-1/2 place-items-center rounded-2xl border-4 text-3xl font-bold m1-press focus-visible:outline-4 focus-visible:outline-sky-600 " + (keys.includes(i) ? "border-amber-500 bg-amber-200" : i === at ? "border-rose-600 bg-white" : "border-white bg-orange-300")}>{keys.includes(i) ? "🔑" : i + 1}</button>
        ))}
        <Chibi yay={win || got} className="pointer-events-none absolute h-16 -translate-x-1/2 -translate-y-[112%] transition-all duration-700 motion-reduce:transition-none sm:h-24" style={pos} />
      </div>
      <div className="m1-glass grid grid-cols-2 gap-2 rounded-3xl p-4 text-center [&>p]:col-span-2" aria-live="polite">
        <p className="font-bold">กุญแจ {keys.length}/{QUEST.length} 🔑</p>
        {win && <p className="buk-pop text-3xl font-bold text-rose-700">ประตูเปิดแล้ว! 🎉</p>}
        {!q && <p className="text-xl font-bold">แตะหีบเพื่อเดินไปเปิด<br />เก็บกุญแจให้ครบ 5 ดอก</p>}
        {q && <p className="text-xl font-bold">{q.q}</p>}
        {q && got && <p className="buk-pop rounded-2xl bg-amber-100 p-3 text-lg font-bold">ได้กุญแจแล้ว!<br />{q.why}</p>}
        {q && !got && q.o.map((o, i) => <button key={o} type="button" disabled={tried.includes(i)} onClick={() => { if (i === q.a) { setKeys([...keys, at!]); setTried([]); } else setTried([...tried, i]); }} className={BIG + " bg-white px-2 leading-tight disabled:opacity-40"}>{o}</button>)}
        {q && !got && tried.length > 0 && <p className="font-bold text-rose-800">ยังไม่ใช่ ลองคิดอีกทีนะ</p>}
        {win && <button type="button" onClick={() => { setKeys([]); setAt(null); }} className={BIG + " col-span-2 bg-teal-100"}>เล่นอีกครั้ง</button>}
      </div>
    </div>
  );
}

const Blank = ({ show, children }: { show: boolean; children: string }) => <span className="inline-block min-w-10 sm:min-w-24 border-b-2 border-dotted border-black text-center sm:px-2">{show ? <b className="text-rose-700">{children}</b> : "\u00a0"}</span>;
const Glass = ({ name, y, show, children }: { name: string; y: number; show: boolean; children: React.ReactNode }) => (
  <figure className="text-center">
    <svg viewBox="0 0 120 130" aria-hidden className="mx-auto w-full max-w-36"><P d="M10 16V120H110V16" c="#222" /><P d="M10 46H110" c="#222" w={1.5} />{show && <At x={60} y={y} k={0.8}>{children}</At>}</svg>
    <figcaption>{name}</figcaption>
  </figure>
);
function Paper() {
  const [key, setKey] = useState(false);
  return (
    <section className="mx-auto w-full max-w-3xl rounded-xl bg-white p-3 text-lg sm:p-6 leading-relaxed text-black shadow print:max-w-none print:p-0 print:text-[13pt] print:shadow-none">
      <div className="mb-4 flex flex-wrap gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className={BIG + " bg-amber-300"}>🖨️ พิมพ์</button>
        <button type="button" aria-pressed={key} onClick={() => setKey(!key)} className={BIG + " bg-gray-100"}>{key ? "ซ่อนเฉลย" : "ดูเฉลย"}</button>
      </div>
      <p className="flex justify-between gap-2"><span className="flex-1 border-b border-dotted border-black">ชื่อ</span><span className="w-28 border-b border-dotted border-black">ชั้น</span></p>
      <div className="my-3 flex items-center justify-center gap-3 rounded-2xl border-2 border-black pt-1"><Chibi line className="mx-0 h-24" /><h2 className="text-xl font-bold sm:text-2xl">ใบงาน: ลอยหรือจม?</h2><Chibi line girl className="mx-0 h-24 max-sm:hidden print:block" /></div>
      <p className="font-bold">1. วาดของแต่ละอย่างลงในแก้ว ให้อยู่ตรงตำแหน่งจริง แล้วระบายสีทั้งหน้า</p>
      <div className="my-2 grid grid-cols-2 gap-2 sm:grid-cols-4 print:grid-cols-4">
        <Glass show={key} name="แอปเปิล ในน้ำเปล่า" y={50}>{THINGS[0].art}</Glass><Glass show={key} name="ก้อนหิน ในน้ำเปล่า" y={98}>{THINGS[3].art}</Glass><Glass show={key} name="ไข่ดิบ ในน้ำเปล่า" y={98}><EggShape /></Glass><Glass show={key} name="ไข่ดิบ ในน้ำเกลือเข้มข้น" y={63}><EggShape /></Glass>
      </div>
      <p className="mt-4 font-bold">2. หาความหนาแน่น แล้วเขียนว่า ลอย หรือ จม ในน้ำเปล่า</p>
      <table className="my-2 w-full border-collapse text-center [&_td]:border [&_td]:border-black [&_td]:p-1 sm:[&_td]:p-2 [&_th]:border [&_th]:border-black [&_th]:p-1 sm:[&_th]:p-2 max-sm:text-sm">
        <thead><tr><th>ของ</th><th>มวล (กรัม)</th><th>ปริมาตร (ลบ.ซม.)</th><th>ความหนาแน่น</th><th>ลอย / จม</th></tr></thead>
        <tbody>{([["ก", 40, 50], ["ข", 90, 30], ["ค", 54, 60]] as const).map(([n, m, v]) => <tr key={n}><td>{n}</td><td>{m}</td><td>{v}</td><td><Blank show={key}>{String(m / v)}</Blank></td><td><Blank show={key}>{m < v ? "ลอย" : "จม"}</Blank></td></tr>)}</tbody>
      </table>
      <p className="mt-4 font-bold">3. เหล็กทั้งก้อนจมน้ำ แต่เรือเหล็กลอยน้ำ เพราะอะไร</p>
      {key ? <p className="font-bold text-rose-700">เรือข้างในกลวง มีอากาศ เมื่อคิดรวมทั้งลำ ความหนาแน่นจึงน้อยกว่าน้ำ</p> : <><p className="mt-8 border-b border-dotted border-black" /><p className="mt-8 border-b border-dotted border-black" /></>}
    </section>
  );
}

export default function M1ShowPage() {
  const [step, setStep] = useState<Step>("guess");
  return (
    <div className={mali.className + " m1-bg flex-1 font-medium print:bg-white"}>
      <main className="mx-auto grid w-full max-w-5xl content-start gap-4 p-4 pr-[4.75rem] pb-10 print:max-w-none print:p-0">
        <header className="flex flex-wrap items-center gap-3 print:hidden">
          <button type="button" onClick={() => history.back()} className={BIG + " m1-glass"}>← กลับ</button>
          <h1 className="flex-1 text-2xl font-bold">ลอยหรือจม?</h1>
          <button type="button" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} className={BIG + " m1-glass hidden md:block"}>⛶ เต็มจอ</button>
        </header>
        <div className="print:hidden"><Segmented label="ขั้นตอน" options={STEPS} value={step} onChange={setStep} /></div>
        {step === "guess" && <Guess next={() => setStep("tank")} />}
        {step === "tank" && <Tank />}
        {step === "poster" && <Poster />}
        {step === "game" && <Quest />}
        {step === "paper" && <Paper />}
      </main>
    </div>
  );
}
