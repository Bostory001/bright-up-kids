// รวมฉาก 3D เป็นไฟล์เดียว + เขียน index.html จากตารางข้อความ/เสียงข้างล่าง · node src/build.mjs <โฟลเดอร์ที่มี node_modules ของ three กับ esbuild>
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, ".."), dep = path.resolve(process.argv[2] ?? root);
const { buildSync } = createRequire(path.join(dep, "x.js"))("esbuild");
buildSync({ entryPoints: [path.join(root, "src/scene.js")], bundle: true, minify: true, format: "iife", target: "chrome120", outfile: path.join(root, "assets/scene.js"), nodePaths: [path.join(dep, "node_modules")], legalComments: "none" });

const DUR = 50;
// [id, เริ่ม, จบ, บรรทัดเล็ก, บรรทัดใหญ่, โทน]
const CAP = [
  ["c-ask", 0, 2.65, "การบ้านข้อนี้…", "ถามใครดี?", "dark"],
  ["c-help", 3.6, 5.9, "ไม่ต้องกลัว", "เดี๋ยวพาคิดเอง!", "dark"],
  ["c-tag", 9.0, 11.95, "เรียนสนุกในวันนี้", "เก่งกว่าตัวเองเมื่อวาน", "low"],
  ["c-subj", 12.3, 19.8, "ป.1 – ม.3", "ครบ 5 วิชา", ""],
  ["c-class", 20.05, 22.75, "เรียนกับครูที่สาขา", "แล้วฝึกต่อที่บ้าน", ""],
  ["c-step", 22.8, 25.1, "ไม่เข้าใจตรงไหน", "มีสอนทีละขั้น", ""],
  ["c-fast", 25.15, 27.5, "ทำแบบฝึกหัด", "ตอบปุ๊บ รู้เฉลยปั๊บ", ""],
  ["c-gift", 27.6, 29.8, "เก็บเหรียญ", "แลกของรางวัลจริง", ""],
  ["c-parent", 30.3, 33.8, "พ่อแม่เห็นชัด", "ลูกเก่งขึ้นถึงไหนแล้ว", ""],
  ["c-exam", 34.4, 38.6, "เตรียมสอบเข้า ม.1", "รู้เลยว่าต้องทวนอะไร", "dark"],
  ["c-shop", 39.6, 42.8, "แวะมาเจอกันนะ", "ซอยวัดหลวงพ่อโต บางพลี", "long"],
];
const S = (f, at, v, dur) => ({ f, at, v, dur });
const SFX = [S("riser-cut", 2.95, 0.3), S("whoosh-short", 3.4, 0.5), S("pop", 2.55, 0.5), S("pop", 4.05, 0.6), S("impact-bass-1", 5.98, 0.7, 2), S("whoosh-cinematic", 6.1, 0.45, 2.4), ...[7.75, 8.35, 8.75].map((t) => S("pop", t, 0.55)), S("sparkle", 9.0, 0.45), ...[0, 1, 2, 3, 4].map((i) => S(i % 2 ? "ping" : "pop", 12.2 + i * 1.2 + (i ? 0 : 0.1), i % 2 ? 0.25 : 0.6)), S("sparkle", 18.95, 0.45), S("whoosh", 20.05, 0.45), S("whoosh-short", 22.6, 0.35), S("chime", 25.2, 0.5), S("whoosh-short", 27.35, 0.35), S("sparkle", 27.9, 0.5), S("whoosh", 30.05, 0.45), S("whoosh", 34.05, 0.45), S("whoosh-cinematic", 37.6, 0.5, 2.2), S("pop", 40.5, 0.6), S("sparkle", 40.55, 0.35), S("chime", 43.75, 0.5), S("pop", 45.7, 0.6), S("ping", 46.4, 0.3)];
const LEN = { "riser-cut": 3.05, "whoosh-short": 0.57, pop: 0.7, "impact-bass-1": 2.1, "whoosh-cinematic": 5.5, sparkle: 1.8, ping: 1.3, chime: 2.5, whoosh: 0.57 };
const music = ["assets/bgm.wav"].find((f) => existsSync(path.join(root, f)));
const html = `<!doctype html>
<html lang="th" data-composition-variables='[{"id":"cta","type":"string","label":"ปุ่มท้ายคลิป","default":"ทดลองเรียนฟรี"},{"id":"tel","type":"string","label":"เบอร์โทร","default":"065-447-4691"},{"id":"branch","type":"string","label":"สาขา","default":"สาขาวัดหลวงพ่อโต บางพลี"}]'>
<head>
<meta charset="utf-8"><title>Bright Up Kids — โฆษณา 50 วิ</title>
<script src="assets/gsap.min.js"></script>
<style>
${readFileSync(path.join(root, "assets/fonts/faces.css"), "utf8")}
* { margin: 0; box-sizing: border-box; }
body { background: #070d2b; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: Mitr, sans-serif; }
#stage, #flash { position: absolute; inset: 0; width: 1080px; height: 1920px; }
#flash { background: #fff8e1; opacity: 0; z-index: 5; pointer-events: none; }
.cap { position: absolute; left: 60px; right: 60px; top: 190px; text-align: center; z-index: 3; line-height: 1.32; }
.cap.low { top: 1180px; }
.cap .s { display: inline-block; padding: 6px 34px; border-radius: 99px; background: #1e3a8a; color: #fff; font-weight: 600; font-size: 50px; }
.cap .b { display: block; margin-top: 12px; font-weight: 700; font-size: 86px; color: #1e2a55; white-space: nowrap; paint-order: stroke fill; -webkit-text-stroke: 20px #fff; }
.cap.long .b { font-size: 74px; }
.cap.dark .s { background: #ffc531; color: #3b1d00; }
#end { position: absolute; left: 140px; right: 140px; top: 740px; text-align: center; z-index: 3; line-height: 1.3; }
#end span { transform-origin: center; }
#end-branch { display: block; font-weight: 500; font-size: 54px; color: #d9f5e6; }
#end-cta { display: inline-block; margin-top: 26px; padding: 14px 54px; border-radius: 99px; background: #ffc531; color: #3b1d00; font-weight: 700; font-size: 84px; }
#end-tel { display: block; margin-top: 22px; font-weight: 700; font-size: 96px; color: #fff; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
<canvas id="stage" width="1080" height="1920"></canvas>
${CAP.map(([id, a, b, s, big, c]) => `<div id="${id}" class="clip cap ${c}" data-start="${a}" data-duration="${+(b - a).toFixed(2)}" data-track-index="2"><div class="in"><span class="s">${s}</span><span class="b">${big}</span></div></div>`).join("\n")}
<div id="end" class="clip" data-start="45.4" data-duration="${+(DUR - 45.4).toFixed(2)}" data-track-index="2"><span id="end-branch" data-var-text="branch">สาขาวัดหลวงพ่อโต บางพลี</span><span id="end-cta" data-var-text="cta">ทดลองเรียนฟรี</span><span id="end-tel" data-var-text="tel">065-447-4691</span></div>
<div id="flash"></div>
${music ? `<audio id="bgm" src="${music}" data-start="0" data-duration="${DUR}" data-track-index="8" data-volume="0.8"></audio>` : ""}
${SFX.map((s, i) => `<audio id="sfx-${i}" src="assets/sfx/${s.f}.mp3" data-start="${s.at}" data-duration="${Math.min(s.dur ?? 9, LEN[s.f])}" data-track-index="${9 + (i % 4)}" data-volume="${s.v}"></audio>`).join("\n")}
</div>
<script src="assets/scene.js"></script>
<script>
const tl = gsap.timeline({ paused: true });
for (const [id, a, b] of ${JSON.stringify(CAP.map(([id, a, b]) => [id, a, b]))}) {
  if (a > 0) { tl.fromTo("#" + id + " .s", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, a); tl.fromTo("#" + id + " .b", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.38, ease: "back.out(2.2)" }, a + 0.12); }
  tl.to("#" + id + " .in", { opacity: 0, y: -26, duration: 0.18, ease: "power2.in" }, b - 0.2);
}
[["#end-branch", 45.65], ["#end-cta", 45.95], ["#end-tel", 46.25]].forEach(([s, a]) => tl.fromTo(s, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(2)" }, a));
tl.to("#end-cta", { scale: 1.07, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 47.4);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
</script>
</body></html>`;
writeFileSync(path.join(root, "index.html"), html);
console.log("ok", music ?? "ยังไม่มีเพลง");
