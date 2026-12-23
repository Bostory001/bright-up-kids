import "server-only";
import type { M1Subject, M1TopicKey } from "../m1";

// ข้อสอบเข้า ม.1 (เฉลยอยู่ฝั่ง server เท่านั้น)
// mock = โจทย์แต่งเองทั้งหมด อิงแค่ "หัวข้อที่ออก" ของ O-NET ป.6 · onet/school = เก็บเฉพาะเลขเฉลย+หัวข้อ ไม่คัดลอกโจทย์ เด็กเปิด PDF ที่เว็บต้นทาง

export type M1Kind = "choice" | "number" | "yn3";
export interface M1Item {
  kind: M1Kind;
  /** เลขข้อใน PDF (ไม่ใส่ = ลำดับในชุด) */
  no?: number;
  topic: M1TopicKey;
  /** choice = เลขตัวเลือก 1-4 · number = จำนวน · yn3 = Y/N สามตัว เช่น "YNY" */
  answer: string;
  prompt?: string;
  passage?: string;
  choices?: string[];
  statements?: string[];
  explain?: string;
}
export interface M1Exam {
  id: string;
  subject: M1Subject;
  type: "mock" | "onet" | "school";
  title: string;
  note?: string;
  pdf?: string;
  /** ไฟล์เฉลยแยก ส่งให้เด็กหลังส่งคำตอบแล้วเท่านั้น */
  solution?: string;
  items: M1Item[];
}

// c = ปรนัย (answer นับจาก 1) · n = เติมตัวเลข · yn = ใช่/ไม่ใช่ 3 ข้อย่อย
const c = (topic: M1TopicKey, prompt: string, choices: [string, string, string, string], answer: 1 | 2 | 3 | 4, explain: string, passage?: string): M1Item => ({ kind: "choice", topic, prompt, choices, answer: String(answer), explain, passage });
const n = (topic: M1TopicKey, prompt: string, answer: number, explain: string): M1Item => ({ kind: "number", topic, prompt, answer: String(answer), explain });
const yn = (topic: M1TopicKey, prompt: string, statements: [string, string, string], answer: string, explain: string): M1Item => ({ kind: "yn3", topic, prompt, statements, answer, explain });

const MATH: M1Item[] = [
  c("math-number", "ร้านขนมทำคุกกี้ 1,250 ชิ้น บรรจุกล่องละ 24 ชิ้นให้ได้กล่องเต็มมากที่สุด จะเหลือคุกกี้กี่ชิ้น", ["2 ชิ้น", "4 ชิ้น", "12 ชิ้น", "26 ชิ้น"], 1, "24 × 52 = 1,248 → เหลือ 1,250 − 1,248 = 2 ชิ้น"),
  c("math-number", "3.6 × 0.25 + 1.4 มีค่าเท่าใด", ["10.4", "2.3", "1.49", "5.94"], 2, "คูณก่อน 3.6 × 0.25 = 0.9 แล้ว 0.9 + 1.4 = 2.3"),
  c("math-fraction", "เศษส่วนในข้อใดมีค่ามากที่สุด", ["5/8", "7/12", "2/3", "3/5"], 3, "ทำส่วนเป็น 120: 75/120, 70/120, 80/120, 72/120 → 2/3 มากที่สุด"),
  c("math-fraction", "เชือกยาว 4½ เมตร ตัดไปใช้ 2/3 เมตร จะเหลือเชือกกี่เมตร", ["1½ เมตร", "3 เมตร", "3½ เมตร", "3⅚ เมตร"], 4, "4½ − 2/3 = 27/6 − 4/6 = 23/6 = 3⅚ เมตร (ตัด 2/3 เมตร ไม่ใช่ 2/3 ของเชือก)"),
  c("math-ratio", "ผสมน้ำหวานกับน้ำเปล่าในอัตราส่วน 2 : 5 ถ้าใช้น้ำหวาน 300 มิลลิลิตร จะได้เครื่องดื่มทั้งหมดกี่มิลลิลิตร", ["750", "900", "1,500", "1,050"], 4, "1 ส่วน = 150 มล. ทั้งหมด 7 ส่วน = 7 × 150 = 1,050 มล."),
  c("math-pattern", "แบบรูป 3, 5, 9, 17, 33, … จำนวนถัดไปคือข้อใด", ["49", "65", "66", "57"], 2, "ผลต่างคือ 2, 4, 8, 16 → ต่อไป 32 จะได้ 33 + 32 = 65"),
  c("math-pattern", "เรียงไม้ขีดเป็นรูปต่อกัน รูปที่ 1, 2, 3 ใช้ไม้ขีด 4, 7, 10 ก้าน ตามลำดับ รูปที่ 12 ใช้กี่ก้าน", ["36", "40", "37", "48"], 3, "เพิ่มทีละ 3 → 4 + 11 × 3 = 37 ก้าน"),
  c("math-measure", "โรงภาพยนตร์เริ่มฉายโฆษณาเวลา 13:45 น. นาน 15 นาที แล้วฉายภาพยนตร์ยาว 1 ชั่วโมง 50 นาทีต่อทันที ภาพยนตร์จบเวลาใด", ["15:35 น.", "15:40 น.", "15:50 น.", "16:00 น."], 3, "13:45 + 15 นาที = 14:00 น. แล้วบวก 1 ชม. 50 นาที = 15:50 น."),
  c("math-measure", "ข้าวสาร 5 กิโลกรัม แบ่งใส่ถุง ถุงละ 350 กรัม จะได้ถุงที่เต็มมากที่สุดกี่ถุง", ["14 ถุง", "15 ถุง", "13 ถุง", "12 ถุง"], 1, "5,000 ÷ 350 = 14 เศษ 100 กรัม → ได้เต็ม 14 ถุง"),
  c("math-geometry", "ตู้ปลาฐานกว้าง 25 ซม. ยาว 40 ซม. ใส่น้ำสูง 18 ซม. มีน้ำในตู้กี่ลิตร", ["30 ลิตร", "1.8 ลิตร", "180 ลิตร", "18 ลิตร"], 4, "25 × 40 × 18 = 18,000 ลบ.ซม. และ 1,000 ลบ.ซม. = 1 ลิตร → 18 ลิตร"),
  c("math-geometry", "สนามเป็นรูปสี่เหลี่ยมผืนผ้ากว้าง 14 เมตร ยาว 20 เมตร มีครึ่งวงกลมต่อออกไปทางด้านกว้างหนึ่งด้าน โดยด้านกว้างเป็นเส้นผ่านศูนย์กลาง เส้นรอบรูปของสนามยาวกี่เมตร (π = 22/7)", ["90", "76", "98", "68"], 2, "ขอบนอก = 20 + 20 + 14 + ครึ่งวงกลม (½ × 22/7 × 14 = 22) = 76 เมตร ไม่นับเส้นที่อยู่ด้านใน"),
  c("math-geometry", "สี่เหลี่ยมขนมเปียกปูนที่ไม่มีมุมฉาก มีเส้นทแยงมุมเป็นอย่างไร", ["ยาวเท่ากันและตั้งฉากกัน", "ยาวเท่ากันแต่ไม่ตั้งฉากกัน", "ยาวไม่เท่ากันแต่ตั้งฉากกัน", "ยาวไม่เท่ากันและไม่ตั้งฉากกัน"], 3, "ขนมเปียกปูนเส้นทแยงมุมตัดกันเป็นมุมฉากเสมอ แต่ยาวเท่ากันเฉพาะเมื่อเป็นจัตุรัส"),
  c("math-data", "วันศุกร์มีการยืมหนังสือคิดเป็นร้อยละเท่าไรของทั้งสัปดาห์", ["90", "30", "25", "20"], 2, "รวมทั้งหมด 45 + 60 + 30 + 75 + 90 = 300 เล่ม → 90/300 × 100 = 30%", "จำนวนหนังสือที่ยืมใน 1 สัปดาห์\nจันทร์ 45 เล่ม · อังคาร 60 เล่ม · พุธ 30 เล่ม · พฤหัสบดี 75 เล่ม · ศุกร์ 90 เล่ม"),
  n("math-number", "ซื้อสมุด 4 เล่ม เล่มละ 18.50 บาท และปากกา 3 ด้าม ด้ามละ 12 บาท จ่ายธนบัตร 200 บาท ได้เงินทอนกี่บาท", 90, "74 + 36 = 110 → 200 − 110 = 90 บาท"),
  n("math-ratio", "พ่อค้าซื้อกระเป๋ามา 400 บาท ติดราคาขายให้ได้กำไร 50% แล้วลดราคาให้ลูกค้า 20% จากราคาที่ติดไว้ พ่อค้าได้กำไรกี่บาท", 80, "ติดราคา 600 บาท ลด 20% = 120 → ขาย 480 กำไร 480 − 400 = 80 บาท"),
  n("math-geometry", "รูปสามเหลี่ยมมีพื้นที่ 180 ตารางเซนติเมตร ฐานยาว 24 เซนติเมตร สูงกี่เซนติเมตร", 15, "½ × 24 × สูง = 180 → สูง = 180 ÷ 12 = 15 ซม."),
  n("math-data", "สำรวจกีฬาที่ชอบของนักเรียน 240 คน (เลือกได้คนละ 1 อย่าง) ชอบฟุตบอล 35% แบดมินตัน 25% ว่ายน้ำ 15% ที่เหลือชอบวิ่ง มีนักเรียนที่ชอบวิ่งกี่คน", 60, "ที่เหลือ 100 − 35 − 25 − 15 = 25% → 25/100 × 240 = 60 คน"),
];

