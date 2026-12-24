import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// ชิ้นส่วนพื้นฐานของตัวละคร 3D: รูปทรง วัสดุ อนุภาค และเอฟเฟกต์พลัง (วาดด้วยโค้ดล้วน ไม่มีไฟล์โมเดล)

export type Tick = (t: number) => void;
let ticks: Tick[] = [];
/** ลงทะเบียนการขยับของชิ้นที่กำลังสร้าง (เรียกได้เฉพาะระหว่าง collect) */
export const anim = (fn: Tick) => void ticks.push(fn);
/** รันฟังก์ชันสร้างโมเดล แล้วคืนรายการการขยับที่ชิ้นข้างในลงทะเบียนไว้ */
export function collect(build: () => void): Tick[] {
  const mine: Tick[] = (ticks = []);
  build();
  ticks = [];
  return mine;
}

export const time = { value: 0 };
/** ความสูงจอเป็นพิกเซลจริง ใช้คำนวณขนาดอนุภาค */
export const px = { value: 600 };

// ---------- วัสดุ (ใช้ซ้ำทั้งแอป ไม่ต้อง dispose) ----------
const mats = new Map<string, THREE.MeshStandardMaterial>();
function material(key: string, make: () => THREE.MeshStandardMaterial) {
  let m = mats.get(key);
  if (!m) mats.set(key, (m = make()));
  return m;
}
export const matte = (c: string) => material("m" + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, side: THREE.DoubleSide }));
export const metal = (c: string) => material("t" + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.26, metalness: 0.72, envMapIntensity: 1.5, side: THREE.DoubleSide }));
export const glow = (c: string, power = 1.1) => material(`g${c}${power}`, () => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: power, roughness: 0.4, side: THREE.DoubleSide }));
export const glass = (c: string, opacity = 0.6) => material(`s${c}${opacity}`, () => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.4, roughness: 0.08, metalness: 0.15, transparent: true, opacity, flatShading: true, side: THREE.DoubleSide, depthWrite: false }));
/** วัสดุไล่เฉดรุ้งตามตำแหน่ง */
export const pearl = (c: string) => material("p" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.22, iridescence: 1, iridescenceIOR: 1.5, envMapIntensity: 0.6, side: THREE.DoubleSide }));

type Mat = THREE.Material;
type V = [number, number, number];

export function at<T extends THREE.Object3D>(o: T, p: V = [0, 0, 0], r: V = [0, 0, 0], s: number | V = 1): T {
  o.position.set(...p);
  o.rotation.set(...r);
  if (typeof s === "number") o.scale.setScalar(s); else o.scale.set(...s);
  return o;
}
export const g = (...kids: THREE.Object3D[]) => (kids.length ? new THREE.Group().add(...kids) : new THREE.Group());
const mesh = (geo: THREE.BufferGeometry, m: Mat, p?: V, r?: V, s?: number | V) => at(new THREE.Mesh(geo, m), p, r, s);

export const box = (w: number, h: number, d: number, m: Mat, p?: V, r?: V) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.2), m, p, r);
export const ball = (rad: number, m: Mat, p?: V, s?: number | V) => mesh(new THREE.SphereGeometry(rad, 20, 14), m, p, [0, 0, 0], s);
export const cyl = (top: number, bottom: number, h: number, m: Mat, p?: V, r?: V, seg = 20) => mesh(new THREE.CylinderGeometry(top, bottom, h, seg), m, p, r);
export const cone = (rad: number, h: number, m: Mat, p?: V, r?: V, seg = 16) => mesh(new THREE.ConeGeometry(rad, h, seg), m, p, r);
export const ring = (rad: number, tube: number, m: Mat, p?: V, r?: V, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(rad, tube, 10, 48, arc), m, p, r);
export const gem = (rad: number, m: Mat, p?: V, s: number | V = [0.7, 1.2, 0.7], r?: V) => mesh(new THREE.OctahedronGeometry(rad), m, p, r, s);
export const tube = (pts: V[], rad: number, m: Mat) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 28, rad, 8), m);
/** เขา/หางที่โค้งและเรียวไปที่ปลาย */
export function horn(pts: V[], rad: number, m: Mat) {
  const o = tube(pts, rad, m);
  const pos = o.geometry.attributes.position;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const v = new THREE.Vector3();
  for (let i = 0; i <= 28; i++) {
    const c = curve.getPointAt(i / 28);
    for (let j = 0; j <= 8; j++) {
      const n = i * 9 + j;
      v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(1 - (i / 28) * 0.94).add(c);
      pos.setXYZ(n, v.x, v.y, v.z);
    }
  }
  o.geometry.computeVertexNormals();
  return o;
}

