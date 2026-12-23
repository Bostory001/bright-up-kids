// ชิ้นส่วน 3D ที่ใช้ซ้ำ: เวลา → ค่า, ตัวหนังสือหนา, เมฆ, จอมือถือ, มาสคอตพระอาทิตย์
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  lin: (x) => x, io: (x) => x * x * (3 - 2 * x), out: (x) => 1 - (1 - x) ** 3, in: (x) => x ** 3,
  back: (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2,
  spring: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(11 * x) * (1 - x)),
};
/** ความคืบหน้า 0-1 ของช่วงเวลา a..b */
export const seg = (t, a, b, e = E.io) => e(clamp((t - a) / (b - a)));
/** keyframe: [[เวลา, ค่า | [ค่า...], ease]] */
export const key = (t, ks) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb, e = E.io] = ks[i], k = e(clamp((t - a) / (b - a)));
    return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
  }
  return ks.at(-1)[1];
};
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const clay = (color, o = {}) => {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color(color).lerp(new THREE.Color("#fff"), 0.6), ...o });
  return m;
};
export const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1) => {
  const m = new THREE.Mesh(geo, typeof mat === "string" ? clay(mat) : mat);
  m.position.set(...p); m.rotation.set(...r); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
  m.castShadow = m.receiveShadow = true; return m;
};
export const box = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const add = (g, ...x) => { g.add(...x); return g; };
export const group = (...x) => add(new THREE.Group(), ...x);

const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return tex(c); };

/** ตัวหนังสือหนาแบบดินปั้น: ซ้อนแผ่นตัดตามขอบ (ใช้ได้กับสระ/วรรณยุกต์ไทยโดยไม่ต้องแปลงฟอนต์) */
export function text3D(str, { h = 1, color = "#fff", side = "#c2410c", depth = 0.28, font = "700 260px Mitr", layers = 18 } = {}) {
  const m = document.createElement("canvas").getContext("2d"); m.font = font;
  const pad = 46, W = Math.ceil(m.measureText(str).width) + pad * 2, H = 440;
  const paint = (fill, stroke) => canvas(W, H, (c) => { c.font = font; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = stroke; c.strokeStyle = c.fillStyle = fill; c.strokeText(str, pad, 310); c.fillText(str, pad, 310); });
  const front = paint(color, 6), back = paint(side, 26), g = new THREE.Group(), s = h / 260, geo = new THREE.PlaneGeometry(W * s, H * s);
  const mb = new THREE.MeshStandardMaterial({ map: back, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < layers; i++) { const p = new THREE.Mesh(geo, mb); p.position.z = (i / (layers - 1)) * depth; p.castShadow = i % 6 === 0; g.add(p); }
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: front, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.45, emissive: "#fff", emissiveMap: front, emissiveIntensity: 0.3 }));
  f.position.z = depth + 0.012; g.add(f); g.userData.w = (W - pad * 2) * s; return g;
}

/** ก้อนเมฆ: list = [[x,y,z,ขนาด]] */
export function clouds(list, color = "#ffffff", seed = 1) {
  const n = 11, geo = new THREE.SphereGeometry(1, 28, 20);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: color, emissiveIntensity: 0.36 }), list.length * n), m = new THREE.Matrix4();
  list.forEach(([x, y, z, s], i) => { for (let j = 0; j < n; j++) {
    const k = i * n + j, a = (j / n) * 6.28, r = rnd(k + seed) * 0.9 + 0.25, q = s * (0.42 + rnd(k * 3 + seed) * 0.42);
    m.makeScale(q * 1.15, q * 0.92, q); m.setPosition(x + Math.cos(a) * r * s * 1.25, y + (rnd(k * 7 + seed) - 0.35) * s * 0.5, z + Math.sin(a) * r * s * 0.75); im.setMatrixAt(k, m);
  } });
  im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; return im;
}

