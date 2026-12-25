import { Chibi } from "@/components/Chibi";
import { OnetFigure } from "@/components/OnetFigure";
import { ONET_POINTS, ONET_UNITS, onetDrill, type OnetItem } from "@/lib/onet-math";

// กระดาษพิมพ์ A4 ลายเส้นขาวดำ ให้เด็กระบายสีได้
const PAPER = "mx-auto w-full max-w-3xl rounded-xl bg-white p-3 leading-relaxed text-black shadow sm:p-6 print:max-w-none print:rounded-none print:p-0 print:text-[11.5pt] print:shadow-none";
const Head = ({ title, sub }: { title: string; sub: string }) => (
  <>
    <p className="flex gap-2"><span className="flex-1 border-b border-dotted border-black">ชื่อ</span><span className="w-24 border-b border-dotted border-black">ชั้น</span><span className="w-28 border-b border-dotted border-black">คะแนน</span></p>
    <div className="my-3 flex items-center justify-center gap-3 rounded-2xl border-2 border-black pt-1 text-center">
      <Chibi line className="!mx-0 h-20" /><div><h2 className="text-xl font-bold">{title}</h2><p>{sub}</p></div><Chibi line girl className="!mx-0 h-20 max-sm:hidden print:block" />
    </div>
  </>
);

function Question({ q, no }: { q: OnetItem; no: number }) {
  return (
    <li className="mb-4 break-inside-avoid">
      <p><b>{no}.</b> {q.q}</p>
      <OnetFigure draw={q.draw} line className={"my-1 " + (q.draw.k === "row" ? "max-w-[15rem]" : "max-w-[17rem]")} />
      {q.choices ? <ol className="grid gap-x-3 sm:grid-cols-2 print:grid-cols-2">{q.choices.map((c, i) => <li key={c}>{i + 1}) {c}</li>)}</ol> : <p>ตอบ <span className="inline-block w-24 border-b border-dotted border-black" /> {q.unitWord}</p>}
    </li>
  );
}

const Key = ({ items }: { items: OnetItem[] }) => (
  <ol className="gap-6 sm:columns-2 print:columns-2">
    {items.map((q, i) => (
      <li key={i} className="mb-3 break-inside-avoid">
        <b>{i + 1}. {q.choices ? `ข้อ ${q.answer}) ` : ""}{q.answerText}</b> <span className="text-sm">({ONET_UNITS[q.unit].title})</span>
        {q.steps.map((s) => <span key={s} className="block pl-4 text-sm">{s}</span>)}
      </li>
    ))}
  </ol>
);

const Bubble = ({ children }: { children: number }) => <span className="grid size-6 place-items-center rounded-full border border-black text-xs">{children}</span>;

export function OnetExamPaper({ set, items }: { set: number; items: OnetItem[] }) {
  const mc = items.filter((q) => q.choices), fill = items.filter((q) => !q.choices);
  return (
    <div className="grid gap-6 print:block">
      <section className={PAPER}>
        <Head title={`ข้อสอบแนว O-NET คณิตศาสตร์ ป.6 ชุดที่ ${set}`} sub="15 ข้อ · 60 นาที · 100 คะแนน" />
        <h3 className="mb-2 rounded-lg border border-black px-2 font-bold">ตอนที่ 1 เลือกคำตอบที่ถูกที่สุด (ข้อ 1–{mc.length} ข้อละ {ONET_POINTS.mc.toFixed(2)} คะแนน)</h3>
        <ol className="gap-6 sm:columns-2 print:columns-2">{mc.map((q, i) => <Question key={i} q={q} no={i + 1} />)}</ol>
        <h3 className="mb-2 break-after-avoid rounded-lg border border-black px-2 font-bold">ตอนที่ 2 ระบายคำตอบที่เป็นตัวเลข (ข้อ {mc.length + 1}–{items.length} ข้อละ {ONET_POINTS.fill} คะแนน)</h3>
        <ol className="gap-6 sm:columns-2 print:columns-2">{fill.map((q, i) => <Question key={i} q={q} no={mc.length + i + 1} />)}</ol>
      </section>
      <section className={PAPER + " break-before-page"}>
        <Head title={`กระดาษคำตอบ ชุดที่ ${set}`} sub="ใช้ดินสอ 2B ระบายให้เต็มวง" />
        <div className="grid gap-6 sm:grid-cols-[10rem_1fr] print:grid-cols-[10rem_1fr]">
          <ol className="grid content-start gap-2" aria-label="ตอนที่ 1">{mc.map((_, i) => <li key={i} className="flex items-center gap-2"><b className="w-7 text-right">{i + 1}</b>{[1, 2, 3, 4].map((n) => <Bubble key={n}>{n}</Bubble>)}</li>)}</ol>
          <div>
            <p className="mb-2 rounded-lg border border-black px-2">ตอนที่ 2 เขียนคำตอบให้ครบ 3 หลักในช่องบน แล้วระบายเลขเดียวกันข้างล่าง เช่น 45 เขียน 0 4 5</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 print:grid-cols-4">{fill.map((_, i) => <div key={i} className="break-inside-avoid"><b>ข้อ {mc.length + i + 1}</b><div className="mt-1 flex gap-1">{["ร้อย", "สิบ", "หน่วย"].map((n) => <div key={n} className="grid justify-items-center gap-1"><span className="text-xs">{n}</span><span className="size-7 border border-black" />{Array.from({ length: 10 }, (_, d) => <Bubble key={d}>{d}</Bubble>)}</div>)}</div></div>)}</div>
          </div>
        </div>
      </section>
      <section className={PAPER + " break-before-page"}>
        <h2 className="mb-3 pt-2 text-center text-xl font-bold">เฉลย ชุดที่ {set} (สำหรับครู)</h2>
        <Key items={items} />
      </section>
    </div>
  );
}

/** ใบแบบฝึก 1 ตัวชี้วัด: กฎสำคัญ → ตัวอย่าง → 4 ข้อ → หน้าเฉลย */
export function OnetDrillPaper({ unit, round }: { unit: number; round: number }) {
  const u = ONET_UNITS[unit], [ex] = onetDrill(unit, round + 5000), items = onetDrill(unit, round);
  return (
    <div className="grid gap-6 print:block">
      <section className={PAPER}>
        <Head title={u.title} sub={`แบบฝึกแนว O-NET ป.6 · ${u.ind} · ใบที่ ${round + 1}`} />
        <div className="mb-4 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
          <div className="rounded-2xl border-2 border-black p-3"><b>กฎสำคัญ</b><ol className="list-decimal pl-5">{u.tips.map((t) => <li key={t}>{t}</li>)}</ol></div>
          <div className="rounded-2xl border-2 border-black p-3"><b>ตัวอย่าง</b> {ex.q}{ex.draw.k !== "row" && <OnetFigure draw={ex.draw} line className="my-1 max-w-[13rem]" />}{ex.steps.map((s) => <span key={s} className="block pl-4 text-sm">{s}</span>)}<b>ตอบ {ex.answerText}</b></div>
        </div>
        <ol className="gap-6 sm:columns-2 print:columns-2">{items.map((q, i) => <Question key={i} q={q} no={i + 1} />)}</ol>
      </section>
      <section className={PAPER + " break-before-page"}><h2 className="mb-3 pt-2 text-center text-xl font-bold">เฉลย {u.title} ใบที่ {round + 1}</h2><Key items={items} /></section>
    </div>
  );
}
