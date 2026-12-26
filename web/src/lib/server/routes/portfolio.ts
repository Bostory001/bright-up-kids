import "server-only";
import { randomBytes } from "node:crypto";
import { ACHIEVEMENTS, levelProgress } from "../../gamification";
import { hasRealName, MAX_HTML_BYTES, projectUrl } from "../../portfolio";
import type { PlayerProfile, Portfolio, Project, ProjectHtml, ProjectImage, Student } from "../../types";
import { omit } from "../auth";
import { route, STAFF, staffUser, studentOf } from "../router";
import type { Store } from "../store";
import { HttpError, newId, nowIso, oneOf, optStr, rateLimit, str } from "../util";

const STUDENT = ["student"] as const;
const PARENT = ["parent"] as const;
const MAX_PROJECTS = 30;

const newest = (list: Project[]) => list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const forFamily = (p: Project) => omit(p, ["reviewedBy"]);

async function imageOf(store: Store, project: Project | null) {
  const image = project?.hasImage ? await store.get<ProjectImage>("project_images", project.id) : null;
  if (!image) throw new HttpError(404, "ไม่พบรูป");
  return { dataUrl: image.dataUrl };
}

async function htmlOf(store: Store, project: Project | null) {
  const doc = project?.hasHtml ? await store.get<ProjectHtml>("project_html", project.id) : null;
  if (!doc) throw new HttpError(404, "ไม่พบหน้าเว็บนี้");
  return { html: doc.html };
}

// เปิดแชร์ต้องมีความยินยอมทุกครั้ง · ปิดแล้วลิงก์เก่าตายทันที
async function setShare(store: Store, studentId: string, body: { on?: unknown; consent?: unknown }, by: string) {
  const on = body.on === true;
  if (on && body.consent !== true) throw new HttpError(400, "ต้องมีความยินยอมของผู้ปกครองก่อนเปิดแชร์");
  const saved = await store.update<Portfolio>("portfolios", studentId, (cur) => {
    const base = cur ?? { id: studentId };
    if (!on) return omit(base, ["shareId", "shareConsentAt", "shareConsentBy"]);
    return base.shareId ? base : { ...base, shareId: randomBytes(16).toString("base64url"), shareConsentAt: nowIso(), shareConsentBy: by };
  });
  return { shareId: saved?.shareId ?? null };
}

async function createProject(store: Store, studentId: string, body: Record<string, unknown>, review: Partial<Project> = {}) {
  const title = str(body.title, "ชื่อผลงาน", 60);
  const about = str(body.about, "เล่าเรื่องผลงาน", 500);
  const rawUrl = optStr(body.url, 500);
  const url = rawUrl ? projectUrl(rawUrl) : undefined;
  if (url === null) throw new HttpError(400, "ใช้ได้เฉพาะลิงก์จาก Scratch, Code.org, MakeCode หรือเกม/ร้านในเว็บของเรา");
  const dataUrl = body.image ? str(body.image, "รูปผลงาน", 700_000) : undefined;
  if (dataUrl && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) throw new HttpError(400, "ไฟล์ต้องเป็นรูปภาพ");
  const html = body.html ? str(body.html, "โค้ดหน้าเว็บ", MAX_HTML_BYTES) : undefined;
  if (html && Buffer.byteLength(html) > MAX_HTML_BYTES) throw new HttpError(400, "หน้าเว็บใหญ่เกินไป ลองลดรูปในโค้ดลงนะ");
  if (html && !/<[a-z!]/i.test(html)) throw new HttpError(400, "โค้ดนี้ยังไม่ใช่หน้าเว็บ (HTML) ลองก๊อปมาใหม่ทั้งหมดนะ");
  if (html && url) throw new HttpError(400, "เลือกอย่างใดอย่างหนึ่งนะ: ลิงก์ หรือหน้าเว็บ HTML");
  if (!url && !dataUrl && !html) throw new HttpError(400, "ใส่ลิงก์ หน้าเว็บ หรือรูปผลงานอย่างน้อย 1 อย่างนะ");
  if ((await store.list<Project>("projects", { studentId })).length >= MAX_PROJECTS) throw new HttpError(400, `เก็บได้ ${MAX_PROJECTS} ชิ้น ลบชิ้นเก่าก่อนนะ`);

  const project: Project = { id: newId(), studentId, title, about, steps: optStr(body.steps, 500), url, hasImage: Boolean(dataUrl), hasHtml: Boolean(html), status: "pending", createdAt: nowIso(), ...review };
  if (dataUrl) await store.set("project_images", { id: project.id, dataUrl } satisfies ProjectImage);
  if (html) await store.set("project_html", { id: project.id, html } satisfies ProjectHtml);
  await store.set("projects", project);
  return { project: forFamily(project) };
}