/** จอมือถือ/แท็บเล็ต ใช้ภาพหน้าจอจริง เลื่อนจอด้วย set(ลำดับภาพแบบทศนิยม) */
export function device(texs, h, aspect, body = "#1f2937") {
  const w = h * aspect, g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: { a: { value: texs[0] }, b: { value: texs[0] }, k: { value: 0 }, asp: { value: aspect }, glow: { value: 0 } },
    vertexShader: "varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D a,b; uniform float k,asp,glow; varying vec2 u;
      void main(){ vec2 p=(u-.5)*vec2(asp,1.); vec2 q=abs(p)-vec2(asp,1.)*.5+.045; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.045; if(d>0.) discard;
      vec2 v=vec2(u.x+k,u.y); vec3 c=v.x<1.?texture2D(a,v).rgb:texture2D(b,v-vec2(1.,0.)).rgb; gl_FragColor=vec4(c*(.97+glow),1.); }`,
  });
  const shell = mesh(box(w + 0.26, h + 0.26, 0.3, 0.15), clay(body, { roughness: 0.3, clearcoat: 0.8 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); scr.position.z = 0.156;
  g.add(shell, scr);
  g.set = (i) => { const n = Math.floor(clamp(i, 0, texs.length - 1)); mat.uniforms.a.value = texs[n]; mat.uniforms.b.value = texs[Math.min(n + 1, texs.length - 1)]; mat.uniforms.k.value = i - n; };
  return g;
}

/** มาสคอต = พระอาทิตย์ยิ้มจากโลโก้ (web/public/icon.svg) */
export function makeSun() {
  const root = new THREE.Group(), body = new THREE.Group(), rays = new THREE.Group(); root.add(body);
  const skin = clay("#ffc531", { roughness: 0.42, clearcoat: 0.5, emissive: "#ff9a00", emissiveIntensity: 0.22 });
  body.add(mesh(new THREE.SphereGeometry(1, 64, 48), skin, [0, 0, 0], [0, 0, 0], [1, 0.97, 0.86]), rays);
  const rg = new THREE.CapsuleGeometry(0.155, 0.26, 8, 20), rm = clay("#ff9417", { emissive: "#ff6a00", emissiveIntensity: 0.25 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; rays.add(mesh(rg, rm, [Math.sin(a) * 1.3, Math.cos(a) * 1.3, -0.12], [0, 0, -a])); }
  const face = new THREE.Group(); body.add(face);
  const black = new THREE.MeshPhysicalMaterial({ color: "#22160f", roughness: 0.12, clearcoat: 1 }), white = new THREE.MeshBasicMaterial({ color: "#fff" });
  const eye = (x) => { const g = group(mesh(new THREE.SphereGeometry(0.175, 32, 24), black, [0, 0, 0], [0, 0, 0], [0.92, 1.18, 0.5]), mesh(new THREE.SphereGeometry(0.055, 16, 12), white, [0.05, 0.085, 0.09]), mesh(new THREE.SphereGeometry(0.026, 12, 10), white, [-0.05, -0.07, 0.085])); g.position.set(x, 0.14, 0.79); g.rotation.y = x * 0.42; return g; };
  const eL = eye(-0.34), eR = eye(0.34);
  const lid = (x) => { const m = mesh(new THREE.TorusGeometry(0.15, 0.036, 12, 28, Math.PI), black, [x, 0.1, 0.83], [0, x * 0.42, 0]); return m; };
  const wL = lid(-0.34), wR = lid(0.34);
  const blush = clay("#ff8a5c", { roughness: 0.9, clearcoat: 0 });
  const smile = mesh(new THREE.TorusGeometry(0.2, 0.034, 12, 32, Math.PI), black, [0, -0.1, 0.845], [0.12, 0, Math.PI]);
  const mouth = group(mesh(new THREE.SphereGeometry(0.21, 32, 20, 0, 6.2832, Math.PI / 2, Math.PI / 2), clay("#7c1d12", { roughness: 0.5 }), [0, 0, 0], [0, 0, 0], [1, 1.15, 0.35]), mesh(new THREE.SphereGeometry(0.12, 24, 16), clay("#ff7a7a"), [0, -0.14, 0.02], [0, 0, 0], [1, 0.6, 0.4])); mouth.position.set(0, -0.1, 0.835); mouth.rotation.x = 0.12;
  face.add(eL, eR, wL, wR, smile, mouth, mesh(new THREE.SphereGeometry(0.13, 24, 16), blush, [-0.6, -0.1, 0.63], [0, -0.75, 0], [1, 0.68, 0.25]), mesh(new THREE.SphereGeometry(0.13, 24, 16), blush, [0.6, -0.1, 0.63], [0, 0.75, 0], [1, 0.68, 0.25]));
  // หมวกรับปริญญาใบเล็ก
  const navy = clay("#1e3a8a"), tassel = group(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4), "#fde047", [0, -0.2, 0]), mesh(new THREE.ConeGeometry(0.06, 0.16, 16), "#fde047", [0, -0.44, 0])); tassel.position.set(0.46, 0.13, 0.4);
  const cap = group(mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.24, 32), navy), mesh(box(1.12, 0.07, 1.12, 0.03), navy, [0, 0.15, 0], [0, 0.78, 0]), mesh(new THREE.SphereGeometry(0.06, 16, 12), "#fde047", [0, 0.2, 0]), tassel); cap.position.set(0.06, 1.04, 0.12); cap.rotation.set(0.1, 0, -0.1); body.add(cap);
  const limb = (x) => { const g = group(mesh(new THREE.CapsuleGeometry(0.085, 0.3, 8, 16), rm, [0, 0.24, 0]), mesh(new THREE.SphereGeometry(0.2, 24, 18), "#fff7e0", [0, 0.54, 0], [0, 0, 0], [1, 1, 0.85])); g.position.set(x * 0.9, -0.22, 0.42); return g; };
  const aL = limb(-1), aR = limb(1); body.add(aL, aR);
  const foot = (x) => mesh(new THREE.SphereGeometry(0.23, 24, 18), "#ff9417", [x, -1.02, 0.22], [0, 0, 0], [1, 0.62, 1.3]); body.add(foot(-0.36), foot(0.36));
  const glow = new THREE.PointLight("#ffc05a", 0, 16, 1.6); glow.position.set(0, 0.2, 1.8); root.add(glow);
  root.pose = (t, { p = [0, 0, 0], s = 1, r = [0, 0, 0], sq = 0, look = [0, 0], open = 0, wink = 0, happy = 0, arms = [0.6, 0.6], light = 0, breathe = 1 } = {}) => {
    root.position.set(...p); root.scale.setScalar(s); root.rotation.set(...r);
    const b = Math.sin(t * 3.1) * 0.012 * breathe; body.scale.set(1 + sq * 0.5 - b, 1 - sq + b, 1 + sq * 0.5 - b); body.position.y = -(sq - b) * 1.1;
    rays.rotation.z = -t * 0.35; rays.children.forEach((c, i) => c.scale.setScalar(1 + 0.08 * Math.sin(t * 5 + i * 1.7)));
    face.position.set(look[0] * 0.13, look[1] * 0.11, 0); face.rotation.set(-look[1] * 0.16, look[0] * 0.2, 0);
    const c = (t + 0.7) % 2.6, bl = c < 0.14 ? Math.abs(c - 0.07) / 0.07 : 1, shutL = happy > 0.5, shutR = shutL || wink > 0.5;
    eL.visible = !shutL; eR.visible = !shutR; wL.visible = shutL; wR.visible = shutR; eL.scale.y = eR.scale.y = 0.1 + 0.9 * bl;
    smile.visible = open < 0.15; mouth.visible = open >= 0.15; mouth.scale.set(0.8 + open * 0.3, 0.35 + open * 0.75, 1);
    aL.rotation.set(0.15, 0, lerp(2.6, -0.1, arms[0]) + 0.35 + Math.sin(t * 2.7) * 0.05); aR.rotation.set(0.15, 0, -lerp(2.6, -0.1, arms[1]) - 0.35 - Math.sin(t * 2.3 + 1) * 0.05);
    tassel.rotation.z = Math.sin(t * 4) * 0.18; glow.intensity = light;
  };
  return root;
}
