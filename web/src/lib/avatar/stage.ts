import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { anim, at, bolts, box, collect, cyl, enchant, free, g, matte, particles, px, time, type Tick } from "./kit";
import { AURAS, BACKS, FACES, GEMS, HAIRS, HANDS, HATS, OUTFITS, PETS, PLAIN, SCENES } from "./items";
import type { PlayerProfile } from "@/lib/types";

export type Look = PlayerProfile["equipped"];
const SKIN = "#fcd9b6";

function faceTexture(id: string, shut: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  (FACES[id] ?? FACES.face_smile)(c.getContext("2d")!, shut);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** ฝังพลังลงไอเทม: r/h/y = ขอบเขตอนุภาครอบชิ้น */
function socket(item: THREE.Object3D | undefined, gemId: string | undefined, area: [number, number, number], center: [number, number, number]) {
  const power = GEMS[gemId ?? ""];
  if (!item || !power) return item;
  enchant(item, power.color);
  item.add(particles({ ...power.fx, n: Math.round(18 + area[0] * area[1] * 14), area, center }));
  if (power.bolt) item.add(bolts(power.bolt, 4, [area[0], area[1], area[2]], center, 0.022));
  return item;
}

/** ตัวละครทั้งตัว ยืนที่พื้น y=0 หันหน้า +z */
function buildBody(look: Look) {
  const o = OUTFITS[look.outfit ?? ""]?.() ?? PLAIN;
  const skin = matte(SKIN);
  const handMat = o.hand ?? skin;
  const put = (parent: THREE.Object3D, kid?: THREE.Object3D) => { if (kid) parent.add(kid); };

  const chest = at(g(box(0.98, 0.92, 0.52, o.top)), [0, 1.24, 0]);
  put(chest, o.body?.());
  put(chest, socket(BACKS[look.back ?? ""]?.(), look.fx_back, [1.3, 1.9, 0.3], [0, 0.25, -0.5]));

  const arm = (s: 1 | -1) => { const a = at(g(box(0.38, 0.66, 0.44, o.arm, [0, -0.28, 0]), box(0.4, 0.26, 0.46, handMat, [0, -0.74, 0])), [s * 0.71, 0.36, 0]); put(a, o.onArm?.(s)); return a; };
  const armR = arm(-1), armL = arm(1);
  chest.add(armR, armL);
  const held = socket(HANDS[look.hand ?? ""]?.(), look.fx_hand, [0.32, 1.5, 0.25], [0, 0.75, 0]);
  if (held) armL.add(at(held, [0.04, -0.76, 0.12], [1.02, 0, -0.16]));

  const leg = (s: 1 | -1) => { const l = at(g(box(0.46, 0.62, 0.48, o.leg, [0, -0.3, 0]), box(0.48, 0.24, 0.58, o.shoe, [0, -0.68, 0.04])), [s * 0.25, 0.8, 0]); put(l, o.onLeg?.(s)); return l; };

  const head = at(g(box(1, 0.92, 0.9, skin)), [0, 2.22, 0]);
  const open = faceTexture(look.face ?? "face_smile", false), shut = faceTexture(look.face ?? "face_smile", true);
  const faceMat = new THREE.MeshBasicMaterial({ map: open, transparent: true, depthWrite: false });
  const face = at(new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), faceMat), [0, 0, 0.456]);
  face.renderOrder = 1;
  head.add(face);
  put(head, (HAIRS[look.hair ?? ""] ?? HAIRS.hair_short)());
  put(head, socket(HATS[look.hat ?? ""]?.(), look.fx_hat, [0.7, 1, 0.6], [0, 0.8, 0]));

  head.scale.setScalar(1.1);
  const body = g(leg(-1), leg(1), chest, head);
  anim((t) => {
    const b = Math.sin(t * 2.1);
    chest.position.y = 1.24 + b * 0.018;
    head.position.y = 2.22 + b * 0.032;
    head.rotation.set(Math.sin(t * 0.9) * 0.04, Math.sin(t * 0.55) * 0.16, Math.sin(t * 1.05) * 0.04);
    armR.rotation.set(Math.sin(t * 1.05) * 0.1, 0, -0.13 - b * 0.03);
    armL.rotation.set(held ? -1.02 + b * 0.05 : -Math.sin(t * 1.05) * 0.1, 0, 0.13 + b * 0.03);
    faceMat.map = t % 3.7 > 3.56 ? shut : open;
  });
  body.userData.textures = [open, shut];
  return body;
}

