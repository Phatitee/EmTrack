# 📍 EmTrack - Mobile Attendance System

**EmTrack** คือเว็บแอปพลิเคชันสำหรับลงเวลาเข้า-ออกงาน (Attendance System) ที่ออกแบบมาเพื่อใช้งานบนมือถือ (Mobile First) โดยเฉพาะ รองรับการตรวจสอบพิกัด GPS (Geofencing) และการยืนยันตัวตนด้วยรูปถ่าย

![EmTrack Cover](https://via.placeholder.com/1200x600/0088FF/ffffff?text=EmTrack+Mobile+Attendance+System)
*(สามารถเปลี่ยนรูป Cover ของคุณเองได้ภายหลัง)*

## ✨ ฟีเจอร์หลัก (Key Features)

- **📍 GPS Geofencing:** ตรวจสอบตำแหน่งผู้ใช้งานว่าอยู่ในพื้นที่ที่กำหนด (เช่น ออฟฟิศ) หรือไม่
- **� Photo Verification:** บังคับถ่ายรูปยืนยันตัวตนขณะลงเวลา
- **🕒 Real-time Attendance:** ลงเวลาเข้า-ออกงานได้ 4 ช่วงเวลา (เข้างานเช้า, พักเที่ยง, เข้างานบ่าย, เลิกงาน)
- **� History & Logs:** ดูประวัติการลงเวลาย้อนหลัง พร้อมรูปถ่ายและแผนที่ระบุตำแหน่ง
- **🌍 Reverse Geocoding:** แสดงชื่อสถานที่จริง (ถนน, แขวง, เขต) จากพิกัด GPS อัตโนมัติ
- **📱 PWA Support:** ติดตั้งลงบนหน้าจอมือถือได้เหมือนแอปพลิเคชัน (Progressive Web App)

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** [Next.js 14](https://nextjs.org/) (App Router), React, TypeScript
- **Styling:** CSS Modules, Lucide React (Icons)
- **Authentication:** Firebase Authentication
- **Database:** Firebase Firestore
- **Image Storage:** Cloudinary (เพื่อความรวดเร็วและประหยัดค่าใช้จ่าย)
- **Maps API:** OpenStreetMap (Nominatim)

## 🚀 วิธีการติดตั้งและใช้งาน (Getting Started)

### 1. Clone Project
```bash
git clone https://github.com/Phatitee/EmTrack.git
cd emtrack-app
```

### 2. ติดตั้ง Dependencies
```bash
npm install
```

### 3. ตั้งค่า Environment Variables
สร้างไฟล์ `.env.local` ใน root directory และใส่ค่าที่จำเป็น (ดูตัวอย่างจาก `.env.example`):

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Office Location (พิกัดและรัศมีที่อนุญาต)
NEXT_PUBLIC_OFFICE_LAT=13.xxxxxx
NEXT_PUBLIC_OFFICE_LNG=100.xxxxxx
NEXT_PUBLIC_OFFICE_RADIUS=500

# Cloudinary (สำหรับเก็บรูปถ่าย)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

### 4. รันโปรเจกต์ (Development Mode)
```bash
npm run dev
```
เปิด [http://localhost:3000](http://localhost:3000) เพื่อเริ่มใช้งาน

## 📱 วิธีการ Deploy (Vercel)

โปรเจกต์นี้ปรับแต่งมาให้ Deploy บน [Vercel](https://vercel.com) ได้ง่ายที่สุด:

1. Push code ขึ้น GitHub Repository
2. ไปที่ Vercel Dashboard -> Add New Project
3. เลือก Repository ที่เพิ่งสร้าง
4. ใส่ Environment Variables ในหน้า Settings ของ Vercel
5. กด **Deploy** 🚀

## 🔒 Security Note

- **Cloudinary Preset:** ควรตั้งค่าเป็น "Unsigned" และจำกัดสิทธิ์เฉพาะการ Upload รูปภาพ
- **Firebase Security Rules:** ควรตั้งค่า Firestore Rules ให้อ่าน/เขียนได้เฉพาะ Owner ของข้อมูลเท่านั้น

---
Developed by **Phatitee**
