import type { CSSProperties } from "react";

/** นักวิทย์ตัวน้อยหัวโต · line = ลายเส้นขาวดำให้เด็กระบายสี · yay = หลับตายิ้มดีใจ */
export function Chibi({ girl, yay, line, className = "h-28", style }: { girl?: boolean; yay?: boolean; line?: boolean; className?: string; style?: CSSProperties }) {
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
