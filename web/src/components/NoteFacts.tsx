import type { CSSProperties, ReactNode } from "react";

// สีปากกาไฮไลต์ + สีกล่อง ของชีทสรุปทุกแบบ วนไปตามหัวข้อ
export const PENS = [["#ffe66b", "#fffbe3"], ["#ffc9a6", "#fff3ea"], ["#b5e6bf", "#effaf1"], ["#b4dcf7", "#eef7fe"], ["#d9c5f5", "#f7f2fe"]];

export interface NoteRow { icon: string; name: string; text: string; from?: string }

/** กล่องสรุป 1 เรื่อง: ภาพนำทุกแถว · เนื้อหาคั่นบรรทัดด้วย " · " · children = แผนภาพ */
export function NoteFacts({ index, emoji, title, rows, children }: { index: number; emoji: string; title: string; rows: NoteRow[]; children?: ReactNode }) {
  const [pen, box] = PENS[index % PENS.length];
  return (
    <article className="m1-box mb-4 p-4" style={{ "--pen": pen, "--box": box } as CSSProperties}>
      <h3 className="text-xl font-bold leading-relaxed"><span className="m1-pen">{emoji} {title}</span></h3>
      <div className={children ? "mt-3 grid items-start gap-3 md:grid-cols-[2fr_3fr] print:grid-cols-[2fr_3fr]" : "mt-3"}>
        {children && <div className="break-inside-avoid md:sticky md:top-4 print:static rounded-3xl bg-white p-2">{children}</div>}
        <ul className={"grid gap-3 leading-relaxed " + (children ? "" : "sm:grid-cols-2 print:grid-cols-2")}>
          {rows.map((r) => (
            <li key={r.name} className="flex break-inside-avoid items-start gap-3 rounded-2xl bg-white p-3">
              <span aria-hidden className={"w-12 shrink-0 text-center leading-tight [word-break:break-all] " + (r.icon.length > 4 ? "text-2xl" : "text-4xl")}>{r.icon}</span>
              <div className="min-w-0"><b className="m1-pen">{r.name}</b>{r.text.split(" · ").map((line) => <span key={line} className="block">{line}</span>)}{r.from !== undefined && <small className="block text-[#a3432a]">📌 {r.from || "เสริม"}</small>}</div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
