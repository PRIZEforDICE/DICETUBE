# DICETUBE (`@dice.sonray`)

เว็บแพลตฟอร์มรวมสื่อวิดีโอ, Shorts, ไลฟ์สด, Vlog และ Documentary ของศิลปินวง **DICE** โดยซิงค์ข้อมูลตรงจากช่อง YouTube ทางการ [`@dice.sonray`](https://www.youtube.com/@dice.sonray) ตั้งแต่คลิปแรกยุคเดบิวต์จนถึงปัจจุบัน พร้อมระบบเล่นวิดีโอผ่าน YouTube Official IFrame Embed เพื่อส่งยอดรับชมตรงไปยังช่องทางการ

## ฟีเจอร์หลัก

- **Full Channel Archive Sync**: ดึงรายการวิดีโอ, Shorts และไลฟ์สดทั้งหมดของ `@dice.sonray` มาจัดหมวดหมู่และเรียงลำดับ (`ล่าสุด` / `ตั้งแต่คลิปแรก` / `ยอดนิยม`)
- **Real-Time Updates (SSE)**: ตรวจจับคลิปใหม่แบบเรียลไทม์ผ่าน Server-Sent Events + YouTube RSS
- **Smart Search Algorithm**: รองรับการค้นหาภาษาไทย/อังกฤษ คำพ้อง ชื่อเมมเบอร์ ชื่อเพลง รวมถึงหมวดแนะนำอย่าง `DOCUMENTARY ทั้งหมด`, `VLOG ทั้งหมด`, `ตั้งแต่เดบิวต์ & คลิปเก่า` และ `ROLLING OF THE DICE (ยุคแรก)`
- **Official YouTube Engagement**: นับยอดรับชมผ่าน YouTube Embed มาตรฐาน พร้อมปุ่มติดตาม กดไลก์ และคอมเมนต์ตรงไปยัง YouTube
- **DICETUBE Terms of Service & External Link**: มีหน้าข้อกำหนดการใช้งานเฉพาะ และปุ่มกลับสู่เว็บไซต์หลัก (`https://prizefordice.com`)

## การติดตั้งและใช้งาน (Local & Production)

ต้องใช้ **Node.js v22.18.0 ขึ้นไป**

```bash
# 1. ติดตั้งแพ็กเกจ
npm install

# 2. รันโหมดพัฒนา (Express + Vite dev server ที่พอร์ต 3000)
npm run dev

# 3. ตรวจสอบ TypeScript และสร้างไฟล์สำหรับ Production
npm run lint
npm run build

# 4. รัน Production Server
NODE_ENV=production npm start
```

## ตัวแปรสภาพแวดล้อม (Environment Variables)

คัดลอก `.env.example` เป็น `.env` หากต้องการกำหนดค่าเอง (ไม่จำเป็นต้องใช้ API Key ใด ๆ):

```env
PORT=3000
NODE_ENV=production
```