/** แผ่นหนาจากเส้นขอบ: จุด [x,y] ลากโค้งถ้า smooth */
export function plate(pts: [number, number][], depth: number, m: Mat, p?: V, r?: V, smooth = false, s?: number | V) {
  const shape = new THREE.Shape();
  if (smooth) shape.setFromPoints(new THREE.SplineCurve([...pts, pts[0]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(pts.length * 6));
  else shape.setFromPoints(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const b = Math.min(depth * 0.45, 0.025);
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
  geo.translate(0, 0, -depth / 2);
  return mesh(geo, m, p, r, s);
}
export const star = (rad: number, m: Mat, p?: V, r?: V, points = 5, inner = 0.48, depth = 0.08) =>
  plate(Array.from({ length: points * 2 }, (_, i): [number, number] => { const a = Math.PI / 2 + (i * Math.PI) / points, q = i % 2 ? rad * inner : rad; return [Math.cos(a) * q, Math.sin(a) * q]; }), depth, m, p, r);
export const heart = (size: number, m: Mat, p?: V, r?: V) =>
  plate(Array.from({ length: 28 }, (_, i): [number, number] => { const a = (i / 28) * Math.PI * 2; return [(size * 16 * Math.sin(a) ** 3) / 16, (size * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 16]; }), size * 0.35, m, p, r);
export const flower = (size: number, c: string, p?: V, r?: V) =>
  at(g(...Array.from({ length: 5 }, (_, i) => ball(size * 0.42, matte(c), [Math.cos(i * 1.257) * size * 0.45, Math.sin(i * 1.257) * size * 0.45, 0], [1, 1, 0.45])), ball(size * 0.26, glow("#fde047", 0.4), [0, 0, size * 0.16])), p, r);
/** โบว์: สองปีก + ปม + ชาย */
export const bow = (s: number, c: string, p?: V, r?: V) => at(g(
  plate([[0, 0], [0.5, 0.34], [0.62, 0], [0.5, -0.34]], 0.16, matte(c), [0.04, 0, 0], [0, -0.25, 0], true),
  plate([[0, 0], [-0.5, 0.34], [-0.62, 0], [-0.5, -0.34]], 0.16, matte(c), [-0.04, 0, 0], [0, 0.25, 0], true),
  ball(0.14, matte(c), [0, 0, 0.06]),
), p, r, s);

/** ใบ/ขน ปลายแหลม โคนอยู่ที่ 0,0 ชี้ขึ้น */
export const leaf = (len: number, wide: number, m: Mat, p?: V, r?: V) => plate([[0, 0], [wide * 0.5, len * 0.35], [wide * 0.42, len * 0.7], [0, len], [-wide * 0.42, len * 0.7], [-wide * 0.5, len * 0.35]], 0.03, m, p, r, true);

/** ปีกสองข้างกระพือ: one วาดปีกขวา (+x) โคนอยู่ที่ 0,0 */
export function wings(one: () => THREE.Object3D, flap = 0.22, speed = 2.2, y = 0.12) {
  const r = at(g(one()), [0.1, y, -0.32]);
  const l = at(g(one()), [-0.1, y, -0.32], [0, 0, 0], [-1, 1, 1]);
  anim((t) => { const a = 0.25 + Math.sin(t * speed) * flap; r.rotation.y = a; l.rotation.y = -a; });
  return g(r, l);
}
/** พัดขนนก: ไล่มุมจากชี้ขึ้นไปชี้ลง ขนชั้นในสีอ่อนกว่า */
export function feathers(colors: Mat[], len: number, count = 7, from = -0.45, to = -2.1) {
  const out = g();
  colors.forEach((m, layer) => {
    for (let i = 0; i < count; i++) {
      const k = i / (count - 1);
      out.add(leaf(len * (1 - layer * 0.27) * (1 - k * 0.5), 0.27, m, [0.1 + Math.sin(k * 3) * 0.12, 0.12 - k * 0.3, layer * 0.05 + i * 0.006], [0, 0, from + (to - from) * k]));
    }
  });
  return out;
}

// ---------- อนุภาค: ตำแหน่งคิดบน GPU ทั้งหมด ----------
export type Shape = "dot" | "spark" | "petal" | "heart" | "snow" | "flame" | "bubble" | "star";
const sprites = new Map<Shape, THREE.Texture>();
function sprite(kind: Shape): THREE.Texture {
  const hit = sprites.get(kind);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  x.translate(32, 32);
  x.fillStyle = x.strokeStyle = "#fff";
  const soft = (r: number, a = 1) => { const q = x.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(-32, -32, 64, 64); x.fillStyle = "#fff"; };
  if (kind === "dot") soft(30);
  if (kind === "spark") { soft(16, 0.8); x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 4 : 31; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }
  if (kind === "star") { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 13 : 28; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.lineJoin = "round"; x.lineWidth = 5; x.fill(); x.stroke(); }
  if (kind === "petal") { x.beginPath(); x.moveTo(0, 28); x.bezierCurveTo(-30, 6, -20, -26, -5, -26); x.lineTo(0, -17); x.lineTo(5, -26); x.bezierCurveTo(20, -26, 30, 6, 0, 28); x.fill(); }
  if (kind === "heart") { x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(-42, -4, -20, -34, 0, -12); x.bezierCurveTo(20, -34, 42, -4, 0, 26); x.fill(); }
  if (kind === "snow") { x.lineWidth = 4; x.lineCap = "round"; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 28); x.moveTo(-8, 24); x.lineTo(0, 15); x.lineTo(8, 24); x.stroke(); } }
  if (kind === "flame") { x.scale(0.8, 1); soft(31); }
  if (kind === "bubble") { x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.stroke(); x.globalAlpha = 0.22; x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(-10, -11, 6, 0, 7); x.fill(); }
  const tex = new THREE.CanvasTexture(c);
  sprites.set(kind, tex);
  return tex;
}

/** rise = ลอยขึ้น, fall = โปรย, orbit = โคจร, twinkle = วิบวับอยู่กับที่ */
export type Motion = "rise" | "fall" | "orbit" | "twinkle";
const MOTION: Motion[] = ["rise", "fall", "orbit", "twinkle"];
export type Fx = { shape: Shape; move: Motion; colors: [string, string]; n?: number; size?: number; speed?: number; area?: V; center?: V; solid?: boolean; ring?: boolean };

export function particles({ shape, move, colors, n = 40, size = 0.2, speed = 0.5, area = [1, 2.6, 1], center = [0, 1.3, 0], solid = false, ring: hollow = false }: Fx) {
  const seed = new Float32Array(n * 4);
  // สุ่มแบบคงที่ ให้รูปย่อของไอเทมเดิมออกมาเหมือนเดิมทุกครั้ง
  for (let i = 0; i < seed.length; i++) seed[i] = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: time, px, map: { value: sprite(shape) }, a: { value: new THREE.Color(colors[0]) }, b: { value: new THREE.Color(colors[1]) }, area: { value: new THREE.Vector3(...area) }, mid: { value: new THREE.Vector3(...center) }, size: { value: size }, speed: { value: speed }, mode: { value: MOTION.indexOf(move) }, solid: { value: solid ? 1 : 0.35 }, hollow: { value: hollow ? 1 : 0 } },
    vertexShader: `attribute vec4 seed; uniform float t, px, size, speed, hollow; uniform int mode; uniform vec3 area, mid; varying float life, mixer, spin;
      void main() {
        life = fract(t * speed * (0.7 + seed.w * 0.6) + seed.x); mixer = seed.y; spin = seed.z * 6.28;
        float ang = seed.y * 6.283, rad = hollow > 0.5 ? 0.86 + seed.z * 0.28 : sqrt(seed.z); float y = seed.w; float fade = sin(life * 3.1416); float s = 0.55 + seed.w * 0.9;
        if (mode == 0) { y = life; rad *= 1.0 - life * 0.45; ang += sin(life * 5.0 + seed.x * 6.0) * 0.35; fade = smoothstep(0.0, 0.12, life) * (1.0 - life); s *= 1.25 - life * 0.8; }
        if (mode == 1) { y = 1.0 - life; ang += life * 2.2; rad += sin(life * 9.0 + seed.x * 6.0) * 0.12; spin += life * 7.0; }
        if (mode == 2) { ang += t * speed * 2.0 * (0.6 + seed.x * 0.8); y += sin(t * speed * 2.0 + seed.x * 6.28) * 0.08; fade = 0.65 + 0.35 * sin(t * 4.0 + seed.x * 30.0); }
        if (mode == 3) { fade = pow(fade, 3.0); }
        vec3 p = mid + vec3(cos(ang) * rad * area.x, (y - 0.5) * area.y, sin(ang) * rad * area.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        life = fade; gl_PointSize = size * s * px * 1.86 / -mv.z * (mode == 3 ? 0.4 + fade * 0.6 : 1.0);
      }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 a, b; uniform float solid; varying float life, mixer, spin;
      void main() {
        vec2 q = gl_PointCoord - 0.5; ${shape === "petal" || shape === "snow" || shape === "star" ? "q = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * q;" : ""}
        float m = texture2D(map, clamp(q + 0.5, 0.0, 1.0)).a * life; if (m < 0.01) discard;
        gl_FragColor = vec4(mix(a, b, mixer), 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * m, m * solid);
      }`,
  });
  const o = new THREE.Points(geo, mat);
  o.frustumCulled = false;
  o.renderOrder = 5;
  return o;
}