type Built = { group: THREE.Group; ticks: Tick[]; textures: THREE.Texture[] };
function buildAvatar(look: Look): Built {
  const group = new THREE.Group();
  let textures: THREE.Texture[] = [];
  const ticks = collect(() => {
    const body = buildBody(look);
    textures = body.userData.textures;
    group.add(body);
    const aura = AURAS[look.aura ?? ""]?.();
    if (aura) group.add(aura);
    const pet = PETS[look.pet ?? ""]?.();
    if (pet) group.add(at(pet, [-1.28, 0, 0.55], [0, 0.3, 0], 0.85));
  });
  group.userData.body = group.children[0];
  return { group, ticks, textures };
}
function drop(b: Built) { b.group.removeFromParent(); free(b.group); for (const t of b.textures) t.dispose(); }

function buildScene(id: string | undefined): Built & { sky: THREE.Texture } {
  const s = SCENES[id ?? ""] ?? SCENES.bg_sky;
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  const q = x.createLinearGradient(0, 0, 0, 512);
  s.sky.forEach((k, i) => q.addColorStop(i / (s.sky.length - 1), k));
  x.fillStyle = q;
  x.fillRect(0, 0, 512, 512);
  s.paint?.(x);
  const sky = new THREE.CanvasTexture(c);
  sky.colorSpace = THREE.SRGBColorSpace;
  const group = new THREE.Group();
  const ticks = collect(() => {
    // แท่นยืนลอยฟ้า
    group.add(cyl(1.7, 1.62, 0.16, matte(s.top), [0, -0.08, 0], [0, 0, 0], 40), cyl(1.6, 0.9, 0.42, matte(s.side), [0, -0.36, 0], [0, 0, 0], 12));
    if (s.props) group.add(s.props());
    if (s.mote) group.add(particles(s.mote));
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.2, depthWrite: false }));
  group.add(at(shadow, [0, 0.012, 0], [-Math.PI / 2, 0, 0]));
  return { group, ticks, textures: [sky], sky };
}

function newWorld(renderer: THREE.WebGLRenderer) {
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  pm.dispose();
  const key = at(new THREE.DirectionalLight("#fff4e0", 1.75), [2.5, 4, 5]);
  const rimA = at(new THREE.DirectionalLight("#9ad8ff", 1.8), [-4, 3, -3]);
  const rimB = at(new THREE.DirectionalLight("#ff9ed8", 1.4), [4, 2, -3]);
  scene.add(key, rimA, rimB, new THREE.HemisphereLight("#ffffff", "#b9a7d9", 0.6));
  return { scene, camera: new THREE.PerspectiveCamera(30, 1, 0.1, 40) };
}

/** เวทีสด: หมุนด้วยนิ้ว แตะแล้วกระโดด เปลี่ยนของแล้วหมุนโชว์ */
export class Stage {
  private renderer: THREE.WebGLRenderer;
  private world: ReturnType<typeof newWorld>;
  private avatar?: Built;
  private back?: ReturnType<typeof buildScene>;
  private backId?: string;
  private yaw = 0.25;
  private spin = 0;
  private hop = 9;
  private raf = 0;
  private last = 0;
  private clock = 0;
  private slow = 0;
  private drag?: { x: number; moved: number };
  private stopWatching: () => void;

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.world = newWorld(this.renderer);
    const size = new ResizeObserver(() => this.resize());
    size.observe(canvas);
    // หยุดวาดเมื่อเลื่อนพ้นจอ ประหยัดแบต
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(this.raf); this.last = 0; if (e.isIntersecting) this.raf = requestAnimationFrame(this.frame); });
    seen.observe(canvas);
    const down = (e: PointerEvent) => { this.drag = { x: e.clientX, moved: 0 }; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!this.drag) return; const d = e.clientX - this.drag.x; this.drag.x = e.clientX; this.drag.moved += Math.abs(d); this.yaw += d * 0.012; };
    const up = () => { if (this.drag && this.drag.moved < 6) this.hop = 0; this.drag = undefined; };
    const cancel = () => { this.drag = undefined; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);
    this.stopWatching = () => { size.disconnect(); seen.disconnect(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", cancel); };
  }

  setLook(look: Look) {
    if (!this.back || this.backId !== look.background) {
      if (this.back) drop(this.back);
      this.back = buildScene(look.background);
      this.backId = look.background;
      this.world.scene.background = this.back.sky;
      this.world.scene.add(this.back.group);
    }
    if (this.avatar) { drop(this.avatar); if (!this.still) { this.spin = Math.PI * 2; this.hop = 0; } }
    this.avatar = buildAvatar(look);
    this.world.scene.add(this.avatar.group);
  }
  /** หันหลังโชว์ปีก/หันหน้า */
  face(back: boolean) { this.yaw = back ? Math.PI - 0.35 : 0.25; }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    const cam = this.world.camera;
    cam.aspect = w / h;
    const d = Math.max(9.2, 7.4 / cam.aspect);
    cam.position.set(0, 2.3, d);
    cam.lookAt(0, 1.72, 0);
    cam.updateProjectionMatrix();
  }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 0;
    this.last = now;
    // เครื่องช้า: ลดความละเอียดลงครั้งเดียว
    this.slow = dt > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow === 50 && this.renderer.getPixelRatio() > 1) { this.renderer.setPixelRatio(1); this.resize(); }
    if (!this.still) this.clock += dt;
    time.value = this.clock;
    px.value = this.canvas.height;
    for (const f of this.avatar?.ticks ?? []) f(this.clock);
    for (const f of this.back?.ticks ?? []) f(this.clock);
    this.spin *= Math.exp(-dt * 4.5);
    this.hop += dt;
    if (this.avatar) {
      this.avatar.group.rotation.y = this.yaw + this.spin + (this.still || this.drag ? 0 : Math.sin(this.clock * 0.5) * 0.22);
      const body = this.avatar.group.userData.body as THREE.Object3D;
      const k = this.hop / 0.6;
      body.position.y = k < 1 && !this.still ? Math.sin(k * Math.PI) * 0.42 : 0;
      const squash = k >= 1 && k < 1.35 && !this.still ? Math.sin(((k - 1) / 0.35) * Math.PI) * 0.08 : 0;
      body.scale.set(1 + squash, 1 - squash, 1 + squash);
    }
    this.renderer.render(this.world.scene, this.world.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.stopWatching();
    if (this.avatar) drop(this.avatar);
    if (this.back) drop(this.back);
    this.world.scene.environment?.dispose();
    this.renderer.dispose();
  }
}

