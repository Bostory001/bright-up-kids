import "server-only";
import type { TeachingDoc, TeachingDocFile } from "../../types";
import { route, STAFF, staffUser } from "../router";
import { HttpError, newId, nowIso, optStr, str } from "../util";

// ---------- คลังเอกสารประกอบการสอน (เฉพาะครู/เจ้าของ เพราะมีเฉลย) ----------

route("GET", "admin/docs", STAFF, async ({ store }) => ({
  docs: (await store.list<TeachingDoc>("teaching_docs")).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
}));

route("POST", "admin/docs", STAFF, async (ctx) => {
  const { store, body } = ctx;
  const url = optStr(body.url, 500);
  // shortcut: ไฟล์เก็บเป็น data URL ใน Firestore (เพดานเอกสาร 1MB) ใหญ่กว่า ~500KB ให้แนบเป็นลิงก์ · ถ้าใช้บ่อยค่อยต่อ Storage
  const dataUrl = body.dataUrl ? str(body.dataUrl, "ไฟล์ (ไม่เกิน 500KB)", 700_000) : undefined;
  if (!url === !dataUrl) throw new HttpError(400, "เลือกอย่างใดอย่างหนึ่ง: แนบไฟล์ หรือใส่ลิงก์");
  if (url && !url.startsWith("https://")) throw new HttpError(400, "ลิงก์ต้องขึ้นต้นด้วย https://");
  if (dataUrl && !/^data:[\w.+/-]*;base64,[A-Za-z0-9+/=]*$/.test(dataUrl)) throw new HttpError(400, "ไฟล์ไม่ถูกต้อง");

  const doc: TeachingDoc = {
    id: newId(),
    title: str(body.title, "ชื่อเอกสาร", 120),
    category: optStr(body.category, 60),
    url,
    fileName: dataUrl ? str(body.fileName, "ชื่อไฟล์", 150) : undefined,
    createdBy: staffUser(ctx).id,
    createdAt: nowIso(),
  };
  if (dataUrl) await store.set("teaching_doc_files", { id: doc.id, dataUrl } satisfies TeachingDocFile);
  await store.set("teaching_docs", doc);
  return { doc };
});

route("GET", "admin/docs/:id/file", STAFF, async ({ store, params }) => {
  const file = await store.get<TeachingDocFile>("teaching_doc_files", params.id);
  if (!file) throw new HttpError(404, "ไม่พบไฟล์");
  return { dataUrl: file.dataUrl };
});

// ลบได้เฉพาะเจ้าของ หรือคนที่ใส่เอกสารเอง
route("DELETE", "admin/docs/:id", STAFF, async (ctx) => {
  const { store, params } = ctx;
  const doc = await store.get<TeachingDoc>("teaching_docs", params.id);
  if (!doc) throw new HttpError(404, "ไม่พบเอกสาร");
  const me = staffUser(ctx);
  if (me.role !== "owner" && doc.createdBy !== me.id) throw new HttpError(403, "ลบได้เฉพาะเอกสารที่ใส่เอง");
  await store.remove("teaching_doc_files", doc.id);
  await store.remove("teaching_docs", doc.id);
  return { ok: true };
});