const SCIENCE: M1Item[] = [
  c("sci-life", "ต้นโกงกางมีรากค้ำจุนแตกออกรอบลำต้น ลักษณะนี้ช่วยให้อยู่รอดในป่าชายเลนอย่างไร", ["ล่อแมลงมาผสมเกสร", "พยุงลำต้นให้ตั้งอยู่ในดินเลนอ่อน", "เก็บน้ำจืดไว้ใช้ตลอดปี", "สร้างอาหารแทนใบทั้งหมด"], 2, "ดินเลนอ่อนนุ่มและมีน้ำขึ้นลง รากค้ำจุนช่วยไม่ให้ต้นล้ม"),
  c("sci-body", "สารอาหารส่วนใหญ่ถูกดูดซึมเข้าสู่กระแสเลือดที่อวัยวะใด", ["กระเพาะอาหาร", "หลอดอาหาร", "ลำไส้เล็ก", "ลำไส้ใหญ่"], 3, "ผนังลำไส้เล็กมีส่วนยื่นเล็ก ๆ จำนวนมาก ช่วยเพิ่มพื้นที่ดูดซึม"),
  c("sci-life", "สัตว์ชนิดหนึ่งมีกระดูกสันหลัง หายใจด้วยปอด ผิวหนังมีเกล็ดแห้ง และวางไข่บนบก สัตว์นี้อยู่กลุ่มเดียวกับสัตว์ใด", ["กบ", "จระเข้", "ปลาทู", "ค้างคาว"], 2, "เป็นลักษณะของสัตว์เลื้อยคลาน เช่น จระเข้ เต่า งู"),
  c("sci-matter", "ควรเลือกวัสดุใดทำด้ามจับกระทะ เพราะเหตุใด", ["ทองแดง เพราะนำความร้อนได้ดี", "อะลูมิเนียม เพราะมีน้ำหนักเบา", "เหล็ก เพราะแข็งแรง", "ไม้ เพราะนำความร้อนได้ไม่ดี"], 4, "ด้ามจับต้องไม่ร้อนเร็ว จึงใช้วัสดุที่นำความร้อนได้ไม่ดี"),
  c("sci-matter", "ข้อใดเป็นการเปลี่ยนแปลงทางเคมี", ["น้ำแข็งละลาย", "น้ำตาลละลายในน้ำ", "ตะปูเหล็กเป็นสนิม", "ลูกเหม็นมีขนาดเล็กลง"], 3, "สนิมเป็นสารใหม่ที่ต่างจากเหล็ก ส่วนข้ออื่นยังเป็นสารเดิม"),
  c("sci-matter", "เกลือป่นปนกับทราย วิธีใดแยกได้ทั้งเกลือและทรายกลับคืนมา", ["ละลายน้ำ กรอง แล้วนำน้ำที่กรองได้ไประเหยแห้ง", "ใช้แม่เหล็กดูด", "ตั้งทิ้งไว้กลางแดด", "ละลายน้ำแล้วเททิ้ง"], 1, "เกลือละลายน้ำแต่ทรายไม่ละลาย กรองได้ทราย แล้วระเหยน้ำออกได้เกลือ"),
  c("sci-force", "นำก้อนหินจากโลกไปวางบนดวงจันทร์ซึ่งมีแรงโน้มถ่วงน้อยกว่าโลก ข้อใดถูกต้อง", ["มวลลดลง น้ำหนักเท่าเดิม", "มวลเท่าเดิม น้ำหนักลดลง", "มวลและน้ำหนักลดลงทั้งคู่", "มวลและน้ำหนักเท่าเดิมทั้งคู่"], 2, "มวลคือปริมาณเนื้อสาร ไม่เปลี่ยน ส่วนน้ำหนักขึ้นกับแรงโน้มถ่วง"),
  c("sci-force", "ออกแรงดึงกล่องไปทางขวา 20 นิวตัน และทางซ้าย 12 นิวตันพร้อมกัน แรงลัพธ์เป็นเท่าใด", ["32 นิวตัน ไปทางขวา", "32 นิวตัน ไปทางซ้าย", "8 นิวตัน ไปทางซ้าย", "8 นิวตัน ไปทางขวา"], 4, "แรงสวนทางกันให้ลบกัน 20 − 12 = 8 และไปทางแรงที่มากกว่า"),
  c("sci-force", "ต้องการลากกล่องหนักให้ง่ายขึ้น ควรทำอย่างไร", ["ติดล้อเลื่อนใต้กล่อง", "ปูผ้าหยาบใต้กล่อง", "วางของเพิ่มบนกล่อง", "ทำพื้นให้ขรุขระ"], 1, "ล้อช่วยลดแรงเสียดทาน ส่วนข้ออื่นทำให้เสียดทานเพิ่ม"),
  c("sci-energy", "ดีดสายกีตาร์เส้นเดิมให้แรงขึ้น โดยไม่ปรับสาย เสียงจะเปลี่ยนอย่างไร", ["เสียงสูงขึ้น ความดังเท่าเดิม", "เสียงดังขึ้น ระดับสูงต่ำเท่าเดิม", "เสียงต่ำลงและค่อยลง", "ไม่เปลี่ยนแปลงเลย"], 2, "ดีดแรง สายสั่นกว้างขึ้น เสียงจึงดังขึ้น แต่ความถี่การสั่นเท่าเดิม"),
  c("sci-energy", "หลอดไฟ 3 ดวงต่อแบบขนานและสว่างทุกดวง ถ้าหลอดหนึ่งไส้ขาด จะเกิดอะไรขึ้น", ["ดับทั้งสามดวง", "ดับสองดวง", "อีกสองดวงยังสว่าง", "ทั้งสามดวงยังสว่าง"], 3, "วงจรขนานมีทางเดินไฟฟ้าแยกกัน ดวงที่เหลือจึงยังครบวงจร"),
  c("sci-space", "คืนขึ้น 15 ค่ำ เราเห็นดวงจันทร์เต็มดวงเพราะเหตุใด", ["ด้านที่ได้รับแสงอาทิตย์หันมาทางโลกเต็มที่", "ดวงจันทร์เข้าไปอยู่ในเงาของโลก", "ดวงจันทร์สร้างแสงเองได้มากที่สุด", "โลกหยุดหมุนชั่วคราว"], 1, "ดวงจันทร์สะท้อนแสงอาทิตย์ คืนเพ็ญเราเห็นด้านสว่างทั้งหมด"),
  c("sci-space", "คนเดินเรือสมัยก่อนใช้ดาวเหนือบอกทิศได้เพราะเหตุใด", ["เป็นดาวที่สว่างที่สุดบนฟ้า", "ขึ้นทางทิศตะวันออกทุกคืน", "อยู่ใกล้โลกมากที่สุด", "ปรากฏเกือบอยู่กับที่ทางทิศเหนือ"], 4, "ดาวเหนืออยู่ใกล้แนวแกนหมุนของโลก จึงดูเหมือนไม่เคลื่อนที่"),
  c("sci-earth", "หินชนิดใดเกิดจากตะกอนทับถมและอัดตัวกันแน่น", ["หินแกรนิต", "หินทราย", "หินบะซอลต์", "หินอ่อน"], 2, "แกรนิตและบะซอลต์เป็นหินอัคนี หินอ่อนเป็นหินแปร"),
  c("sci-earth", "พบซากดึกดำบรรพ์ของหอยทะเลบนภูเขาแห่งหนึ่ง สรุปได้อย่างไร", ["หอยทะเลเคยเดินขึ้นภูเขา", "บริเวณนี้ไม่เคยมีสิ่งมีชีวิตอื่น", "บริเวณนี้เคยอยู่ใต้ทะเลมาก่อน", "ภูเขานี้เกิดจากภูเขาไฟ"], 3, "ซากดึกดำบรรพ์บอกสภาพแวดล้อมในอดีต พื้นทะเลถูกยกตัวขึ้นเป็นภูเขาได้"),
  c("sci-earth", "เวลากลางวันริมชายหาดมักมีลมพัดจากทะเลเข้าหาฝั่ง เพราะเหตุใด", ["พื้นดินร้อนเร็วกว่าน้ำ อากาศเหนือพื้นดินจึงลอยสูงขึ้น", "น้ำทะเลร้อนเร็วกว่าพื้นดิน", "ดวงจันทร์ดึงดูดอากาศเข้าหาฝั่ง", "คลื่นพัดอากาศเข้าหาฝั่ง"], 1, "อากาศเหนือพื้นดินร้อนลอยขึ้น อากาศเย็นกว่าจากทะเลจึงพัดเข้ามาแทน เรียกว่าลมทะเล"),
  c("sci-tech", "หุ่นยนต์เริ่มที่จุด 0 บนเส้นตรง แล้วทำคำสั่ง “วนซ้ำ 4 รอบ: เดินหน้า 3 ก้าว แล้วถอยหลัง 1 ก้าว” เมื่อจบ หุ่นยนต์อยู่ห่างจากจุดเริ่มกี่ก้าว", ["12 ก้าว", "8 ก้าว", "2 ก้าว", "16 ก้าว"], 2, "1 รอบได้ 3 − 1 = 2 ก้าว ทำ 4 รอบ = 8 ก้าว"),
  c("sci-tech", "มีข้อความบอกว่าได้รางวัลใหญ่ ให้กดลิงก์แล้วกรอกรหัสผ่าน ควรทำอย่างไร", ["รีบกดก่อนหมดเวลา", "ส่งต่อให้เพื่อนช่วยลอง", "กรอกรหัสผ่านของพี่แทน", "ไม่กดลิงก์ และบอกผู้ปกครองหรือครู"], 4, "เป็นวิธีหลอกเอาข้อมูล ห้ามให้รหัสผ่านกับใคร"),
  yn("sci-body", "ข้อความเกี่ยวกับการสังเคราะห์ด้วยแสงต่อไปนี้ ใช่หรือไม่ใช่", ["พืชใช้แก๊สคาร์บอนไดออกไซด์", "ได้น้ำตาลและแก๊สออกซิเจน", "เกิดขึ้นได้แม้อยู่ในที่มืดสนิท"], "YYN", "ต้องมีแสง น้ำ คาร์บอนไดออกไซด์ และคลอโรฟิลล์ ในที่มืดสนิทจึงไม่เกิด"),
  yn("sci-matter", "วัตถุต่อไปนี้นำไฟฟ้าได้ ใช่หรือไม่ใช่", ["ช้อนสแตนเลส", "ยางลบ", "ไส้ดินสอ"], "YNY", "โลหะนำไฟฟ้าได้ ไส้ดินสอมีแกรไฟต์ซึ่งนำไฟฟ้าได้ ส่วนยางเป็นฉนวน"),
];