// ---------- นักเรียน ----------

route("GET", "play/projects", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  const [projects, portfolio, profile] = await Promise.all([
    ctx.store.list<Project>("projects", { studentId: student.id }),
    ctx.store.get<Portfolio>("portfolios", student.id),
    ctx.store.get<PlayerProfile>("player_profiles", student.id),
  ]);
  return {
    equipped: profile?.equipped ?? {},
    name: portfolio?.name ?? null,
    bio: portfolio?.bio ?? null,
    draft: portfolio?.draft ?? null,
    reviewNote: portfolio?.reviewNote ?? null,
    shareId: portfolio?.shareId ?? null,
    homeProjectId: portfolio?.homeProjectId ?? null,
    projects: newest(projects).map(forFamily),
  };
});

route("POST", "play/portfolio", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  const name = str(ctx.body.name, "นามแฝง", 30);
  if (hasRealName(name, student.fullName)) throw new HttpError(400, "ใช้นามแฝงแทนชื่อจริงนะ เช่น นักสร้างจรวด");
  const draft = { name, bio: optStr(ctx.body.bio, 200), at: nowIso() };
  await ctx.store.update<Portfolio>("portfolios", student.id, (cur) => ({ ...omit(cur ?? { id: student.id }, ["reviewNote"]), draft }));
});

// เลือกผลงาน HTML ของตัวเองเป็นหน้าโปรไฟล์ (projectId ว่าง = กลับไปใช้แบบเดิม)
route("POST", "play/portfolio/home", STUDENT, async (ctx) => {
  const student = studentOf(ctx);
  const projectId = optStr(ctx.body.projectId, 40);
  const project = projectId ? await ctx.store.get<Project>("projects", projectId) : null;
  if (projectId && (project?.studentId !== student.id || !project.hasHtml)) throw new HttpError(404, "ไม่พบหน้าเว็บนี้");
  await ctx.store.update<Portfolio>("portfolios", student.id, (cur) => {
    const next: Portfolio = omit(cur ?? { id: student.id }, ["homeProjectId"]);
    return projectId ? { ...next, homeProjectId: projectId } : next;
  });
});

route("POST", "play/projects", STUDENT, async (ctx) => createProject(ctx.store, studentOf(ctx).id, ctx.body));

route("DELETE", "play/projects/:id", STUDENT, async (ctx) => {
  const project = await ctx.store.get<Project>("projects", ctx.params.id);
  if (project?.studentId !== studentOf(ctx).id) throw new HttpError(404, "ไม่พบผลงาน");
  await ctx.store.remove("projects", ctx.params.id);
  await ctx.store.remove("project_images", ctx.params.id);
  await ctx.store.remove("project_html", ctx.params.id);
});

route("GET", "play/projects/:id/image", STUDENT, async (ctx) => {
  const project = await ctx.store.get<Project>("projects", ctx.params.id);
  return imageOf(ctx.store, project?.studentId === studentOf(ctx).id ? project : null);
});

route("GET", "play/projects/:id/html", STUDENT, async (ctx) => {
  const project = await ctx.store.get<Project>("projects", ctx.params.id);
  return htmlOf(ctx.store, project?.studentId === studentOf(ctx).id ? project : null);
});

// ---------- ครู ----------

