import Image from "next/image";
import Link from "next/link";
import { AvatarSvg } from "@/components/AvatarSvg";
import { DemoQuestion, LevelPicker, SetupBanner } from "@/components/home/HomeClient";
import { BRAND, BRAND_FULL, BRANCH, TAGLINE } from "@/lib/brand";
import { ACHIEVEMENTS, AVATAR_ITEMS } from "@/lib/gamification";
import { GRADES, SUBJECT_TH, gradeLabel } from "@/lib/grade";
import { SITE_URL } from "@/lib/site";

// หน้าแรก = หน้าขายของให้ผู้ปกครอง (server component → Google อ่านได้ทั้งหน้า)
export const metadata = { alternates: { canonical: "/" } };

// ตัวเลขทุกตัวดึงจากข้อมูลจริงในโค้ด ห้ามแต่งเลขเอง · ภาพเคลื่อนไหวใช้ CSS ใน globals.css (buk-*)

const SUBJECT_EMOJI: Record<string, string> = { math: "🔢", english: "🔤", science: "🔬", thai: "📖", chinese: "🀄", coding: "💻" };
const SUBJECTS = Object.entries(SUBJECT_TH);
const GRADE_SPAN = `${gradeLabel(GRADES[0])}-${gradeLabel(GRADES[GRADES.length - 1])}`;

// เส้นคลื่นผ่าน 9 จุดของชั้นเรียน (viewBox 900x220)
const pathPoint = (i: number) => [50 + i * 100, i % 2 ? 168 : 52] as const;
const PATH_D = GRADES.map((_, i) => {
  const [x, y] = pathPoint(i);
  if (i === 0) return `M ${x} ${y}`;
  const [px, py] = pathPoint(i - 1);
  return `C ${px + 48} ${py} ${x - 48} ${y} ${x} ${y}`;
}).join(" ");

const STATS = [
  { value: GRADE_SPAN, label: "ระดับชั้นที่รับ" },
  { value: String(SUBJECTS.length), label: "วิชา" },
  { value: String(ACHIEVEMENTS.length), label: "เหรียญความสำเร็จ" },
  { value: String(AVATAR_ITEMS.length), label: "ไอเทม avatar" },
];

const STEPS = [
  { img: "/characters/teacher-think.png", title: "วัดระดับฟรี", text: "รู้ก่อนว่าน้องเข้าใจตรงไหน ยังติดตรงไหน" },
  { img: "/characters/teacher-teach.png", title: "เรียนกับครูตัวจริง", text: "ครูอธิบายวิธีคิดทีละขั้น ถามได้ ไม่เร่ง" },
  { img: "/characters/teacher-point.png", title: "ฝึกต่อที่บ้าน", text: "แบบฝึกหัดออนไลน์บนแท็บเล็ต/มือถือ ทำแล้วเก็บพลัง" },
  { img: "/characters/teacher-celebrate.png", title: "เห็นพัฒนาการ", text: "ผู้ปกครองดูผลเรียนและการเข้าเรียนได้ตลอด" },
];

const PARENT_FEATURES = [
  { emoji: "📊", title: "ผลแบบฝึกหัด", text: "ทำกี่ชุด ถูกกี่ข้อ เรื่องไหนต้องเสริม" },
  { emoji: "✅", title: "การเข้าเรียน", text: "เช็กชื่อทุกคาบ รู้ทันทีว่ามาเรียนไหม" },
  { emoji: "💳", title: "ค่าเรียน", text: "ดูยอดและประวัติชำระได้เอง" },
  { emoji: "💬", title: "แจ้งเตือนทาง LINE", text: "ข่าวสารจากสถาบันส่งตรงถึงมือถือ" },
];

const PORTALS = [
  { href: "/play", emoji: "🎮", title: "นักเรียน", desc: "ทำแบบฝึกหัด เก็บพลัง ปลดล็อก avatar" },
  { href: "/parent", emoji: "👨‍👩‍👧", title: "ผู้ปกครอง", desc: "ดูผลการเรียน การเข้าเรียน ค่าเรียน" },
  { href: "/admin", emoji: "🏫", title: "ครู / เจ้าของ", desc: "สมัครเรียน เช็กชื่อ ค่าเรียน ของรางวัล" },
];