const FARM = "Mali lives on a small farm with her grandfather. Every morning she feeds the ducks before she goes to school. Last month, heavy rain fell for three days and water came into the duck house. Mali and her neighbors carried the ducks to a hill behind the temple. When the water went down, Grandfather built a new duck house on higher ground.";
const ENGLISH: M1Item[] = [
  c("eng-convo", "A: I lost my new water bottle.\nB: ______ Let's look for it together.", ["Congratulations!", "You're welcome.", "Oh, that's too bad.", "Yes, please."], 3, "เพื่อนทำของหาย ต้องแสดงความเห็นใจ: that's too bad = แย่จัง"),
  c("eng-convo", "A: ______\nB: It's on the second floor, next to the lab.", ["When does the music room open?", "Where is the music room?", "Who is in the music room?", "Why is the music room closed?"], 2, "คำตอบบอกสถานที่ จึงต้องถามด้วย Where"),
  c("eng-convo", "A: Would you like some more rice?\nB: ______ I'm full.", ["No, thank you.", "Yes, please.", "Here you are.", "See you soon."], 1, "I'm full = อิ่มแล้ว จึงปฏิเสธอย่างสุภาพ"),
  c("eng-convo", "A: How often do you play badminton?\nB: ______", ["For two hours.", "With my sister.", "At the gym.", "Twice a week."], 4, "How often ถามความถี่ ตอบ Twice a week = สัปดาห์ละสองครั้ง"),
  c("eng-convo", "A: I'm sorry I'm late.\nB: ______ We haven't started yet.", ["Don't worry.", "Good luck!", "Nice to meet you.", "Well done!"], 1, "ยังไม่ได้เริ่มเลย จึงบอกว่าไม่ต้องกังวล"),
  c("eng-convo", "A: Excuse me, how much is this notebook?\nB: ______", ["It's blue.", "It's 35 baht.", "It has 60 pages.", "I bought it yesterday."], 2, "How much is …? ถามราคา"),
  c("eng-convo", "A: ______\nB: Good idea! What time should we meet?", ["I went to the zoo last week.", "Do you like animals?", "Let's go to the zoo on Saturday.", "The zoo is closed today."], 3, "Good idea! ใช้ตอบคำชวน ซึ่งขึ้นต้นด้วย Let's"),
  c("eng-convo", "A: My grandmother is in the hospital.\nB: ______", ["That sounds fun!", "Thank you very much.", "Happy birthday to her!", "I'm sorry to hear that."], 4, "ได้ยินข่าวร้าย ตอบว่า I'm sorry to hear that."),
  c("eng-meaning", "Ben: Shall we take the bus or walk?\nKim: It's only five minutes away, and the bus is always full.\nWhat does Kim want to do?", ["Take the bus", "Take a taxi", "Walk", "Stay at home"], 3, "Kim บอกว่าใกล้และรถเมล์เต็มเสมอ แปลว่าอยากเดิน"),
  c("eng-meaning", "Ploy is taller than Nan. Nan is taller than Fah.\nWho is the shortest?", ["Fah", "Nan", "Ploy", "They are the same height."], 1, "Ploy > Nan > Fah คนที่เตี้ยที่สุดคือ Fah"),
  c("eng-meaning", "Teacher: Please hand in your project by Thursday. I will be away on Friday.\nWhat should the students do?", ["Start the project on Friday", "Give the project to the teacher on or before Thursday", "Ask the teacher about it on Friday", "Stay at home on Thursday"], 2, "hand in … by Thursday = ส่งภายในวันพฤหัสบดี"),
  c("eng-sound", "Which word has the same vowel sound as “seat”?", ["bread", "ship", "meet", "head"], 3, "seat กับ meet เสียง /iː/ ยาวเหมือนกัน ส่วน ship เสียงสั้น"),
  c("eng-sound", "Which sentence uses CORRECT punctuation and capital letters?", ["Where are you going.", "I like cats, dogs and birds.", "Whats your name?", "he lives in Rayong."], 2, "คำถามต้องจบด้วย ? · What's ต้องมี ' · ต้นประโยคต้องเป็นตัวใหญ่"),
  c("eng-sign", "Where are you most likely to see this sign?", ["On a bus", "In a park", "In a swimming pool", "In a lift"], 2, "Keep off the grass = ห้ามเหยียบหญ้า พบในสวนสาธารณะ", "🌱 KEEP OFF THE GRASS"),
  c("eng-sign", "When can you borrow a book?", ["Sunday at 10:00", "Saturday at 14:00", "Monday at 18:00", "Friday at 16:00"], 4, "วันศุกร์เปิด 8:00–17:00 เวลาอื่นปิดแล้วทั้งหมด", "SCHOOL LIBRARY\nMon – Fri: 8:00 – 17:00\nSat: 9:00 – 12:00\nClosed on Sunday"),
  c("eng-sign", "Tom has 60 baht. What can he buy?", ["Fried rice and orange juice", "Noodle soup and orange juice", "Fried rice and water", "Two bowls of noodle soup"], 3, "45 + 10 = 55 บาท พอ ส่วนข้ออื่น 70, 65 และ 80 บาท", "MENU\nFried rice 45 baht\nNoodle soup 40 baht\nOrange juice 25 baht\nWater 10 baht"),
  c("eng-sign", "Why did Ann write this notice?", ["To find her cat", "To sell a cat", "To give a cat away", "To name a new cat"], 1, "LOST = หาย เขียนประกาศเพื่อตามหาแมว", "LOST!\nSmall white cat with one black ear.\nHer name is Mochi.\nIf you see her, please tell Ann in Room 6/2."),
  c("eng-passage", "What does Mali do before school?", ["Builds a duck house", "Visits the temple", "Helps the neighbors", "Feeds the ducks"], 4, "“Every morning she feeds the ducks before she goes to school.”", FARM),
  c("eng-passage", "Why did they move the ducks to a hill?", ["Because water came into the duck house", "Because the ducks were sick", "Because the temple needed ducks", "Because the farm was sold"], 1, "ฝนตกหนักสามวัน น้ำเข้าเล้าเป็ด", FARM),
  c("eng-passage", "Which sentence is NOT true?", ["It rained for three days.", "The neighbors helped Mali.", "The new duck house is in the same place.", "Mali lives with her grandfather."], 3, "เล้าใหม่อยู่บนที่สูงกว่าเดิม (on higher ground) ไม่ใช่ที่เดิม", FARM),
];

