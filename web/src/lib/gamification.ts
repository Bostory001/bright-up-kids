import type { Achievement, AvatarItem, PlayerProfile, Settings } from "./types";

// กติกาเกมทั้งหมดอยู่ไฟล์นี้ไฟล์เดียว (pure function) — ปรับสมดุลที่นี่
// เรียกจาก server เท่านั้นตอนคิดคะแนน (lib/server/play.ts) ฝั่ง client ใช้แค่แสดงผล

export const XP_PER_CORRECT = 10;
export const XP_PERFECT_BONUS = 20;
export const COINS_PER_EXERCISE = 5;

// ค่าเริ่มต้นของสถาบัน — เจ้าของแก้ได้ที่หน้า "ตั้งค่า" (เก็บใน collection settings)
// ลิมิตรายวัน: ถึงเพดานข้อใดข้อหนึ่งแล้วยังทำต่อได้ แต่ไม่นับ XP/เหรียญ/สถิติ
export const DEFAULT_SETTINGS: Settings = {
  id: "main",
  dailyLimitQuestions: 100,
  dailyLimitMinutes: 180,
  rewardBudgetBaht: 3000,
  royaltyPercent: 23, // ตรวจกับสัญญาแฟรนไชส์ก่อนใช้จริง
  profitTargetBaht: 100000, // เป้าที่เจ้าของตั้งไว้ แก้ได้ที่หน้าตั้งค่า
  require2fa: true,
};

export type Limits = Pick<Settings, "dailyLimitQuestions" | "dailyLimitMinutes">;

export function canApproveRedemption(spentThisMonthBaht: number, rewardCostBaht: number, budgetBaht: number): boolean {
  return spentThisMonthBaht + rewardCostBaht <= budgetBaht;
}

export function isDailyLimitReached(p: PlayerProfile, today: string, limits: Limits = DEFAULT_SETTINGS): boolean {
  if (p.lastPlayedDate !== today) return false;
  return p.todaySeconds >= limits.dailyLimitMinutes * 60 || p.todayQuestions >= limits.dailyLimitQuestions;
}

// เหรียญที่เด็ก 1 คนได้โดยประมาณต่อชุด (เหรียญประจำชุด + achievement เฉลี่ย) ใช้ในตัวช่วยคำนวณราคา
export const EST_COINS_PER_RUN = 7;

// เลเวล n ต้องใช้ XP สะสม 50 * (n-1)^2 → Lv2=50, Lv3=200, Lv4=450, Lv5=800
export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}

export function xpForLevel(level: number): number {
  return 50 * (level - 1) ** 2;
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, current: xp - floor, needed: next - floor, percent: ((xp - floor) / (next - floor)) * 100 };
}

export const POWER_TITLES = ["นักเรียนฝึกหัด", "นักสู้ตัวจิ๋ว", "ผู้กล้า", "อัศวิน", "จอมเวท", "ตำนาน"];

export function powerTitle(level: number): string {
  return POWER_TITLES[Math.min(Math.floor((level - 1) / 2), POWER_TITLES.length - 1)];
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_step", name: "ก้าวแรก", description: "ทำแบบฝึกหัดครบ 1 ชุด", emoji: "👣", coins: 5, check: (p) => p.exercisesDone >= 1 },
  { id: "perfect", name: "เต็มร้อย", description: "ตอบถูกทุกข้อใน 1 ชุด", emoji: "💯", coins: 10, check: (p) => p.perfectRuns >= 1 },
  { id: "perfect_5", name: "เทพเต็มร้อย", description: "ตอบถูกทุกข้อครบ 5 ชุด", emoji: "🏆", coins: 30, check: (p) => p.perfectRuns >= 5 },
  { id: "streak_3", name: "ขยัน 3 วันติด", description: "เข้ามาฝึก 3 วันติดกัน", emoji: "🔥", coins: 15, check: (p) => p.dayStreak >= 3 },
  { id: "streak_7", name: "ขยัน 7 วันติด", description: "เข้ามาฝึก 7 วันติดกัน", emoji: "🌟", coins: 40, check: (p) => p.dayStreak >= 7 },
  { id: "q_100", name: "ร้อยข้อ", description: "ตอบคำถามครบ 100 ข้อ", emoji: "📚", coins: 30, check: (p) => p.questionsAnswered >= 100 },
  { id: "level_5", name: "พลังระดับ 5", description: "เลเวลถึง 5", emoji: "⚡", coins: 25, check: (p) => levelFromXp(p.xp) >= 5 },
];