route("GET", "admin/projects", STAFF, async ({ store }) => {
  const [projects, portfolios, students] = await Promise.all([
    store.list<Project>("projects"),
    store.list<Portfolio>("portfolios"),
    store.list<Student>("students", { active: true }),
  ]);
  const name = new Map(students.map((s) => [s.id, `${s.nickname} (${s.code})`]));
  return {
    projects: newest(projects.filter((p) => name.has(p.studentId))).map((p) => ({ ...p, studentName: name.get(p.studentId) })),
    students: students
      .map((s) => {
        const p = portfolios.find((x) => x.id === s.id);
        return { id: s.id, label: name.get(s.id), name: p?.name ?? null, draft: p?.draft ?? null, shareId: p?.shareId ?? null };
      })
      .sort((a, b) => a.label!.localeCompare(b.label!, "th")),
  };
});

// ครูส่งผลงานแทนเด็ก (เด็กทำในคาบแล้วส่งไฟล์มา) · ครูตรวจแล้วจึงถือว่าอนุมัติเลย
route("POST", "admin/projects", STAFF, async (ctx) => {
  const student = await ctx.store.get<Student>("students", str(ctx.body.studentId, "นักเรียน", 40));
  if (!student?.active) throw new HttpError(404, "ไม่พบนักเรียน");
  return createProject(ctx.store, student.id, ctx.body, { status: "approved", reviewedBy: staffUser(ctx).id, reviewedAt: nowIso() });
});

route("GET", "admin/projects/:id/image", STAFF, async ({ store, params }) => imageOf(store, await store.get<Project>("projects", params.id)));

route("GET", "admin/projects/:id/html", STAFF, async ({ store, params }) => htmlOf(store, await store.get<Project>("projects", params.id)));

route("POST", "admin/projects/:id/review", STAFF, async (ctx) => {
  const status = oneOf(ctx.body.status, ["approved", "rejected"] as const, "ผลตรวจ");
  const reviewNote = status === "rejected" ? str(ctx.body.note, "สิ่งที่ให้แก้", 200) : undefined;
  const by = staffUser(ctx).id;
  const saved = await ctx.store.update<Project>("projects", ctx.params.id, (cur) => cur && { ...cur, status, reviewNote, reviewedBy: by, reviewedAt: nowIso() });
  if (!saved) throw new HttpError(404, "ไม่พบผลงาน นักเรียนอาจลบไปแล้ว");
});

route("POST", "admin/portfolios/:id/review", STAFF, async ({ store, params, body }) => {
  const status = oneOf(body.status, ["approved", "rejected"] as const, "ผลตรวจ");
  const reviewNote = status === "rejected" ? str(body.note, "สิ่งที่ให้แก้", 200) : undefined;
  const saved = await store.update<Portfolio>("portfolios", params.id, (cur) => {
    // at ต้องตรงกับที่ครูเห็น กันอนุมัติข้อความที่เด็กเพิ่งแก้หลังครูเปิดหน้า
    if (!cur?.draft || cur.draft.at !== body.at) return null;
    const next: Portfolio = omit(cur, ["draft", "reviewNote"]);
    return status === "approved" ? { ...next, name: cur.draft.name, bio: cur.draft.bio } : { ...next, reviewNote };
  });
  if (!saved) throw new HttpError(409, "นักเรียนแก้โปรไฟล์ไปแล้ว กรุณาโหลดหน้าใหม่");
});

// ครูแก้นามแฝงแทนเด็ก (เช่น สะกดผิด) · ไม่แตะฉบับร่างที่เด็กรอตรวจอยู่
route("POST", "admin/portfolios/:id/name", STAFF, async ({ store, params, body }) => {
  const student = await store.get<Student>("students", params.id);
  if (!student?.active) throw new HttpError(404, "ไม่พบนักเรียน");
  const name = str(body.name, "นามแฝง", 30);
  if (hasRealName(name, student.fullName)) throw new HttpError(400, "ใช้นามแฝงแทนชื่อจริง");
  await store.update<Portfolio>("portfolios", student.id, (cur) => ({ ...(cur ?? { id: student.id }), name }));
});

// ครูบันทึกแทนเมื่อได้รับความยินยอมจากผู้ปกครองมาแล้ว (ใบเซ็น/LINE)
route("POST", "admin/portfolios/:id/share", STAFF, async (ctx) => {
  const student = await ctx.store.get<Student>("students", ctx.params.id);
  if (!student?.active) throw new HttpError(404, "ไม่พบนักเรียน");
  return setShare(ctx.store, student.id, ctx.body, staffUser(ctx).id);
});