/** แสงฟุ้งหันเข้ากล้องเสมอ */
export function halo(c: string, size: number, p?: V, opacity = 0.7) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite("dot"), color: c, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  return at(s, p, [0, 0, 0], size);
}

const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;

/** เปลวพลังห่อตัว: ทรงหยดน้ำโปร่ง เปลวเลื่อนขึ้น */
export function flameShell(c1: string, c2: string, rad = 1.05, h = 3.1, power = 0.8) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: time, a: { value: new THREE.Color(c1) }, b: { value: new THREE.Color(c2) }, power: { value: power } },
    vertexShader: `varying vec2 u; varying float rim; uniform float t; void main(){u=uv; vec3 p=position; float bulge=sqrt(max(0.,1.-uv.y*uv.y))*.78+.22*(1.-uv.y); p.xz*=bulge*(1.0+sin(uv.y*7.0-t*6.0+uv.x*25.0)*0.04); vec4 mv=modelViewMatrix*vec4(p,1.); rim=1.0-abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz))); gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float t,power; uniform vec3 a,b; varying vec2 u; varying float rim; ${NOISE}
      void main(){ float s=abs(u.x*2.-1.)*7.; float n=ns(vec2(s*1.6,u.y*3.-t*2.2))*.65+ns(vec2(s*3.4,u.y*7.-t*3.6))*.35;
        float m=smoothstep(u.y*.75-.12,u.y*.75+.3,n)*smoothstep(0.,.06,u.y)*(1.-smoothstep(.75,1.,u.y))*(.1+rim*1.1)*(1.-smoothstep(.72,1.,rim))*power; if(m<.01)discard;
        gl_FragColor=vec4(mix(b,a,clamp(n*1.3-u.y*.5,0.,1.)),1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*m,m*.45); }`,
  });
  const o = at(new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.25, rad * 1.25, h, 48, 24, true), mat), [0, h / 2, 0]);
  o.renderOrder = 4;
  return o;
}

