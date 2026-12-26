// กติกา Portfolio นักเรียน (J3) — ฟังก์ชันล้วน ใช้ได้ทั้ง server และหน้าจอ

// รับลิงก์เฉพาะเว็บสร้างผลงานของเด็กที่รู้จัก: หน้าแชร์เปิดให้คนนอกดู ลิงก์มั่วอาจพาไปเว็บอันตราย
export const PROJECT_HOSTS = ["scratch.mit.edu", "studio.code.org", "arcade.makecode.com", "makecode.com"];
const MAZE = /^#maze=[S.X*]{3,8}(,[S.X*]{3,8}){2,7}$/;
export const MAZE_PATH = "/coding/a1/index.html";
// ร้านที่ต้องใช้กล้อง: รันใน iframe sandbox ของพอร์ตเปิดกล้องไม่ได้ จึงเก็บเป็นลิงก์
const SHOP_PATH = "/coding/shop/index.html";

/** คืนลิงก์ที่เก็บได้ หรือ null ถ้าไม่อนุญาต · ด่านเขาวงกตของเราเก็บเป็น path เพื่อให้เปิดบนโดเมนเดียวกันเสมอ */
export function projectUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim(), "https://local.invalid");
  } catch {
    return null;
  }
  if (url.pathname.startsWith("/coding/a1")) return MAZE.test(url.hash) ? MAZE_PATH + url.hash : null;
  if (url.pathname === SHOP_PATH) return SHOP_PATH;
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

/** ขนาดสูงสุดของหน้าเว็บ 1 ผลงาน (ไบต์ UTF-8) — เอกสาร Firestore จุได้ 1 MiB */
export const MAX_HTML_BYTES = 700_000;

// เว็บที่ AI ชอบเรียก CSS/JS สำเร็จรูป · นอกนั้นห้ามต่อเน็ตทั้งหมด (connect-src/form-action = none) โค้ดจึงส่งสิ่งที่คนพิมพ์ออกไปไหนไม่ได้
const CDN = "https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com";
// works = ไฟล์ผลงานใหญ่ (วิดีโอ/รูป) ที่วางไว้ใน public/works ของเว็บเราเอง
const csp = (works: string) => [
  "default-src 'none'",
  `script-src 'unsafe-inline' 'unsafe-eval' ${CDN}`,
  `style-src 'unsafe-inline' ${CDN} https://fonts.googleapis.com`,
  `font-src data: https://fonts.gstatic.com ${CDN}`,
  `img-src data: blob: ${works}`,
  `media-src data: blob: ${works}`,
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");
// 1) เมนูแบบ #หัวข้อ: ใน srcdoc ลิงก์ # อ้างถึงหน้าแม่ จึงเลื่อนเอง
// 2) ในกรอบ sandbox แตะ localStorage แล้ว error ทั้งเกม (AI ชอบใช้เก็บคะแนนสูงสุด) จึงแทนด้วยที่เก็บชั่วคราวในหน้า
const SHIM = `<script>["localStorage","sessionStorage"].forEach(function(k){var m=new Map();Object.defineProperty(window,k,{value:{getItem:function(a){a=String(a);return m.has(a)?m.get(a):null},setItem:function(a,b){m.set(String(a),String(b))},removeItem:function(a){m.delete(String(a))},clear:function(){m.clear()},key:function(i){return Array.from(m.keys())[i]||null},get length(){return m.size}}})});document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;e.preventDefault();var t=document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));if(t)t.scrollIntoView({behavior:"smooth"});else scrollTo(0,0)})</script>`;

/** ใส่กติกาความปลอดภัยไว้หน้าโค้ดของเด็ก — ต้องแสดงใน iframe sandbox (components/HtmlFrame.tsx) เท่านั้น */
export function sandboxedHtml(html: string): string {
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp(`${window.location.origin}/works/`)}">${SHIM}${html}`;
}
