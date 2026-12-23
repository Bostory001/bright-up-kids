import { Anuphan } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { DemoQuestion, LevelPicker, SetupBanner } from "@/components/home/HomeClient";
import { BRAND, BRAND_FULL, BRANCH, TAGLINE } from "@/lib/brand";
import { ACHIEVEMENTS, AVATAR_ITEMS } from "@/lib/gamification";
import { GRADES, PUBLIC_SUBJECT_KEYS, SUBJECT_TH, gradeLabel } from "@/lib/grade";
import { SITE_URL } from "@/lib/site";

// หน้าแรก = หน้าขายของให้ผู้ปกครอง (server component → Google อ่านได้ทั้งหน้า)
// โครงหน้าอิงแนวทางของ bebetter.education (จอจริงในกรอบอุปกรณ์ + ขั้นตอนสลับซ้ายขวา) แต่ภาพ/ข้อความเป็นของเราเอง
// ภาพใน public/landing/ ถ่ายจากระบบจริงด้วยข้อมูลตัวอย่าง (demo-) ไม่มีข้อมูลเด็กจริง
export const metadata = { alternates: { canonical: "/" } };

const display = Anuphan({ subsets: ["thai", "latin"], weight: ["400", "500", "600", "700"], display: "swap" });

const SUBJECT_EMOJI: Record<string, string> = { math: "🔢", english: "🔤", science: "🔬", thai: "📖", chinese: "🀄", coding: "💻" };
const SUBJECTS = PUBLIC_SUBJECT_KEYS.map((k) => [k, SUBJECT_TH[k]] as const);
const GRADE_SPAN = `${gradeLabel(GRADES[0])}-${gradeLabel(GRADES[GRADES.length - 1])}`;

// ตัวเลขทุกตัวดึงจากข้อมูลจริงในโค้ด ห้ามแต่งเลขเอง
const STATS = [
  { value: GRADE_SPAN, unit: "", label: "ระดับชั้นที่รับ" },
  { value: String(SUBJECTS.length), unit: "วิชา", label: "เรียนที่สาขา + ฝึกออนไลน์" },
  { value: String(ACHIEVEMENTS.length), unit: "เหรียญ", label: "ความสำเร็จให้สะสม" },
  { value: String(AVATAR_ITEMS.length), unit: "ชิ้น", label: "ของแต่งตัวละคร" },
];

const NAV = [
  { href: "#how", label: "เรียนยังไง" },
  { href: "#family", label: "ผู้ปกครอง" },
  { href: "#subjects", label: "วิชา" },
  { href: "#demo", label: "ลองทำโจทย์" },
];

const DAY = [
  {
    img: "/landing/kid-tree.jpg",
    kicker: "รู้ว่าอยู่ตรงไหน",
    title: ["เดินตาม", "ต้นไม้ของฉัน"],
    text: "ทุกบทเรียงเป็นเส้นทางจากรากถึงยอด บทที่ผ่านแล้วเป็นสีเขียว บทถัดไปมีป้ายบอกชัด น้องรู้เองว่าวันนี้ต้องทำอะไรต่อ",
  },
  {
    img: "/landing/kid-lesson.jpg",
    kicker: "เข้าใจก่อนฝึก",
    title: ["อ่านบทเรียน", "กับคุณครู"],
    text: "อธิบายทีละขั้นด้วยตัวอย่างสั้น ๆ กดฟังครูอ่านให้ได้ เหมาะกับน้องที่ยังอ่านไม่คล่อง แล้วค่อยไปทำแบบฝึกหัด",
  },
  {
    img: "/landing/kid-correct.jpg",
    kicker: "ฝึกให้คล่อง",
    title: ["ตอบปุ๊บ", "รู้เฉลยปั๊บ"],
    text: "ทุกข้อบอกทันทีว่าถูกหรือพลาด พร้อมวิธีคิดสั้น ๆ ไม่ต้องรอครูตรวจข้ามวัน ผิดแล้วลองใหม่ได้เลย",
  },
  {
    img: "/landing/kid-result.jpg",
    kicker: "เห็นผลใน 1 นาที",
    title: ["สรุปผล", "ทุกครั้งที่ทำจบ"],
    text: "ได้กี่ข้อ ข้อไหนควรดูอีกรอบ ครูฝากอะไรไว้ แล้วเลือกได้เลยว่าจะดูเฉลย ทำซ้ำ หรือไปบทต่อไป",
  },
  {
    img: "/landing/kid-home.jpg",
    kicker: "อยากกลับมาอีก",
    title: ["เก็บพลัง", "แต่งตัวละคร"],
    text: "ทำโจทย์ได้พลังกับเหรียญ เลเวลอัป ปลดล็อกชุดใหม่ และแลกของรางวัลจริงที่สถาบัน มีลิมิตต่อวันไม่ให้เล่นเพลินเกินไป",
  },
];

