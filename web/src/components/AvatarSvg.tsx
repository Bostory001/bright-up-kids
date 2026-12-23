import type { AvatarSlot } from "@/lib/types";

// ตัวละครบล็อก วาดเองทั้งหมดด้วย SVG: ฉาก → ของสะพายหลัง → ตัว/ชุด → หัว/หน้า/ผม → หมวก → ของถือ → สัตว์เลี้ยง
// id ต้องตรงกับ AVATAR_ITEMS ใน lib/gamification.ts

/** ผสมสีกับดำ (t < 0) หรือขาว (t > 0) ให้กล่องมีด้านมืดด้านสว่าง */
function shade(hex: string, t: number): string {
  const n = parseInt(hex.slice(1), 16);
  const to = t < 0 ? 0 : 255;
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (to - c) * Math.abs(t)).toString(16).padStart(2, "0")).join("");
}

/** กล่องมีมิติ: หน้า + ด้านขวา + ด้านบน (c = สีหกหลัก #rrggbb) */
function Box({ x, y, w, h, c, d = 8 }: { x: number; y: number; w: number; h: number; c: string; d?: number }) {
  const u = d * 0.8;
  return (
    <>
      <path d={`M${x + w} ${y}l${d}-${u}v${h}l-${d} ${u}z`} fill={shade(c, -0.28)} />
      <path d={`M${x} ${y}l${d}-${u}h${w}l-${d} ${u}z`} fill={shade(c, 0.3)} />
      <rect x={x} y={y} width={w} height={h} fill={c} />
    </>
  );
}

