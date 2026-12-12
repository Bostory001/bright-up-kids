import Link from "next/link";
import { BRAND, BRANCH } from "@/lib/brand";

// หน้าเลือกทางเข้าระบบ (ปุ่ม "เข้าสู่ระบบ" บนหน้าแรก) — แต่ละทางพาไปหน้า login เดิมของบทบาทนั้น
export const metadata = { title: "เข้าสู่ระบบ", robots: { index: false } };

const PORTALS = [
  { href: "/play", emoji: "🎮", title: "นักเรียน", desc: "ใช้รหัสนักเรียน + PIN ทำแบบฝึกหัด เก็บพลัง แต่งตัวละคร", tone: "bg-[#ffd84d]" },
  { href: "/login", emoji: "👨‍👩‍👧", title: "ผู้ปกครอง", desc: "ใช้เบอร์โทร + รหัสผ่าน ดูผลเรียน การเข้าเรียน ค่าเรียน", tone: "bg-white" },
  { href: "/login", emoji: "👩‍🏫", title: "ครู / เจ้าของ", desc: "สมัครเรียน เช็กชื่อ ค่าเรียน ของรางวัล", tone: "bg-white" },
];

export default function EnterPage() {
  return (
    <main className="flex min-h-full flex-1 flex-col items-center justify-center bg-[#f7f0e5] px-4 py-12 text-[#202522]">
      <Link href="/" className="text-sm font-semibold text-gray-500 hover:text-gray-900">
        ← กลับหน้าแรก
      </Link>
      <h1 className="mt-4 text-center text-3xl font-bold sm:text-4xl">เข้าสู่ระบบ {BRAND}</h1>
      <p className="mt-2 text-center text-gray-600">{BRANCH} · เลือกว่าคุณเป็นใคร</p>
      <ul className="mt-8 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {PORTALS.map((p) => (
          <li key={p.title}>
            <Link href={p.href} className={`flex h-full min-h-40 flex-col items-center rounded-3xl p-6 text-center ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl active:scale-95 ${p.tone}`}>
              <span className="text-5xl" aria-hidden>{p.emoji}</span>
              <span className="mt-3 text-xl font-bold">{p.title}</span>
              <span className="mt-1 text-sm text-gray-700">{p.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-center text-sm text-gray-500">
        ยังไม่ได้เป็นนักเรียน? <Link href="/trial" className="font-semibold text-gray-900 underline">ทดลองเรียนฟรี</Link>
      </p>
    </main>
  );
}
