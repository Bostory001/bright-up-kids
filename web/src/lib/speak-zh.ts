// อ่านออกเสียงจีนด้วยเสียงของเบราว์เซอร์ (ไม่ส่งข้อความออกนอกเครื่อง) — ใช้ร่วมกันทั้งคลังศัพท์และ Flashcard
// เลือกเสียงจีนกลางที่คุณภาพดีก่อน (Google 普通话 / Microsoft Xiaoxiao, Huihui) ไม่มี = เสียง zh-CN ตัวแรก ไม่มีเลย = ไม่ดัง

const PREFERRED = [/google.*(普通话|chinese|mandarin)/i, /xiaoxiao|yunxi|huihui|yaoyao|tingting|ting-ting/i];

function isMandarin(v: SpeechSynthesisVoice) {
  const l = v.lang.toLowerCase().replace("_", "-");
  return l.startsWith("zh-cn") || l.startsWith("cmn");
}

export function pickZhVoice(): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices().filter(isMandarin);
  for (const re of PREFERRED) {
    const hit = all.find((v) => re.test(v.name));
    if (hit) return hit;
  }
  return all[0];
}

export function speakZh(text: string, rate = 0.85) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/（.*?）/g, ""));
    u.lang = "zh-CN";
    u.rate = rate;
    const v = pickZhVoice();
    if (v) u.voice = v;
    s.speak(u);
  } catch { /* เครื่องไม่รองรับเสียงจีนก็แค่ไม่ดัง */ }
}