const POEM = "ยามเช้าตรู่หมู่นกผกผินบิน   ออกหากินตามป่าพนาศรี\nต่างช่วยเหลือเกื้อกูลอยู่ด้วยดี   สามัคคีพาให้ใจเบิกบาน";
const THAI: M1Item[] = [
  c("thai-word", "คำใน “…” ข้อใดใช้ถูกต้องตามความหมาย", ["เขา “ขัดขวาง” รองเท้าจนเงาวับ", "แม่ “ตักเตือน” ลูกให้ข้ามถนนอย่างระวัง", "ครู “ก่อกวน” ให้นักเรียนตั้งใจเรียน", "พ่อ “ซ่อมแซม” ร่างกายด้วยการวิ่งทุกเช้า"], 2, "ข้ออื่นควรใช้ ขัดถู · กระตุ้น · บริหาร ตามลำดับ"),
  c("thai-word", "คำว่า “มือขวา” ข้อใดมีความหมายโดยนัย", ["เขายกมือขวาถามครู", "น้องเจ็บมือขวา", "พี่ถือร่มด้วยมือขวา", "สมชายเป็นมือขวาของผู้จัดการ"], 4, "มือขวาในที่นี้หมายถึงคนสนิทที่ไว้ใจให้ช่วยงาน"),
  c("thai-fact", "ข้อความตอนใดเป็นข้อคิดเห็น", ["ตอน (ก)", "ตอน (ข)", "ตอน (ค)", "ตอน (ง)"], 2, "“อร่อยที่สุด” เป็นความรู้สึก แต่ละคนชอบไม่เหมือนกัน", "(ก) มะม่วงเป็นไม้ยืนต้น / (ข) มะม่วงน้ำดอกไม้อร่อยที่สุดในบรรดามะม่วงทั้งหมด / (ค) ผลมะม่วงมีวิตามินซี / (ง) มะม่วงขยายพันธุ์ด้วยการทาบกิ่งได้"),
  c("thai-fact", "ข้อใดเป็นข้อเท็จจริง", ["การว่ายน้ำสนุกกว่าการวิ่ง", "เด็กทุกคนควรตื่นตีห้า", "หนึ่งสัปดาห์มีเจ็ดวัน", "สีฟ้าเป็นสีที่สวยที่สุด"], 3, "ตรวจสอบได้จริง ข้ออื่นเป็นความรู้สึกหรือคำแนะนำ"),
  c("thai-read", "เรื่องนี้ให้ข้อคิดตามข้อใด", ["ทำทีละน้อยอย่างสม่ำเสมอย่อมเกิดผล", "อยู่คนเดียวสบายกว่าอยู่กับเพื่อน", "อาหารหายากจึงต้องแย่งชิง", "ฤดูฝนเป็นฤดูที่ไม่มีประโยชน์"], 1, "มดเก็บวันละนิดแต่ไม่หยุด จึงมีพอกินในยามขาดแคลน", "มดตัวหนึ่งเก็บเมล็ดข้าวกลับรังวันละเมล็ด เพื่อน ๆ หัวเราะว่าช้าเช่นนี้เมื่อไรจะเต็มรัง พอถึงหน้าฝนน้ำท่วมทุ่งจนไม่มีอาหาร มดตัวนั้นกลับมีข้าวพอกิน และยังแบ่งให้เพื่อนด้วย"),
  c("thai-read", "ข้อใดกล่าวถูกต้องตามประกาศ", ["วันจันทร์เปิดครึ่งวัน", "วันเสาร์เปิดนานกว่าวันศุกร์", "วันอาทิตย์เวลา 15.00 น. เข้าใช้ได้", "วันพุธปิดเวลา 16.00 น."], 3, "วันอาทิตย์เปิด 10.00–16.00 น. จึงเข้าใช้เวลา 15.00 น. ได้", "ห้องสมุดประชาชน\nอังคาร–ศุกร์ 9.00–18.00 น.\nเสาร์–อาทิตย์ 10.00–16.00 น.\nหยุดทุกวันจันทร์"),
  c("thai-read", "คำตอบ “เพราะฝนตกหนักจนรถโดยสารมาช้า” สอดคล้องกับคำถามใด", ["เธอมาโรงเรียนกับใคร", "ทำไมเธอถึงมาสาย", "เธอมาถึงกี่โมง", "เธอขึ้นรถที่ไหน"], 2, "คำตอบขึ้นต้นด้วย “เพราะ” บอกสาเหตุ จึงคู่กับ “ทำไม”"),
  c("thai-write", "เขียนจดหมายถึงคุณครู ควรใช้คำลงท้ายข้อใด", ["รักและคิดถึง", "แล้วเจอกันใหม่", "จากเพื่อนรัก", "ด้วยความเคารพอย่างสูง"], 4, "คุณครูเป็นผู้ใหญ่ ใช้คำลงท้ายที่แสดงความเคารพ"),
  c("thai-write", "ข้อความโฆษณาใดไม่เกินจริง", ["สมุดปกแข็ง 80 แผ่น มีให้เลือก 4 สี", "สบู่ก้อนนี้ใช้แล้วผิวขาวใน 1 นาที", "ยาสีฟันหลอดเดียวใช้ได้ตลอดชีวิต", "นมกล่องนี้ดื่มแล้วสอบได้ที่หนึ่งแน่นอน"], 1, "บอกข้อมูลที่ตรวจสอบได้ ไม่มีคำรับรองเกินจริง"),
  c("thai-write", "ข้อใดใช้ภาษาระดับทางการ", ["พรุ่งนี้โรงเรียนหยุดนะจ๊ะ", "เด็ก ๆ ชอบหนังเรื่องนี้สุด ๆ", "โรงเรียนจะปิดภาคเรียนตั้งแต่วันที่ 1 ตุลาคม", "รถติดแบบนี้ไปไม่ทันแหง ๆ"], 3, "ใช้คำเต็ม ไม่มีคำแสลงหรือคำลงท้ายแบบพูด"),
  c("thai-grammar", "“นกสีฟ้าตัวนั้นร้องเพราะ” คำใดเป็นคำกริยา", ["นก", "สีฟ้า", "ร้อง", "เพราะ"], 3, "“ร้อง” บอกอาการของนก ส่วน “เพราะ” ในประโยคนี้ขยายคำว่าร้อง"),
  c("thai-grammar", "ข้อใดเป็นประโยคซ้อน", ["พ่อทำสวนแต่แม่ทำขนม", "เด็กที่สวมหมวกแดงเป็นน้องของฉัน", "นกบินบนท้องฟ้า", "ฉันอ่านหนังสือและฟังเพลง"], 2, "“ที่สวมหมวกแดง” เป็นประโยคย่อยขยายคำว่า เด็ก"),
  c("thai-grammar", "“เขาเหนื่อยมาก ______ เขายังทำงานต่อจนเสร็จ” ควรเติมคำเชื่อมใด", ["แต่", "เพราะ", "หรือ", "จึง"], 1, "ข้อความสองส่วนขัดแย้งกัน ใช้ “แต่”"),
  c("thai-word", "สำนวนใดเตือนให้รีบทำเมื่อมีโอกาส", ["จับปลาสองมือ", "น้ำขึ้นให้รีบตัก", "วัวหายล้อมคอก", "ปิดทองหลังพระ"], 2, "น้ำขึ้นเปรียบเหมือนโอกาสที่มาแล้วต้องรีบคว้า"),
  c("thai-word", "บ้านถูกขโมยขึ้นแล้ว เจ้าของจึงเพิ่งซื้อกุญแจมาใส่ ตรงกับสำนวนใด", ["ขี่ช้างจับตั๊กแตน", "เข็นครกขึ้นภูเขา", "จับปลาสองมือ", "วัวหายล้อมคอก"], 4, "วัวหายล้อมคอก = เพิ่งคิดป้องกันหลังเกิดความเสียหายแล้ว"),
  c("thai-poem", "คำว่า “บิน” ท้ายวรรคที่ 1 ส่งสัมผัสไปยังคำใดในวรรคที่ 2", ["ออก", "กิน", "ป่า", "ศรี"], 2, "ท้ายวรรค 1 สัมผัสกับคำที่ 3 หรือ 5 ของวรรค 2: บิน–กิน", POEM),
  c("thai-poem", "คำประพันธ์นี้ให้ข้อคิดตามข้อใด", ["ควรตื่นสายในวันหยุด", "ไม่ควรจับนกมาเลี้ยง", "ป่าเป็นที่อันตราย", "ช่วยเหลือกันแล้วอยู่อย่างเป็นสุข"], 4, "ดูจาก “ต่างช่วยเหลือเกื้อกูล” และ “สามัคคีพาให้ใจเบิกบาน”", POEM),
  c("thai-poem", "“ฝนตกเปาะแปะ กบร้องอ๊บอ๊บ” ใช้ความงามทางภาษาแบบใด", ["เลียนเสียงธรรมชาติ", "กล่าวเกินจริง", "ใช้คำตรงข้าม", "ตั้งคำถาม"], 1, "เปาะแปะ และ อ๊บอ๊บ เป็นคำเลียนเสียง"),
  c("thai-poem", "ข้อใดใช้การเปรียบเทียบ", ["นกบินข้ามทุ่งนาไปไกล", "เด็กน้อยหัวเราะเสียงดัง", "แก้มน้องแดงเหมือนลูกตำลึงสุก", "ดอกไม้บานในตอนเช้า"], 3, "มีคำว่า “เหมือน” นำแก้มไปเทียบกับลูกตำลึงสุก"),
  c("thai-read", "ข้อใดเป็นใจความสำคัญ", ["สมองทำงานเฉพาะตอนกลางคืน", "การนอนให้เพียงพอดีต่อร่างกายและการเรียนของเด็ก", "เด็กที่ไม่มีสมาธิคือเด็กที่ป่วย", "ฮอร์โมนการเติบโตมีเฉพาะในเด็ก"], 2, "ประโยคแรกบอกใจความหลัก ประโยคต่อมาเป็นเหตุผลสนับสนุน", "การนอนหลับให้เพียงพอมีประโยชน์ต่อเด็กวัยเรียน ขณะหลับร่างกายซ่อมแซมส่วนที่สึกหรอและหลั่งฮอร์โมนการเติบโต สมองยังจัดระเบียบสิ่งที่เรียนมาในแต่ละวัน เด็กที่นอนพอจึงมักมีสมาธิในห้องเรียน"),
];