// ---------- ภาพนิ่งขนาดเล็ก (รูปหัวเว็บ + รูปย่อไอเทม) ใช้ renderer เดียวร่วมกัน ----------
let booth: { renderer: THREE.WebGLRenderer; world: ReturnType<typeof newWorld> } | undefined;
const SIZE = 224;
const shots = new Map<string, string>();

/** slot = ถ่ายเจาะส่วนนั้น, ไม่ใส่ = ทั้งตัว, "bust" = ครึ่งตัวบน */
export function snapshot(look: Look, view: "full" | "outfit" | "bust" | "face" | "head" | "hand" | "back" | "pet" | "scene" | "gem" = "full"): string {
  const key = view + JSON.stringify(look);
  const hit = shots.get(key);
  if (hit) return hit;
  if (!booth) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(SIZE, SIZE, false);
    booth = { renderer, world: newWorld(renderer) };
  }
  const { renderer, world: { scene, camera } } = booth;
  const cams = { full: [0, 1.55, 8.6, 1.45], outfit: [0, 1.35, 6.6, 1.32], bust: [0, 2.3, 4.6, 2.25], face: [0, 2.35, 3.7, 2.3], head: [0, 2.6, 5.4, 2.55], hand: [0.95, 1.7, 5.9, 1.65], back: [0, 1.7, 8.4, 1.55], pet: [-1.28, 0.8, 3.7, 0.6], scene: [0, 2, 9, 1.5], gem: [0, 0.75, 4.2, 0.75] } as const;
  const [cx, cy, cz, ty] = cams[view];
  camera.position.set(cx, cy, cz);
  camera.lookAt(cx, ty, 0);
  const back = view === "scene" || view === "bust" || view === "full" || look.background ? buildScene(look.background) : undefined;
  let built: Built;
  if (view === "gem") {
    const group = new THREE.Group();
    const ticks = collect(() => { const o = socket(HANDS.hand_sword(), look.fx_hand, [0.42, 1.5, 0.3], [0, 0.7, 0]); if (o) group.add(at(o, [0, 0.35, 0], [0, 0, -0.5])); });
    built = { group, ticks, textures: [] };
  } else built = buildAvatar(look);
  if (view === "scene") built.group.visible = false;
  if (view === "pet") built.group.userData.body.visible = false;
  built.group.rotation.y = view === "back" ? Math.PI - 0.3 : view === "pet" || view === "gem" ? 0 : 0.28;
  scene.background = back?.sky ?? (view === "gem" ? new THREE.Color("#1e1650") : null);
  scene.add(built.group);
  if (back) scene.add(back.group);
  const keep = [time.value, px.value];
  time.value = 2.3;
  px.value = SIZE;
  for (const f of [...built.ticks, ...(back?.ticks ?? [])]) f(2.3);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/webp", 0.86);
  [time.value, px.value] = keep;
  drop(built);
  if (back) drop(back);
  shots.set(key, url);
  return url;
}
