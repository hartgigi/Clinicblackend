import dotenv from 'dotenv';
dotenv.config(); // 👈 สำคัญมาก ต้องอยู่ก่อนใช้ process.env

import admin from 'firebase-admin';

const {
  FIREBASE_PROJECT_ID,
  FIREBASE_PRIVATE_KEY,
  FIREBASE_CLIENT_EMAIL,
} = process.env;

if (!FIREBASE_PROJECT_ID || !FIREBASE_PRIVATE_KEY || !FIREBASE_CLIENT_EMAIL) {
  console.error('ENV CHECK:', {
    FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL,
    HAS_PRIVATE_KEY: !!FIREBASE_PRIVATE_KEY,
  });

  throw new Error(
    'Missing Firebase configuration. Please set FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, and FIREBASE_CLIENT_EMAIL in .env file'
  );
}

const privateKey = FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
}

export const db = admin.firestore();
export const auth = admin.auth();
export default admin;