// รูปจริงวาดใน components/AvatarSvg.tsx ตาม id — เพิ่มไอเทมต้องเพิ่มทั้งสองที่
export const AVATAR_ITEMS: AvatarItem[] = [
  { id: "bg_sky", slot: "background", name: "ท้องฟ้า", emoji: "🌤️", unlock: {} },
  { id: "outfit_uniform", slot: "outfit", name: "ชุดนักเรียน", emoji: "👕", unlock: {} },
  { id: "hat_cap", slot: "hat", name: "หมวกแก๊ป", emoji: "🧢", unlock: { level: 2 } },
  { id: "pet_cat", slot: "pet", name: "แมวเหมียว", emoji: "🐱", unlock: { achievementId: "first_step" } },
  { id: "bg_space", slot: "background", name: "อวกาศ", emoji: "🌌", unlock: { level: 3 } },
  { id: "hat_crown", slot: "hat", name: "มงกุฎ", emoji: "👑", unlock: { achievementId: "perfect" } },
  { id: "outfit_hero", slot: "outfit", name: "ชุดฮีโร่", emoji: "🦸", unlock: { level: 4 } },
  { id: "hat_wizard", slot: "hat", name: "หมวกจอมเวท", emoji: "🧙", unlock: { achievementId: "q_100" } },
  { id: "outfit_knight", slot: "outfit", name: "เกราะอัศวิน", emoji: "🛡️", unlock: { level: 6 } },
  { id: "bg_castle", slot: "background", name: "ปราสาท", emoji: "🏰", unlock: { achievementId: "perfect_5" } },
  { id: "pet_dragon", slot: "pet", name: "มังกรน้อย", emoji: "🐲", unlock: { achievementId: "streak_7" } },
  // ของตัวละครบล็อก — unlock ว่าง = ทุกคนมีตั้งแต่แรก
  { id: "hair_short", slot: "hair", name: "ผมสั้น", emoji: "💇", unlock: {} },
  { id: "hair_bob", slot: "hair", name: "ผมบ๊อบ", emoji: "💇", unlock: {} },
  { id: "hair_pony", slot: "hair", name: "หางม้า", emoji: "💇", unlock: {} },
  { id: "hair_curly", slot: "hair", name: "ผมหยิก", emoji: "💇", unlock: {} },
  { id: "face_smile", slot: "face", name: "ยิ้มหวาน", emoji: "😊", unlock: {} },
  { id: "face_wink", slot: "face", name: "ขยิบตา", emoji: "😉", unlock: {} },
  { id: "hand_pencil", slot: "hand", name: "ดินสอยักษ์", emoji: "✏️", unlock: { level: 2 } },
  { id: "hat_headphone", slot: "hat", name: "หูฟัง", emoji: "🎧", unlock: { level: 3 } },
  { id: "back_bag", slot: "back", name: "เป้คู่ใจ", emoji: "🎒", unlock: { level: 3 } },
  { id: "pet_slime", slot: "pet", name: "สไลม์เขียว", emoji: "🟢", unlock: { level: 3 } },
  { id: "face_cool", slot: "face", name: "แว่นดำ", emoji: "😎", unlock: { level: 3 } },
  { id: "hand_icecream", slot: "hand", name: "ไอศกรีม", emoji: "🍦", unlock: { level: 4 } },
  { id: "hair_spiky", slot: "hair", name: "ผมตั้งพลังไฟ", emoji: "⚡", unlock: { level: 4 } },
  { id: "bg_beach", slot: "background", name: "ชายหาด", emoji: "🏖️", unlock: { level: 4 } },
  { id: "outfit_football", slot: "outfit", name: "ชุดนักบอล", emoji: "⚽", unlock: { level: 4 } },
  { id: "back_cape", slot: "back", name: "ผ้าคลุมฮีโร่", emoji: "🧣", unlock: { level: 4 } },
  { id: "pet_dog", slot: "pet", name: "หมาน้อย", emoji: "🐶", unlock: { level: 5 } },
  { id: "hand_sword", slot: "hand", name: "ดาบอัศวิน", emoji: "🗡️", unlock: { level: 5 } },
  { id: "outfit_dino", slot: "outfit", name: "ชุดไดโนเสาร์", emoji: "🦖", unlock: { level: 5 } },
  { id: "bg_candy", slot: "background", name: "เมืองขนมหวาน", emoji: "🍭", unlock: { level: 5 } },
  { id: "hat_bunny", slot: "hat", name: "หูกระต่าย", emoji: "🐰", unlock: { level: 5 } },
  { id: "face_star", slot: "face", name: "ตาดาว", emoji: "🤩", unlock: { level: 6 } },
  { id: "outfit_space", slot: "outfit", name: "ชุดนักบินอวกาศ", emoji: "🧑‍🚀", unlock: { level: 7 } },
  { id: "hat_astronaut", slot: "hat", name: "หมวกอวกาศ", emoji: "🪐", unlock: { level: 7 } },
  { id: "bg_city", slot: "background", name: "เมืองกลางคืน", emoji: "🌃", unlock: { level: 7 } },
  { id: "back_jet", slot: "back", name: "เจ็ตแพ็ก", emoji: "🚀", unlock: { level: 8 } },
  { id: "pet_robot", slot: "pet", name: "หุ่นยนต์จิ๋ว", emoji: "🤖", unlock: { level: 8 } },
  { id: "outfit_ninja", slot: "outfit", name: "ชุดนินจา", emoji: "🥷", unlock: { level: 9 } },
  { id: "hair_rainbow", slot: "hair", name: "ผมสายรุ้ง", emoji: "🌈", unlock: { level: 9 } },
  { id: "face_robot", slot: "face", name: "หน้าหุ่นยนต์", emoji: "🤖", unlock: { level: 10 } },
  { id: "hand_balloon", slot: "hand", name: "ลูกโป่ง", emoji: "🎈", unlock: { achievementId: "streak_3" } },
  { id: "hat_flower", slot: "hat", name: "มงกุฎดอกไม้", emoji: "🌸", unlock: { achievementId: "streak_3" } },
  { id: "face_cat", slot: "face", name: "หน้าแมว", emoji: "😺", unlock: { achievementId: "streak_3" } },
  { id: "hand_book", slot: "hand", name: "หนังสือวิเศษ", emoji: "📗", unlock: { achievementId: "q_100" } },
  { id: "hand_wand", slot: "hand", name: "คทาดาว", emoji: "🪄", unlock: { achievementId: "level_5" } },
  { id: "outfit_chef", slot: "outfit", name: "ชุดเชฟ", emoji: "🧑‍🍳", unlock: { achievementId: "q_100" } },
  { id: "back_wings", slot: "back", name: "ปีกนางฟ้า", emoji: "🪽", unlock: { achievementId: "perfect_5" } },
  { id: "back_dragon", slot: "back", name: "ปีกมังกร", emoji: "🐉", unlock: { achievementId: "streak_7" } },
];

