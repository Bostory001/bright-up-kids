"use client";

import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

// เปิดข้อสอบในหน้าเราโดยเบราว์เซอร์ดึงจากเว็บต้นทางเอง ห้ามเปลี่ยนไปเก็บหรือส่งต่อไฟล์ผ่าน server เรา (ลิขสิทธิ์ผู้อื่น)
// findustutor อนุญาต CORS จึงวาดเองทีละหน้าได้ · Google Drive ฝังได้ทาง /preview (ต้องเปิด CSP ใน next.config.ts) · เว็บอื่นเปิดแท็บใหม่
const DRIVE = /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\//;
const DRAWABLE = "https://www.findustutor.com/";
export const canEmbed = (url: string) => DRIVE.test(url) || url.startsWith(DRAWABLE);

const BTN = "min-h-16 min-w-16 rounded-2xl bg-white px-3 text-lg font-bold shadow-sm ring-1 ring-black/10 active:scale-95 disabled:opacity-40 focus-visible:outline-4 focus-visible:outline-sky-600";

export function M1Pdf({ url, pages }: { url: string; pages?: [number, number] | null }) {
  const drive = url.match(DRIVE)?.[0];
  if (drive) return <iframe src={drive + "preview"} title="ข้อสอบ PDF" sandbox="allow-scripts allow-same-origin" className="h-full w-full rounded-2xl border-0 bg-gray-200" />;
  return <Pages key={url} url={url} pages={pages} />;
}

function Pages({ url, pages }: { url: string; pages?: [number, number] | null }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(pages?.[0] ?? 1);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(0);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const first = pages?.[0] ?? 1;
  const last = pages?.[1] ?? doc?.numPages ?? 1;

  useEffect(() => {
    let stop = () => {};
    let gone = false;
    (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (gone) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      // public/pdfjs คัดลอกจาก node_modules/pdfjs-dist/wasm (ไฟล์ O-NET ปี 67 เป็นภาพ JPEG 2000) อัปเดตแพ็กเกจแล้วต้องคัดลอกใหม่
      const task = pdfjs.getDocument({ url, wasmUrl: "/pdfjs/" });
      stop = () => void task.destroy();
      setDoc(await task.promise);
    })().catch(() => !gone && setFailed(true));
    return () => { gone = true; stop(); };
  }, [url]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new ResizeObserver(() => setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!doc || !width) return;
    let task: RenderTask | undefined;
    let gone = false;
    (async () => {
      const p = await doc.getPage(page);
      const el = canvas.current;
      if (gone || !el) return;
      const css = width * zoom;
      // หน้าเด็กถูกซูมด้วย CSS (play/layout.tsx) ต้องคูณเข้าไปด้วยไม่งั้นตัวหนังสือเบลอ · ไม่เกิน 2.5 เท่า กันแท็บเล็ตแรมน้อยค้าง
      const shown = (box.current?.getBoundingClientRect().width ?? 0) / (box.current?.offsetWidth || 1) || 1;
      const viewport = p.getViewport({ scale: (css / p.getViewport({ scale: 1 }).width) * Math.min((window.devicePixelRatio || 1) * shown, 2.5) });
      el.width = viewport.width;
      el.height = viewport.height;
      el.style.width = `${css}px`;
      task = p.render({ canvas: el, viewport });
      await task.promise;
    })().catch(() => !gone && setFailed(true));
    return () => { gone = true; task?.cancel(); };
  }, [doc, page, width, zoom]);

  function go(to: number) {
    setPage(to);
    box.current?.scrollTo(0, 0);
  }
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <button type="button" className={BTN} disabled={page <= first} onClick={() => go(page - 1)} aria-label="หน้าก่อน">◀</button>
        <span className="font-bold" aria-live="polite">หน้า {page - first + 1}/{last - first + 1}</span>
        <span className="flex gap-2">
          <button type="button" className={BTN} disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)} aria-label="ย่อ">➖</button>
          <button type="button" className={BTN} disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)} aria-label="ขยาย">➕</button>
        </span>
        <button type="button" className={BTN} disabled={!doc || page >= last} onClick={() => go(page + 1)} aria-label="หน้าถัดไป">▶</button>
      </div>
      <div ref={box} className="min-h-0 flex-1 overflow-auto rounded-2xl bg-gray-200">
        {failed ? <p role="alert" className="p-4 text-lg">เปิดในหน้านี้ไม่ได้ ให้กด “เปิดเต็มจอ” แทนนะ</p> : !doc && <p className="p-4 text-lg">กำลังเปิดข้อสอบ…</p>}
        <canvas ref={canvas} role="img" aria-label={`ข้อสอบหน้า ${page - first + 1}`} className={doc && !failed ? "block max-w-none bg-white" : "hidden"} />
      </div>
    </div>
  );
}