const FAMILY = [
  { emoji: "🧒", who: "เด็ก ๆ", text: "เห็นต้นไม้ของตัวเองโตขึ้น รู้ว่าบทไหนผ่านแล้ว บทไหนทำต่อ", href: "/play" },
  { emoji: "👨‍👩‍👧", who: "ผู้ปกครอง", text: "บอกตรง ๆ ว่าลูกยังไม่แม่นเรื่องไหน และผู้ใหญ่ช่วยอะไรได้วันนี้", href: "/parent" },
  { emoji: "👩‍🏫", who: "คุณครู", text: "เช็กชื่อ ดูผลแบบฝึกหัดทั้งห้อง รู้ว่าใครควรได้รับการดูแลก่อน", href: "/admin" },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: BRAND_FULL,
  description: TAGLINE,
  url: SITE_URL,
  address: { "@type": "PostalAddress", streetAddress: "ซอยวัดหลวงพ่อโต", addressLocality: "บางพลี", addressRegion: "สมุทรปราการ", addressCountry: "TH" },
};

/** คำที่อยากเน้น: ป้ายสีเหลืองเอียงนิด ๆ */
function Mark({ children }: { children: React.ReactNode }) {
  return <span className="inline-block -rotate-1 rounded-2xl bg-[#ffd84d] px-3 pb-1 leading-tight">{children}</span>;
}

function Kicker({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return <span className={"inline-block rounded-full px-4 py-1.5 text-sm font-semibold " + (dark ? "bg-gray-900 text-white" : "bg-[#ffd84d] text-gray-900")}>{children}</span>;
}

function Phone({ src, alt, className = "", priority }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={"relative rounded-[2.4rem] bg-gray-900 p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] " + className}>
      <div className="absolute top-3.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-gray-900" aria-hidden />
      <div className="relative aspect-[375/812] overflow-hidden rounded-[1.9rem] bg-[#fffbeb]">
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 300px, 60vw" priority={priority} className="object-cover object-top" />
      </div>
    </div>
  );
}

function Laptop({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-t-2xl bg-gray-900 p-2.5 pb-3 shadow-2xl sm:p-3.5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-white">
          <Image src={src} alt={alt} fill sizes="(min-width: 768px) 768px, 95vw" className="object-cover object-top" />
        </div>
      </div>
      <div className="relative mx-[-4%] h-3.5 rounded-b-2xl bg-gradient-to-b from-gray-300 to-gray-400 sm:h-5">
        <div className="absolute top-0 left-1/2 h-1.5 w-24 -translate-x-1/2 rounded-b-lg bg-gray-500/60" />
      </div>
    </div>
  );
}

function Chip({ children, className, delay }: { children: React.ReactNode; className: string; delay: string }) {
  return (
    <div className={"buk-float absolute z-10 rounded-2xl bg-white px-3.5 py-2 text-sm font-semibold whitespace-nowrap shadow-lg ring-1 ring-black/5 " + className} style={{ "--buk-delay": delay } as React.CSSProperties}>
      {children}
    </div>
  );
}