// avatar ตัวอย่าง 3 ตัว: เริ่มต้น → เลเวลกลาง → ไอเทมหายาก
const AVATAR_SHOWCASE = [
  { equipped: { background: "bg_sky", outfit: "outfit_uniform" }, label: "วันแรก" },
  { equipped: { background: "bg_space", outfit: "outfit_hero", hat: "hat_cap", pet: "pet_cat" }, label: "ขยันมาสักพัก" },
  { equipped: { background: "bg_castle", outfit: "outfit_knight", hat: "hat_crown", pet: "pet_dragon" }, label: "ระดับตำนาน" },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: BRAND_FULL,
  description: TAGLINE,
  url: SITE_URL,
  address: { "@type": "PostalAddress", streetAddress: "ซอยวัดหลวงพ่อโต", addressLocality: "บางพลี", addressRegion: "สมุทรปราการ", addressCountry: "TH" },
};

function SectionTitle({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <div className="text-center">
      <span className="inline-block -rotate-2 rounded-full bg-amber-200 px-3 py-1 text-sm font-bold text-amber-900">{kicker}</span>
      <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{children}</h2>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <header className="sticky top-0 z-20 border-b border-amber-100 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="leading-tight">
            <span className="block text-xl font-extrabold text-amber-600">{BRAND}</span>
            <span className="block text-xs text-gray-500">{BRANCH}</span>
          </Link>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <a href="#login" className="hidden rounded-full px-3 py-2 text-gray-700 hover:bg-amber-100 sm:block">เข้าสู่ระบบ</a>
            <Link href="/trial" className="rounded-full bg-gray-900 px-4 py-2 text-white hover:bg-gray-700">ทดลองเรียนฟรี</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 overflow-x-clip">
        {/* HERO */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pt-10 pb-16 md:grid-cols-[1.2fr_1fr] md:pt-16">
          <span aria-hidden className="buk-float pointer-events-none absolute top-6 left-4 text-4xl" style={{ "--buk-delay": "0s" } as React.CSSProperties}>⭐</span>
          <span aria-hidden className="buk-float pointer-events-none absolute right-6 bottom-10 text-4xl" style={{ "--buk-delay": "1.2s" } as React.CSSProperties}>✏️</span>

          <div className="buk-rise text-center md:text-left">
            <p className="inline-block rounded-full bg-white px-4 py-1 text-sm font-semibold text-amber-700 shadow-sm">{TAGLINE}</p>
            <h1 className="mt-4 text-4xl leading-tight font-extrabold sm:text-5xl lg:text-6xl">
              เรียนสนุก
              <br />
              <span className="buk-highlight">เก่งขึ้นทีละก้าว</span>
            </h1>
            <p className="mt-5 text-lg text-gray-600">
              เรียนกับครูตัวจริงที่สาขา แล้วฝึกต่อที่บ้านด้วยแบบฝึกหัดออนไลน์แบบเกม เก็บพลัง ปลดล็อก avatar แลกของรางวัลจริง
              ผู้ปกครองเห็นพัฒนาการตลอดทาง
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Link href="/trial" className="buk-pulse min-h-14 rounded-2xl bg-amber-500 px-6 py-4 text-center text-lg font-bold text-gray-950 shadow-lg shadow-amber-500/30 transition hover:-translate-y-0.5 active:scale-95">
                ทดลองเรียนฟรี →
              </Link>
              <Link href="/pretest" className="min-h-14 rounded-2xl border-2 border-gray-900 bg-white px-6 py-4 text-center text-lg font-bold transition hover:-translate-y-0.5 active:scale-95">
                วัดระดับฟรี
              </Link>
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-4 text-center sm:grid-cols-4 md:text-left">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{s.value}</dd>
                  <dd className="text-xs text-gray-500 sm:text-sm">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-64 sm:w-80">
            <div aria-hidden className="buk-spin-slow absolute inset-0 -m-6 rounded-full border-4 border-dashed border-amber-300" />
            <div className="relative aspect-square overflow-hidden rounded-full bg-[#f9d3c3] shadow-xl ring-8 ring-white">
              <Image src="/characters/teacher-wave.png" alt="คุณครูโบกมือทักทาย" width={900} height={1350} priority sizes="320px" className="buk-alive h-[160%] w-full object-cover object-top" />
            </div>
            <div className="buk-float absolute -right-4 top-6 rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg" style={{ "--buk-delay": "0.6s" } as React.CSSProperties}>
              ⚡ พลัง +10
            </div>
            <div className="buk-float absolute -left-6 bottom-8 rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg" style={{ "--buk-delay": "1.8s" } as React.CSSProperties}>
              🏆 เต็มร้อย!
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-3xl space-y-4 px-4">
          <SetupBanner />
          <LevelPicker />
        </div>

        {/* STEPS */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <SectionTitle kicker="เรียนที่นี่เป็นยังไง">ทุกก้าวมีครูอยู่ข้าง ๆ</SectionTitle>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="buk-reveal group rounded-3xl bg-white p-5 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative h-40 overflow-hidden rounded-2xl bg-[#f9d3c3]">
                  <Image src={s.img} alt="" width={900} height={1350} sizes="200px" className="absolute top-2 left-1/2 w-28 -translate-x-1/2 transition group-hover:scale-105" />
                  <span className="absolute top-2 left-2 flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 font-bold text-white">{i + 1}</span>
                </div>
                <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
                <p className="mt-1 text-gray-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* DEMO */}
        <section className="mx-auto max-w-3xl px-4 pb-20">
          <SectionTitle kicker="ไม่ต้องสมัคร">ลองตอบดูสักข้อ</SectionTitle>
          <div className="mt-8">
            <DemoQuestion />
          </div>
        </section>

        {/* SUBJECTS */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle kicker={`${SUBJECTS.length} วิชา ${GRADE_SPAN}`}>เลือกวิชาที่น้องอยากเก่ง</SectionTitle>
            <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {SUBJECTS.map(([id, name]) => (
                <li key={id} className="buk-reveal">
                  <Link href={id === "coding" ? "/coding" : "/trial"} className="group flex items-center gap-3 rounded-3xl border-2 border-amber-100 bg-amber-50 p-4 sm:gap-4 sm:p-5 transition hover:-translate-y-1 hover:border-amber-400 hover:shadow-lg">
                    <span className="text-3xl transition group-hover:rotate-12 sm:text-4xl" aria-hidden>{SUBJECT_EMOJI[id]}</span>
                    <span className="font-bold sm:text-lg">{name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PATH: เส้นทางวาดตัวเองตามการเลื่อน (CSS buk-draw) */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <SectionTitle kicker="เรียนต่อเนื่อง">โตไปด้วยกัน ตั้งแต่ {GRADE_SPAN}</SectionTitle>
          <svg viewBox="0 0 900 220" className="mt-8 w-full" role="img" aria-label={`เส้นทางการเรียน ${GRADES.map(gradeLabel).join(" ")}`}>
            <path d={PATH_D} fill="none" stroke="#fde68a" strokeWidth="14" strokeLinecap="round" />
            <path d={PATH_D} pathLength={1} className="buk-draw" fill="none" stroke="#f59e0b" strokeWidth="14" strokeLinecap="round" />
            {GRADES.map((g, i) => {
              const [x, y] = pathPoint(i);
              return (
                <g key={g} className="buk-reveal">
                  <circle cx={x} cy={y} r="44" fill={g >= 7 ? "#4338ca" : "#fff"} stroke="#f59e0b" strokeWidth="6" />
                  <text x={x} y={y + 12} textAnchor="middle" fontSize="34" fontWeight="800" fill={g >= 7 ? "#fff" : "#1f2937"}>
                    {gradeLabel(g)}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        {/* GAME */}
        <section className="relative bg-gradient-to-b from-indigo-950 to-indigo-800 py-20 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
            <div className="buk-reveal">
              <span className="inline-block -rotate-2 rounded-full bg-amber-300 px-3 py-1 text-sm font-bold text-indigo-950">ฝึกแบบเกม</span>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">ทำแบบฝึกหัด = เก็บพลัง</h2>
              <p className="mt-4 text-indigo-100">
                ตอบถูกได้พลัง ทำครบได้เหรียญ ขยันต่อเนื่องได้รางวัล เหรียญที่สะสมแลกของรางวัลจริงที่สถาบันได้
                มีลิมิตต่อวัน น้องจะไม่เล่นเพลินจนเกินไป
              </p>
              <div className="mt-6 rounded-2xl bg-white/10 p-4">
                <div className="flex justify-between text-sm font-semibold">
                  <span>⚡ พลังระดับ 4</span>
                  <span>อีกนิดเลเวลอัป!</span>
                </div>
                <div className="mt-2 h-4 overflow-hidden rounded-full bg-white/20">
                  <div className="buk-fill h-full rounded-full bg-gradient-to-r from-amber-300 to-pink-400" />
                </div>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2">
                {ACHIEVEMENTS.map((a) => (
                  <li key={a.id} title={a.description} className="rounded-full bg-white/10 px-3 py-1 text-sm">
                    {a.emoji} {a.name}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="grid grid-cols-3 gap-3">
              {AVATAR_SHOWCASE.map((a, i) => (
                <li key={a.label} className="buk-float flex flex-col items-center gap-2" style={{ "--buk-delay": `${i * 0.7}s` } as React.CSSProperties}>
                  <div className="w-full overflow-hidden rounded-3xl ring-4 ring-white/20 [&>svg]:h-auto [&>svg]:w-full">
                    <AvatarSvg equipped={a.equipped} size={140} />
                  </div>
                  <span className="text-sm text-indigo-100">{a.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PARENTS */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <SectionTitle kicker="สำหรับผู้ปกครอง">เห็นพัฒนาการลูก ไม่ต้องรอสิ้นเทอม</SectionTitle>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PARENT_FEATURES.map((f) => (
              <li key={f.title} className="buk-reveal rounded-3xl bg-white p-6 shadow-md">
                <span className="text-4xl" aria-hidden>{f.emoji}</span>
                <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-gray-600">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* LOGIN */}
        <section id="login" className="scroll-mt-20 bg-white py-16">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="text-center text-2xl font-bold">เข้าสู่ระบบ</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {PORTALS.map((p) => (
                <Link key={p.href} href={p.href} className="rounded-3xl bg-amber-50 p-6 text-center transition hover:-translate-y-1 hover:shadow-lg active:scale-95">
                  <div className="text-5xl">{p.emoji}</div>
                  <div className="mt-3 text-xl font-bold">{p.title}</div>
                  <div className="mt-1 text-sm text-gray-500">{p.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            ไม่ต้องเก่งทุกเรื่องในวันนี้
            <br />
            <span className="buk-highlight">แค่ก้าวไปทีละนิดกับเรา</span>
          </h2>
          <p className="mt-4 text-gray-600">{BRAND_FULL}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/trial" className="min-h-14 rounded-2xl bg-amber-500 px-6 py-4 text-lg font-bold text-gray-950 shadow-lg transition hover:-translate-y-0.5">ทดลองเรียนฟรี</Link>
            <Link href="/enroll" className="min-h-14 rounded-2xl border-2 border-gray-900 bg-white px-6 py-4 text-lg font-bold transition hover:-translate-y-0.5">สมัครเรียนออนไลน์</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-amber-100 py-6 text-center text-sm text-gray-500">
        © {BRAND_FULL} · ซอยวัดหลวงพ่อโต บางพลี สมุทรปราการ
      </footer>
    </>
  );
}
