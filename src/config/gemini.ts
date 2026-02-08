import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('⚠️  GEMINI_API_KEY is not set. Gemini will not work.');
}

export const genAI = new GoogleGenerativeAI(apiKey || '');

