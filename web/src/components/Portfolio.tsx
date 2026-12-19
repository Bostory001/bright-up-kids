"use client";

import QRCode from "qrcode";
import { type ReactNode, useEffect, useState } from "react";
import { PlayHtmlButton } from "@/components/HtmlFrame";
import { Button, ErrorText } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import type { Project } from "@/lib/types";

// ชิ้นส่วนที่หน้าเด็ก ครู ผู้ปกครอง และหน้าแชร์ใช้ร่วมกัน

export type ProjectView = Pick<Project, "id" | "title" | "about" | "steps" | "url" | "hasImage" | "hasHtml">;

/** imagePath/htmlPath = API ของรูปและหน้าเว็บสำหรับผู้ใช้หน้านั้น (แต่ละบทบาทมีสิทธิ์ต่างกัน) */
export function ProjectCard({ project: p, imagePath, htmlPath, children }: { project: ProjectView; imagePath: string; htmlPath: string; children?: ReactNode }) {
  const image = useLoad<{ dataUrl: string }>(p.hasImage ? imagePath : null);
  const own = p.url?.startsWith("/");
  return (
    <article className="grid content-start gap-3 rounded-3xl bg-white p-4 shadow-md">
      {p.hasImage ? (
        <div className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-amber-50 text-sm text-gray-600">
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL จาก API ไม่ผ่าน image optimizer */}
          {image.data ? <img src={image.data.dataUrl} alt={`รูปผลงาน ${p.title}`} className="h-full w-full object-contain" /> : (image.error ?? "กำลังโหลดรูป...")}
        </div>
      ) : (
        <div aria-hidden="true" className="flex aspect-video items-center justify-center rounded-2xl bg-sky-100 text-6xl">{own ? "🤖" : p.hasHtml ? "🌐" : "🎮"}</div>
      )}
      <h3 className="text-xl font-bold break-words">{p.title}</h3>
      <p className="whitespace-pre-line break-words text-gray-700">{p.about}</p>
      {p.steps && (
        <details className="rounded-2xl bg-amber-50 p-3">
          <summary className="cursor-pointer font-bold text-amber-900">ทำยังไงบ้าง</summary>
          <p className="mt-2 whitespace-pre-line break-words text-gray-700">{p.steps}</p>
        </details>
      )}
      {p.hasHtml && <PlayHtmlButton path={htmlPath} title={p.title} />}
      {p.url && (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex min-h-16 flex-col items-center justify-center rounded-2xl bg-amber-500 px-4 text-lg font-bold text-gray-950">
          ▶ ลองเล่น
          {!own && <span className="text-xs font-normal">เปิดเว็บ {new URL(p.url).hostname}</span>}
        </a>
      )}
      {children}
    </article>
  );
}

export function ShareBox({ shareId }: { shareId: string }) {
  const url = `${window.location.origin}/p/${shareId}`;
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, { width: 320, margin: 1 }).then((d) => alive && setQr(d));
    return () => {
      alive = false;
    };
  }, [url]);
  const button = "flex min-h-12 items-center justify-center rounded-2xl px-3 text-center font-bold";
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-green-50 p-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL */}
      {qr && <img src={qr} alt="QR เปิดหน้าผลงาน" className="size-32 rounded-xl bg-white" />}
      <div className="grid min-w-48 flex-1 gap-2">
        <input readOnly value={url} aria-label="ลิงก์หน้าผลงาน" onFocus={(e) => e.target.select()} className="w-full rounded-xl border border-green-300 bg-white px-3 py-2 text-sm" />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={button + " bg-white text-green-900"} onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => setCopied(false))}>
            {copied ? "คัดลอกแล้ว ✓" : "คัดลอกลิงก์"}
          </button>
          <a href={`https://line.me/R/share?text=${encodeURIComponent(`มาดูผลงานกัน ${url}`)}`} target="_blank" rel="noopener noreferrer" className={button + " bg-green-700 text-white"}>
            ส่ง LINE
          </a>
        </div>
        <a href={`/p/${shareId}`} target="_blank" className="text-sm text-green-900 underline">เปิดดูแบบที่คนอื่นเห็น</a>
      </div>
    </div>
  );
}

export function ParentPortfolio({ studentId, nickname }: { studentId: string; nickname: string }) {
  const { data, error, reload } = useLoad<{ shareId: string | null; projects: Project[] }>(`parent/portfolios/${studentId}`);
  const [consent, setConsent] = useState(false);
  const [actionError, setActionError] = useState("");

  async function share(on: boolean) {
    setActionError("");
    try {
      await api(`parent/portfolios/${studentId}/share`, { on, consent });
      setConsent(false);
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  return (
    <section className="grid gap-3 rounded-2xl bg-sky-50 p-3" aria-label={`ผลงานของน้อง${nickname}`}>
      <b>🎨 ผลงานของน้อง{nickname}</b>
      <ErrorText>{error || actionError}</ErrorText>
      {data?.projects.length === 0 && <p className="text-sm text-gray-600">ยังไม่มีผลงานที่ครูตรวจแล้ว</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.projects.map((p) => <ProjectCard key={p.id} project={p} imagePath={`parent/projects/${p.id}/image`} htmlPath={`parent/projects/${p.id}/html`} />)}
      </div>
      {data?.shareId && (
        <>
          <ShareBox shareId={data.shareId} />
          <Button variant="ghost" onClick={() => share(false)}>ปิดแชร์ (ลิงก์เดิมใช้ไม่ได้ทันที)</Button>
        </>
      )}
      {data && !data.shareId && (
        <div className="grid gap-2 rounded-2xl bg-white p-3 text-sm">
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0" />
            <span>ยินยอมให้ผู้ที่มีลิงก์เปิดดูผลงาน นามแฝง ตัวการ์ตูน และเหรียญความสำเร็จของน้องได้ โดยไม่แสดงชื่อจริงหรือโรงเรียน และปิดได้ทุกเมื่อ</span>
          </label>
          <Button disabled={!consent} onClick={() => share(true)}>เปิดลิงก์แชร์ผลงาน</Button>
        </div>
      )}
    </section>
  );
}