// ---------- กระดาษคำตอบ O-NET ป.6 ----------
// หัวข้อรายข้อของปี 67 กับ 68 เหมือนกันเกือบหมด (อ่านจากข้อสอบทั้งสองปี) เขียนย่อเป็น "หัวข้อ×จำนวนข้อติดกัน"
const run = (...parts: [M1TopicKey, number][]) => parts.flatMap(([t, k]) => Array<M1TopicKey>(k).fill(t));
const paper = (topics: M1TopicKey[], answers: string): M1Item[] => {
  const list = answers.split(" ");
  if (list.length !== topics.length) throw new Error("M1: จำนวนเฉลยไม่ตรงกับหัวข้อ");
  return list.map((a, i) => (a.startsWith("=") ? { kind: "number", topic: topics[i], answer: a.slice(1) } : /^[YN]{3}$/.test(a) ? { kind: "yn3", topic: topics[i], answer: a } : { kind: "choice", topic: topics[i], answer: a }));
};
const SCI_TOPICS = run(["sci-life", 1], ["sci-body", 1], ["sci-life", 1], ["sci-matter", 3], ["sci-force", 3], ["sci-energy", 2], ["sci-space", 2], ["sci-earth", 3], ["sci-tech", 2], ["sci-body", 1], ["sci-matter", 1]);
const THAI_TOPICS = run(["thai-word", 2], ["thai-fact", 2], ["thai-read", 2], ["thai-write", 2], ["thai-read", 2], ["thai-write", 1], ["thai-grammar", 1], ["thai-write", 1], ["thai-word", 1], ["thai-grammar", 1], ["thai-poem", 1], ["thai-word", 1], ["thai-poem", 3]);
const pdf = (id: string) => `https://www.findustutor.com/_files/ugd/0913da_${id}.pdf`;
const THAI_NOTE = "ตรวจเฉพาะปรนัยข้อ 1–20 · ข้อ 21–22 (เรียงคำ/เขียน) ให้ครูตรวจ";

