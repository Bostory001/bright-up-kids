"use client";

import { useState } from "react";
import { useMe } from "@/components/me";
import { Button, Card, ErrorText, Field, Input, Table } from "@/components/ui";
import { api, useLoad } from "@/lib/client/api";
import type { TeachingDoc } from "@/lib/types";

const EMPTY = { title: "", category: "", url: "", fileName: "", dataUrl: "" };

export default function DocsPage() {
  const { me } = useMe();
  const { data, error, reload } = useLoad<{ docs: TeachingDoc[] }>("admin/docs");
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<unknown>) {
    setActionError("");
    setBusy(true);
    try {
      await fn();
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return setForm((f) => ({ ...f, fileName: "", dataUrl: "" }));
    if (file.size > 500_000) {
      input.value = "";
      return setActionError("ไฟล์ใหญ่เกิน 500KB — อัปขึ้น Google Drive แล้วใส่ลิงก์แทน");
    }
    setActionError("");
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, title: f.title || file.name, fileName: file.name, dataUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  // ดาวน์โหลดเสมอ ไม่เปิดในโดเมนเรา — ไฟล์ HTML ที่อัปมาจะได้แตะ session ไม่ได้
  async function download(d: TeachingDoc) {
    const { dataUrl } = await api<{ dataUrl: string }>(`admin/docs/${d.id}/file`);
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = d.fileName!;
    a.click();
  }

  const q = search.trim().toLowerCase();
  const docs = data?.docs.filter((d) => `${d.title} ${d.category ?? ""}`.toLowerCase().includes(q)) ?? [];

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-bold">คลังเอกสาร</h1>
      <ErrorText>{error || actionError}</ErrorText>

      <Card>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const el = e.currentTarget;
            run(async () => {
              await api("admin/docs", form);
              setForm(EMPTY);
              el.reset();
            });
          }}
        >
          <Field label="ชื่อเอกสาร">
            <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="หมวด (เช่น คณิต ป.5)">
            <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
          <Field label="แนบไฟล์ (ไม่เกิน 500KB)">
            <Input type="file" onChange={(e) => pick(e.target)} />
          </Field>
          <Field label="หรือลิงก์ (Google Drive ฯลฯ)">
            <Input type="url" placeholder="https://" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          </Field>
          <div>
            <Button type="submit" disabled={busy}>
              เพิ่มเอกสาร
            </Button>
          </div>
        </form>
      </Card>

      <Input aria-label="ค้นหาเอกสาร" placeholder="ค้นหาชื่อหรือหมวด" value={search} onChange={(e) => setSearch(e.target.value)} />

      {data && docs.length === 0 && <p className="text-gray-500">ไม่มีเอกสาร</p>}
      {docs.length > 0 && (
        <Table head={["เอกสาร", "หมวด", "เพิ่มเมื่อ", ""]}>
          {docs.map((d) => (
            <tr key={d.id}>
              <td className="font-medium">{d.title}</td>
              <td className="text-gray-500">{d.category ?? "—"}</td>
              <td className="text-gray-500">{d.createdAt.slice(0, 10)}</td>
              <td className="whitespace-nowrap text-sm">
                {d.url ? (
                  <a className="underline" href={d.url} target="_blank" rel="noopener noreferrer">
                    เปิดลิงก์
                  </a>
                ) : (
                  <button className="underline" onClick={() => run(() => download(d))}>
                    ดาวน์โหลด
                  </button>
                )}
                {(me.role === "owner" || d.createdBy === me.id) && (
                  <button className="ml-3 text-red-600 underline" onClick={() => window.confirm(`ลบ "${d.title}"?`) && run(() => api(`admin/docs/${d.id}`, {}, "DELETE"))}>
                    ลบ
                  </button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
