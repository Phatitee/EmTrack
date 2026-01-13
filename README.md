# 📍 EmTrack - Employee Attendance Tracking System

**EmTrack** คือระบบลงเวลาเข้า-ออกงานแบบ Web Application ที่ออกแบบมาสำหรับใช้งานบนมือถือ (Mobile First) รองรับการตรวจสอบพิกัด GPS (Geofencing), การยืนยันตัวตนด้วยรูปถ่าย และระบบรายงานสำหรับผู้ดูแลระบบ

---

## ✨ ฟีเจอร์หลัก (Key Features)

### สำหรับพนักงาน (User Features)
- **📍 GPS Geofencing:** ตรวจสอบตำแหน่งแบบเรียลไทม์ว่าอยู่ในระยะที่กำหนดหรือไม่
- **📸 Photo Verification:** บังคับถ่ายรูปยืนยันตัวตนทุกครั้งที่ลงเวลา
- **🕒 Multi-Period Check-in:** ลงเวลาได้ 3 ช่วง (เช้า, บ่าย, เย็น)
- **📜 Personal History:** ดูประวัติการลงเวลาย้อนหลังพร้อมรูปถ่าย
- **👤 Profile Management:** ตั้งชื่อ-นามสกุลที่แสดงในระบบได้เอง
- **📱 PWA Support:** ติดตั้งลงหน้าจอมือถือได้เหมือนแอป

### สำหรับผู้ดูแลระบบ (Admin Features)
- **⚙️ Dynamic Settings:** ตั้งค่าพิกัดออฟฟิศและรัศมีที่อนุญาตแบบเรียลไทม์
- **📊 Daily Report:** รายงานการลงเวลารายวัน พร้อมสรุปสถิติและค้นหาพนักงาน
- **📅 Monthly Report:** รายงานสรุปรายเดือน แสดงจำนวนวันทำงานและเฉลี่ยครั้งต่อวัน
- **🔍 Search & Filter:** ค้นหาและกรองข้อมูลตามชื่อพนักงานและช่วงเวลา
- **📈 Statistics Dashboard:** แดชบอร์ดแสดงสรุปข้อมูลแบบเรียลไทม์

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript, React
- **Styling:** CSS Modules
- **Icons:** Lucide React

### Backend & Infrastructure
- **Authentication:** Firebase Authentication
- **Database:** Cloud Firestore
- **Storage:** Cloudinary (Image Upload & CDN)
- **Geolocation:** Browser Geolocation API
- **Deployment:** Vercel-ready

---

## 🚀 การติดตั้งและใช้งาน (Getting Started)

### 1. Clone Project
```bash
git clone https://github.com/phatitee/EmTrack.git
cd emtrack-app
```

### 2. ติดตั้ง Dependencies
```bash
npm install
```

### 3. ตั้งค่า Firebase
1. สร้าง Firebase Project ที่ [Firebase Console](https://console.firebase.google.com/)
2. เปิดใช้งาน **Authentication** (Email/Password)
3. สร้าง **Firestore Database**
4. คัดลอก Firebase Config

### 4. ตั้งค่า Cloudinary
1. สร้างบัญชีที่ [Cloudinary](https://cloudinary.com/)
2. สร้าง Upload Preset (แบบ Unsigned)
3. คัดลอก Cloud Name และ Upload Preset

### 5. สร้างไฟล์ Environment Variables
สร้างไฟล์ `.env.local` ใน root directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

### 6. ตั้งค่า Firestore Security Rules
คัดลอก Rules จากไฟล์ `firestore.rules` ไปยัง Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    // Attendance collection
    match /attendance/{id} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
      allow update, delete: if false;
    }
    
    // Settings (Admin only)
    match /settings/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

### 7. ตั้งค่าผู้ดูแลระบบคนแรก (First Admin)
1. รันโปรเจกต์: `npm run dev`
2. สมัครสมาชิกผ่าน UI
3. ไปที่ Firestore Console → `users` collection
4. แก้ไข document ของ user ที่สร้าง เปลี่ยน `role` เป็น `"admin"`

### 8. รันโปรเจกต์
```bash
npm run dev
```
เปิด [http://localhost:3000](http://localhost:3000)

---

## � โครงสร้างโปรเจกต์ (Project Structure)

```
emtrack-app/
├── app/
│   ├── admin/                 # Admin pages (Settings, Reports)
│   │   ├── daily/            # Daily Report
│   │   └── monthly/          # Monthly Report
│   ├── dashboard/            # User Dashboard
│   ├── history/              # Attendance History
│   ├── login/                # Login/Sign Up Page
│   └── layout.tsx            # Root Layout
├── components/               # Reusable Components
│   ├── AdminGuard.tsx       # Admin Route Protection
│   ├── AuthGuard.tsx        # Auth Route Protection
│   ├── CameraCapture.tsx    # Photo Capture
│   ├── CheckInCard.tsx      # Check-in Button Card
│   └── LocationStatus.tsx   # GPS Status Display
├── contexts/                 # React Context
│   └── SettingsContext.tsx  # Global Settings Provider
├── hooks/                    # Custom Hooks
│   └── useAuth.ts           # Authentication Hook
├── lib/                      # Utility Functions
│   ├── firebase.ts          # Firebase Config
│   ├── firestore.ts         # Firestore Functions
│   ├── geolocation.ts       # GPS Functions
│   └── cloudinary.ts        # Image Upload
├── types/                    # TypeScript Types
└── public/                   # Static Assets
```

---

## 📱 วิธี Deploy บน Vercel

1. **Push โค้ดขึ้น GitHub**
2. **เข้า Vercel Dashboard** → New Project
3. **เลือก Repository** ที่สร้าง
4. **ตั้งค่า Environment Variables** (คัดลอกจาก `.env.local`)
5. **Deploy** 🚀

---

## � Security Best Practices

### Firestore Security Rules
- ผู้ใช้ทั่วไปอ่าน/เขียนได้เฉพาะข้อมูลตัวเอง
- Admin เท่านั้นที่แก้ไข Settings ได้
- Attendance records ห้ามแก้ไขหลังสร้าง

### Cloudinary
- ใช้ Upload Preset แบบ **Unsigned**
- ตั้งค่า **File Size Limit** (เช่น 5MB)
- จำกัด **File Type** เฉพาะ `.jpg`, `.png`, `.webp`
- เปิด **Cloudinary Transformations** เพื่อ Optimize รูปอัตโนมัติ

---

## 🎯 การใช้งาน (Usage Guide)

### พนักงาน (User)
1. **Login:** ล็อกอินด้วย Email/Password
2. **Set Name:** ตั้งชื่อ-นามสกุลที่หน้า Dashboard (ปุ่ม Settings)
3. **Check Location:** ตรวจสอบว่าอยู่ในรัศมีที่อนุญาต (กรอบสีเขียว = OK)
4. **Check-in:** กดปุ่มลงเวลาตามช่วง → ถ่ายรูป → ยืนยัน
5. **View History:** ดูประวัติการลงเวลาย้อนหลัง

### Admin
1. **System Settings:** ตั้งค่าพิกัดออฟฟิศและรัศมี
2. **Daily Report:** ดูรายชื่อพนักงานที่ลงเวลาในวันนั้น
3. **Monthly Report:** ดูสรุปการมาทำงานรายเดือน
4. **Search:** ค้นหาพนักงานตามชื่อ
5. **Sort:** เรียงข้อมูลตามชื่อหรือเวลา

---

## 📸 Screenshots

*(เพิ่ม screenshots ของ UI ได้ที่นี่)*

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

**Developed with ❤️ by Phatitee**
