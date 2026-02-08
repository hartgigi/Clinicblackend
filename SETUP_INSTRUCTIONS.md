# 🚀 Backend Setup Instructions

## ขั้นตอนที่ 1: Setup Environment Variables

### 1.1 ตรวจสอบว่าไฟล์ .env ถูกสร้างแล้ว
```bash
# ไฟล์ .env ควรถูกสร้างแล้วจาก .env.example
```

### 1.2 แก้ไขไฟล์ .env

เปิดไฟล์ `.env` และกรอกข้อมูลต่อไปนี้:

#### Firebase Admin SDK
1. ไปที่ [Firebase Console](https://console.firebase.google.com/)
2. เลือก project `clinic-ai-system`
3. ไปที่ ⚙️ Project Settings → Service Accounts
4. คลิก "Generate new private key"
5. Download JSON file
6. เปิด JSON file และ copy:
   - `private_key` → ใส่ใน `FIREBASE_PRIVATE_KEY` (ต้องมี `\n` ใน string)
   - `client_email` → ใส่ใน `FIREBASE_CLIENT_EMAIL`

**ตัวอย่าง:**
```env
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@clinic-ai-system.iam.gserviceaccount.com"
```

#### Claude API Key
1. ไปที่ [Anthropic Console](https://console.anthropic.com/)
2. สร้าง API key ใหม่
3. Copy ไปใส่ใน `ANTHROPIC_API_KEY`

**ตัวอย่าง:**
```env
ANTHROPIC_API_KEY="sk-ant-api03-..."
```

#### LINE Credentials (ถ้าต้องการใช้ LINE)
1. ไปที่ [LINE Developers Console](https://developers.line.biz/)
2. สร้าง Provider (ถ้ายังไม่มี)
3. สร้าง Messaging API Channel
4. Copy:
   - Channel Secret → `LINE_CHANNEL_SECRET`
   - Channel Access Token → `LINE_CHANNEL_ACCESS_TOKEN`

#### Facebook Credentials (ถ้าต้องการใช้ Facebook)
1. ไปที่ [Facebook Developers](https://developers.facebook.com/)
2. สร้าง App
3. เพิ่ม Messenger product
4. Generate Page Access Token
5. ตั้งค่า Verify Token (ใช้คำอะไรก็ได้ เช่น "my-verify-token-123")

## ขั้นตอนที่ 2: Run Development Server

### 2.1 ตรวจสอบ dependencies
```bash
npm install
```

### 2.2 Run server
```bash
npm run dev
```

คุณจะเห็น:
```
🚀 Server running on port 3000
📡 Webhook endpoints:
   - POST /webhook/line
   - GET/POST /webhook/facebook
   - GET/POST /webhook/instagram
   - POST /webhook/web
```

### 2.3 Test Health Check
เปิด browser ไปที่: `http://localhost:3000/health`

ควรเห็น:
```json
{
  "status": "ok",
  "timestamp": "2024-..."
}
```

## ขั้นตอนที่ 3: Test with ngrok (สำหรับ local development)

### 3.1 Install ngrok
```bash
npm install -g ngrok
```

### 3.2 Expose local server
```bash
ngrok http 3000
```

คุณจะได้ URL แบบนี้:
```
Forwarding  https://xxxx-xxx-xxx-xxx.ngrok-free.app -> http://localhost:3000
```

### 3.3 ใช้ ngrok URL สำหรับตั้งค่า webhook

#### LINE:
- ไปที่ LINE Developers Console → Webhook URL
- ใส่: `https://xxxx-xxx-xxx-xxx.ngrok-free.app/webhook/line`

#### Facebook:
- ไปที่ Facebook Developers → Webhooks
- Callback URL: `https://xxxx-xxx-xxx-xxx.ngrok-free.app/webhook/facebook`
- Verify Token: ใส่ token ที่ตั้งไว้ใน `.env`

## ⚠️ หมายเหตุสำคัญ

1. **ไม่ต้องหยุด npm run dev** ก่อนสร้างไฟล์ .env
2. **แต่ถ้าแก้ไข .env หลังจาก server รันแล้ว** ต้อง restart server (Ctrl+C แล้วรันใหม่)
3. **Webhook ต้องใช้ HTTPS** - ใช้ ngrok สำหรับ local dev
4. **Firebase Private Key** ต้องมี `\n` ใน string (ไม่ใช่ newline จริง)

## ✅ Checklist

- [ ] สร้างไฟล์ .env จาก .env.example
- [ ] กรอก Firebase credentials
- [ ] กรอก Claude API key
- [ ] (Optional) กรอก LINE credentials
- [ ] (Optional) กรอก Facebook credentials
- [ ] Run `npm run dev`
- [ ] Test health check
- [ ] Setup ngrok (ถ้าต้องการทดสอบ webhook)

## 🐛 Troubleshooting

### Error: Firebase Admin SDK
- ตรวจสอบว่า `FIREBASE_PRIVATE_KEY` มี `\n` ถูกต้อง
- ตรวจสอบว่า `FIREBASE_CLIENT_EMAIL` ถูกต้อง

### Error: Claude API
- ตรวจสอบว่า API key ถูกต้อง
- ตรวจสอบว่า account มี credit

### Server ไม่ start
- ตรวจสอบว่า port 3000 ไม่ถูกใช้
- ดู error message ใน console


