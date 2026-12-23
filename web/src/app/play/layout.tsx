"use client";

import { useState, useSyncExternalStore } from "react";

// iPad ที่เปิดจากไอคอนหน้าจอถ่างสองนิ้วไม่ได้ จึงมีปุ่มขยาย/ย่อเอง
const STEPS = [0.85, 1, 1.15, 1.3, 1.5];
const KEY = "buk-play-zoom";
const noSubscribe = () => () => {};
const saved = () => {
  try {
    const z = Number(localStorage.getItem(KEY));
    return STEPS.includes(z) ? z : 1;
  } catch {
    return 1;
  }
};

// หน้าเด็ก: มือถือ/แท็บเล็ตขนาดเดิม · จอกว้าง (คอม) ขยายทั้งหน้าให้ตัวอักษร การ์ด ปุ่มใหญ่ขึ้นตามจอ
export default function PlayLayout({ children }: { children: React.ReactNode }) {
  const stored = useSyncExternalStore(noSubscribe, saved, () => 1);
  const [picked, setPicked] = useState<number>();
  const zoom = picked ?? stored;
  const step = (d: number) => {
    const next = STEPS[STEPS.indexOf(zoom) + d];
    setPicked(next);
    try { localStorage.setItem(KEY, String(next)); } catch {}
  };
  const button = "h-16 w-16 rounded-full border border-amber-300 bg-white/90 text-xl font-bold text-amber-700 shadow disabled:opacity-40";
  return (
    <div className="min-h-dvh [--screen-zoom:1] md:[--screen-zoom:1.15] lg:[--screen-zoom:1.3] xl:[--screen-zoom:1.45] [zoom:var(--screen-zoom)]">
      <div className="flex min-h-dvh flex-col" style={{ zoom, "--dvh": `calc(1dvh / var(--screen-zoom) / ${zoom})` } as React.CSSProperties}>{children}</div>
      <div className="fixed right-1 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 print:hidden">
        <button type="button" className={button} aria-label="ขยายหน้าจอ" disabled={zoom === STEPS.at(-1)} onClick={() => step(1)}>A+</button>
        <button type="button" className={button} aria-label="ย่อหน้าจอ" disabled={zoom === STEPS[0]} onClick={() => step(-1)}>A−</button>
      </div>
    </div>
  );
}
