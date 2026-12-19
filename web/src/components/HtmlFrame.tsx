"use client";

import { useRef, useState } from "react";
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

/** ปุ่มเปิดเต็มจอ — โหลดและรันโค้ดเมื่อกดเท่านั้น */
export function PlayHtmlButton({ path, title }: { path: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); dialog.current?.showModal(); }} className="min-h-16 rounded-2xl bg-amber-500 px-4 text-lg font-bold text-gray-950">
        ▶ ลองเล่น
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
