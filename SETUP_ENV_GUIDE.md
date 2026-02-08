# 📝 คู่มือการตั้งค่า .env สำหรับทดสอบ

## 🎯 สิ่งที่ต้องมีสำหรับทดสอบ (ไม่ต้องมี LINE/Facebook)

### 1. Firebase Service Account ⚙️

**ขั้นตอน:**
1. ไปที่ [Firebase Console](https://console.firebase.google.com)
2. เลือกโปรเจกต์ของคุณ (หรือสร้างใหม่)
3. คลิกที่ **⚙️ Project Settings** (มุมบนขวา)
4. ไปที่แท็บ **Service Accounts**
5. คลิก **Generate new private key**
6. จะได้ไฟล์ JSON ดาวน์โหลดมา

**วิธีใส่ใน .env:**
```env
# เปิดไฟล์ JSON ที่ดาวน์โหลดมา แล้วคัดลอก:
FIREBASE_PROJECT_ID="clinic-ai-system"  # จาก "project_id" ในไฟล์ JSON
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"  # จาก "private_key" ในไฟล์ JSON (ใส่ทั้งบรรทัด)
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@clinic-ai-system.iam.gserviceaccount.com"  # จาก "client_email" ในไฟล์ JSON
```

**⚠️ หมายเหตุ:** 
- `FIREBASE_PRIVATE_KEY` ต้องใส่ทั้ง `-----BEGIN PRIVATE KEY-----` ถึง `-----END PRIVATE KEY-----`
- ต้องมี `\n` ใน string (หรือกด Enter จริงๆ ใน .env)

---

### 2. OpenAI API Key (ChatGPT) 🤖

**ขั้นตอน:**
1. ไปที่ [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in หรือ Sign up (ใช้ email)
3. คลิก **Create new secret key**
4. ตั้งชื่อ key (เช่น "ClinicAI Test")
5. **คัดลอก key ทันที** (จะแสดงแค่ครั้งเดียว!)

**วิธีใส่ใน .env:**
```env
OPENAI_API_KEY="sk-..."
```

**💰 ราคา:**
- มี free tier แต่ต้องเติมเครดิตก่อน ($5 minimum)
- ราคา: ~$0.01-0.03 ต่อ 1,000 tokens
- สำหรับทดสอบ: ~$1-5 ก็พอ

**🔗 ลิงก์:**
- [OpenAI Platform](https://platform.openai.com/api-keys)
- [Pricing](https://openai.com/pricing)

---

### 3. Google Gemini API Key 🌟

**ขั้นตอน:**
1. ไปที่ [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in ด้วย Google Account
3. คลิก **Create API Key**
4. เลือกโปรเจกต์ (หรือสร้างใหม่)
5. **คัดลอก key**

**วิธีใส่ใน .env:**
```env
GEMINI_API_KEY="..."
```

**💰 ราคา:**
- มี free tier สำหรับทดสอบ
- ราคา: ฟรีสำหรับการใช้งานทั่วไป (มี quota limit)
- สำหรับทดสอบ: ฟรี!

**🔗 ลิงก์:**
- [Google AI Studio](https://makersuite.google.com/app/apikey)

---

### 4. DEFAULT_BRANCH_ID 🏢

**วิธีที่ 1: ใช้ Script (แนะนำ)**
```bash
# 1. ตั้งค่า Firebase credentials ใน .env ก่อน
# 2. รัน script:
npx ts-node scripts/createTestData.ts
```

Script จะสร้าง:
- Branch ID: `test-branch-001`
- 6 Agent configs (general, followup, postcare, promotion, summary, insight)

**วิธีที่ 2: สร้างเองใน Firestore**
1. ไปที่ [Firebase Console](https://console.firebase.google.com)
2. เลือกโปรเจกต์
3. ไปที่ **Firestore Database**
4. สร้าง Collection: `branches`
5. สร้าง Document ใหม่:
   - Document ID: `test-branch-001` (หรือชื่ออื่น)
   - Fields:
     ```json
     {
       "name": "คลินิคทดสอบ",
       "address": "123 ถนนทดสอบ",
       "phone": "02-123-4567",
       "email": "test@clinic.com",
       "status": "active",
       "createdAt": "2024-01-01T00:00:00Z",
       "updatedAt": "2024-01-01T00:00:00Z"
     }
     ```

**วิธีใส่ใน .env:**
```env
DEFAULT_BRANCH_ID="test-branch-001"
```

---

## 🚫 สิ่งที่ยังไม่ต้องมี (สำหรับทดสอบ)

### LINE, Facebook, Instagram, TikTok
**ไม่ต้องตั้งค่าตอนนี้!** 
- สามารถทดสอบผ่าน Web Chat API ได้เลย
- จะตั้งค่าตอนที่ต้องการเชื่อมต่อจริง

---

## ✅ Checklist

- [ ] Firebase Service Account (FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL)
- [ ] OpenAI API Key (OPENAI_API_KEY)
- [ ] Google Gemini API Key (GEMINI_API_KEY)
- [ ] DEFAULT_BRANCH_ID (สร้างผ่าน script หรือ Firestore)

---

## 🧪 ทดสอบหลังตั้งค่า

### 1. เริ่ม Server
```bash
npm run dev
```

### 2. ทดสอบ Web Chat API
```bash
curl -X POST http://localhost:3000/webhook/web \
  -H "Content-Type: application/json" \
  -d '{
    "message": "สวัสดีครับ",
    "branchId": "test-branch-001"
  }'
```

หรือใช้ Postman/Thunder Client:
- **URL:** `POST http://localhost:3000/webhook/web`
- **Body:**
  ```json
  {
    "message": "สวัสดีครับ",
    "branchId": "test-branch-001"
  }
  ```

---

## 📞 ต้องการความช่วยเหลือ?

ถ้ามีปัญหา:
1. เช็คว่า .env ตั้งค่าถูกต้อง
2. เช็คว่า Firebase credentials ถูกต้อง
3. เช็คว่า API keys ถูกต้อง
4. ดู logs ใน terminal