// กระดาษคำตอบข้อสอบโรงเรียน: 1 ตัวอักษร = หัวข้อของ 1 ข้อ · "-" = ข้อที่เฉลยต้นทางกำกวม ไม่เอามาตรวจ
const CODES: Record<M1Subject, Record<string, M1TopicKey>> = {
  math: { n: "math-number", f: "math-fraction", r: "math-ratio", p: "math-pattern", m: "math-measure", g: "math-geometry", d: "math-data" },
  science: { L: "sci-life", B: "sci-body", M: "sci-matter", F: "sci-force", E: "sci-energy", S: "sci-space", G: "sci-earth" },
  english: { C: "eng-convo", V: "eng-grammar", N: "eng-sign", P: "eng-passage" },
  thai: { W: "thai-word", F: "thai-fact", R: "thai-read", E: "thai-write", G: "thai-grammar", P: "thai-poem" },
};
/** from = เลขข้อแรกใน PDF */
const school = (id: string, subject: M1Subject, title: string, pdf: string, topics: string, answers: string, from = 1, extra: Pick<M1Exam, "note" | "solution"> = {}): M1Exam => {
  const codes = topics.replaceAll(" ", "");
  const list = answers.split(" ");
  if (list.length !== codes.length || list.some((a, i) => (a === "-") !== (codes[i] === "-"))) throw new Error(`M1: ${id} เฉลยไม่ตรงกับหัวข้อ`);
  const items = list.flatMap((answer, i): M1Item[] => (answer === "-" ? [] : [{ kind: "choice", no: from + i, topic: CODES[subject][codes[i]], answer }]));
  return { id, subject, type: "school", title, pdf, items, ...extra };
};
const drive = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const SATRI60 = pdf("f1dd7ba710454e9abc27c3f6518f2657");
const SUAN61 = pdf("64c0fcbc34c1475d851ac62aecd4a914");
const SAMSEN64 = pdf("066e099d847a46eba6f3e24da6730983");
const SAMSEN64_KEY = { solution: pdf("fcace32d6a9a47878dc74d0b44688c78") };
const WBB66 = "https://www.webythebrain.com/pdffile/tiw/TH-M1-TEST-Y-JAN66.pdf";
const KOKHO = "ในข้อสอบใช้ ก ข ค ง ให้กด ก=1 ข=2 ค=3 ง=4";
const THAI_KEY = { note: KOKHO, solution: drive("1XfVGIPgalR3Rqi3wlNsHQxgl6OuHpSfM") };