// ---------- ผู้ปกครอง ----------

async function myChild(store: Store, studentId: string | undefined, parentId: string) {
  const student = studentId ? await store.get<Student>("students", studentId) : null;
  if (!student?.active || student.parentId !== parentId) throw new HttpError(404, "ไม่พบข้อมูล");
  return student;
}

route("GET", "parent/portfolios/:id", PARENT, async ({ store, params, me }) => {
  const child = await myChild(store, params.id, me!.id);
  const [portfolio, projects] = await Promise.all([
    store.get<Portfolio>("portfolios", child.id),
    store.list<Project>("projects", { studentId: child.id, status: "approved" }),
  ]);
  return { shareId: portfolio?.shareId ?? null, projects: newest(projects).map(forFamily) };
});

route("POST", "parent/portfolios/:id/share", PARENT, async ({ store, params, body, me }) => {
  const child = await myChild(store, params.id, me!.id);
  return setShare(store, child.id, body, me!.id);
});

route("GET", "parent/projects/:id/image", PARENT, async ({ store, params, me }) => {
  const project = await store.get<Project>("projects", params.id);
  await myChild(store, project?.studentId, me!.id);
  return imageOf(store, project?.status === "approved" ? project : null);
});

route("GET", "parent/projects/:id/html", PARENT, async ({ store, params, me }) => {
  const project = await store.get<Project>("projects", params.id);
  await myChild(store, project?.studentId, me!.id);
  return htmlOf(store, project?.status === "approved" ? project : null);
});

// ---------- หน้าแชร์ (ไม่ต้องเข้าระบบ) ----------

async function shared(store: Store, shareId: string) {
  const [portfolio] = await store.list<Portfolio>("portfolios", { shareId });
  const student = portfolio && (await store.get<Student>("students", portfolio.id));
  if (!student?.active) throw new HttpError(404, "ลิงก์นี้ปิดแล้วหรือไม่ถูกต้อง");
  return portfolio;
}

// ส่งเฉพาะช่องที่ระบุ — ห้าม spread เอกสาร ไม่งั้นช่องที่เพิ่มทีหลังจะหลุดออกสาธารณะ
route("GET", "portfolio/:shareId", "public", async ({ store, params, req }) => {
  rateLimit(req, "portfolio", 120, 60_000);
  const portfolio = await shared(store, params.shareId);
  const [projects, profile] = await Promise.all([
    store.list<Project>("projects", { studentId: portfolio.id, status: "approved" }),
    store.get<PlayerProfile>("player_profiles", portfolio.id),
  ]);
  return {
    name: portfolio.name ?? "นักสร้างตัวน้อย",
    bio: portfolio.bio ?? null,
    equipped: profile?.equipped ?? {},
    level: levelProgress(profile?.xp ?? 0).level,
    badges: ACHIEVEMENTS.filter((a) => profile?.achievementIds.includes(a.id)).map((a) => ({ name: a.name, emoji: a.emoji })),
    // projects มีเฉพาะที่อนุมัติแล้ว หน้าโปรไฟล์ที่ยังไม่ตรวจจึงไม่หลุดออกมา
    homeProjectId: projects.find((p) => p.id === portfolio.homeProjectId)?.id ?? null,
    projects: newest(projects).map(({ id, title, about, steps, url, hasImage, hasHtml }) => ({ id, title, about, steps, url, hasImage, hasHtml })),
  };
});

route("GET", "portfolio/:shareId/image/:id", "public", async ({ store, params, req }) => {
  rateLimit(req, "portfolio-image", 600, 60_000);
  const portfolio = await shared(store, params.shareId);
  const project = await store.get<Project>("projects", params.id);
  return imageOf(store, project?.studentId === portfolio.id && project.status === "approved" ? project : null);
});

route("GET", "portfolio/:shareId/html/:id", "public", async ({ store, params, req }) => {
  rateLimit(req, "portfolio-html", 300, 60_000);
  const portfolio = await shared(store, params.shareId);
  const project = await store.get<Project>("projects", params.id);
  return htmlOf(store, project?.studentId === portfolio.id && project.status === "approved" ? project : null);
});
