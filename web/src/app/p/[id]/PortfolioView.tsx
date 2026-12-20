"use client";

import { Mitr } from "next/font/google";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { AvatarSvg } from "@/components/AvatarSvg";
import { HtmlPreview, PlayHtmlButton } from "@/components/HtmlFrame";
import type { ProjectView } from "@/components/Portfolio";
import { BRAND_FULL } from "@/lib/brand";
import { useLoad } from "@/lib/client/api";
import type { PlayerProfile } from "@/lib/types";

const mitr = Mitr({ subsets: ["thai", "latin"], weight: ["400", "600"] });

interface Shared {
  name: string;
  bio: string | null;
  equipped: PlayerProfile["equipped"];
  level: number;
  badges: { name: string; emoji: string }[];
  homeProjectId: string | null;
  projects: ProjectView[];
}

// ปุ่มนูน กดแล้วยุบ
const PRESS = "inline-flex min-h-16 items-center justify-center gap-3 rounded-full bg-[#ffd21f] px-8 text-xl font-semibold text-[#0d1b4c] shadow-[0_7px_0_#c99a00] transition-[translate,box-shadow] duration-100 hover:-translate-y-0.5 hover:shadow-[0_9px_0_#c99a00] active:translate-y-1.5 active:shadow-[0_1px_0_#c99a00] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ff5c39]";
const PLAY_ICON = <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden="true"><path d="M4 2.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 4 2.5z" fill="currentColor" /></svg>;
const POSTERS = ["bg-[#ff5c39] text-white", "bg-[#12b886] text-[#06281e]", "bg-[#ffd21f] text-[#0d1b4c]", "bg-[#0d1b4c] text-white"];

/** เปิดผลงาน: หน้าเว็บ = เต็มจอในหน้านี้ · ลิงก์ = แท็บใหม่ · มีแค่รูป = ไม่มีปุ่ม */
function OpenWork({ work, base }: { work: ProjectView; base: string }) {
  if (work.hasHtml) return <PlayHtmlButton path={`${base}/html/${work.id}`} title={work.title} className={PRESS}>{PLAY_ICON}เปิดผลงาน</PlayHtmlButton>;
  if (!work.url) return null;
  return (
    <a href={work.url} target="_blank" rel="noopener noreferrer" className={PRESS}>
      {PLAY_ICON}
      <span className="grid leading-tight">ลองเล่น{!work.url.startsWith("/") && <span className="text-sm font-normal">เปิดเว็บ {new URL(work.url).hostname}</span>}</span>
    </a>
  );
}

function Picture({ work, base }: { work: ProjectView; base: string }) {
  const { data } = useLoad<{ dataUrl: string }>(`${base}/image/${work.id}`);
  // eslint-disable-next-line @next/next/no-img-element -- data URL จาก API ไม่ผ่าน image optimizer
  return data && <img src={data.dataUrl} alt={`รูปผลงาน ${work.title}`} className="absolute inset-0 size-full object-contain" />;
}

/** ภาพผลงาน: รูปที่เด็กใส่ หรือปกสีที่ใช้ชื่องานเป็นพระเอก */
function Cover({ work, base, tone }: { work: ProjectView; base: string; tone: number }) {
  if (work.hasImage) return <Picture work={work} base={base} />;
  return (
    <div aria-hidden="true" className={`absolute inset-0 flex items-end overflow-hidden p-6 ${POSTERS[tone % POSTERS.length]}`}>
      <svg viewBox="0 0 100 100" className="buk-spin-slow absolute -right-10 -top-10 size-52 opacity-25"><path d="M50 0l9 27 24-16-8 28 25 11-25 11 8 28-24-16-9 27-9-27-24 16 8-28L0 50l25-11-8-28 24 16z" fill="currentColor" /></svg>
      <span className="relative line-clamp-3 break-words text-4xl font-semibold leading-tight">{work.title}</span>
    </div>
  );
}

