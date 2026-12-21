"use client";

import { Mali } from "next/font/google";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { HtmlPreview, PlayHtmlButton } from "@/components/HtmlFrame";
import type { ProjectView } from "@/components/Portfolio";
import { BRAND_FULL } from "@/lib/brand";
import { useLoad } from "@/lib/client/api";
import type { PlayerProfile } from "@/lib/types";

const mali = Mali({ subsets: ["thai", "latin"], weight: ["500", "700"] });

interface Shared {
  name: string;
  bio: string | null;
  equipped: PlayerProfile["equipped"];
  level: number;
  badges: { name: string; emoji: string }[];
  homeProjectId: string | null;
  projects: ProjectView[];
}

// แบบ "บอร์ดติดรูป": รูปผลงานแปะเทปเอียงๆ บนกระดานเขียว เมาส์ลากย้ายได้ จอสัมผัสเลื่อนหน้าปกติ
const TILT = [-3, 3, 5, -5, 2, -2];
const NUDGE = ["", "md:mt-16", "md:-mt-2", "md:mt-10"];
const POSTERS = ["bg-[#ff7a59] text-[#2b0d04]", "bg-[#ffdf6b] text-[#3b2a00]", "bg-[#7cc6ff] text-[#062a45]", "bg-[#c7a6ff] text-[#22104a]"];
const PILL = "rounded-full bg-[#ff7a59] px-4 py-1 text-lg text-[#2b0d04]";
const TAPE = "before:absolute before:-top-4 before:left-1/2 before:z-20 before:h-7 before:w-24 before:-translate-x-1/2 before:-rotate-3 before:bg-[#ffdf6bd9]";
const HIT = "absolute inset-0 z-10 cursor-pointer rounded focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffdf6b]";
let top = 1;

function Picture({ work, base }: { work: ProjectView; base: string }) {
  const { data } = useLoad<{ dataUrl: string }>(`${base}/image/${work.id}`);
  // eslint-disable-next-line @next/next/no-img-element -- data URL จาก API ไม่ผ่าน image optimizer
  return data && <img src={data.dataUrl} alt={`รูปผลงาน ${work.title}`} draggable={false} className="absolute inset-0 size-full object-cover object-top" />;
}

/** ภาพบนรูปติดบอร์ด: รูปที่เด็กใส่ > หน้าเว็บย่อส่วน > ปกสีมีชื่องาน */
function Cover({ work, base, tone }: { work: ProjectView; base: string; tone: number }) {
  if (work.hasImage) return <Picture work={work} base={base} />;
  if (work.hasHtml) return <HtmlPreview path={`${base}/html/${work.id}`} />;
  return (
    <div aria-hidden="true" className={`absolute inset-0 flex items-end p-5 ${POSTERS[tone % POSTERS.length]}`}>
      <span className="line-clamp-3 break-words text-3xl font-bold leading-tight">{work.title}</span>
    </div>
  );
}

/** ทั้งใบเป็นปุ่มเปิด: หน้าเว็บ = เต็มจอในหน้านี้ · ลิงก์ = แท็บใหม่ · มีแค่รูป = ไม่มีปุ่ม */
function Open({ work, base }: { work: ProjectView; base: string }) {
  const label = <span className="sr-only">เปิดผลงาน {work.title}</span>;
  if (work.hasHtml) return <PlayHtmlButton path={`${base}/html/${work.id}`} title={work.title} className={HIT}>{label}</PlayHtmlButton>;
  if (!work.url) return null;
  return <a href={work.url} target="_blank" rel="noopener noreferrer" className={HIT}>{label}</a>;
}