export default function Home() {
  return (
    <div className={display.className + " flex min-h-full flex-1 flex-col bg-[#f7f0e5] text-[#202522]"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <header className="sticky top-0 z-30 border-b border-black/5 bg-[#f7f0e5]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3">
          <Link href="/" className="flex items-center gap-2.5 leading-tight">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#ffd84d] text-xl" aria-hidden>☀️</span>
            <span>
              <span className="block text-lg font-bold whitespace-nowrap">{BRAND}</span>
              <span className="hidden text-xs text-gray-500 sm:block">{BRANCH}</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 text-[15px] font-medium lg:flex" aria-label="เมนูหลัก">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="rounded-full px-3 py-2 text-gray-700 transition hover:bg-black/5">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 text-sm font-semibold sm:gap-2">
            <Link href="/enter" className="rounded-full px-2 py-2.5 whitespace-nowrap text-gray-800 sm:px-3 transition hover:bg-black/5">
              เข้าสู่ระบบ
            </Link>
            <Link href="/trial" className="buk-pulse rounded-full bg-gray-900 px-3.5 py-2.5 sm:px-4 whitespace-nowrap text-white transition hover:bg-gray-700">
              ทดลอง<span className="hidden sm:inline">เรียน</span>ฟรี
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-x-clip">
        {/* HERO */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div className="buk-rise">
            <Kicker dark>☀️ {TAGLINE}</Kicker>
            <h1 className="mt-5 text-[2.5rem] leading-[1.25] font-semibold sm:text-5xl lg:text-[3.4rem]">
              เรียนสนุกในวันนี้
              <br />
              <Mark>
                เก่งกว่าตัวเอง<span className="whitespace-nowrap">เมื่อวาน</span>
              </Mark>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
              สถาบันเรียนพิเศษ {GRADE_SPAN} ที่บางพลี เรียนกับครูตัวจริงที่สาขา แล้วฝึกต่อที่บ้านด้วยแบบฝึกหัดออนไลน์ที่รู้ว่าน้องอยู่ตรงไหน
              พาไปต่อทีละก้าว โดยมีครูและผู้ปกครองอยู่ข้าง ๆ
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              <Link href="/trial" className="buk-cta flex min-h-16 items-center justify-center gap-3 rounded-[20px] bg-gradient-to-b from-[#ffd84d] to-[#e7b90c] px-9 py-5 text-xl font-bold ring-2 ring-[#202522] transition active:scale-95 sm:text-2xl">
                <span aria-hidden>🎁</span> ทดลองเรียนฟรี <span className="buk-cta-arrow" aria-hidden>→</span>
              </Link>
              <Link href="/pretest" className="flex min-h-16 items-center justify-center rounded-[20px] bg-white px-7 py-5 text-center text-lg font-semibold ring-1 ring-black/10 transition hover:-translate-y-0.5 active:scale-95">
                วัดระดับฟรี
              </Link>
              <Link href="/coding#games" className="flex min-h-16 items-center justify-center rounded-[20px] bg-white px-7 py-5 text-center text-lg font-semibold ring-1 ring-black/10 transition hover:-translate-y-0.5 active:scale-95">
                🎮 เกมฟรี
              </Link>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-3xl font-semibold">
                    {s.value}
                    {s.unit && <span className="ml-1 text-base font-medium text-gray-500">{s.unit}</span>}
                  </dd>
                  <dd className="mt-0.5 text-sm text-gray-500">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto h-[520px] w-full max-w-md sm:h-[600px]">
            <div aria-hidden className="absolute inset-x-6 top-16 bottom-10 rounded-[3rem] bg-[#ffe9a8]" />
            <div className="absolute top-16 left-0 w-[46%] -rotate-6">
              <Phone src="/landing/kid-tree.jpg" alt="หน้าต้นไม้ทักษะของนักเรียน" />
            </div>
            <div className="absolute top-0 right-2 w-[54%] rotate-3">
              <Phone src="/landing/kid-home.jpg" alt="หน้าแรกของนักเรียน มีตัวละคร เลเวล และพลัง" priority />
            </div>
            <Chip className="top-6 left-2" delay="0s">⚡ +80 XP</Chip>
            <Chip className="right-0 bottom-28" delay="1.1s">🔥 ฝึกติดกัน 5 วัน</Chip>
            <Chip className="bottom-16 left-4" delay="2s">🌳 ผ่านแล้ว 2 บท</Chip>
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-4">
          <SetupBanner />
        </div>

        {/* A DAY */}
        <section id="how" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <Kicker>ใน {BRAND}</Kicker>
            <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
              หนึ่งวันของ <Mark>เด็ก ๆ</Mark>
            </h2>
            <p className="mt-5 text-lg text-gray-600">ทุกจอด้านล่างคือหน้าจริงของระบบ (ใช้ข้อมูลตัวอย่าง) ทำได้ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์</p>
          </div>

          <ol className="relative mx-auto mt-16 max-w-5xl px-4">
            <div aria-hidden className="absolute top-0 bottom-0 left-1/2 hidden w-0 border-l-4 border-dashed border-[#e7b90c]/50 md:block" />
            {DAY.map((d, i) => (
              <li key={d.img} className="buk-reveal relative grid items-center gap-8 py-10 md:grid-cols-2 md:gap-20">
                <span className="absolute top-1/2 left-1/2 z-10 hidden size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#ffd84d] text-lg font-bold ring-8 ring-[#f7f0e5] md:flex">
                  {i + 1}
                </span>
                <div className={i % 2 ? "md:order-2" : ""}>
                  <Phone src={d.img} alt={`${d.title.join("")} — หน้าจอจริง`} className="mx-auto w-60 sm:w-64" />
                </div>
                <div className={"text-center md:text-left " + (i % 2 ? "md:order-1 md:text-right" : "")}>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-semibold text-amber-700 ring-1 ring-black/5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-[#ffd84d] text-xs text-gray-900 md:hidden">{i + 1}</span>
                    {d.kicker}
                  </span>
                  <h3 className="mt-4 text-3xl leading-snug font-semibold sm:text-4xl">
                    {d.title[0]} <Mark>{d.title[1]}</Mark>
                  </h3>
                  <p className="mt-4 text-lg leading-relaxed text-gray-600">{d.text}</p>
                  <Link href="/trial" className="mt-6 inline-block rounded-[14px] bg-gray-900 px-5 py-3 font-semibold text-white transition hover:-translate-y-0.5">
                    ลองของจริง →
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* DEMO */}
        <section id="demo" className="scroll-mt-20 bg-[#fbf6e3] py-20">
          <div className="mx-auto max-w-3xl px-4">
            <div className="text-center">
              <Kicker>ไม่ต้องสมัคร</Kicker>
              <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">
                ลองตอบดู <Mark>สักข้อ</Mark>
              </h2>
            </div>
            <div className="mt-10">
              <DemoQuestion />
            </div>
          </div>
        </section>

        {/* FAMILY */}
        <section id="family" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-3xl text-center">
              <Kicker>ข้อมูลชุดเดียวกัน</Kicker>
              <h2 className="mt-4 text-4xl leading-tight font-semibold sm:text-5xl">
                เด็ก บ้าน และครู <Mark>เห็นพัฒนาการเดียวกัน</Mark>
              </h2>
              <p className="mt-5 text-lg text-gray-600">ไม่ต้องรอสิ้นเทอม ทุกคนดูจากข้อมูลชุดเดียวกัน จึงคุยกันเรื่องเดียวกันได้ทันที</p>
            </div>

            <div className="buk-reveal relative mt-14 pb-6">
              <Laptop src="/landing/teacher.jpg" alt="หน้าเช็กชื่อของครู" />
              <div className="absolute bottom-0 -left-2 hidden w-40 -rotate-3 sm:block lg:left-4 lg:w-52">
                <Phone src="/landing/kid-result.jpg" alt="หน้าสรุปผลของนักเรียน" />
              </div>
              <div className="absolute -right-2 bottom-0 hidden w-40 rotate-3 sm:block lg:right-4 lg:w-52">
                <Phone src="/landing/parent.jpg" alt="หน้าผู้ปกครอง บอกเรื่องที่ลูกยังไม่แม่น" />
              </div>
            </div>

            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {FAMILY.map((f) => (
                <li key={f.who} className="buk-reveal rounded-3xl bg-white p-6 ring-1 ring-black/5">
                  <span className="text-3xl" aria-hidden>{f.emoji}</span>
                  <h3 className="mt-3 text-xl font-semibold">{f.who}</h3>
                  <p className="mt-2 text-gray-600">{f.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center text-gray-600">💬 ผูกบัญชีกับ LINE รับแจ้งเตือนจากสถาบันได้ · ดูการเข้าเรียนและค่าเรียนได้เอง</p>
          </div>
        </section>

        {/* SUBJECTS + GRADE */}
        <section id="subjects" className="scroll-mt-20 bg-[#fbf6e3] py-20">
          <div className="mx-auto max-w-5xl px-4">
            <div className="text-center">
              <Kicker>
                {SUBJECTS.length} วิชา · {GRADE_SPAN}
              </Kicker>
              <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">
                เลือกแบบที่ <Mark>พอดีกับน้อง</Mark>
              </h2>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SUBJECTS.map(([id, name]) => (
                <li key={id}>
                  <Link href={id === "coding" ? "/coding" : "/trial"} className="group flex min-h-16 items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg sm:p-5">
                    <span className="text-3xl transition group-hover:rotate-12" aria-hidden>{SUBJECT_EMOJI[id]}</span>
                    <span className="font-semibold sm:text-lg">{name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <LevelPicker />
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-5xl rounded-[2.5rem] bg-gray-900 px-6 py-16 text-center text-white sm:px-12">
            <h2 className="text-3xl leading-snug font-semibold sm:text-5xl">
              ไม่ต้องเก่งทุกเรื่องในวันนี้
              <br />
              <span className="inline-block -rotate-1 rounded-2xl bg-[#ffd84d] px-3 pb-1 text-gray-900">แค่ดีกว่าเมื่อวาน</span>
            </h2>
            <p className="mt-5 text-lg text-gray-300">ทดลองเรียนฟรีที่ {BRANCH} ตอบผิดไม่เป็นไร ครูจะอธิบายวิธีคิดให้</p>
            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row sm:items-center">
              <Link href="/trial" className="buk-cta flex min-h-16 items-center justify-center gap-3 rounded-[20px] bg-[#ffd84d] px-9 py-5 text-xl font-bold text-gray-900 transition active:scale-95 sm:text-2xl">
                <span aria-hidden>🎁</span> ทดลองเรียนฟรี <span className="buk-cta-arrow" aria-hidden>→</span>
              </Link>
              <Link href="/enroll" className="flex min-h-16 items-center justify-center rounded-[20px] px-7 py-5 text-lg font-semibold ring-1 ring-white/30 transition hover:bg-white/10">
                สมัครเรียนออนไลน์
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-gray-500 sm:flex-row">
          <span>© {BRAND_FULL} · ซอยวัดหลวงพ่อโต บางพลี สมุทรปราการ</span>
          <nav className="flex gap-4" aria-label="ลิงก์ท้ายหน้า">
            <Link href="/enter" className="hover:text-gray-900">เข้าสู่ระบบ</Link>
            <Link href="/pretest" className="hover:text-gray-900">วัดระดับ</Link>
            <Link href="/enroll" className="hover:text-gray-900">สมัครเรียน</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