/** วงเวทบนพื้น หมุนช้า ๆ */
const circles = new Map<string, THREE.Texture>();
export function magicCircle(c: string, size = 1.5, points = 6) {
  const key = String(points);
  let tex = circles.get(key);
  if (!tex) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    const x = cv.getContext("2d")!;
    x.translate(256, 256);
    x.strokeStyle = x.fillStyle = "#fff";
    x.shadowColor = "#fff";
    x.shadowBlur = 14;
    for (const [r, w] of [[236, 7], [212, 3], [150, 4], [70, 3]]) { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    x.lineWidth = 4;
    const p = (i: number, r: number): [number, number] => [Math.cos((i * Math.PI * 2) / points) * r, Math.sin((i * Math.PI * 2) / points) * r];
    const skip = points % 2 || points === 4 ? 1 : 2;
    x.beginPath();
    for (let i = 0; i < points; i++) { x.moveTo(...p(i, 212)); x.lineTo(...p(i + (points === 5 ? 2 : skip), 212)); }
    x.stroke();
    for (let i = 0; i < points; i++) { x.beginPath(); x.arc(...p(i, 212), 13, 0, 7); x.fill(); }
    for (let i = 0; i < 36; i++) { x.save(); x.rotate((i * Math.PI) / 18); x.fillRect(172, -2, i % 3 ? 10 : 24, 4); x.restore(); }
    tex = new THREE.CanvasTexture(cv);
    circles.set(key, tex);
  }
  const o = at(new THREE.Mesh(new THREE.PlaneGeometry(size * 2, size * 2), new THREE.MeshBasicMaterial({ map: tex, color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide })), [0, 0.03, 0], [-Math.PI / 2, 0, 0]);
  anim((t) => { o.rotation.z = t * 0.5; o.scale.setScalar(1 + Math.sin(t * 2) * 0.03); });
  o.renderOrder = 3;
  return o;
}