const SCHOOL: M1Exam[] = [
  school("satri60-math", "math", "สตรีวิทยา ปี 2560 คณิต", SATRI60, "ppnpnnnnnf frrgggggpg ggggmddddd", "2 1 2 4 2 4 1 1 3 1 1 4 3 1 4 3 3 1 3 1 3 2 4 4 2 3 2 3 2 4", 1, { note: "ทำข้อสอบชุดที่ 1 (ข้อ 1–30)" }),
  school("suan61-math", "math", "สวนกุหลาบ ปี 2561 คณิต", SUAN61, "pngrgggggr fggmnrndrr pfngdddggg", "4 3 2 2 3 1 4 1 2 1 2 1 1 3 2 1 3 4 4 1 4 1 1 3 3 2 3 4 2 4"),
  school("samsen64-math", "math", "สามเสน ปี 2564 คณิต", SAMSEN64, "nnfpgndpgr gmgrggdpgd", "1 3 4 2 1 4 3 4 3 1 4 1 1 3 2 2 3 2 4 2", 1, SAMSEN64_KEY),
  school("bodin59-math", "math", "บดินทรเดชา ปี 2559 ห้องพิเศษ คณิต", drive("18hiLVTqZYUQoHXS3fSC1HBORlPTlKnQN"), "nnnnnggggg fffnngggpd", "4 2 2 1 1 3 2 4 1 4 3 2 2 4 4 1 2 3 2 2", 1, { note: "ทำเฉพาะคณิต ข้อ 1–20", solution: drive("1gfjtFUoCOSBNy2DrR-EW4ni7EhpKkHyg") }),

  school("satri60-science", "science", "สตรีวิทยา ปี 2560 วิทย์", SATRI60, "MMMMMMBLLL LLBBGBGSFF F-EEEEEMMM", "3 4 2 4 1 4 1 3 1 2 4 2 3 1 1 4 4 4 3 4 2 - 4 1 2 2 2 1 4 3", 1, { note: "ทำข้อสอบชุดที่ 2 (อยู่กลางเล่ม เลขข้อเริ่ม 1 ใหม่)" }),
  school("suan60-science", "science", "สวนกุหลาบ ปี 2560 วิทย์", drive("1nh7wSWr9rYM0i060KDajJKN3iCGZlIRE"), "LLLL-BLLMM MMMMMFFFFE EEGGGSMSES", "2 2 4 4 - 3 4 4 1 4 2 3 1 3 2 2 3 2 1 3 4 1 3 3 4 3 4 2 3 4", 61),
  school("suan61-science", "science", "สวนกุหลาบ ปี 2561 วิทย์", drive("1psP_JULu4DYvyWseIZUMt7GErABm43h5"), "LLLLBBLLMM MMMMMFEEGE EEGGGGGSSS", "1 3 1 1 3 1 2 4 1 4 1 1 4 4 1 2 2 1 2 3 1 2 4 4 3 4 2 2 3 2", 61),
  school("suan64-science", "science", "สวนกุหลาบ ปี 2564 วิทย์", drive("1gMze-ciRdIKxjHV4jIMk8KiPnmHvLm1J"), "LLLLLBBBLL MMMMSSSGSG GSFEGMGFEE", "3 2 1 2 2 1 3 2 1 1 4 1 2 4 1 3 4 1 4 4 3 1 3 2 3 4 3 4 3 4", 31),
  school("rangsit61-science", "science", "สวนกุหลาบรังสิต ปี 2561 วิทย์", drive("1KEohfeavuSh1baE2dhNH_O_JuMpd4rKS"), "LBLBLLMLMM MFFMFFEGEG SGGMSSLSFG", "3 1 3 4 1 3 4 2 3 4 2 3 3 4 2 3 4 2 4 1 2 4 2 3 3 2 1 2 4 1"),
  school("rangsit62-science", "science", "สวนกุหลาบรังสิต ปี 2562 วิทย์", drive("1f2qZE2Sor8BKzj7g6jf28lhm82Q2SdF3"), "LLLMMMMMMM FFEEGGGSSS LLLLLLBMMB BMMMMEEMFF FEFGGGGSGG", "4 1 2 4 1 4 2 3 1 4 4 3 4 2 2 3 1 3 1 2 4 2 3 2 4 1 2 1 2 4 1 4 4 2 4 4 1 4 1 3 1 3 4 4 3 2 2 2 2 4"),
  school("rangsit63-science", "science", "สวนกุหลาบรังสิต ปี 2563 วิทย์", drive("19b1rlWs07_BaoFsixcADKPD3MqHHAPtn"), "LLBLLLMLLB LLMMMMMMMM MMMMMMFFFF FEMMFEFEEG GGSSSSGSFS", "3 4 3 3 1 2 4 3 4 3 2 4 2 4 1 2 4 3 2 2 2 4 1 1 4 1 4 3 3 1 3 4 1 2 3 1 3 2 1 3 1 3 2 2 3 4 4 4 3 1"),
  school("samsen64-science", "science", "สามเสน ปี 2564 วิทย์", SAMSEN64, "LBLLBLLMMM MMMFFFEEFS SSSSS", "4 4 1 3 4 2 4 4 3 1 4 2 3 2 4 3 4 1 1 4 2 1 4 4 4", 21, SAMSEN64_KEY),
  school("bodin63-science", "science", "บดินทรเดชา ปี 2563 วิทย์", drive("1r3wQYYri2p6ymUsBX14zfgciP-0aSYsn"), "LBLLLLLLBB MMMMMMFMMM FFEMEEEGGS", "1 3 3 1 4 1 3 4 1 3 3 4 1 4 3 4 1 2 3 3 1 4 3 2 3 4 1 2 2 1", 91),
  school("suksanari63-science", "science", "ศึกษานารี ปี 2563 วิทย์", drive("11u2HzlIcO6Gc2cnzpZdmwc5KKLfkpyVv"), "LLBBLBLLLL MMMMMFEFFE FFEEESSSSG GGGGSMMMBL", "2 4 4 1 1 4 3 1 2 3 3 2 4 2 1 3 1 2 4 3 4 3 1 1 4 4 2 1 2 1 4 1 2 3 1 4 4 4 3 1"),
  school("rittiya64-science", "science", "ฤทธิยะวรรณาลัย ปี 2564 วิทย์", drive("1fQfaS_DAmn3N7vArQWh-6y1lN3QH5mBn"), "LBLLLBMMMM EFFEEGMGSG", "2 1 2 2 4 3 2 1 4 1 1 3 3 4 4 1 2 3 3 4", 61, { note: `${KOKHO} · รอยวงในไฟล์เป็นของคนที่เคยทำ บางข้อผิด อย่าลอกนะ`, solution: drive("1B7Ke5fTfwqJM7YGuSfAtLhr4hsdqVAvH") }),
  school("rittiya65-science", "science", "ฤทธิยะวรรณาลัย ปี 2565 วิทย์ EP (ภาษาอังกฤษ)", drive("14Ca3driKk9mz2bymcGxJdf1qlRyWA16s"), "LLLLLMMMMM MMMMM-LLLB BBB-MMEEF", "2 4 2 3 4 1 1 3 2 3 2 2 4 2 3 - 2 3 1 3 3 4 2 - 1 4 2 1 2", 31, { note: "ในข้อสอบใช้ a b c d ให้กด a=1 b=2 c=3 d=4" }),
  school("phrasi60-science", "science", "สาธิตวัดพระศรีฯ ปี 2560 วิทย์", drive("1FyToWjT8NDIl72TGo-_go4FsW_gWgFs6"), "-LLLLLLLLL MMBMBBBF-E MMMMMMMMMM FEEEESEESS", "- 3 4 4 2 3 1 4 3 4 1 1 2 4 3 1 2 3 - 1 4 2 3 1 1 2 3 3 3 4 2 1 4 4 1 2 3 1 1 1"),
  school("phrasi63-science", "science", "สาธิตวัดพระศรีฯ ปี 2563 วิทย์", drive("1QTUfER6T5z31JFm76zRwyiTiDStryv2V"), "FFGGGESSSG EFFEEEEEEM MMMMMMMEBL LLLLLLLLBB", "4 3 3 1 3 3 4 4 3 1 3 1 4 4 2 1 1 2 2 3 4 4 2 3 2 4 3 1 1 2 4 2 2 2 1 3 2 3 4 1", 41),
  school("phrasi64-science", "science", "สาธิตวัดพระศรีฯ ปี 2564 วิทย์", drive("1k9n1I94jr2Gy2QmX7TRXlNV2Q_DRjr0L"), "LLLSGLBGBB EMMMMEMFEE", "3 4 2 3 1 4 4 2 2 2 3 2 4 4 4 4 2 2 4 1", 21),

  school("satri60-english", "english", "สตรีวิทยา ปี 2560 อังกฤษ", SATRI60, "CC-CCCVVVV VVVVVVVVVV VVVVPNPPPP", "2 2 - 4 3 3 2 4 3 2 4 1 2 1 1 3 3 2 1 4 4 1 4 4 3 1 4 2 1 1", 31, { note: "ทำข้อสอบชุดที่ 2 (ต่อจากวิทย์ ข้อ 31–60)" }),
  school("suan61-english", "english", "สวนกุหลาบ ปี 2561 อังกฤษ", SUAN61, "CCCCCVVVVV VVVVVPPPVV VVVVVVVVVV", "2 1 2 1 3 1 2 4 4 3 2 3 1 4 4 2 3 3 1 3 2 1 1 3 3 1 4 2 3 1", 121),
  school("samsen64-english", "english", "สามเสน ปี 2564 อังกฤษ", SAMSEN64, "NNNPPPPPPC CCCVVVVCCV VVVVV", "3 1 3 4 2 2 2 4 4 1 2 1 2 2 1 1 4 3 3 2 1 2 1 3 2", 96, SAMSEN64_KEY),

  school("satri60-thai", "thai", "สตรีวิทยา ปี 2560 ไทย", SATRI60, "RRFRRGGRRR REEE-GGGWG GWPPEPRPRE", "2 2 3 1 4 3 3 4 1 4 4 4 3 1 - 2 3 4 3 4 4 2 4 1 3 3 4 2 4 1", 31, { note: "ทำข้อสอบชุดที่ 1 (ต่อจากคณิต ข้อ 31–60)" }),
  school("suan61-thai", "thai", "สวนกุหลาบ ปี 2561 ไทย", SUAN61, "EWGGGEGWGG PWEPRPRREP FPPRPWPPRR", "3 3 1 2 3 4 3 4 3 1 3 2 2 1 1 4 3 1 1 4 1 4 3 1 2 3 4 2 1 2", 31),
  school("samsen64-thai", "thai", "สามเสน ปี 2564 ไทย", SAMSEN64, "GGGGWGGGGE WWWGEEEEPP RRRFF", "1 1 4 3 1 4 2 1 4 2 1 3 2 2 3 1 2 2 1 4 2 2 1 2 4", 46, SAMSEN64_KEY),
  school("thai-practice-1", "thai", "แนวข้อสอบไทย ป.6 ชุด 1", drive("1UkFsmjZxjHH6NnF3RnjABrTg6k1frj9P"), "GGGGGGGGGG EEEEEEEEEG GGGEEEEGEE REEEGGWWWW WWEEPPPPEW", "4 1 2 3 1 2 3 2 1 2 4 3 4 4 1 2 4 3 1 4 2 3 1 2 2 2 1 1 4 4 3 4 4 2 1 3 2 1 3 3 4 1 2 2 1 4 3 1 1 3", 1, THAI_KEY),
  school("thai-practice-2", "thai", "แนวข้อสอบไทย ป.6 ชุด 2", drive("1cmF9-dsKGwv5MS6zH79yEwGizbTs_eMa"), "PWRWPWPERR RPGPGGGGPP EEEWPPEGEE EEGEEEWWRR RRWRRRRGPP", "4 3 4 1 3 2 2 3 2 3 1 2 2 4 3 3 4 2 2 2 4 3 1 4 3 2 2 3 3 4 3 4 3 2 3 4 1 3 1 1 3 4 4 4 1 2 3 2 4 1", 1, THAI_KEY),
  school("wbb66-thai-1", "thai", "เก็งข้อสอบไทยเข้า ม.1 ปี 2566 ชุด 1", WBB66, "GGGGGGWPPP", "4 2 3 3 1 4 3 3 2 4", 1, { note: "เลขข้อในไฟล์เป็นเลขไทย · เฉลยอยู่หน้าถัดจากข้อ 10" }),
  school("wbb66-thai-2", "thai", "เก็งข้อสอบไทยเข้า ม.1 ปี 2566 ชุด 2", WBB66, "GPGGGWPPPP", "2 3 1 4 2 3 4 4 1 1", 1, { note: "ชุด 2 เริ่มหน้า 8 ของไฟล์ · เลขข้อเป็นเลขไทย" }),
];