/** ของที่ไม่มีเงื่อนไขปลดล็อก ทุกคนใส่ได้เลย (โปรไฟล์เก่าไม่ต้องแก้ข้อมูล) */
export function ownsItem(profile: Pick<PlayerProfile, "ownedItemIds">, item: AvatarItem): boolean {
  return Object.keys(item.unlock).length === 0 || profile.ownedItemIds.includes(item.id);
}

export function newProfile(studentId: string): PlayerProfile {
  return {
    id: studentId,
    xp: 0,
    coins: 0,
    questionsAnswered: 0,
    exercisesDone: 0,
    perfectRuns: 0,
    dayStreak: 0,
    todayQuestions: 0,
    todaySeconds: 0,
    achievementIds: [],
    ownedItemIds: ["bg_sky", "outfit_uniform"],
    equipped: { background: "bg_sky", outfit: "outfit_uniform" },
  };
}

function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export interface RunResult {
  profile: PlayerProfile;
  counted: boolean; // false = เกินลิมิตรายวัน รอบนี้ไม่นับ
  xpEarned: number;
  coinsEarned: number;
  leveledUp: boolean;
  newAchievementIds: string[];
  newItemIds: string[];
}

// คิดผลหลังทำแบบฝึกหัดจบ 1 ชุด: XP, เหรียญ, streak, achievement ใหม่, ไอเทมที่ปลดล็อก
export function applyRun(
  prev: PlayerProfile,
  correct: number,
  total: number,
  durationSec: number,
  today: string,
  limits: Limits = DEFAULT_SETTINGS,
): RunResult {
  const sameDay = prev.lastPlayedDate === today;
  const todayQuestions = (sameDay ? prev.todayQuestions : 0) + total;
  const todaySeconds = (sameDay ? prev.todaySeconds : 0) + durationSec;

  if (isDailyLimitReached(prev, today, limits)) {
    return {
      profile: { ...prev, todayQuestions, todaySeconds },
      counted: false,
      xpEarned: 0,
      coinsEarned: 0,
      leveledUp: false,
      newAchievementIds: [],
      newItemIds: [],
    };
  }

  const perfect = total > 0 && correct === total;
  const xpEarned = correct * XP_PER_CORRECT + (perfect ? XP_PERFECT_BONUS : 0);

  let dayStreak = prev.dayStreak;
  if (!sameDay) {
    dayStreak = prev.lastPlayedDate && dayDiff(prev.lastPlayedDate, today) === 1 ? prev.dayStreak + 1 : 1;
  }

  const profile: PlayerProfile = {
    ...prev,
    xp: prev.xp + xpEarned,
    questionsAnswered: prev.questionsAnswered + total,
    exercisesDone: prev.exercisesDone + 1,
    perfectRuns: prev.perfectRuns + (perfect ? 1 : 0),
    dayStreak,
    lastPlayedDate: today,
    todayQuestions,
    todaySeconds,
  };

  const newAchievements = ACHIEVEMENTS.filter((a) => !prev.achievementIds.includes(a.id) && a.check(profile));
  profile.achievementIds = [...prev.achievementIds, ...newAchievements.map((a) => a.id)];

  const coinsEarned = COINS_PER_EXERCISE + newAchievements.reduce((sum, a) => sum + a.coins, 0);
  profile.coins = prev.coins + coinsEarned;

  const level = levelFromXp(profile.xp);
  const newItems = AVATAR_ITEMS.filter(
    (item) =>
      !ownsItem(prev, item) &&
      (item.unlock.level === undefined || level >= item.unlock.level) &&
      (item.unlock.achievementId === undefined || profile.achievementIds.includes(item.unlock.achievementId)),
  );
  profile.ownedItemIds = [...prev.ownedItemIds, ...newItems.map((i) => i.id)];

  return {
    profile,
    counted: true,
    xpEarned,
    coinsEarned,
    leveledUp: level > levelFromXp(prev.xp),
    newAchievementIds: newAchievements.map((a) => a.id),
    newItemIds: newItems.map((i) => i.id),
  };
}
