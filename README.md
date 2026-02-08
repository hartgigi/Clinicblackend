# ClinicAI Backend

Backend server สำหรับรับ webhook จาก LINE, Facebook, Instagram, TikTok และใช้ AI (ChatGPT, Gemini) ตอบกลับอัตโนมัติ

## 🚀 Features

- ✅ LINE Webhook Integration
- ✅ Facebook Messenger Webhook Integration
- ✅ Instagram Webhook Integration
- ✅ Web Chat API
- ✅ ChatGPT & Gemini AI Integration
- ✅ 6 AI Agent Types (general, followup, postcare, promotion, summary, insight)
- ✅ Firestore Integration
- ✅ Auto-reply messages

## 📋 Prerequisites

- Node.js 18+
- Firebase Project (พร้อม Service Account)
- OpenAI API Key (สำหรับ ChatGPT)
- Google Gemini API Key (สำหรับ Gemini)
- LINE Channel Access Token & Secret
- Facebook Page Access Token

## 🔧 Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file:**
```env
PORT=3000
NODE_ENV=development

# Firebase Admin SDK
FIREBASE_PROJECT_ID=clinic-ai-system
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@clinic-ai-system.iam.gserviceaccount.com"

# AI APIs
OPENAI_API_KEY="sk-..." # สำหรับ ChatGPT
GEMINI_API_KEY="..." # สำหรับ Google Gemini

# Default Branch ID (ใช้ก่อนที่จะมี webhook config)
DEFAULT_BRANCH_ID="your-branch-id-here"

# LINE
LINE_CHANNEL_SECRET="..."
LINE_CHANNEL_ACCESS_TOKEN="..."

# Facebook
FACEBOOK_VERIFY_TOKEN="your-verify-token"
FACEBOOK_PAGE_ACCESS_TOKEN="..."
```

3. **Get Firebase Service Account:**
   - ไปที่ Firebase Console → Project Settings → Service Accounts
   - Generate new private key
   - Copy `private_key` และ `client_email` ไปใส่ใน `.env`

4. **Run development server:**
```bash
npm run dev
```

5. **Build for production:**
```bash
npm run build
npm start
```

## 📡 Webhook Endpoints

### LINE
- **POST** `/webhook/line`
- ตั้งค่า Webhook URL ใน LINE Developers Console

### Facebook
- **GET** `/webhook/facebook` (verification)
- **POST** `/webhook/facebook` (receive messages)
- ตั้งค่า Webhook URL ใน Facebook Developers

### Instagram
- **GET** `/webhook/instagram` (verification)
- **POST** `/webhook/instagram` (receive messages)

### Web Chat
- **POST** `/webhook/web`
- Body: `{ message, customerId?, branchId, conversationId? }`

## 🔐 Security

- LINE: Signature verification
- Facebook: Verify token
- All webhooks: HTTPS required (use ngrok for local dev)

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3000) |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | Yes |
| `FIREBASE_CLIENT_EMAIL` | Firebase client email | Yes |
| `OPENAI_API_KEY` | OpenAI API key (สำหรับ ChatGPT) | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | Yes |
| `DEFAULT_BRANCH_ID` | Default branch ID สำหรับ webhook | Yes |
| `LINE_CHANNEL_SECRET` | LINE channel secret | Yes |
| `LINE_CHANNEL_ACCESS_TOKEN` | LINE access token | Yes |
| `FACEBOOK_VERIFY_TOKEN` | Facebook verify token | Yes |
| `FACEBOOK_PAGE_ACCESS_TOKEN` | Facebook page token | Yes |

## 🧪 Testing with ngrok

```bash
# Install ngrok
npm install -g ngrok

# Run backend
npm run dev

# In another terminal, expose local server
ngrok http 3000

# Use the ngrok URL for webhook configuration
```

## 📚 API Documentation

### POST /webhook/web

Web chat API endpoint

**Request:**
```json
{
  "message": "สวัสดีครับ",
  "branchId": "branch-id",
  "customerId": "customer-id (optional)",
  "conversationId": "conversation-id (optional)",
  "agentType": "general (optional, default: general)"
}
```

**Agent Types:**
- `general` - ตอบคำถามทั่วไป (default)
- `followup` - ติดตามลูกค้าที่ยังไม่ได้จอง
- `postcare` - ติดตามหลังทำบริการ
- `promotion` - ส่งโปรโมชัน
- `summary` - สรุปข้อมูล
- `insight` - วิเคราะห์ข้อมูล

**Response:**
```json
{
  "success": true,
  "response": "สวัสดีครับ ยินดีให้บริการค่ะ",
  "conversationId": "conv-id",
  "customerId": "customer-id"
}
```

## 🚀 Deployment

### Deploy to Cloud Run (Google Cloud)

```bash
# Build
npm run build

# Deploy
gcloud run deploy clinic-ai-backend \
  --source . \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated
```

### Deploy to VPS

```bash
# Build
npm run build

# Use PM2 to run
pm2 start dist/index.js --name clinic-ai-backend
```

## 📝 TODO

- [ ] TikTok webhook implementation
- [ ] Webhook configuration from Firestore
- [ ] Rate limiting
- [ ] Message queue for high volume
- [ ] Analytics tracking
- [ ] Error monitoring

## 📄 License

Proprietary


