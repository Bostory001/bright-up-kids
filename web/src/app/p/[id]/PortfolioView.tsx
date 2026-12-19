"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AvatarSvg } from "@/components/AvatarSvg";
import { LoadedHtml } from "@/components/HtmlFrame";
import { ProjectCard, type ProjectView } from "@/components/Portfolio";
import { BRAND_FULL } from "@/lib/brand";
import { useLoad } from "@/lib/client/api";
import type { PlayerProfile } from "@/lib/types";

interface Shared {
  name: string;
  bio: string | null;
  equipped: PlayerProfile["equipped"];
  level: number;
  badges: { name: string; emoji: string }[];
  homeProjectId: string | null;
  projects: ProjectView[];
}

export function PortfolioView() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useLoad<Shared>(`portfolio/${id}`);
  if (error) return <main className="flex-1 p-8 text-center text-lg text-gray-700">{error}</main>;
  if (!data) return <main className="flex-1 p-6 text-center text-gray-600">กำลังโหลด...</main>;
  return (
    <main className="flex-1 bg-amber-50">
      <div className="mx-auto grid w-full max-w-4xl gap-6 p-4 sm:p-8">
        <header className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-md sm:flex-row sm:text-left">
          <div className="shrink-0 overflow-hidden rounded-3xl"><AvatarSvg equipped={data.equipped} size={140} /></div>
          <div className="grid min-w-0 gap-2">
            <h1 className="text-3xl font-bold break-words">{data.name}</h1>
            {data.bio && <p className="whitespace-pre-line break-words text-gray-700">{data.bio}</p>}
            <ul className="flex flex-wrap justify-center gap-2 text-sm font-bold sm:justify-start" aria-label="ระดับและเหรียญความสำเร็จ">
              <li className="rounded-full bg-amber-200 px-3 py-1 text-amber-950">Lv.{data.level}</li>
              {data.badges.map((b) => <li key={b.name} className="rounded-full bg-sky-100 px-3 py-1 text-sky-900">{b.emoji} {b.name}</li>)}
            </ul>
          </div>
        </header>
        {data.homeProjectId && (
          <section aria-label="หน้าโปรไฟล์ที่สร้างเอง" className="overflow-hidden rounded-3xl bg-white shadow-md">
            <LoadedHtml path={`portfolio/${id}/html/${data.homeProjectId}`} title={`หน้าโปรไฟล์ของ ${data.name}`} className="block h-[80dvh] w-full border-0" />
          </section>
        )}
        <section className="grid gap-3">
          <h2 className="text-2xl font-bold">ผลงานที่สร้างเอง ({data.projects.length})</h2>
          {data.projects.length === 0 && <p className="text-gray-700">กำลังสร้างผลงานชิ้นแรกอยู่ แวะมาดูใหม่นะ</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            {data.projects.map((p) => <ProjectCard key={p.id} project={p} imagePath={`portfolio/${id}/image/${p.id}`} htmlPath={`portfolio/${id}/html/${p.id}`} />)}
          </div>
        </section>
        <footer className="text-center text-sm text-gray-600">
          <Link href="/" className="underline">{BRAND_FULL}</Link>
        </footer>
      </div>
    </main>
  );
}
