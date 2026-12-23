// โฆษณา Bright Up Kids · ทุกเฟรมคำนวณจากเวลา t อย่างเดียว (เรนเดอร์สลับลำดับเฟรมได้)
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { E, add, box, canvas, clamp, clay, clouds, device, group, key, lerp, makeSun, mesh, rnd, seg, text3D } from "./kit.js";

const W = 1080, H = 1920;
async function build() {
  await Promise.all([document.fonts.load("700 100px Mitr", "กA"), document.fonts.load("100px Itim", "กA")]);
  const load = (n) => new THREE.TextureLoader().loadAsync("assets/img/" + n).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  const [tree, lesson, correct, result, parent, m1, shop] = await Promise.all(["kid-tree.jpg", "kid-lesson.jpg", "kid-correct.jpg", "kid-result.jpg", "parent.jpg", "m1.png", "shop.jpg"].map(load));

  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("stage"), antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, W / H, 0.1, 400);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.18, 0.55, 1.15); comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());

  const hemi = new THREE.HemisphereLight("#fff", "#ffd9a8", 1), keyL = new THREE.DirectionalLight("#fff", 2); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.radius = 7; keyL.shadow.bias = -0.0004; keyL.shadow.normalBias = 0.03;
  Object.assign(keyL.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11, near: 1, far: 60 }); scene.add(hemi, keyL, keyL.target);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, star: { value: 0 }, rays: { value: 0 }, t: { value: 0 } },
    vertexShader: "varying vec3 d; void main(){d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 a,b,c; uniform float star,rays,t; varying vec3 d; float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}
      void main(){ float y=d.y*2.2+.35; vec3 k=mix(c,b,smoothstep(-.1,.45,y)); k=mix(k,a,smoothstep(.4,1.15,y)); float an=atan(d.x,d.y+.12); k+=rays*.09*smoothstep(.2,.8,sin(an*14.+t*.25))*smoothstep(1.,.0,length(d.xy));
      vec3 g=floor(d*70.); vec3 f=fract(d*70.)-.5; float s=step(.985,h(g))*smoothstep(.32,.0,length(f)); k+=star*s*(.6+.4*sin(t*3.+h(g+1.)*40.)); gl_FragColor=vec4(k,1.); }` })); scene.add(sky);

  const sun = makeSun(); scene.add(sun);
  const G = {}; const world = (n, ...x) => { G[n] = group(...x); scene.add(G[n]); return G[n]; };

  // ---------- โต๊ะเรียน (เปิดเรื่องกลางคืน / ปิดเรื่องตอนเช้า) ----------
  const wood = canvas(1024, 512, (c, w, h) => { c.fillStyle = "#d68a45"; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(110,55,15,${0.05 + rnd(i) * 0.12})`; c.lineWidth = 1 + rnd(i + 9) * 4; c.beginPath(); const y = rnd(i + 3) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + rnd(i + 5) * 26, w * 0.6, y - rnd(i + 6) * 26, w, y + 6); c.stroke(); } });
  const boardTex = canvas(1400, 940, (c, w, h) => { c.fillStyle = "#1d5743"; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.strokeStyle = `rgba(215,240,225,${rnd(i) * 0.035})`; c.lineWidth = 6 + rnd(i + 2) * 34; c.beginPath(); const x = rnd(i + 4) * w, y = rnd(i + 8) * h; c.moveTo(x, y); c.lineTo(x + 240 * (rnd(i + 1) - 0.3), y + 90 * (rnd(i + 7) - 0.5)); c.stroke(); } });
  const chalk = (str, w, h, size, color = "#fffdf0") => { // ชอล์ก: ตัวหนังสือที่ขอบแตกเป็นเม็ด เปิดทีละส่วนจากซ้ายไปขวา
    const map = canvas(w * 260, h * 260, (c, W, H) => { c.font = `${size}px Itim`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = c.strokeStyle = color; c.lineWidth = size * 0.045; c.lineJoin = "round"; c.strokeText(str, W / 2, H / 2); c.fillText(str, W / 2, H / 2); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(0,0,0,${rnd(i) * 0.75})`; c.fillRect(rnd(i + 11) * W, rnd(i + 23) * H, 1 + rnd(i + 31) * 5, 1 + rnd(i + 37) * 3); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: map }, k: { value: 1 }, o: { value: 1 }, l: { value: 1 } }, vertexShader: "varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D m; uniform float k,o,l; varying vec2 u; void main(){ vec4 c=texture2D(m,u); gl_FragColor=vec4(c.rgb*l,c.a*o*smoothstep(k*1.06,k*1.06-.05,u.x)); }" })); m.set = (k, o = 1, l = 1) => { m.material.uniforms.k.value = k; m.material.uniforms.o.value = o; m.material.uniforms.l.value = l; }; return m; };
  const woodM = clay("#fff", { map: wood, roughness: 0.6 });
  const wall = mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: "#8fc4e8", roughness: 1 }), [0, 6, -3.2]);
  const board = group(mesh(box(5, 3.5, 0.2), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.95 }), [0, 0, 0]), ...[[0, 1.82, 5.3, 0.24], [0, -1.82, 5.3, 0.24]].map(([x, y, w, h]) => mesh(box(w, h, 0.42), woodM, [x, y, 0.05])), ...[-2.55, 2.55].map((x) => mesh(box(0.24, 3.6, 0.42), woodM, [x, 0, 0.05]))); board.position.set(0, 3.15, -1.6);
  board.children[0].material.map.repeat.set(1, 1);
  const face2 = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 3.4), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.95 })); face2.position.z = 0.105; face2.receiveShadow = true; board.add(face2);
  const q1 = chalk("52 − 7 =", 3.2, 1.6, 215), q2 = chalk("?", 1.2, 1.6, 300, "#ffe08a"), a45 = chalk("45", 1.4, 1.6, 250, "#ffe08a"), tick = chalk("เก่งมาก!", 3.4, 1.1, 150, "#ffd0de");
  q1.position.set(-0.55, 0.42, 0.13); q2.position.set(1.55, 0.44, 0.13); a45.position.set(1.62, 0.42, 0.13); tick.position.set(0, -0.62, 0.13); board.add(q1, q2, a45, tick);
  const book = (w, col, p, r) => group(mesh(box(w, 0.3, 1.15, 0.05), col, p, [0, r, 0]), mesh(box(w - 0.1, 0.22, 1.12, 0.02), "#fff8e6", [p[0] + 0.07, p[1], p[2] + 0.03], [0, r, 0]));
  const pencil = (col, p, r) => { const g = group(mesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 6), col, [0, 0.5, 0]), mesh(new THREE.ConeGeometry(0.075, 0.2, 6), "#f7d9a8", [0, 1.1, 0]), mesh(new THREE.SphereGeometry(0.026), "#333", [0, 1.18, 0]), mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 16), "#ff8fab", [0, 0, 0])); g.position.set(...p); g.rotation.set(...r); return g; };
  const paper = canvas(700, 500, (c, w, h) => { c.fillStyle = "#fffdf5"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a9cdf0"; c.lineWidth = 3; for (let y = 70; y < h; y += 58) { c.beginPath(); c.moveTo(30, y); c.lineTo(w - 30, y); c.stroke(); } c.fillStyle = "#334155"; c.font = "70px Itim"; c.fillText("52 − 7 = ?", 180, 185); });
  world("desk", wall, board, mesh(box(12, 0.5, 5.4), woodM, [0, -0.25, 0.3]), book(1.5, "#e84a5f", [-1.75, 0.16, 0.1], 0.15), book(1.35, "#2a9d8f", [-1.72, 0.47, 0.1], -0.12), book(1.2, "#7c5cff", [-1.78, 0.78, 0.1], 0.22),
    mesh(new THREE.CylinderGeometry(0.36, 0.31, 0.78, 32, 1, false), "#38bdf8", [1.95, 0.39, 0.1]), pencil("#fbbf24", [1.85, 0.35, 0.1], [0, 0, 0.16]), pencil("#ef4444", [2.02, 0.35, 0.05], [0.1, 0, -0.16]), pencil("#22c55e", [1.96, 0.35, 0.22], [-0.12, 0, 0.02]),
    mesh(new THREE.PlaneGeometry(1.7, 1.2), new THREE.MeshStandardMaterial({ map: paper, roughness: 1 }), [0.1, 0.012, 1.65], [-Math.PI / 2, 0, 0.09]), pencil("#fb923c", [1.0, 0.08, 1.9], [0, 0.35, 1.57]));
  G.desk.children[G.desk.children.length - 2].castShadow = false;
  const EC = ["#ff5a5f", "#ffb400", "#22b573", "#2d9cff", "#a56bff", "#ff7ab8"], endL = [..."Bright Up Kids"].map((ch, i) => (ch === " " ? null : text3D(ch, { h: 0.58, color: EC[i % 6], side: "#fffdf3", depth: 0.2, layers: 12 })));
  { const w = (l) => (l ? l.userData.w + 0.045 : 0.22), tot = endL.reduce((s, l) => s + w(l), 0); let x = -tot / 2; endL.forEach((l) => { if (l) { l.userData.x = x + w(l) / 2; G.desk.add(l); } x += w(l); }); }
  const hang = Array.from({ length: 7 }, (_, i) => { const g = group(mesh(new THREE.CylinderGeometry(0.012, 0.012, 3), "#ffffff", [0, 1.7, 0]), mesh(new THREE.IcosahedronGeometry(0.2, 0), EC[i % 6])); g.position.set(-2.4 + i * 0.8, 6.95 + (i % 2) * 0.4, -1.9); g.traverse((o) => (o.castShadow = false)); G.desk.add(g); return g; });

  // ---------- ชื่อโรงเรียนกลางเมฆ ----------
  const COL = ["#ff5a5f", "#ffb400", "#22b573", "#2d9cff", "#a56bff", "#ff7ab8"]; let ci = 0;
  const letters = []; const word = (str, y, h, t0) => { const ls = [...str].map((ch) => text3D(ch, { h, color: COL[ci++ % 6], side: "#fffdf3", depth: 0.42 })); const gap = 0.07 * h, tot = ls.reduce((s, l) => s + l.userData.w + gap, -gap); let x = -tot / 2; const g = group(...ls); ls.forEach((l, i) => { l.userData.x = x + l.userData.w / 2; x += l.userData.w + gap; letters.push({ l, y, t: t0 + i * 0.09, i }); }); return g; };
  const farClouds = []; for (let i = 0; i < 26; i++) farClouds.push([(rnd(i) - 0.5) * 34, -4.6 + rnd(i + 50) * 1.6, -12 + rnd(i + 90) * 9, 1.6 + rnd(i + 20) * 1.6]);
  const tunnel = []; for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; tunnel.push([s * (2.6 + rnd(i) * 4.5), (rnd(i + 5) - 0.5) * 13, 19.5 + i * 1.1, 1.1 + rnd(i + 8) * 1.3]); }
  world("title", word("Bright", 3.3, 1.46, 7.5), word("Up", 1.5, 1.46, 8.1), word("Kids", -0.3, 1.46, 8.5), clouds([[-1.6, -2.6, 0, 1.2], [1.4, -2.8, 0.4, 1.3], [0, -3, 1.2, 1.2], ...farClouds], "#fff4ea", 4), clouds(tunnel, "#fff1e4", 9));

  // ---------- 6 เกาะวิชา ----------
  const label = (s, side) => { const g = text3D(s, { h: 0.62, color: side, side: "#fffdf3", depth: 0.2, layers: 12 }); g.position.set(0, -1.12, 1.36); return g; };
  const block = (ch, col, p, r = 0) => { const t = canvas(256, 256, (c) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 256, 256); c.fillStyle = col; c.font = "700 190px Mitr"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, 128, 138); }); const g = group(mesh(box(0.72, 0.72, 0.72, 0.1), col)); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); f.position.z = 0.365; g.add(f); g.position.set(...p); g.rotation.y = r; return g; };
  const glass = new THREE.MeshPhysicalMaterial({ color: "#dff6ff", roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1 });
  const props = [
    () => group(block("1", "#2d9cff", [-0.78, 0.36, 0], 0.15), block("2", "#ff5a5f", [0, 0.36, 0.1], -0.08), block("3", "#22b573", [0.78, 0.36, 0], -0.2), block("+", "#ffb400", [-0.38, 1.08, 0], 0.1), block("=", "#a56bff", [0.4, 1.08, 0], -0.12)),
    () => group(block("A", "#ff5a5f", [-0.76, 0.36, 0], 0.2), block("B", "#ffb400", [0.02, 0.36, 0.1], -0.06), block("C", "#2d9cff", [0.8, 0.36, 0], -0.2), block("Z", "#22b573", [0.05, 1.08, 0], 0.15)),
    () => { const pts = [[0.02, 0], [0.62, 0], [0.7, 0.1], [0.26, 0.86], [0.22, 1.35], [0.3, 1.42]].map(([x, y]) => new THREE.Vector2(x, y)); const liq = [[0.02, 0.05], [0.6, 0.05], [0.62, 0.12], [0.36, 0.6], [0.0, 0.6]].map(([x, y]) => new THREE.Vector2(x, y)); const g = group(mesh(new THREE.LatheGeometry(pts, 40), glass), mesh(new THREE.LatheGeometry(liq, 40), clay("#35e07f", { emissive: "#12c45c", emissiveIntensity: 0.7 }))); g.bubbles = Array.from({ length: 7 }, (_, i) => mesh(new THREE.SphereGeometry(0.06 + rnd(i) * 0.09, 20, 14), clay("#7dffb0", { emissive: "#2fe57f", emissiveIntensity: 0.8 }))); add(g, ...g.bubbles); g.children[0].castShadow = false; return g; },
    () => { const pg = (s) => mesh(box(0.98, 0.09, 1.3, 0.04), "#fffaf0", [s * 0.5, 0.36, 0], [0.55, 0, s * 0.16]); const k = text3D("ก", { h: 1.0, color: "#e0358a", side: "#fffdf3", depth: 0.24 }); k.position.set(0, 1.25, 0); const g = group(mesh(box(2.15, 0.09, 1.45, 0.04), "#ff7ab8", [0, 0.27, -0.04], [0.55, 0, 0]), pg(-1), pg(1), k); g.k = k; return g; },
    () => { const l = group(mesh(new THREE.SphereGeometry(0.62, 40, 28), clay("#e8202f", { emissive: "#ff3b1f", emissiveIntensity: 0.55 }), [0, 0, 0], [0, 0, 0], [1.12, 0.9, 1]), ...[0.54, -0.54].map((y) => mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 32), "#ffc83d", [0, y, 0])), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5), "#ffc83d", [0, -0.82, 0])); const z = text3D("中", { h: 0.5, color: "#fff3c4", side: "#b45309", depth: 0.08, layers: 6, font: "900 240px 'Microsoft YaHei','Noto Sans SC',sans-serif" }); z.position.set(0, 0, 0.6); l.add(z); l.position.y = 1.2; const g = group(l, mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1), "#8a4b20", [-0.95, 1.05, -0.1]), mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1), "#8a4b20", [-0.45, 2.05, -0.1], [0, 0, 1.57])); g.l = l; return g; },
    () => { const eye = new THREE.MeshBasicMaterial({ color: new THREE.Color("#5ff4ff").multiplyScalar(1.5) }); const h = group(mesh(box(1.15, 0.85, 0.8, 0.22), "#eef4ff"), mesh(box(0.92, 0.56, 0.1, 0.16), "#172554", [0, 0, 0.38]), mesh(new THREE.SphereGeometry(0.1, 20, 14), eye, [-0.22, 0.02, 0.43], [0, 0, 0], [1, 1.3, 0.4]), mesh(new THREE.SphereGeometry(0.1, 20, 14), eye, [0.22, 0.02, 0.43], [0, 0, 0], [1, 1.3, 0.4]), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3), "#94a3b8", [0, 0.55, 0]), mesh(new THREE.SphereGeometry(0.1, 20, 14), clay("#ff5a5f", { emissive: "#ff2020", emissiveIntensity: 0.8 }), [0, 0.74, 0])); h.position.y = 1.12; const a = [-1, 1].map((s) => { const m = group(mesh(new THREE.CapsuleGeometry(0.1, 0.32, 6, 14), "#a56bff", [0, -0.2, 0])); m.position.set(s * 0.56, 0.58, 0); m.rotation.z = s * 0.5; return m; }); const g = group(h, mesh(box(0.82, 0.62, 0.6, 0.18), "#c7b2ff", [0, 0.36, 0]), ...a); g.h = h; g.a = a; return g; },
  ].map((f) => f());
  const NAMES = [["คณิต", "#1f7fe0"], ["อังกฤษ", "#e2434a"], ["วิทย์", "#16935a"], ["ไทย", "#d92f86"], ["จีน", "#c81e1e"], ["โค้ดดิ้ง", "#7c4dff"]];
  const POS = [[-1.75, 4.1], [1.75, 3.1], [-1.75, 0.6], [1.75, -0.4], [-1.75, -2.9], [1.75, -3.9]];
  const GRASS = ["#8ddcff", "#ffd36b", "#9be86f", "#ffb3d4", "#ffcf7a", "#c9b6ff"];
  const isles = props.map((p, i) => { p.scale.setScalar(0.82); p.position.set(0, 0.02, -0.1); const g = group(mesh(new THREE.CylinderGeometry(1.42, 1.5, 0.34, 56), GRASS[i], [0, -0.17, 0]), mesh(new THREE.SphereGeometry(1.42, 48, 24, 0, 6.2832, Math.PI / 2, Math.PI / 2), "#b9763f", [0, -0.32, 0], [0, 0, 0], [1, 0.62, 1]), p, label(...NAMES[i])); g.position.set(...POS[i], 0); return g; });
  const ic = []; for (let i = 0; i < 26; i++) ic.push([(rnd(i + 200) - 0.5) * 26, -11 + rnd(i + 210) * 20, -9 - rnd(i + 220) * 6, 1.1 + rnd(i + 230) * 1.4]);
  world("isles", ...isles, clouds(ic, "#ffffff", 21));

  // ---------- มือถือ (หน้าจอจริงของระบบ ข้อมูลตัวอย่าง) ----------
  const phone = device([tree, lesson, correct, result], 6.1, 469 / 1015), big45 = text3D("45", { h: 1.75, color: "#12a150", side: "#fffdf3", depth: 0.36 }), lv = text3D("+80 XP", { h: 0.8, color: "#e0358a", side: "#fffdf3", depth: 0.22 });
  const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832, r = i % 2 ? 0.46 : 1; starShape[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  const starG = new THREE.ExtrudeGeometry(starShape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5 }); starG.center();
  const gold = clay("#ffc21a", { roughness: 0.3, metalness: 0.25, emissive: "#ff9d00", emissiveIntensity: 0.3 });
  const stars = Array.from({ length: 9 }, () => mesh(starG, gold)), coins = Array.from({ length: 10 }, () => mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.09, 36), gold));
  const cc = (seed, y) => Array.from({ length: 18 }, (_, i) => [(rnd(i + seed) - 0.5) * 20, y - 1 + rnd(i + seed + 7) * 1.8, -13 + rnd(i + seed + 13) * 5, 1.4 + rnd(i + seed + 19) * 1.4]);
  world("app", phone, big45, lv, ...stars, ...coins, clouds([[-2.6, -6.3, 1.2, 0.9], [2.6, -6.4, 1.3, 0.9], [0, -7.2, 2, 1.0], ...cc(300, -5)], "#fff6e2", 31));

  // ---------- ผู้ปกครอง ----------
  const pp = device([parent], 6.6, 469 / 1015, "#d9467c"), heartS = new THREE.Shape(); heartS.moveTo(0, -0.9); heartS.bezierCurveTo(-1.5, 0.1, -0.9, 1.1, 0, 0.45); heartS.bezierCurveTo(0.9, 1.1, 1.5, 0.1, 0, -0.9);
  const heartG = new THREE.ExtrudeGeometry(heartS, { depth: 0.25, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.14, bevelSegments: 6 }); heartG.center();
  const hearts = Array.from({ length: 9 }, (_, i) => mesh(heartG, i % 2 ? "#ff7aa8" : "#ff5a7d"));
  world("parent", pp, ...hearts, clouds([[-2.2, -5.2, 1, 1.1], [2.2, -5.3, 1.2, 1.1], [0, -5.9, 1.8, 1.2], ...cc(400, -5)], "#ffe3ec", 41));

  // ---------- สอบเข้า ม.1 ----------
  const tab = device([m1], 5.7, 820 / 1180, "#ffb400");
  const rocket = group(mesh(new THREE.LatheGeometry([[0, 1.5], [0.3, 1.1], [0.46, 0.5], [0.46, -0.4], [0.32, -0.85], [0, -0.85]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 40), "#fffaf0"), mesh(new THREE.ConeGeometry(0.33, 0.55, 40), "#ff4d4f", [0, 1.32, 0]), mesh(new THREE.TorusGeometry(0.43, 0.06, 12, 40), "#ffb400", [0, -0.45, 0], [1.57, 0, 0]), ...[0, 2.094, 4.189].map((a) => mesh(box(0.1, 0.75, 0.55, 0.05), "#ff4d4f", [Math.sin(a) * 0.55, -0.6, Math.cos(a) * 0.55], [0, a, 0])));
  const flame = mesh(new THREE.ConeGeometry(0.28, 1.2, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb020").multiplyScalar(1.8) }), [0, -1.4, 0], [Math.PI, 0, 0]); flame.castShadow = false; rocket.add(flame);
  const planet = group(mesh(new THREE.SphereGeometry(1.5, 48, 32), "#ff9ac1"), mesh(new THREE.TorusGeometry(2.2, 0.16, 12, 64), "#ffe08a", [0, 0, 0], [1.25, 0.3, 0], [1, 1, 0.35])); planet.position.set(3.6, 5.2, -9);
  const puffs = Array.from({ length: 26 }, () => mesh(new THREE.SphereGeometry(0.3, 20, 14), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1 })));
  world("exam", tab, rocket, planet, ...puffs, clouds([[-2.3, -5, 1, 1.1], [2.3, -5.1, 1.2, 1.1], [0, -5.8, 2, 1.2], ...cc(500, -5)], "#cdb8ff", 51));

  // ---------- หน้าร้านจริง ----------
  const photo = group(mesh(box(5.0, 6.62, 0.2, 0.12), "#fffdf6"), (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.68, 4.68 * 1448 / 1086), new THREE.MeshBasicMaterial({ map: shop })); m.position.z = 0.108; return m; })());
  world("shop", photo, clouds([[-2.2, -4.4, 1, 1.2], [2.2, -4.6, 1.2, 1.2], [0, -5.2, 2, 1.3], ...cc(600, -5)], "#ffffff", 61));

  // ---------- เศษกระดาษสี ----------
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), 170); COL.forEach(() => 0); for (let i = 0; i < 170; i++) conf.setColorAt(i, new THREE.Color(COL[i % 6])); conf.frustumCulled = false; scene.add(conf);
  const cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), ce = new THREE.Euler(), cv = new THREE.Vector3(), cs = new THREE.Vector3();
  const confetti = (t, t0, o, pow = 1) => { const d = t - t0; conf.visible = d > 0 && d < 3.2; if (!conf.visible) return; for (let i = 0; i < 170; i++) { const a = rnd(i) * 6.28, v = (3 + rnd(i + 400) * 6) * pow, up = 4 + rnd(i + 800) * 6, dr = (1 - Math.exp(-d * 1.8)) / 1.8; cv.set(o[0] + Math.cos(a) * v * dr, o[1] + up * dr - 1.1 * d * d * 0.55 - 0.4 * d, o[2] + Math.sin(a) * v * 0.45 * dr); ce.set(d * (3 + rnd(i + 3) * 6), d * 4 * rnd(i + 6), a); cs.setScalar(clamp((3.2 - d) * 2)); conf.setMatrixAt(i, cm.compose(cv, cq.setFromEuler(ce), cs)); } conf.instanceMatrix.needsUpdate = true; };

  // ---------- เส้นเวลา ----------
  const SKY = { night: ["#070d2b", "#16245a", "#2b3a7a", 1, 0], dawn: ["#3f7fe0", "#ffb27a", "#ffe7b0", 0, 1], day: ["#3fa9ff", "#a5e0ff", "#fff6da", 0, 0.8], honey: ["#ffab2e", "#ffd873", "#fff3cf", 0, 1], pink: ["#ff8fb8", "#ffc6d6", "#fff0e6", 0, 0.7], dusk: ["#1c1450", "#5a37b0", "#ff9ac1", 1, 0], noon: ["#1f8fff", "#8ed4ff", "#e9f8ff", 0, 0.7] };
  const CA = new THREE.Color(), CB = new THREE.Color();
  const mood = (a, b, k, L) => { const u = sky.material.uniforms; ["a", "b", "c"].forEach((n, i) => u[n].value.copy(CA.set(SKY[a][i])).lerp(CB.set(SKY[b][i]), k)); u.star.value = lerp(SKY[a][3], SKY[b][3], k); u.rays.value = lerp(SKY[a][4], SKY[b][4], k); hemi.intensity = L[0] * 0.55; keyL.intensity = L[1] * 0.86; scene.environmentIntensity = L[2] * 0.5; keyL.color.set(L[3] ?? "#fff1d6"); };
  const look = (p, q, fov = 35) => { cam.fov = fov; cam.position.set(...p); cam.lookAt(...q); cam.updateProjectionMatrix(); };
  const CUTS = [[0, "desk"], [6, "title"], [12, "isles"], [20, "app"], [30, "parent"], [34, "exam"], [39, "shop"], [43, "desk"]];
  const hop = (t, a, b, p, q, h) => { const k = clamp((t - a) / (b - a)); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k) + 4 * h * k * (1 - k), lerp(p[2], q[2], k)]; };
  /** ยุบตอนลงพื้น */
  const land = (t, a) => (t < a ? 0 : 0.34 * Math.exp(-7 * (t - a)) * Math.cos(15 * (t - a)));

  const shots = {
    desk(t) {
      const end = t >= 43; hang.forEach((g, i) => { g.visible = end; g.rotation.z = Math.sin(t * 1.5 + i) * 0.05; g.children[1].rotation.y = t + i; });
      endL.forEach((l, i) => { if (!l) return; const a = 45.3 + i * 0.05, k = seg(t, a, a + 0.7, E.spring); l.visible = t > a; l.position.set(l.userData.x, 5.4 + (1 - k) * 3, -1.25); l.rotation.set(0, Math.sin(t * 1.4 + i) * 0.08, (1 - k) * 0.6); });
      if (!end) {
        const on = seg(t, 2.7, 4.3), charge = seg(t, 5.1, 6, E.in);
        mood("night", "night", 0, [lerp(0.5, 1.15, on), lerp(0.55, 1.1, on), lerp(0.28, 0.5, on), on > 0.5 ? "#ffd9a0" : "#9db8ff"]); wall.material.color.set("#5b6fb5"); keyL.position.set(-3, 9, 9);
        look([Math.sin(t * 0.5) * 0.18, 3.5 + on * 0.1, key(t, [[0, 13.2], [2.6, 14.3], [5, 14.3], [6, 11.5, E.in]])], [0, 3.05, 0]);
        q1.set(1, 1, 1); q2.set(1); q2.rotation.z = Math.sin(t * 5) * 0.1 + Math.sin(t * 24) * 0.08 * (seg(t, 1.8, 2.2) - seg(t, 2.7, 3)); q2.scale.setScalar(1.08 + Math.sin(t * 5) * 0.07); a45.set(0); tick.set(0);
        // โผล่หลังกระดาน → กระโดดลงโต๊ะ
        const st = t < 3.45 ? { p: [key(t, [[0, 0], [2.4, 0.5]]), key(t, [[2.3, 3.6], [2.75, 5.15, E.back], [3.2, 5.1], [3.42, 4.7]]), -2.35], arms: [1, 1], look: [0.2, -0.7] } : { p: hop(t, 3.45, 4.05, [0.5, 5.2, -2.0], [0.1, 0.98, 1.15], 1.7), sq: land(t, 4.05) + charge * 0.28, open: t > 4.1 ? 0.75 : 0.4, arms: t > 4.4 ? [0.15, 0.15] : [0.1, 0.1], look: t > 4.5 && t < 5.1 ? [0.5, 0.7] : [0, 0], r: [0, 0, Math.sin(t * 40) * 0.03 * charge] };
        sun.visible = t > 2.25; sun.pose(t, { ...st, s: 0.86 + charge * 0.12, light: seg(t, 2.3, 3) * 7 + charge * 60 });
      } else {
        const u = t - 43; mood("day", "day", 0, [1.35, 2.3, 0.6]); wall.material.color.set("#a9d8f5"); keyL.position.set(-5, 10, 9);
        look([Math.sin(u * 0.4) * 0.15, 3.35, key(t, [[43, 12.6], [44.6, 13.6, E.out], [50, 14.2]])], [0, 2.95, 0]);
        const wipe = 1 - seg(t, 45.1, 45.5); q1.set(1, wipe); q2.set(0); a45.set(seg(t, 43.35, 43.8, E.lin), wipe); tick.set(seg(t, 44, 44.6, E.lin), wipe);
        const jump = t < 44.9 ? hop(t, 44.0, 44.5, [0, 0.89, 1.2], [0, 0.89, 1.2], 1.0) : hop(t, 45.0, 45.45, [0, 0.89, 1.2], [0, 0.89, 1.2], 0.35);
        sun.visible = true; sun.pose(t, { p: jump, s: 0.78, sq: land(t, 44.5) + land(t, 45.45), open: t < 47.2 ? 0.8 : 0.3, happy: t > 44 && t < 44.8 ? 1 : 0, wink: t > 46.4 && t < 47.3 ? 1 : 0, arms: t < 45 ? [0.05, 0.05] : [0.85, 0.12 + 0.12 * Math.sin(t * 9)], light: 5, r: [0, 0, t > 46.3 && t < 47.4 ? 0.13 * Math.sin(seg(t, 46.3, 47.4) * 3.14) : 0] });
        confetti(t, 43.8, [0, 4.6, 0.8], 0.8);
      }
    },
    title(t) {
      const fly = seg(t, 6, 7.7, E.out); mood("night", "dawn", seg(t, 6, 6.6), [1.15, 2.5, 0.55, "#ffe2b8"]); keyL.position.set(-6, 10, 12);
      look([Math.sin((t - 6) * 0.7) * 0.5 * (1 - fly * 0.4), lerp(-3, 0.2, fly), lerp(58, 18, fly) - (t - 7.7) * 0.12], [0, lerp(2, 0.0, fly), 0], lerp(58, 35, fly));
      for (const { l, y, t: a, i } of letters) { const k = seg(t, a, a + 0.75, E.spring), w = t > 10.6 ? Math.sin((t - 10.6) * 9 - i * 0.7) * 0.12 * Math.exp(-(t - 10.6) * 1.2) : 0; l.visible = t > a; l.position.set(l.userData.x, y + (1 - k) * 7 + w, 0); l.rotation.set((1 - k) * 1.2, Math.sin(t * 1.2 + i) * 0.07, (1 - k) * (i % 2 ? 0.7 : -0.7)); }
      const sp = t < 7.7 ? [key(t, [[6, 0], [6.6, -0.8], [7.2, 0.5], [7.7, 0]]), key(t, [[6, -2.4], [6.9, 0.6], [7.7, -2.3]]), lerp(49, 3.2, seg(t, 6, 7.7, E.out))] : t < 9.4 ? [Math.sin((t - 7.7) * 3.7) * 0.9, -2.3 + Math.sin((t - 7.7) * 6) * 0.15, 3.2] : hop(t, 9.4, 10, [0, -2.42, 3.2], [1.95, 1.95, 0.9], 1.1);
      const g = t >= 9.4 ? sp : sp; sun.pose(t, { p: g, s: lerp(0.95, 0.55, seg(t, 7.5, 9.6)), sq: land(t, 10), r: t < 7.7 ? [0.1, 0, key(t, [[6, 0.4], [6.8, -0.5], [7.6, 0.3]])] : [0, 0, t < 9.4 ? Math.sin(t * 4) * 0.25 : 0], arms: t < 10 ? [0, 0] : [0.9, 0.1 + 0.12 * Math.sin(t * 10)], open: 0.8, happy: t > 10 && t < 10.8 ? 1 : 0, light: 6 });
      confetti(t, 8.95, [0, 1, 1.5]);
    },
    isles(t) {
      mood("day", "day", 0, [1.3, 2.4, 0.6]); const i = clamp(Math.floor(t - 12.1), 0, 5), f = (n) => 12.1 + n, wide = seg(t, 18.1, 19.1);
      const cp = [POS[0][0], POS[0][1]]; for (let n = 1; n < 6; n++) { const k = seg(t, f(n) - 0.12, f(n) + 0.42); cp[0] = lerp(cp[0], POS[n][0], k); cp[1] = lerp(cp[1], POS[n][1], k); }
      const c = [lerp(cp[0] * 0.62, 0, wide), lerp(cp[1] + 0.75, 0.9, wide)]; look([c[0] + 0.5 * Math.sin(t), c[1] + 0.9 * (1 - wide) + 0.3, lerp(12.6, 25, wide)], [c[0], c[1], 0]);
      keyL.position.set(-5, cp[1] + 9, 11); keyL.target.position.set(0, lerp(cp[1], 0, wide), 0);
      isles.forEach((g, n) => { const a = f(n), k = seg(t, a - 0.45, a + 0.25, E.back); g.scale.setScalar(Math.max(0.001, n ? k : 1)); g.position.y = POS[n][1] - land(t, a + 0.12) * 0.9 + Math.sin(t * 1.6 + n) * 0.05; g.rotation.y = Math.sin(t * 0.9 + n * 2) * 0.12; });
      props[2].bubbles.forEach((b, n) => { const q = (t * 0.7 + n / 7) % 1; b.position.set(Math.sin(n * 2.4 + q * 5) * 0.16, 1.2 + q * 1.3, Math.cos(n * 3) * 0.12); b.scale.setScalar(Math.sin(q * 3.14)); }); props[3].k.position.y = 1.25 + Math.sin(t * 4) * 0.1; props[3].k.rotation.y = Math.sin(t * 2) * 0.4; props[4].l.rotation.z = Math.sin(t * 3) * 0.12; props[5].h.rotation.set(0, Math.sin(t * 3) * 0.35, Math.sin(t * 5) * 0.06); props[5].a[1].rotation.z = 2.4 + Math.sin(t * 9) * 0.35;
      const spot = (n) => [POS[n][0] + (n % 2 ? -1.0 : 1.0), POS[n][1] + 0.58, 0.85];
      let p = i === 0 && t < 12.6 ? hop(t, 11.8, 12.35, [-3.6, 7, 3], spot(0), 0.6) : spot(i), sq = land(t, i ? f(i) + 0.12 : 12.35); if (i < 5 && t > f(i + 1) - 0.4) p = hop(t, f(i + 1) - 0.4, f(i + 1) + 0.12, spot(i), spot(i + 1), 1.5); else if (i > 0 && t < f(i) + 0.12) p = hop(t, f(i) - 0.4, f(i) + 0.12, spot(i - 1), spot(i), 1.5);
      const air = i < 5 && t > f(i + 1) - 0.4 || (i > 0 && t < f(i) + 0.12);
      if (t > 18.3) p = hop(t, 18.3, 18.95, spot(5), [0, 1.3, 2.4], 1.8);
      sun.pose(t, { p, s: lerp(0.5, 0.78, seg(t, 18.3, 18.95)), sq: t > 18.3 ? land(t, 18.95) : sq, open: 0.8, arms: air || t > 18.3 ? [0, 0] : [0.5, 0.35], happy: t > 18.9 && t < 19.8 ? 1 : 0, look: [i % 2 ? 0.6 : -0.6, 0.2], light: 2, r: [0, 0, air ? 0.2 * (i % 2 ? 1 : -1) : 0] });
      confetti(t, 18.95, [0, 1, 2], 1.1);
    },
    app(t) {
      mood("honey", "honey", 0, [1.35, 2.2, 0.55]); keyL.position.set(-5, 9, 12); look([key(t, [[20, 1.2], [22, 0.2], [30, -0.4]]), 0.55, key(t, [[20, 19], [21, 14.6, E.out], [25, 14.2], [30, 14.4]])], [0, 0.55, 0]);
      const up = seg(t, 20, 20.9, E.back), n = seg(t, 22.6, 22.95) + seg(t, 24.85, 25.15) + seg(t, 27.35, 27.7), nod = land(t, 25.2) + land(t, 27.8); phone.set(n); phone.position.set(0, lerp(-9, -1.15, up), 0); phone.rotation.set(0, key(t, [[20, -0.9], [21.1, 0.0, E.out], [30, 0]]) + Math.sin(t * 0.9) * 0.035, Math.sin(t * 0.7) * 0.012 + nod * 0.05);
      const k = seg(t, 25.2, 25.75, E.back) - seg(t, 27.2, 27.45); big45.visible = k > 0.01; big45.scale.setScalar(Math.max(0.001, k)); big45.position.set(0.05, -1.35, 0.9 + k * 0.3); big45.rotation.set(0, Math.sin(t * 2) * 0.18, -0.06);
      const x = seg(t, 27.9, 28.4, E.back) - seg(t, 29.75, 29.95); lv.visible = x > 0.01; lv.scale.setScalar(Math.max(0.001, x)); lv.position.set(0.1, -2.55, 1.0); lv.rotation.z = 0.07;
      stars.forEach((s, i) => { const a = 27.8 + i * 0.09, q = seg(t, a, a + 0.5, E.back), side = i % 2 ? 1 : -1; s.visible = t > a; s.scale.setScalar(Math.max(0.001, q * (0.24 + rnd(i) * 0.16))); s.position.set(side * (1.95 + rnd(i + 4) * 0.45), -3.2 + i * 0.66 + Math.sin(t * 2 + i) * 0.12, 0.7 + rnd(i + 2)); s.rotation.set(0.1, t * 1.6 + i, 0.2 * side); });
      coins.forEach((c, i) => { const d = t - 28 - i * 0.1, vis = d > 0 && d < 1.9; c.visible = vis; if (vis) { c.position.set((rnd(i + 70) - 0.5) * 4.3, 6 - d * d * 4.5, 1.2 + rnd(i + 60)); c.rotation.set(1.57 + d * 5, d * 4 + i, 0); } });
      const top = [0.85, -1.15 + 3.18 + 0.42, 0.1]; const p = t < 21.2 ? hop(t, 20.5, 21.2, [3.4, 0, 3], top, 2.6) : t > 25.2 && t < 26 ? hop(t, 25.2, 25.9, top, top, 0.6) : t > 27.8 && t < 28.6 ? hop(t, 27.8, 28.5, top, top, 0.6) : top;
      sun.visible = t > 20.45; sun.pose(t, { p, s: 0.4, sq: land(t, 21.2) + land(t, 25.9) + land(t, 28.5), look: t < 25 ? [-0.5, -1] : [0, -0.2], arms: (t > 25.2 && t < 27) || t > 27.8 ? [0.05, 0.05] : [0.8, 0.8], open: t > 25.1 ? 0.9 : 0.2, happy: (t > 25.3 && t < 26.3) || (t > 28 && t < 28.9) ? 1 : 0, light: 2 });
      if (t < 27.4) confetti(t, 25.2, [0, -0.6, 1.4]); else confetti(t, 28.1, [0, 0.5, 1.4], 1.1);
    },
    parent(t) {
      const u = seg(t, 30, 30.8, E.back), z = seg(t, 31.3, 32.3); mood("pink", "pink", 0, [1.35, 2.1, 0.55]); keyL.position.set(-5, 9, 12); look([Math.sin(t) * 0.12, lerp(0.55, 0.95, z), lerp(14.6, 12.4, z)], [0, lerp(0.55, 0.8, z), 0]);
      pp.position.set(0, lerp(-10, -1.05, u), 0); pp.rotation.set(0, lerp(1.0, 0, seg(t, 30, 31, E.out)) + Math.sin(t * 1.1) * 0.03, 0);
      hearts.forEach((h, i) => { const q = ((t - 30) * 0.32 + i / 9) % 1, s = i % 2 ? 1 : -1; h.visible = t > 30.6; h.position.set(s * (1.95 + rnd(i) * 0.5) + Math.sin(q * 7 + i) * 0.14, -4 + q * 8.6, 0.8 + rnd(i + 3)); h.scale.setScalar((0.16 + rnd(i + 5) * 0.12) * Math.sin(q * 3.14)); h.rotation.set(0, Math.sin(t * 2 + i) * 0.6, -s * 0.2); });
      const e = [-1.42, -1.95, 1.3]; sun.visible = t > 30.5; sun.pose(t, { p: t < 31.2 ? hop(t, 30.6, 31.2, [-4, -3, 2], e, 2) : e, s: 0.44, sq: land(t, 31.2), look: [0.8, 0.6], arms: [0.8, t > 31.5 ? 0.12 : 0.6], open: 0.5, light: 2, r: [0, 0.15, 0.06] });
    },
    exam(t) {
      mood("dusk", "dusk", 0, [1.15, 2.0, 0.5, "#ffe0f0"]); keyL.position.set(-5, 9, 12); const u = seg(t, 34, 34.8, E.back), dive = seg(t, 38.35, 39, E.in); look([Math.sin(t * 0.8) * 0.2, 0.55, 14.4], [0, 0.55, 0]);
      tab.position.set(0, lerp(-9.5, -0.95, u) - dive * 0.6, 0); tab.rotation.set(0, lerp(-1, 0, seg(t, 34, 35, E.out)) + Math.sin(t) * 0.03, 0); planet.rotation.set(0.2, t * 0.2, 0.3);
      const path = (s) => { const a = (s - 34.6) * 1.95 + 3.6, b = [Math.cos(a) * 1.95, -1.0 + Math.sin(a) * 3.0, 1.5]; const d = seg(s, 38.0, 39, E.in); return [lerp(b[0], 0.2, d), lerp(b[1], 0.4, d), lerp(b[2], 13.6, d)]; };
      const p = path(t), q = path(t + 0.05), an = Math.atan2(-(q[0] - p[0]), q[1] - p[1]); rocket.visible = t > 34.4; rocket.position.set(...p); rocket.scale.setScalar(0.5); rocket.rotation.set(dive * 1.2, t * 1.5 * 0, an); flame.scale.set(1, 0.8 + 0.35 * Math.sin(t * 47), 1);
      puffs.forEach((m, i) => { const s = Math.floor(t * 26) / 26 - i / 26, age = t - s; m.visible = s > 34.5 && s < 38.4 && age < 1; if (!m.visible) return; m.position.set(...path(s)); m.position.y -= 0.2; m.position.z -= 0.35; m.position.x += (rnd(Math.round(s * 26)) - 0.5) * 0.3; m.scale.setScalar((0.8 + rnd(Math.round(s * 26) + 5) * 0.7) * (1 - age) * (0.6 + age)); });
      const c = Math.cos(an), s = Math.sin(an); sun.visible = t > 34.4; sun.pose(t, { p: [p[0] - s * 0.35, p[1] + c * 0.35, p[2] + 0.5], s: 0.42, r: [0, 0, an * 0.35], open: 0.9, arms: [0, 0], light: 4 });
    },
    shop(t) {
      mood("noon", "noon", 0, [1.4, 2.3, 0.6]); keyL.position.set(-5, 9, 12); const u = seg(t, 39, 39.9, E.spring); look([0, 0.5, key(t, [[39, 17], [40, 14.6, E.out], [43, 13.2]])], [0, 0.45, 0]);
      photo.position.set(0, lerp(9, -0.45, u), 0); photo.rotation.set(0, 0, lerp(-0.5, -0.02, u)); photo.scale.setScalar(0.95);
      const e = [0.95, -2.7, 1.5]; sun.visible = t > 39.6; sun.pose(t, { p: t < 40.5 ? hop(t, 39.9, 40.5, [4.5, -4, 3], e, 2.4) : e, s: 0.66, sq: land(t, 40.5), look: [-0.5, 0.6], open: 0.8, arms: [0.12, 0.8], light: 2, r: [0, -0.1, 0] }); confetti(t, 40.5, [0, -1, 1.8], 1.1);
    },
  };

  const flash = document.getElementById("flash"), FL = [[6, 0.28, 0.5], [12, 0.12, 0.3], [20, 0.12, 0.3], [30, 0.12, 0.3], [34, 0.12, 0.3], [39, 0.16, 0.45], [43, 0.14, 0.4]];
  const renderAt = (t) => {
    const name = CUTS.findLast(([a]) => t >= a)[1]; for (const n in G) G[n].visible = n === name; conf.visible = false; sun.visible = true; keyL.target.position.set(0, 0, 0); sky.material.uniforms.t.value = t;
    shots[name](t); sky.position.copy(cam.position); bloom.strength = t > 5.1 && t < 6.6 ? 0.18 + 0.6 * (t < 6 ? seg(t, 5.1, 6, E.in) : 1 - seg(t, 6, 6.6)) : 0.18;
    flash.style.opacity = Math.max(0, ...FL.map(([a, i, o]) => (t < a ? seg(t, a - i, a, E.in) : 1 - seg(t, a, a + o, E.out)))); comp.render();
  };
  window.addEventListener("hf-seek", (e) => renderAt(e.detail.time)); window.renderAt = renderAt; renderAt(window.__hfT ?? 0);
}
window.addEventListener("hf-seek", (e) => { window.__hfT = e.detail.time; });
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady.scene = build();
