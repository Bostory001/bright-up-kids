"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { AvatarPic } from "@/components/Avatar3D";
import { HtmlFrame } from "@/components/HtmlFrame";
import { ProjectCard, ShareBox } from "@/components/Portfolio";
import { Badge, ErrorText, Field, Input } from "@/components/ui";
import { api, go, useLoad } from "@/lib/client/api";
import { shrinkImage } from "@/lib/client/image";
import type { PlayerProfile, Portfolio, Project } from "@/lib/types";

interface Mine {
  equipped: PlayerProfile["equipped"];
  name: string | null;
  bio: string | null;
  draft: NonNullable<Portfolio["draft"]> | null;
  reviewNote: string | null;
  shareId: string | null;
  homeProjectId: string | null;
  projects: Project[];
}

const STATUS = { pending: ["amber", "รอครูตรวจ"], approved: ["green", "ครูอนุมัติแล้ว"], rejected: ["red", "ลองแก้ดูนะ"] } as const;
const MAZE_KEY = "buk-maze"; // เขียนโดยปุ่ม "เก็บเป็นผลงาน" ใน public/coding/a1/index.html
const AREA = "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-base outline-none focus:border-amber-500";
const BIG = "min-h-16 rounded-2xl bg-amber-500 px-5 text-lg font-bold text-gray-950 active:scale-95 disabled:opacity-40";

function savedMaze(): string {
  try {
    return sessionStorage.getItem(MAZE_KEY) ?? "";
  } catch {
    return "";
  }
}
function clearMaze() {
  try {
    sessionStorage.removeItem(MAZE_KEY);
  } catch {
    /* ข้าม */
  }
}

function ProfileForm({ mine, onSaved }: { mine: Mine; onSaved: () => void }) {
  const current = mine.draft ?? mine;
  const [name, setName] = useState(current.name ?? "");
  const [bio, setBio] = useState(current.bio ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("play/portfolio", { name, bio });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <Field label="นามแฝง (ไม่ใช้ชื่อจริงนะ)">
        <Input required maxLength={30} value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น นักสร้างจรวด" />
      </Field>
      <Field label="แนะนำตัวสั้น ๆ">
        <textarea rows={2} maxLength={200} className={AREA} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="ชอบสร้างอะไร อยากลองทำอะไรต่อ" />
      </Field>
      <ErrorText>{error}</ErrorText>
      <button disabled={busy} className={BIG}>ส่งโปรไฟล์ให้ครูตรวจ</button>
    </form>
  );
}

function ProjectForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState(() => ({ title: "", about: "", steps: "", url: savedMaze(), image: "", html: "" }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("play/projects", form);
      clearMaze();
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  async function pickImage(file?: File) {
    setError("");
    if (!file) return set({ image: "" });
    setBusy(true);
    try {
      set({ image: await shrinkImage(file) });
    } catch {
      set({ image: "" });
      setError("เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid gap-3 rounded-3xl bg-white p-4 shadow-md" onSubmit={submit}>
      <h2 className="text-xl font-bold">เพิ่มผลงาน</h2>
      <Field label="ชื่อผลงาน">
        <Input required maxLength={60} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="เช่น เขาวงกตแมวหลงทาง" />
      </Field>
      <Field label="หนูทำอะไร ได้เรียนรู้อะไร">
        <textarea required rows={3} maxLength={500} className={AREA} value={form.about} onChange={(e) => set({ about: e.target.value })} />
      </Field>
      <Field label="ทำยังไงบ้าง ติดตรงไหน แก้ยังไง (ไม่ใส่ก็ได้)">
        <textarea rows={3} maxLength={500} className={AREA} value={form.steps} onChange={(e) => set({ steps: e.target.value })} />
      </Field>
      <Field label="ลิงก์ให้คนอื่นลองเล่น (Scratch, Code.org, MakeCode, เขาวงกตของเรา)">
        <Input maxLength={500} value={form.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://scratch.mit.edu/projects/..." />
      </Field>
      <div className="grid gap-2 rounded-2xl bg-sky-50 p-3">
        <Field label="หรือหน้าเว็บ/เกม HTML: เลือกไฟล์ .html">
          <input
            type="file"
            accept=".html,.htm,text/html"
            className="block w-full text-base file:mr-3 file:min-h-12 file:rounded-xl file:border-0 file:bg-sky-200 file:px-4 file:font-bold"
            onChange={(e) => e.target.files?.[0]?.text().then((html) => set({ html }), () => setError("เปิดไฟล์นี้ไม่ได้ ลองใหม่นะ"))}
          />
        </Field>
        <Field label="หรือวางโค้ดตรงนี้">
          <textarea rows={4} spellCheck={false} className={AREA + " font-mono text-sm"} value={form.html} onChange={(e) => set({ html: e.target.value })} placeholder="<!doctype html>..." />
        </Field>
        {form.html.trim() && (
          <div className="grid gap-1">
            <b className="text-sm">ลองดูก่อนส่ง</b>
            <HtmlFrame html={form.html} title="ตัวอย่างหน้าเว็บ" className="h-96 w-full rounded-xl border border-sky-200 bg-white" />
          </div>
        )}
      </div>
      <Field label="รูปผลงาน (ถ่ายแค่ผลงาน ไม่ถ่ายหน้า)">
        <input
          type="file"
          accept="image/*"
          className="block w-full text-base file:mr-3 file:min-h-12 file:rounded-xl file:border-0 file:bg-amber-100 file:px-4 file:font-bold"
          onChange={(e) => pickImage(e.target.files?.[0])}
        />
      </Field>
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL */}
      {form.image && <img src={form.image} alt="รูปที่เลือก" className="max-h-48 rounded-2xl" />}
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} className={BIG + " flex-1"}>{busy ? "รอแป๊บนะ..." : "ส่งให้ครูตรวจ"}</button>
        <button type="button" onClick={() => { clearMaze(); onDone(); }} className="min-h-16 rounded-2xl bg-gray-100 px-5 text-lg font-bold">ยกเลิก</button>
      </div>
    </form>
  );
}

export default function MyProjectsPage() {
  const me = useLoad<{ me: { role: string } | null }>("me");
  const isStudent = me.data?.me?.role === "student";
  const { data, error, reload } = useLoad<Mine>(isStudent ? "play/projects" : null);
  const [adding, setAdding] = useState<boolean | null>(null);
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (me.data && !isStudent) go("/play/login");
  }, [me.data, isStudent]);

  async function removeProject(p: Project) {
    if (!window.confirm(`ลบ "${p.title}" ไหม ลบแล้วเอาคืนไม่ได้นะ`)) return;
    setActionError("");
    try {
      await api(`play/projects/${p.id}`, {}, "DELETE");
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  async function setHome(projectId: string | null) {
    setActionError("");
    try {
      await api("play/portfolio/home", { projectId });
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  if (!data) return <main className="flex-1 p-6 text-center text-gray-600">{error ?? me.error ?? "กำลังโหลด..."}</main>;
  const current = data.draft ?? data;

  return (
    <main className="flex-1 bg-amber-50">
      <div className="mx-auto grid w-full max-w-3xl gap-4 p-4 pr-20">
        <Link href="/play" className="flex min-h-12 items-center justify-self-start rounded-full bg-white px-4 font-bold shadow-sm">← กลับ</Link>

        <section className="grid gap-4 rounded-3xl bg-white p-4 shadow-md" aria-label="โปรไฟล์ของหนู">
          <div className="flex items-center gap-4">
            <div className="shrink-0 overflow-hidden rounded-3xl"><AvatarPic equipped={data.equipped} size={96} view="bust" /></div>
            <div className="grid min-w-0 gap-1">
              <h1 className="text-2xl font-bold break-words">{current.name ?? "สร้างโปรไฟล์ของหนู"}</h1>
              {current.bio && <p className="whitespace-pre-line break-words text-gray-700">{current.bio}</p>}
              {data.draft && <span><Badge color="amber">โปรไฟล์รอครูตรวจ</Badge></span>}
              {data.reviewNote && <p className="text-red-700">ครูบอกว่า: {data.reviewNote}</p>}
            </div>
          </div>
          {editing || !current.name ? (
            <ProfileForm mine={data} onSaved={() => { setEditing(false); reload(); }} />
          ) : (
            <button onClick={() => setEditing(true)} className="min-h-16 rounded-2xl bg-amber-100 px-5 text-lg font-bold text-amber-950">✏️ แก้โปรไฟล์</button>
          )}
        </section>

        {data.shareId ? (
          <section className="grid gap-2 rounded-3xl bg-white p-4 shadow-md">
            <h2 className="text-xl font-bold">ชวนคนอื่นมาดู</h2>
            <ShareBox shareId={data.shareId} />
          </section>
        ) : (
          <p className="rounded-3xl bg-sky-100 p-4 font-bold text-sky-950">🔒 ยังไม่ได้เปิดแชร์ บอกพ่อแม่ให้กดยินยอมในหน้าผู้ปกครอง หรือถามครูได้เลย</p>
        )}

        {/* มาจากปุ่ม "เก็บเป็นผลงาน" ในเกมเขาวงกต = เปิดฟอร์มให้เลย */}
        {(adding ?? savedMaze() !== "") ? (
          <ProjectForm onDone={() => { setAdding(false); reload(); }} />
        ) : (
          <button onClick={() => setAdding(true)} className={BIG}>＋ เพิ่มผลงาน</button>
        )}

        <ErrorText>{actionError}</ErrorText>
        <h2 className="text-2xl font-bold">ผลงานของหนู ({data.projects.length})</h2>
        {data.projects.length === 0 && <p className="text-gray-700">ยังไม่มีผลงาน เริ่มจาก <a className="font-bold underline" href="/coding/a1/index.html">สร้างเขาวงกต</a> ก็ได้นะ</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {data.projects.map((p) => (
            <ProjectCard key={p.id} project={p} imagePath={`play/projects/${p.id}/image`} htmlPath={`play/projects/${p.id}/html`}>
              {p.hasHtml && (
                <button onClick={() => setHome(data.homeProjectId === p.id ? null : p.id)} aria-pressed={data.homeProjectId === p.id} className="min-h-16 rounded-2xl bg-sky-100 px-4 font-bold text-sky-950">
                  {data.homeProjectId === p.id ? "🏠 เป็นหน้าโปรไฟล์อยู่ (แตะเพื่อเอาออก)" : "🏠 ใช้เป็นหน้าโปรไฟล์"}
                </button>
              )}
              <div className="flex items-center justify-between gap-2">
                <Badge color={STATUS[p.status][0]}>{STATUS[p.status][1]}</Badge>
                <button className="min-h-12 px-3 text-gray-600 underline" aria-label={`ลบ ${p.title}`} onClick={() => removeProject(p)}>ลบ</button>
              </div>
              {p.reviewNote && <p className="text-red-700">ครูบอกว่า: {p.reviewNote}</p>}
            </ProjectCard>
          ))}
        </div>
      </div>
    </main>
  );
}