/** สายฟ้าแลบ: แท่งแสงต่อกัน สุ่มรูปใหม่ทุก ~0.1 วินาที */
export function bolts(c: string, count: number, area: V, center: V = [0, 0, 0], thick = 0.022) {
  const seg = 5;
  const o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), count * seg);
  o.frustumCulled = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  let last = -1;
  anim((t) => {
    const f = Math.floor(t * 11);
    if (f === last) return;
    last = f;
    const rnd = (n: number) => (Math.abs(Math.sin(f * 78.233 + n * 37.719) * 43758.5453) % 1) - 0.5;
    for (let b = 0; b < count; b++) {
      const on = rnd(b * 91) > -0.12;
      const ang = rnd(b * 7 + 1) * Math.PI * 2, y0 = rnd(b * 7 + 2) * 0.7;
      const pt = (i: number) => new THREE.Vector3(center[0] + Math.cos(ang + i * 0.16) * area[0] * (0.9 + rnd(b * 50 + i) * 0.35), center[1] + (y0 + i * 0.09 + rnd(b * 60 + i) * 0.06) * area[1], center[2] + Math.sin(ang + i * 0.16) * area[2] * (0.9 + rnd(b * 70 + i) * 0.35));
      for (let i = 0; i < seg; i++) {
        const p1 = pt(i), dir = pt(i + 1).sub(p1), len = dir.length();
        const w = on ? thick * (1 - Math.abs(i - 2) * 0.22) : 0;
        q.setFromUnitVectors(up, dir.clone().normalize());
        o.setMatrixAt(b * seg + i, m.compose(p1.addScaledVector(dir, 0.5), q, new THREE.Vector3(w, on ? len : 0, w)));
      }
    }
    o.instanceMatrix.needsUpdate = true;
  });
  return o;
}

/** ริบบิ้นแสงพันรอบตัว */
export function swirl(c1: string, c2: string, rad = 1.05, h = 2.6, turns = 1.6, width = 0.13, phase = 0) {
  const n = 90, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = k * turns * Math.PI * 2 + phase, r = rad * (1 - k * 0.3);
    for (const e of [-0.5, 0.5]) { pos.push(Math.cos(a) * r, 0.15 + k * h + e * width, Math.sin(a) * r); uv.push(k, e + 0.5); }
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: time, a: { value: new THREE.Color(c1) }, b: { value: new THREE.Color(c2) } },
    vertexShader: `varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float t; uniform vec3 a,b; varying vec2 u; void main(){ float e=sin(u.y*3.1416); float m=e*sin(u.x*3.1416)*(.45+.55*sin(u.x*14.-t*5.)*.5+.3); gl_FragColor=vec4(mix(a,b,u.x),1.);
      #include <colorspace_fragment>
      gl_FragColor=vec4((gl_FragColor.rgb+pow(e,8.)*.5)*m,m*.6); }`,
  }));
  o.renderOrder = 4;
  anim((t) => { o.rotation.y = -t * 1.3; });
  return o;
}

/** เคลือบพลังทับไอเทม: ขอบเรืองแสง + คลื่นแสงวิ่งผ่าน ("rainbow" = เปลี่ยนสีเอง) */
export function enchant(item: THREE.Object3D, color: string) {
  const rainbow = color === "rainbow";
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: time, c: { value: new THREE.Color(rainbow ? "#ffffff" : color) } },
    vertexShader: `varying float rim; varying vec3 w; void main(){ vec4 mv=modelViewMatrix*vec4(position+normal*.012,1.); w=(modelMatrix*vec4(position,1.)).xyz; rim=1.-abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz))); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float t; uniform vec3 c; varying float rim; varying vec3 w; void main(){ float wave=pow(.5+.5*sin(w.y*5.+w.x*3.-t*4.),6.);
      vec3 k=${rainbow ? "0.5+0.5*cos(6.283*(w.y*.35+w.x*.2-t*.35+vec3(0.,.33,.67)))" : "c"}; float m=min(pow(rim,2.)*.9+wave*.5,1.); gl_FragColor=vec4(k*m,m*.75); }`,
  });
  const found: THREE.Mesh[] = [];
  item.traverse((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.material instanceof THREE.MeshStandardMaterial) found.push(o); });
  for (const o of found) o.add(new THREE.Mesh(o.geometry, mat));
}

/** คืนหน่วยความจำการ์ดจอของโมเดลที่เลิกใช้ (วัสดุ/ภาพที่แชร์กันเก็บไว้) */
export function free(root: THREE.Object3D) {
  root.traverse((o) => {
    if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
      o.geometry.dispose();
      if (o instanceof THREE.InstancedMesh) o.dispose();
      if (!(o.material instanceof THREE.MeshStandardMaterial)) (o.material as THREE.Material).dispose();
    } else if (o instanceof THREE.Sprite) o.material.dispose();
  });
}
