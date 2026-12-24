"use client";

import { useEffect, useRef, useState } from "react";
import type { Look, snapshot, Stage } from "@/lib/avatar/stage";

// three.js โหลดเฉพาะตอนต้องวาดตัวละครจริง หน้าอื่นไม่หนักขึ้น
const load = () => import("@/lib/avatar/stage");
type View = Parameters<typeof snapshot>[1];

/** ตัวละคร 3D ขยับได้: ลากเพื่อหมุน แตะเพื่อกระโดด */
export function AvatarStage({ equipped, back = false, className = "" }: { equipped: Look; back?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [failed, setFailed] = useState(false);
  const look = JSON.stringify(equipped);

  useEffect(() => {
    let made: Stage | undefined;
    let gone = false;
    load().then(({ Stage }) => {
      if (gone || !canvas.current) return;
      made = new Stage(canvas.current, matchMedia("(prefers-reduced-motion: reduce)").matches);
      setStage(made);
    }).catch(() => { if (!gone) setFailed(true); });
    return () => { gone = true; made?.dispose(); };
  }, []);
  useEffect(() => { stage?.setLook(JSON.parse(look)); }, [stage, look]);
  useEffect(() => { stage?.face(back); }, [stage, back]);

  return (
    <div className={"relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-300 to-sky-100 " + className}>
      <canvas ref={canvas} role="img" aria-label="ตัวละครของเรา ลากเพื่อหมุน แตะเพื่อกระโดด" className="block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
      {failed && <p className="absolute inset-0 grid place-content-center p-4 text-center font-bold text-gray-700"><span aria-hidden className="text-6xl">🧒</span>เครื่องนี้เปิดตัวละคร 3D ไม่ได้ แต่ยังแต่งตัวและเก็บของได้ตามปกติ</p>}
    </div>
  );
}

// ถ่ายรูปย่อทีละรูป ไม่ให้หน้าค้างตอนเปิดตู้เสื้อผ้า
let line: Promise<unknown> = Promise.resolve();
function shoot(look: Look, view: View): Promise<string> {
  const job = line.then(async () => {
    const { snapshot } = await load();
    await new Promise((r) => setTimeout(r));
    return snapshot(look, view);
  });
  line = job.catch(() => {});
  return job;
}

/** รูปนิ่งของตัวละครหรือไอเทม · keep = จำไว้ในเครื่อง ครั้งหน้าไม่ต้องโหลด 3D (รูปหัวเว็บ) */
export function AvatarPic({ equipped, size, view = "full", keep = false, label = "ตัวละครของเรา" }: { equipped: Look; size: number; view?: View; keep?: boolean; label?: string }) {
  const key = view + JSON.stringify(equipped);
  const [shot, setShot] = useState<{ key: string; url: string } | null>(null);
  useEffect(() => {
    let gone = false;
    const [v, look] = [key.slice(0, key.indexOf("{")) as View, key.slice(key.indexOf("{"))];
    const saved = (): string | null => { try { const s = JSON.parse(localStorage.getItem("buk-avatar-v1") ?? "null"); return s?.key === key ? s.url : null; } catch { return null; } };
    const hit = keep ? saved() : null;
    (hit ? Promise.resolve(hit) : shoot(JSON.parse(look), v)).then((url) => {
      if (!gone) setShot({ key, url });
      if (keep && !hit) try { localStorage.setItem("buk-avatar-v1", JSON.stringify({ key, url })); } catch { /* พื้นที่เต็ม: แค่ถ่ายใหม่ครั้งหน้า */ }
    }).catch(() => {});
    return () => { gone = true; };
  }, [key, keep]);
  // eslint-disable-next-line @next/next/no-img-element -- data URL ที่วาดในเครื่อง ไม่มีอะไรให้ next/image ย่อ
  return shot ? <img src={shot.url} alt={label} width={size} height={size} className="max-w-full rounded-3xl" /> : <span role="img" aria-label={label} style={{ width: size, height: size }} className="grid max-w-full animate-pulse place-content-center rounded-3xl bg-violet-100 text-2xl">🧒</span>;
}
