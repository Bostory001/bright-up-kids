"use client";

import { useState } from "react";
import { AvatarSvg } from "@/components/AvatarSvg";
import type { AvatarSlot, PlayerProfile } from "@/lib/types";

export type WardrobeItem = { id: string; slot: AvatarSlot; name: string; emoji: string; owned: boolean; how?: string };

const SLOTS: [AvatarSlot, string][] = [["hair", "💇 ผม"], ["face", "😄 หน้า"], ["hat", "🧢 หมวก"], ["outfit", "👕 ชุด"], ["back", "🎒 หลัง"], ["hand", "✏️ ของถือ"], ["pet", "🐱 เพื่อน"], ["background", "🏞️ ฉาก"]];

/** ห้องแต่งตัว: ของที่ยังล็อกกดลองใส่ดูได้ แต่ไม่บันทึก */
export function Wardrobe({ equipped, items, busy, onEquip }: { equipped: PlayerProfile["equipped"]; items: WardrobeItem[]; busy: boolean; onEquip: (slot: AvatarSlot, id: string | null) => void }) {
  const [slot, setSlot] = useState<AvatarSlot>("hair");
  const [trying, setTrying] = useState<WardrobeItem | null>(null);
  const look = trying ? { ...equipped, [trying.slot]: trying.id } : equipped;
  return (
    <section className="grid gap-4 md:grid-cols-[320px_1fr]" aria-label="แต่งตัว">
      <div className="grid content-start justify-items-center gap-3">
        <AvatarSvg equipped={look} size={300} alive />
        <p role="status" className="min-h-12 text-center font-bold text-gray-700">
          {trying ? <>🔒 ลองใส่ {trying.name}<span className="block text-sm font-normal">ปลดล็อก: {trying.how}</span></> : `มีแล้ว ${items.filter((i) => i.owned).length} จาก ${items.length} ชิ้น`}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="เลือกส่วนที่จะแต่ง">
          {SLOTS.map(([key, label]) => (
            <button key={key} aria-pressed={slot === key} onClick={() => { setSlot(key); setTrying(null); }} className={"min-h-12 rounded-2xl px-4 font-bold " + (slot === key ? "bg-amber-400 text-gray-950" : "bg-white text-gray-700")}>{label}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.filter((i) => i.slot === slot).map((item) => {
            const on = equipped[slot] === item.id;
            return (
              <button key={item.id} disabled={busy} aria-pressed={on} onClick={() => { if (item.owned) { setTrying(null); onEquip(slot, on ? null : item.id); } else setTrying(item); }} className={"relative rounded-2xl p-2 text-center shadow-sm active:scale-95 " + (on ? "bg-amber-200 ring-4 ring-amber-400" : trying?.id === item.id ? "bg-sky-100 ring-4 ring-sky-300" : "bg-white")}>
                <span className={"flex justify-center" + (item.owned ? "" : " opacity-55")}><AvatarSvg equipped={{ ...equipped, [slot]: item.id }} size={110} /></span>
                {!item.owned && <span aria-hidden className="absolute top-3 right-3 rounded-full bg-white px-1.5 text-xl shadow">🔒</span>}
                <b className="mt-1 block text-sm">{item.name}</b>
                <span className="block text-xs text-gray-600">{on ? "ใส่อยู่" : item.owned ? "กดเพื่อใส่" : item.how}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