export const M1_EXAMS: M1Exam[] = [
  { id: "mock-math-1", subject: "math", type: "mock", title: "ข้อสอบจำลองคณิต ชุด 1", items: MATH },
  { id: "mock-science-1", subject: "science", type: "mock", title: "ข้อสอบจำลองวิทย์ ชุด 1", items: SCIENCE },
  { id: "mock-english-1", subject: "english", type: "mock", title: "ข้อสอบจำลองอังกฤษ ชุด 1", items: ENGLISH },
  { id: "mock-thai-1", subject: "thai", type: "mock", title: "ข้อสอบจำลองไทย ชุด 1", items: THAI },
  {
    id: "onet68-math", subject: "math", type: "onet", title: "O-NET ป.6 ปี 2568 คณิต", pdf: pdf("a8add391e37a422abb76970d1b4a01b0"),
    items: paper(run(["math-number", 2], ["math-fraction", 1], ["math-ratio", 1], ["math-pattern", 1], ["math-measure", 2], ["math-geometry", 3], ["math-data", 1], ["math-number", 1], ["math-ratio", 1], ["math-measure", 1], ["math-data", 1]), "3 2 2 3 3 1 1 4 3 4 3 =34 =500 =27 =224"),
  },
  {
    id: "onet67-math", subject: "math", type: "onet", title: "O-NET ป.6 ปี 2567 คณิต", pdf: pdf("1bb8d06fd11c46dd883557a0eed662d0"),
    items: paper(run(["math-ratio", 1], ["math-number", 1], ["math-fraction", 1], ["math-ratio", 1], ["math-pattern", 1], ["math-measure", 2], ["math-geometry", 3], ["math-data", 1], ["math-number", 1], ["math-ratio", 1], ["math-geometry", 1], ["math-data", 1]), "3 2 4 3 4 3 4 2 2 3 1 =23 =30 =22 =155"),
  },
  { id: "onet68-science", subject: "science", type: "onet", title: "O-NET ป.6 ปี 2568 วิทย์", pdf: pdf("bb890876d6134f298f5df835d285ec35"), items: paper(SCI_TOPICS, "4 2 1 3 2 2 2 3 1 2 4 1 2 3 3 2 3 3 YYN NYN") },
  { id: "onet67-science", subject: "science", type: "onet", title: "O-NET ป.6 ปี 2567 วิทย์", pdf: pdf("9cfe0688f7a74b2ba0b86d2060ad837f"), items: paper(SCI_TOPICS, "4 2 1 2 2 1 1 2 3 3 1 4 4 4 3 3 2 4 YNY NYY") },
  {
    id: "onet68-english", subject: "english", type: "onet", title: "O-NET ป.6 ปี 2568 อังกฤษ", pdf: pdf("82d17d4738394f8ab1dc94030550d0ba"),
    items: paper(run(["eng-convo", 6], ["eng-meaning", 1], ["eng-convo", 8], ["eng-sound", 2], ["eng-sign", 8], ["eng-meaning", 1], ["eng-passage", 6]), "1 2 1 1 1 4 4 3 3 2 3 1 4 3 4 3 2 2 1 2 2 3 4 3 3 1 4 3 4 1 2 2"),
  },
  {
    id: "onet67-english", subject: "english", type: "onet", title: "O-NET ป.6 ปี 2567 อังกฤษ", pdf: pdf("24f6e84899b448709d47fc4c3d3f2a5f"),
    items: paper(run(["eng-convo", 13], ["eng-meaning", 5], ["eng-sound", 3], ["eng-sign", 9], ["eng-passage", 2]), "2 4 1 2 3 2 1 1 4 1 1 4 3 4 3 1 4 2 2 3 3 3 4 1 4 1 3 3 1 1 4 3"),
  },
  { id: "onet68-thai", subject: "thai", type: "onet", title: "O-NET ป.6 ปี 2568 ไทย", note: THAI_NOTE, pdf: pdf("37fc2dd0e66742c088aefb16bcda3322"), items: paper(THAI_TOPICS, "4 1 1 2 1 3 4 1 3 1 4 4 4 3 2 2 3 3 2 1") },
  { id: "onet67-thai", subject: "thai", type: "onet", title: "O-NET ป.6 ปี 2567 ไทย", note: THAI_NOTE, pdf: pdf("93cc653fed6541d1a3875937acaa9d53"), items: paper(THAI_TOPICS, "1 3 4 1 1 4 1 3 4 4 4 2 2 1 4 2 1 1 2 4") },
  ...SCHOOL,
];

/** แปลงคำตอบที่เด็กส่งมาให้เป็นรูปเดียวกับเฉลย · ว่าง/ผิดรูปแบบ = null */
export function cleanAnswer(kind: M1Kind, raw: unknown): string | null {
  const s = typeof raw === "string" ? raw.trim().replaceAll(",", "").slice(0, 12) : "";
  if (kind === "choice") return /^[1-4]$/.test(s) ? s : null;
  if (kind === "yn3") return /^[YN-]{3}$/.test(s) && s !== "---" ? s : null;
  return /^\d+(\.\d+)?$/.test(s) ? String(Number(s)) : null;
}