const Star = ({ x, y, r, c = "#fde047" }: { x: number; y: number; r: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${r / 10})`} d="M0-10l3 6.5 7 .8-5.2 4.8 1.4 7L0 5.6-6.2 9.1l1.4-7L-10-2.7l7-.8z" fill={c} />
);

const BACKGROUNDS: Record<string, React.ReactNode> = {
  bg_sky: (
    <>
      <rect width="200" height="200" fill="#bae6fd" />
      <circle cx="168" cy="32" r="17" fill="#fde047" />
      <path d="M14 48h52v-10h-12v-10h-24v10h-16zM140 78h44v-8h-12v-9h-18v9h-14z" fill="#fff" />
      <rect y="166" width="200" height="34" fill="#86efac" />
      <path d="M0 166h200v7H0z" fill="#4ade80" />
    </>
  ),
  bg_space: (
    <>
      <rect width="200" height="200" fill="#1e1b4b" />
      {[[30, 30], [178, 62], [52, 78], [150, 18], [18, 112], [184, 128], [96, 12]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#fef9c3" />)}
      <circle cx="32" cy="58" r="14" fill="#f97316" />
      <ellipse cx="32" cy="58" rx="24" ry="5" fill="none" stroke="#fdba74" strokeWidth="3" />
      <path d="M0 200v-26q100-20 200 0v26z" fill="#94a3b8" />
      <ellipse cx="40" cy="186" rx="14" ry="4" fill="#64748b" /><ellipse cx="164" cy="188" rx="18" ry="5" fill="#64748b" />
    </>
  ),
  bg_castle: (
    <>
      <rect width="200" height="200" fill="#fed7aa" />
      <path d="M8 172V70h12v10h12V70h12v10h12V70h12v102zM134 172V70h12v10h12V70h12v10h12V70h12v102zM68 172v-70h66v70z" fill="#a8a29e" />
      <path d="M38 70V38l26 9-26 9M164 70V38l26 9-26 9" fill="#ef4444" stroke="#78716c" strokeWidth="2" />
      <rect y="168" width="200" height="32" fill="#84cc16" />
    </>
  ),
  bg_beach: (
    <>
      <rect width="200" height="200" fill="#7dd3fc" />
      <circle cx="36" cy="36" r="17" fill="#fde047" />
      <rect y="112" width="200" height="50" fill="#0ea5e9" />
      <path d="M0 124h40M60 138h50M130 122h50" stroke="#e0f2fe" strokeWidth="4" />
      <rect y="156" width="200" height="44" fill="#fde68a" />
      <path d="M176 160V88" stroke="#a16207" strokeWidth="8" />
      <path d="M176 90q-30-16-38 8 20-8 38-4 14-10 24 4v-20q-14-8-24 12z" fill="#16a34a" />
    </>
  ),
  bg_candy: (
    <>
      <rect width="200" height="200" fill="#fbcfe8" />
      <path d="M30 170V90M172 170V100" stroke="#fff" strokeWidth="7" />
      <circle cx="30" cy="76" r="22" fill="#f472b6" /><circle cx="30" cy="76" r="13" fill="#fff" /><circle cx="30" cy="76" r="6" fill="#f472b6" />
      <circle cx="172" cy="86" r="20" fill="#38bdf8" /><circle cx="172" cy="86" r="12" fill="#fff" /><circle cx="172" cy="86" r="5" fill="#38bdf8" />
      <rect y="164" width="200" height="36" fill="#a16207" />
      <path d="M0 164h200v8q-10 14-20 0-10 18-22 0-12 10-24 0-10 16-22 0-12 12-24 0-10 16-22 0-12 10-24 0-10 14-20 0-12 10-22 0z" fill="#fff" />
    </>
  ),
  bg_city: (
    <>
      <rect width="200" height="200" fill="#312e81" />
      <circle cx="166" cy="30" r="14" fill="#fef9c3" />
      <path d="M0 170V84h34v86zM40 170V52h30v118zM128 170V66h30v104zM164 170V96h36v74zM76 170v-60h46v60z" fill="#4c1d95" />
      {[[8, 94], [20, 110], [48, 64], [58, 84], [136, 78], [146, 98], [172, 108], [186, 124], [48, 104], [8, 128]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="7" height="9" fill="#fde047" />)}
      <rect y="168" width="200" height="32" fill="#1f2937" /><path d="M10 186h30M70 186h30M130 186h30" stroke="#fde047" strokeWidth="4" />
    </>
  ),
};

/** ชุด = สีเสื้อ แขน ขา รองเท้า + ลายบนอก (อก x 74–122, y 94–136) */
type Outfit = { top: string; arm: string; leg: string; shoe: string; hand?: string; art?: React.ReactNode };
const OUTFITS: Record<string, Outfit> = {
  outfit_uniform: { top: "#f8fafc", arm: "#f8fafc", leg: "#1e40af", shoe: "#1f2937", art: <><path d="M86 94l12 14 12-14" fill="none" stroke="#1d4ed8" strokeWidth="5" /><path d="M95 107h6l3 16-6 6-6-6z" fill="#1d4ed8" /></> },
  outfit_hero: { top: "#2563eb", arm: "#2563eb", leg: "#b91c1c", shoe: "#facc15", hand: "#facc15", art: <><Star x={98} y={112} r={13} /><rect x="74" y="130" width="48" height="6" fill="#facc15" /></> },
  outfit_knight: { top: "#94a3b8", arm: "#cbd5e1", leg: "#64748b", shoe: "#475569", hand: "#94a3b8", art: <><path d="M98 94v42M74 114h48" stroke="#475569" strokeWidth="3" /><circle cx="98" cy="114" r="7" fill="#fde047" /></> },
  outfit_football: { top: "#dc2626", arm: "#ffffff", leg: "#ffffff", shoe: "#1f2937", art: <text x="98" y="127" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff">7</text> },
  outfit_chef: { top: "#ffffff", arm: "#ffffff", leg: "#475569", shoe: "#1f2937", art: <><path d="M80 94h36l-18 12z" fill="#ef4444" /><g fill="#334155"><circle cx="90" cy="114" r="2.5" /><circle cx="106" cy="114" r="2.5" /><circle cx="90" cy="126" r="2.5" /><circle cx="106" cy="126" r="2.5" /></g></> },
  outfit_dino: { top: "#22c55e", arm: "#22c55e", leg: "#16a34a", shoe: "#15803d", hand: "#22c55e", art: <><rect x="84" y="98" width="28" height="38" rx="6" fill="#fef08a" /><path d="M84 108h28M84 118h28M84 128h28" stroke="#eab308" strokeWidth="2" /></> },
  outfit_space: { top: "#e2e8f0", arm: "#e2e8f0", leg: "#cbd5e1", shoe: "#f97316", hand: "#f97316", art: <><rect x="84" y="104" width="28" height="18" rx="3" fill="#1e293b" /><circle cx="91" cy="113" r="3" fill="#ef4444" /><circle cx="99" cy="113" r="3" fill="#22c55e" /><circle cx="107" cy="113" r="3" fill="#38bdf8" /><rect x="74" y="129" width="48" height="5" fill="#f97316" /></> },
  outfit_ninja: { top: "#1f2937", arm: "#1f2937", leg: "#111827", shoe: "#374151", hand: "#374151", art: <><path d="M82 94l32 42M114 94l-32 42" stroke="#4b5563" strokeWidth="4" /><rect x="74" y="126" width="48" height="8" fill="#dc2626" /></> },
};
const PLAIN: Outfit = { top: "#f59e0b", arm: "#fbbf24", leg: "#2563eb", shoe: "#1f2937" };

const BACKS: Record<string, React.ReactNode> = {
  back_bag: <><Box x={50} y={86} w={98} h={46} c="#f43f5e" d={10} /></>,
  back_cape: <path d="M76 94h52l24 72q-26-8-52-2-24-6-50 4z" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />,
  back_jet: <><Box x={54} y={84} w={22} h={50} c="#94a3b8" /><Box x={124} y={84} w={22} h={50} c="#94a3b8" /><path d="M56 135h18l-9 26zM126 135h18l-9 26z" fill="#f97316" /><path d="M60 135h10l-5 15zM130 135h10l-5 15z" fill="#fde047" /></>,
  back_wings: <><path d="M80 104Q44 50 12 62q4 14 14 18-10 4-10 12 12 4 18 4-4 8 2 14 24 8 44 2z" fill="#fff" stroke="#93c5fd" strokeWidth="3" /><path d="M124 104q36-54 68-42-4 14-14 18 10 4 10 12-12 4-18 4 4 8-2 14-24 8-44 2z" fill="#fff" stroke="#93c5fd" strokeWidth="3" /></>,
  back_dragon: <><path d="M80 108L16 54l4 28-14 2 14 16-8 10 26 2 8 12z" fill="#16a34a" stroke="#14532d" strokeWidth="3" /><path d="M124 108l62-54-4 28 14 2-14 16 8 10-26 2-8 12z" fill="#16a34a" stroke="#14532d" strokeWidth="3" /></>,
};

/** หน้า วาดบนหน้ากล่องหัว x 70–126, y 44–92 */
const eyes = <><circle cx="87" cy="70" r="4.5" fill="#1f2937" /><circle cx="110" cy="70" r="4.5" fill="#1f2937" /></>;
const FACES: Record<string, React.ReactNode> = {
  face_smile: <><g className="buk-blink">{eyes}</g><path d="M88 80q10 9 20 0" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" /><g fill="#fb7185" opacity=".55"><circle cx="78" cy="79" r="4" /><circle cx="119" cy="79" r="4" /></g></>,
  face_wink: <><circle cx="87" cy="70" r="4.5" fill="#1f2937" /><path d="M104 71q6-6 12 0" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" /><path d="M88 79h20q-2 10-10 10t-10-10z" fill="#991b1b" /><path d="M94 86q4-3 8 0-1 3-4 3t-4-3z" fill="#fb7185" /></>,
  face_cool: <><path d="M72 63h52v5q-1 11-11 11-9 0-11-10h-8q-2 10-11 10-10 0-11-11z" fill="#111827" /><path d="M78 67l6 6M106 67l6 6" stroke="#94a3b8" strokeWidth="3" /><path d="M90 84q10 4 16-2" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" /></>,
  face_cat: <><g className="buk-blink">{eyes}</g><path d="M95 77h6l-3 4z" fill="#fb7185" /><path d="M90 82q4 5 8 0 4 5 8 0" fill="none" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" /><path d="M71 76l10 2M71 84l10-2M125 76l-10 2M125 84l-10-2" stroke="#1f2937" strokeWidth="2" /></>,
  face_star: <><Star x={87} y={70} r={9} c="#f59e0b" /><Star x={110} y={70} r={9} c="#f59e0b" /><path d="M86 80h24q-2 10-12 10t-12-10z" fill="#991b1b" /></>,
  face_robot: <><rect x="74" y="58" width="48" height="30" rx="5" fill="#0f172a" /><g className="buk-blink" fill="#22d3ee"><rect x="82" y="65" width="9" height="8" /><rect x="105" y="65" width="9" height="8" /></g><path d="M86 81h24" stroke="#22d3ee" strokeWidth="3" strokeDasharray="4 3" /></>,
};

const HAIRS: Record<string, React.ReactNode> = {
  hair_short: <><Box x={68} y={40} w={60} h={13} c="#3f2a1d" d={11} /><path d="M68 52h10v10H68zM119 52h9v10h-9z" fill="#3f2a1d" /></>,
  hair_bob: <><Box x={67} y={40} w={62} h={14} c="#1f2937" d={11} /><path d="M67 52h10v38H67zM120 52h9v38h-9z" fill="#1f2937" /><path d="M129 54l11-9v38l-11 7z" fill="#111827" /></>,
  hair_pony: <><Box x={128} y={46} w={14} h={44} c="#92400e" d={6} /><Box x={68} y={40} w={60} h={14} c="#b45309" d={11} /><path d="M68 52h9v14h-9zM120 52h8v14h-8z" fill="#b45309" /><rect x="126" y="50" width="16" height="6" fill="#f472b6" /></>,
  hair_spiky: <><path d="M66 56l-2-20 12 6 2-18 14 12 8-18 10 16 14-10v16l14-4-10 20z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" /></>,
  hair_curly: <g fill="#7c2d12">{[[72, 46], [84, 38], [98, 35], [112, 37], [125, 44], [70, 58], [130, 56], [134, 46]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10" />)}</g>,
  hair_rainbow: <>{["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7"].map((c, i) => <Box key={c} x={68 + i * 10} y={38} w={10} h={15} c={c} d={11} />)}<path d="M68 52h9v26h-9z" fill="#ef4444" /><path d="M120 52h8v26h-8z" fill="#a855f7" /></>,
};

const HATS: Record<string, React.ReactNode> = {
  hat_cap: <><Box x={68} y={32} w={60} h={16} c="#2563eb" d={11} /><Box x={62} y={46} w={48} h={6} c="#1d4ed8" d={5} /></>,
  hat_crown: <><path d="M66 46V18l15 13 17-19 17 19 15-13v28z" fill="#facc15" stroke="#ca8a04" strokeWidth="2" /><circle cx="98" cy="36" r="5" fill="#ef4444" /><circle cx="78" cy="38" r="3.5" fill="#38bdf8" /><circle cx="118" cy="38" r="3.5" fill="#38bdf8" /></>,
  hat_wizard: <><Box x={56} y={40} w={84} h={8} c="#6d28d9" d={10} /><path d="M72 40L104 0l24 40z" fill="#7c3aed" /><Star x={102} y={26} r={8} /></>,
  hat_headphone: <><path d="M66 70V46q0-14 14-14h42q14 0 14 14v24" fill="none" stroke="#1f2937" strokeWidth="7" /><Box x={58} y={58} w={12} h={24} c="#ec4899" d={5} /><Box x={127} y={58} w={12} h={24} c="#ec4899" d={7} /></>,
  hat_bunny: <><Box x={76} y={6} w={14} h={36} c="#fce7f3" d={6} /><Box x={108} y={6} w={14} h={36} c="#fce7f3" d={6} /><path d="M80 12h6v26h-6zM112 12h6v26h-6z" fill="#f472b6" /><Box x={68} y={36} w={60} h={9} c="#fbcfe8" d={11} /></>,
  hat_flower: <><path d="M66 44q34-12 66-4" fill="none" stroke="#16a34a" strokeWidth="6" />{[[70, 43, "#f472b6"], [86, 38, "#facc15"], [102, 36, "#f87171"], [118, 37, "#a78bfa"], [132, 41, "#f472b6"]].map(([x, y, c]) => <g key={String(x)}><circle cx={x} cy={y} r="8" fill={String(c)} /><circle cx={x} cy={y} r="3" fill="#fff" /></g>)}</>,
  hat_astronaut: <><rect x="58" y="28" width="86" height="70" rx="22" fill="#bae6fd" opacity=".35" stroke="#e2e8f0" strokeWidth="7" /><path d="M72 42q8-7 20-7" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><circle cx="144" cy="62" r="7" fill="#f97316" /></>,
};

/** ของถือ อยู่ที่มือขวาของภาพ ประมาณ (133,134) */
const HANDS: Record<string, React.ReactNode> = {
  hand_pencil: <g transform="rotate(14 136 130)"><path d="M130 78l6-14 6 14z" fill="#fcd9b6" /><path d="M134 69l2-5 2 5z" fill="#1f2937" /><Box x={130} y={78} w={12} h={58} c="#facc15" d={4} /><Box x={130} y={136} w={12} h={9} c="#f472b6" d={4} /></g>,
  hand_icecream: <><path d="M126 114h22l-11 30z" fill="#d97706" /><circle cx="131" cy="108" r="9" fill="#f9a8d4" /><circle cx="143" cy="108" r="9" fill="#a7f3d0" /><circle cx="137" cy="97" r="9" fill="#fef3c7" /><circle cx="137" cy="87" r="4" fill="#ef4444" /></>,
  hand_balloon: <><path d="M135 132q14-30 24-68" fill="none" stroke="#64748b" strokeWidth="2" /><ellipse cx="164" cy="42" rx="19" ry="23" fill="#ef4444" /><ellipse cx="157" cy="33" rx="5" ry="7" fill="#fff" opacity=".6" /><path d="M160 64h8l-4-6z" fill="#b91c1c" /></>,
  hand_sword: <g transform="rotate(18 136 132)"><path d="M130 66l6-12 6 12v58h-12z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" /><path d="M136 60v62" stroke="#94a3b8" strokeWidth="2" /><rect x="122" y="122" width="28" height="6" rx="2" fill="#facc15" /><rect x="132" y="128" width="8" height="16" fill="#92400e" /></g>,
  hand_wand: <g transform="rotate(16 136 132)"><rect x="133" y="82" width="6" height="58" rx="2" fill="#7c3aed" /><Star x={136} y={74} r={16} /><circle cx="116" cy="66" r="2.5" fill="#f472b6" /><circle cx="156" cy="62" r="3" fill="#38bdf8" /></g>,
  hand_book: <><Box x={122} y={112} w={30} h={34} c="#16a34a" d={7} /><path d="M128 120h18M128 127h12" stroke="#fff" strokeWidth="3" /></>,
};

/** สัตว์เลี้ยง ยืนด้านซ้าย กว้างไม่เกิน x 4–54 */
const petEyes = <g fill="#1f2937"><circle cx="20" cy="150" r="2.6" /><circle cx="34" cy="150" r="2.6" /></g>;
const PETS: Record<string, React.ReactNode> = {
  pet_cat: <><path d="M12 142v-12l10 8M30 138l10-8v12" fill="#ea580c" /><Box x={14} y={160} w={26} h={14} c="#fb923c" d={6} /><Box x={11} y={138} w={32} h={24} c="#fb923c" d={7} />{petEyes}<path d="M23 155q4 4 8 0" fill="none" stroke="#1f2937" strokeWidth="2" /></>,
  pet_dragon: <><path d="M14 162L2 148l4 20zM42 156l14-14-4 22z" fill="#15803d" /><path d="M14 138l5-10 6 8 5-9 6 9 5-7v9z" fill="#15803d" /><Box x={14} y={160} w={26} h={14} c="#22c55e" d={6} /><Box x={11} y={138} w={32} h={24} c="#22c55e" d={7} />{petEyes}<path d="M21 156h12" stroke="#14532d" strokeWidth="2" /></>,
  pet_dog: <><Box x={14} y={160} w={26} h={14} c="#fef3c7" d={6} /><Box x={11} y={138} w={32} h={24} c="#fef3c7" d={7} /><path d="M7 138h9v18H7zM39 138h9v18h-9z" fill="#92400e" />{petEyes}<circle cx="27" cy="154" r="3" fill="#1f2937" /><path d="M24 158h6v5q-3 3-6 0z" fill="#fb7185" /></>,
  pet_slime: <><path d="M8 174q-4-34 20-36 24 2 20 36z" fill="#a3e635" stroke="#65a30d" strokeWidth="2" /><path d="M16 152q2-8 9-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />{petEyes}<path d="M22 159q5 5 10 0" fill="none" stroke="#1f2937" strokeWidth="2" /></>,
  pet_robot: <><path d="M27 138v-9" stroke="#64748b" strokeWidth="3" /><circle cx="27" cy="127" r="4" fill="#ef4444" /><Box x={14} y={160} w={26} h={14} c="#64748b" d={6} /><Box x={11} y={138} w={32} h={24} c="#cbd5e1" d={7} /><rect x="15" y="144" width="24" height="12" rx="2" fill="#0f172a" /><circle cx="21" cy="150" r="3" fill="#22d3ee" /><circle cx="33" cy="150" r="3" fill="#22d3ee" /></>,
};

const SKIN = "#fcd9b6";

/** ขนาดเล็กกว่า 60 ตัดให้เห็นแค่หัว · alive = ขยับหายใจและกะพริบตา */
export function AvatarSvg({ equipped, size = 160, alive = false }: { equipped: Partial<Record<AvatarSlot, string>>; size?: number; alive?: boolean }) {
  const o = OUTFITS[equipped.outfit ?? ""] ?? PLAIN;
  const hand = o.hand ?? SKIN;
  return (
    <svg viewBox={size < 60 ? "44 6 108 108" : "0 0 200 200"} width={size} height={size} className={"max-w-full rounded-3xl" + (alive ? " buk-avatar" : "")} role="img" aria-label="ตัวละครของเรา">
      {BACKGROUNDS[equipped.background ?? ""] ?? <><rect width="200" height="200" fill="#fde68a" /><rect y="166" width="200" height="34" fill="#fbbf24" /></>}
      <ellipse cx="102" cy="174" rx="42" ry="6" opacity=".22" />
      <g className="buk-avatar-body">
        {BACKS[equipped.back ?? ""]}
        <Box x={75} y={136} w={22} h={28} c={o.leg} /><Box x={99} y={136} w={22} h={28} c={o.leg} />
        <Box x={74} y={164} w={23} h={9} c={o.shoe} /><Box x={99} y={164} w={23} h={9} c={o.shoe} />
        <Box x={55} y={96} w={18} h={32} c={o.arm} /><Box x={55} y={128} w={18} h={10} c={hand} />
        <Box x={74} y={94} w={48} h={42} c={o.top} />{o.art}
        {equipped.back === "back_bag" && <path d="M81 94v32M115 94v32" stroke="#e11d48" strokeWidth="7" />}
        <Box x={124} y={96} w={18} h={32} c={o.arm} />
        {HANDS[equipped.hand ?? ""]}
        <Box x={124} y={128} w={18} h={10} c={hand} />
        <Box x={70} y={44} w={56} h={48} c={SKIN} d={10} />
        {FACES[equipped.face ?? ""] ?? FACES.face_smile}
        {HAIRS[equipped.hair ?? ""] ?? HAIRS.hair_short}
        {HATS[equipped.hat ?? ""]}
      </g>
      {PETS[equipped.pet ?? ""]}
    </svg>
  );
}