function Story({ work }: { work: ProjectView }) {
  return (
    <>
      <p className="whitespace-pre-line break-words text-lg text-[#33406e]">{work.about}</p>
      {work.steps && (
        <details className="group">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-[#2148ff] underline decoration-2 underline-offset-4">ทำยังไงบ้าง</summary>
          <p className="mt-1 whitespace-pre-line break-words text-[#33406e]">{work.steps}</p>
        </details>
      )}
    </>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return <main className={`${mitr.className} flex-1 overflow-x-clip bg-[#e8eeff] text-[#0d1b4c]`}>{children}</main>;
}

export function PortfolioView() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useLoad<Shared>(`portfolio/${id}`);
  if (!data) {
    return (
      <Shell>
        <div className="grid min-h-dvh place-items-center bg-[#2148ff] p-8 text-center text-2xl font-semibold text-white" role="status">{error ?? "กำลังเปิดผลงาน..."}</div>
      </Shell>
    );
  }
  const base = `portfolio/${id}`;
  // ชิ้นเด่น: หน้าโปรไฟล์ที่เด็กเลือก ไม่งั้นหน้าเว็บล่าสุด ไม่งั้นงานล่าสุด
  const star = data.projects.find((p) => p.id === data.homeProjectId) ?? data.projects.find((p) => p.hasHtml) ?? data.projects[0];
  const rest = data.projects.filter((p) => p !== star);
  return (
    <Shell>
      <header className={`relative bg-[#2148ff] px-5 pt-8 text-white sm:px-10 sm:pt-12 ${star ? "pb-40 sm:pb-56" : "pb-16"}`}>
        <div className="mx-auto grid max-w-6xl items-center gap-6 md:grid-cols-[1fr_auto] md:gap-12">
          <div className="buk-rise grid min-w-0 justify-items-start gap-4 max-md:order-2">
            <h1 className={`max-w-full break-words font-semibold leading-[1.15] ${data.name.length > 12 ? "text-[clamp(2.5rem,8vw,5.5rem)]" : "text-[clamp(3.5rem,13vw,8.5rem)]"}`}>{data.name}</h1>
            {data.bio && <p className="max-w-xl whitespace-pre-line break-words text-xl text-[#dfe6ff]">{data.bio}</p>}
            <ul className="flex flex-wrap gap-2 text-lg font-semibold" aria-label="ระดับและเหรียญความสำเร็จ">
              <li className="rounded-full bg-white px-4 py-1 text-[#2148ff]">เลเวล {data.level}</li>
              {data.badges.map((b) => <li key={b.name} className="rounded-full bg-[#0d1b4c] px-4 py-1">{b.emoji} {b.name}</li>)}
            </ul>
          </div>
          <div className="relative justify-self-start">
            <div className="buk-alive size-28 overflow-hidden rounded-[34%] border-[6px] border-white sm:size-64 lg:size-72 [&>svg]:size-full"><AvatarSvg equipped={data.equipped} size={288} /></div>
            <svg viewBox="0 0 100 100" aria-hidden="true" className="buk-float absolute -right-5 -top-3 w-12 sm:-left-10 sm:right-auto sm:top-auto sm:bottom-2 sm:w-24"><path d="M50 5l13 30 33 3-25 22 8 32-29-17-29 17 8-32L4 38l33-3z" fill="#ff5c39" stroke="#fff" strokeWidth="5" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </header>

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-14 sm:px-10">
        {star ? (
          <section aria-label="ผลงานเด่น" className="-mt-32 overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_60px_-20px_#0d1b4c80] sm:-mt-44">
            <div className={`relative max-h-[70dvh] w-full overflow-hidden bg-[#c9d6ff] sm:aspect-16/9 ${star.hasHtml ? "aspect-4/5" : "aspect-3/2"}`}>
              <Cover work={star} base={base} tone={0} />
              {star.hasHtml && (
                <>
                  <HtmlPreview path={`${base}/html/${star.id}`} />
                  {/* พรีวิวกดข้างในไม่ได้ ทั้งภาพจึงเป็นปุ่มเปิด */}
                  <PlayHtmlButton path={`${base}/html/${star.id}`} title={star.title} className="absolute inset-0 grid size-full cursor-pointer items-end justify-items-center pb-6 sm:items-center sm:pb-0 rounded-t-[2rem] focus-visible:outline-8 focus-visible:-outline-offset-8 focus-visible:outline-[#ff5c39]">
                    <span className={PRESS}>{PLAY_ICON}เปิดผลงาน</span>
                  </PlayHtmlButton>
                </>
              )}
            </div>
            <div className="grid items-center gap-5 p-6 sm:grid-cols-[1fr_auto] sm:p-9">
              <div className="grid min-w-0 gap-2">
                <h2 className="break-words text-3xl font-semibold sm:text-4xl">{star.title}</h2>
                <Story work={star} />
              </div>
              {!star.hasHtml && <OpenWork work={star} base={base} />}
            </div>
          </section>
        ) : (
          <p className="pt-12 text-center text-2xl font-semibold">กำลังสร้างผลงานชิ้นแรกอยู่ แวะมาดูใหม่นะ</p>
        )}

        {rest.length > 0 && (
          <section className="grid gap-6">
            <h2 className="text-3xl font-semibold sm:text-4xl">ผลงานอื่น ๆ</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {rest.map((p, i) => {
                // จำนวนคี่: ชิ้นแรกกว้างเต็มแถว จะได้ไม่เหลือช่องว่าง
                const wide = i === 0 && rest.length % 2 === 1;
                return (
                  <article key={p.id} className={`buk-reveal grid overflow-hidden rounded-[2rem] bg-white ${wide ? "sm:col-span-2 sm:grid-cols-2" : "content-start"}`}>
                    <div className="relative aspect-video overflow-hidden bg-[#c9d6ff]"><Cover work={p} base={base} tone={i + 1} /></div>
                    <div className="grid content-center justify-items-start gap-3 p-6">
                      <h3 className="max-w-full break-words text-2xl font-semibold">{p.title}</h3>
                      <Story work={p} />
                      <OpenWork work={p} base={base} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
        <footer className="text-center text-[#33406e]"><Link href="/" className="inline-flex min-h-12 items-center underline underline-offset-4">{BRAND_FULL}</Link></footer>
      </div>
    </Shell>
  );
}
