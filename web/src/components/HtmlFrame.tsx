"use client";

import { type ReactNode, useRef, useState } from "react";
import { useLoad } from "@/lib/client/api";
import { sandboxedHtml } from "@/lib/portfolio";

// รันหน้าเว็บที่เด็กทำ (AI เขียนให้) โดยไม่เชื่อโค้ดข้างใน
// ห้ามเพิ่ม allow-same-origin: โค้ดจะอ่าน cookie/เรียก API ของเราในนามคนที่เปิดดูได้ · ห้ามเพิ่ม allow-top-navigation / allow-popups
export function HtmlFrame({ html, title, className }: { html: string; title: string; className: string }) {
  return <iframe title={title} srcDoc={sandboxedHtml(html)} sandbox="allow-scripts allow-forms allow-modals" referrerPolicy="no-referrer" className={className} />;
}

/** โหลดจาก API แล้วแสดงฝังในหน้า */
export function LoadedHtml({ path, title, className }: { path: string; title: string; className: string }) {
  const { data, error } = useLoad<{ html: string }>(path);
  if (!data) return <p className="p-6 text-center text-gray-600">{error ?? "กำลังโหลด..."}</p>;
  return <HtmlFrame html={data.html} title={title} className={className} />;
}

/** พรีวิวสดย่อส่วน ดูอย่างเดียว กดข้างในไม่ได้ (ไม่ให้ allow-modals: alert จะเด้งทั้งที่คนดูยังไม่ได้กดอะไร) */
export function HtmlPreview({ path }: { path: string }) {
  const { data } = useLoad<{ html: string }>(path);
  if (!data) return null;
  return (
    <iframe
      aria-hidden="true"
      tabIndex={-1}
      inert
      srcDoc={sandboxedHtml(data.html)}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      className="pointer-events-none absolute left-0 top-0 h-[133.34%] w-[133.34%] origin-top-left scale-75 border-0 bg-white"
    />
  );
}

const PLAY = "min-h-16 rounded-2xl bg-amber-500 px-4 text-lg font-bold text-gray-950";

/** ปุ่มเปิดเต็มจอ — โหลดและรันโค้ดเมื่อกดเท่านั้น */
export function PlayHtmlButton({ path, title, className = PLAY, children = "▶ ลองเล่น" }: { path: string; title: string; className?: string; children?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); dialog.current?.showModal(); }} className={className}>
        {children}
      </button>
      <dialog ref={dialog} onClose={() => setOpen(false)} aria-label={title} className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0">
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 bg-amber-100 p-2">
              <button type="button" onClick={() => dialog.current?.close()} className="min-h-12 rounded-full bg-white px-4 font-bold">✕ ปิด</button>
              <b className="truncate">{title}</b>
            </div>
            <LoadedHtml path={path} title={title} className="w-full flex-1 border-0" />
          </div>
        )}
      </dialog>
    </>
  );
}
