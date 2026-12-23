# โฆษณา Bright Up Kids 50 วิ (3D โค้ดล้วน)

ไฟล์ที่ใช้โพสต์: `../ad-bright-50s-1080x1920.mp4` · แนวจากโพสต์ Threads ของ @g1_ai_teacher (มาสคอตพาเที่ยวจากเว็บจริง)

- **แกนเรื่อง:** โจทย์ "52 − 7 = ?" ตอนกลางคืน → พระอาทิตย์จากโลโก้มาช่วย → "= 45" ตอนเช้า (โจทย์เดียวกับในหน้าจอจริง `kid-correct.jpg`)
- **แก้ข้อความ / จังหวะ / เสียงเอฟเฟกต์:** ตาราง `CAP` กับ `SFX` ใน `src/build.mjs` · เบอร์โทร/ปุ่มท้ายคลิปอยู่ใน `index.html` ที่ build สร้าง ให้แก้ใน `build.mjs`
- **แก้ภาพ 3D:** `src/scene.js` (ฉาก) · `src/kit.js` (มาสคอต เมฆ ตัวหนังสือ จอมือถือ)
- **ที่มาของคำโฆษณา:** `web/src/app/page.tsx` · ภาพหน้าจอเป็นข้อมูลตัวอย่าง ไม่มีเด็กจริง · หน้าร้าน = รูปถ่ายจริงของเจ้าของ

```bash
npm i --no-save three@0.180.0 esbuild hyperframes@0.9.31
python src/make-bgm.py      # เพลง (ใช้ไฟล์ใน hf-lesson3/assets/bgm)
node src/build.mjs .
npx hyperframes render . --browser-gpu --fps 30 --crf 19
```

`hyperframes check` จะฟ้อง error 3 ข้อเรื่อง `Math.random` / `performance.now` / `requestAnimationFrame` — มาจากข้างในไลบรารี three.js ไม่ใช่โค้ดฉาก (ฉากใช้เวลา t อย่างเดียว)
