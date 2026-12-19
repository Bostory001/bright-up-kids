// กติกา Portfolio นักเรียน (J3) — ฟังก์ชันล้วน ใช้ได้ทั้ง server และหน้าจอ

// รับลิงก์เฉพาะเว็บสร้างผลงานของเด็กที่รู้จัก: หน้าแชร์เปิดให้คนนอกดู ลิงก์มั่วอาจพาไปเว็บอันตราย
export const PROJECT_HOSTS = ["scratch.mit.edu", "studio.code.org", "arcade.makecode.com", "makecode.com"];
const MAZE = /^#maze=[S.X*]{3,8}(,[S.X*]{3,8}){2,7}$/;
export const MAZE_PATH = "/coding/a1/index.html";

/** คืนลิงก์ที่เก็บได้ หรือ null ถ้าไม่อนุญาต · ด่านเขาวงกตของเราเก็บเป็น path เพื่อให้เปิดบนโดเมนเดียวกันเสมอ */
export function projectUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim(), "https://local.invalid");
  } catch {
    return null;
  }
  if (url.pathname.startsWith("/coding/a1")) return MAZE.test(url.hash) ? MAZE_PATH + url.hash : null;
  if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
  return PROJECT_HOSTS.includes(url.hostname) ? url.href : null;
}

/** นามแฝงมีชื่อหรือนามสกุลจริงปนอยู่ไหม */
export function hasRealName(text: string, fullName: string): boolean {
  const clean = text.replace(/\s+/g, "").toLowerCase();
  return fullName
    .replace(/^(ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง|นาย|นางสาว)\s*/, "")
    .toLowerCase()
    .split(/\s+/)
    .some((part) => part.length >= 3 && clean.includes(part));
}