function Polaroid({ work, base, i, star }: { work: ProjectView; base: string; i: number; star: boolean }) {
  const [at, setAt] = useState({ x: 0, y: 0, z: 0 });
  const moved = useRef(false);
  // ลากด้วยเมาส์/ปากกาเท่านั้น นิ้วต้องใช้เลื่อนหน้า · ฟังที่ window เพื่อไม่ให้คลิกปุ่มข้างในเพี้ยน
  function grab(e: ReactPointerEvent) {
    if (e.pointerType === "touch" || e.button !== 0 || (e.target as HTMLElement).closest("details")) return;
    const sx = e.clientX - at.x, sy = e.clientY - at.y, ox = e.clientX, oy = e.clientY, z = ++top;
    moved.current = false;
    const move = (m: PointerEvent) => {
      if (!moved.current && Math.hypot(m.clientX - ox, m.clientY - oy) < 6) return;
      moved.current = true;
      setAt({ x: m.clientX - sx, y: m.clientY - sy, z });
    };
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  }
  const open = work.hasHtml ? "▶ เปิด" : work.url ? "▶ ลองเล่น" : null;
  return (
    <article
      onPointerDown={grab}
      onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } }}
      style={{ rotate: `${TILT[i % TILT.length]}deg`, translate: `${at.x}px ${at.y}px`, zIndex: at.z || undefined, animationDelay: `${i * 0.12}s` }}
      className={`buk-rise relative grid select-none gap-1 rounded bg-white p-3 pb-2 shadow-[0_14px_26px_#0b2a2066] [@media(pointer:fine)]:cursor-grab ${TAPE} ${star ? "w-[min(84vw,380px)]" : `w-[min(84vw,300px)] ${NUDGE[i % NUDGE.length]}`}`}
    >
      <div className={`relative overflow-hidden bg-[#eee7da] ${star ? "aspect-[4/5]" : "aspect-[4/3]"}`}><Cover work={work} base={base} tone={i} /></div>
      <div className="flex min-h-14 items-center justify-between gap-3">
        <h2 className={`min-w-0 break-words font-bold leading-tight ${star ? "text-2xl" : "text-xl"}`}>{work.title}</h2>
        {open && <span aria-hidden="true" className={`shrink-0 ${PILL}`}>{open}</span>}
      </div>
      {work.about && <p className="whitespace-pre-line break-words text-[#4a5a52]">{work.about}</p>}
      {work.steps && (
        <details className="relative z-20">
          <summary className="flex min-h-12 cursor-pointer items-center font-bold text-[#2f6f5b] underline decoration-2 underline-offset-4">ทำยังไงบ้าง</summary>
          <p className="whitespace-pre-line break-words text-[#4a5a52]">{work.steps}</p>
        </details>
      )}
      <Open work={work} base={base} />
    </article>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return <main className={`${mali.className} flex-1 overflow-x-clip bg-[#2f6f5b] bg-[radial-gradient(#ffffff1f_2px,transparent_2.5px)] bg-size-[32px_32px] text-[#1d2b26]`}>{children}</main>;
}

export function PortfolioView() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useLoad<Shared>(`portfolio/${id}`);
  if (!data) {
    return (
      <Shell>
        <div className="grid min-h-dvh place-items-center p-8 text-center text-2xl font-bold text-white" role="status">{error ?? "กำลังเปิดผลงาน..."}</div>
      </Shell>
    );
  }
  const base = `portfolio/${id}`;
  // ชิ้นเด่นอยู่ก่อน: หน้าโปรไฟล์ที่เด็กเลือก ไม่งั้นหน้าเว็บล่าสุด ไม่งั้นงานล่าสุด
  const star = data.projects.find((p) => p.id === data.homeProjectId) ?? data.projects.find((p) => p.hasHtml) ?? data.projects[0];
  const works = star ? [star, ...data.projects.filter((p) => p !== star)] : [];
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-12 pt-10 sm:px-10 sm:pt-14">
        <section aria-label="ผลงาน" className="flex flex-wrap items-start justify-center gap-x-12 gap-y-14 md:justify-start">
          <header className="grid w-full min-w-0 content-start justify-items-start gap-3 text-white lg:w-[24rem] lg:pt-6">
            <h1 className={`max-w-full break-words font-bold leading-[1.1] ${data.name.length > 12 ? "text-[clamp(2.5rem,8vw,4.5rem)]" : "text-[clamp(3.5rem,12vw,6rem)]"}`}>{data.name}</h1>
            {data.bio && <p className="max-w-2xl whitespace-pre-line break-words text-xl text-[#e3f3ec]">{data.bio}</p>}
            {data.badges.length > 0 && (
              <ul className="flex flex-wrap gap-2 text-lg" aria-label="เหรียญความสำเร็จ">
                {data.badges.map((b, i) => <li key={b.name} style={{ rotate: `${TILT[i % TILT.length] / 2}deg` }} className="rounded bg-[#ffdf6b] px-3 py-1 text-[#3b2a00]">{b.emoji} {b.name}</li>)}
              </ul>
            )}
            {works.length > 0 && <p className="text-lg text-[#cfe9de]">แตะรูปเพื่อเปิดดู<span className="hidden [@media(pointer:fine)]:inline"> · ลากรูปย้ายไปมาได้</span></p>}
          </header>
          {works.length > 0
            ? works.map((p, i) => <Polaroid key={p.id} work={p} base={base} i={i} star={i === 0} />)
            : <p className={`relative w-fit max-w-full -rotate-2 justify-self-center rounded bg-[#fffbe8] px-8 py-6 text-center text-2xl font-bold shadow-[0_14px_26px_#0b2a2066] ${TAPE}`}>กำลังสร้างผลงานชิ้นแรกอยู่ แวะมาดูใหม่นะ</p>}
        </section>
        <footer className="text-center text-[#cfe9de]"><Link href="/" className="inline-flex min-h-12 items-center underline underline-offset-4">{BRAND_FULL}</Link></footer>
      </div>
    </Shell>
  );
}
