# Dungeon Lava V46 — ส่งต่อให้ผู้ตรวจ

ฐาน: `77c182b` (V45) · สาขา `nomad/v46-frontend` (เกมอย่างเดียว) · สาขา `nomad/v46-backend` (เซิร์ฟเวอร์ แยกต่างหาก)

## กฎการเผยแพร่
1. Merge **เฉพาะ frontend** ได้โดยไม่แตะ `multiplayer/` และ `render.yaml` โปรโตคอลเดิมไม่เปลี่ยน ใช้กับเซิร์ฟเวอร์ V45 ได้
2. **อย่า merge backend** จนกว่าจะสำรองบัญชีและเซฟบน Render และตั้ง `AUTH_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` แล้ว การ deploy ใหม่บน Render free เปลี่ยนดิสก์ ข้อมูล V45 ที่อยู่บนดิสก์อาจหาย และโค้ดนี้ **ไม่มีตัวย้ายบัญชี V45 เข้า Upstash**
3. ทดสอบบน iPhone จริงก่อน (ดูรายการด้านล่าง)

## ย้อนกลับ
`git revert -m 1 <merge commit>` แล้ว push `main` เซฟ V46 เปิดใน V45 ได้ (ทดสอบแล้ว) ฟิลด์ที่เพิ่มคือ `S.city46`, `S.gfx.grade` ค่าเสียงอยู่ใน `localStorage.lavaAudio46` แยกจากเซฟ

## คำสั่งทดสอบ (ในโฟลเดอร์ dungeon-lava)
ต้องมี `pip install playwright pillow` และ `playwright install chromium`
```
python3 smoke_test.py
python3 qa_v46.py
python3 qa_world.py --old <โฟลเดอร์ V45>
python3 qa_audio.py
python3 qa_summon.py
python3 qa_face_compare.py --a <โฟลเดอร์ V45> --b . --out /tmp/faces
cd multiplayer && npm install && npm test      # สาขา backend
```
`mobile_qa.py`, `regression.cjs`, `scene_qa.cjs` ล้มอยู่แล้วตั้งแต่ V45

## ไฟล์
| ไฟล์ | หน้าที่ |
|---|---|
| `visual-quality-v46.js` | โทนภาพ 3 ระดับ เงามือถือ วาดเฉพาะโลกใกล้ตัว |
| `audio-v46.js`, `audio/` | ระบบเสียงและไฟล์เสียง (`audio/SOUNDS.md`) |
| `tools/audio/` | โค้ดสังเคราะห์เสียงทั้งหมด |
| `world-v46.js` | world manifest, เมือง, ประตู, เดินทาง, เควสต์ |
| `audio-test.html` | หน้าฟังเสียงทุกตัว |
| `game39.html` | จุดเชื่อมของโมดูล, การต่อสู้, ราคาสุ่ม, ลาวา |

## ยังไม่ได้ทดสอบ
- iPhone/Safari จริง: เฟรมเรต, หน่วยความจำ, เสียงหลังรับสาย/สลับแอป, safe area
- ฟังเสียงด้วยหูคน (วัดแค่ระดับ รอยต่อ และการเล่น)
- เล่นออนไลน์หลายคนด้วย client V46 กับเซิร์ฟเวอร์จริง
- Upstash จริง (ทดสอบกับตัวจำลอง)

## ข้อจำกัดที่รู้อยู่
- เกมไม่มีระบบชนกำแพงมาตั้งแต่ V45 เดินทะลุอาคารได้ จึงไม่มีทางตัน
- ไม่มีเสียงประตูเปิดปิดในโลก เพราะเกมยังไม่มีประตูที่เปิดได้ (มีไฟล์เสียงเตรียมไว้)
- บอสสกินเดิม ยังไม่ได้ปั้นโมเดลฮีโร่ มอนสเตอร์ อาวุธใหม่ใน V46
