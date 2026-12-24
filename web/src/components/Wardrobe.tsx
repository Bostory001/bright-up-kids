"use client";

import { useState } from "react";
import { AvatarPic, AvatarStage } from "@/components/Avatar3D";
import { rarity } from "@/lib/gamification";
import type { AvatarItem, AvatarSlot, EquipSlot, PlayerProfile } from "@/lib/types";

export type WardrobeItem = Pick<AvatarItem, "id" | "slot" | "name" | "emoji" | "unlock"> & { owned: boolean; how?: string };

type Tab = Exclude<AvatarSlot, "fx">;
const TABS: [Tab, string][] = [["aura", "🌟 ออร่า"], ["outfit", "👕 ชุด"], ["back", "🪽 หลัง"], ["hand", "🗡️ ของถือ"], ["hat", "👑 หัว"], ["hair", "💇 ผม"], ["face", "😄 หน้า"], ["pet", "🐲 เพื่อน"], ["background", "🏞️ ฉาก"]];
const FX: Partial<Record<Tab, EquipSlot>> = { hat: "fx_hat", back: "fx_back", hand: "fx_hand" };
const VIEW = { aura: "outfit", outfit: "outfit", back: "back", hand: "hand", hat: "head", hair: "head", face: "face", pet: "pet", background: "scene" } as const;
const RARITY = ["ทั่วไป", "หายาก", "มหากาพย์", "ตำนาน"];

/** ห้องแต่งตัว: ของที่ยังล็อกกดลองใส่ดูได้ แต่ไม่บันทึก */
export function Wardrobe({ equipped, items, busy, onEquip }: { equipped: PlayerProfile["equipped"]; items: WardrobeItem[]; busy: boolean; onEquip: (slot: EquipSlot, id: string | null) => void }) {
  const [tab, setTab] = useState<Tab>("aura");
  const [trying, setTrying] = useState<{ slot: EquipSlot; item: WardrobeItem } | null>(null);
  const look = trying ? { ...equipped, [trying.slot]: trying.item.id } : equipped;
  const fxSlot = FX[tab];
  const pick = (slot: EquipSlot, item: WardrobeItem) => {
    if (!item.owned) return setTrying({ slot, item });
    setTrying(null);
    onEquip(slot, equipped[slot] === item.id ? null : item.id);
  };
  const card = (slot: EquipSlot, item: WardrobeItem) => {
    const on = equipped[slot] === item.id, test = trying?.slot === slot && trying.item.id === item.id;
    const own = item.slot === "fx" ? { fx_hand: item.id } : { [slot]: item.id, ...(slot === "aura" ? { background: "bg_space" } : {}) };
    return (
      <button key={item.id} data-rarity={rarity(item)} disabled={busy} aria-pressed={on} onClick={() => pick(slot, item)} className={"buk-item relative overflow-hidden rounded-2xl p-2 text-center active:scale-95 " + (on ? "outline-4 outline-amber-400" : test ? "outline-4 outline-sky-400" : "")}>
        <span className={"flex justify-center" + (item.owned ? "" : " opacity-75")}><AvatarPic equipped={own} view={item.slot === "fx" ? "gem" : VIEW[tab]} size={item.slot === "fx" ? 76 : 116} label={item.name} /></span>
        {!item.owned && <span aria-hidden className="absolute top-2 right-2 rounded-full bg-white px-1.5 text-lg shadow">🔒</span>}
        <b className="mt-1 block text-sm text-gray-950">{item.name}</b>
        <span className="block text-xs text-gray-800">{on ? "✅ ใส่อยู่" : item.owned ? RARITY[rarity(item)] : item.how}</span>
      </button>
    );
  };
  return (
    <section className="grid gap-4 md:grid-cols-[340px_1fr]" aria-label="แต่งตัว">
      {/* top = ความสูงหัวเว็บที่ลอยอยู่ในหน้า /play */}
      <div className="sticky top-34 z-[5] self-start">
        <AvatarStage equipped={look} back={tab === "back"} className="h-[36vh] min-h-60 w-full shadow-lg md:h-[min(470px,70vh)]" />
        <p role="status" className="pointer-events-none absolute inset-x-2 bottom-2 rounded-2xl bg-white/85 px-2 py-1 text-center text-sm font-bold text-gray-800">
          {trying ? <>🔒 ลองใส่ {trying.item.name} · ปลดล็อก: {trying.item.how}</> : <>มีแล้ว {items.filter((i) => i.owned).length}/{items.length} ชิ้น · ลากหมุน แตะกระโดด</>}
        </p>
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap" role="group" aria-label="เลือกส่วนที่จะแต่ง">
          {TABS.map(([key, label]) => (
            <button key={key} aria-pressed={tab === key} onClick={() => { setTab(key); setTrying(null); }} className={"min-h-16 shrink-0 rounded-2xl px-4 font-bold " + (tab === key ? "bg-amber-400 text-gray-950" : "bg-white text-gray-700")}>{label}</button>
          ))}
        </div>
        {fxSlot && (
          <div className="grid gap-2 rounded-3xl bg-indigo-950 p-3 text-white">
            <b>💎 ฝังพลังลงชิ้นนี้</b>
            {look[tab] ? <div className="grid grid-cols-3 gap-2 lg:grid-cols-4">{items.filter((i) => i.slot === "fx").map((i) => card(fxSlot, i))}</div> : <p className="text-sm">เลือกของด้านล่างมาใส่ก่อน แล้วค่อยฝังพลังให้มัน</p>}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{items.filter((i) => i.slot === tab).map((i) => card(tab, i))}</div>
      </div>
    </section>
  );
}
