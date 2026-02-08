import { Request, Response } from 'express';
import crypto from 'crypto';
import axios from 'axios';
import { getAIResponse } from '../services/aiService';
import { saveMessage, getOrCreateConversation, getOrCreateCustomer } from '../services/messageService';

const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET || '';
const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN || '';

// Verify LINE signature
function verifyLineSignature(body: string, signature: string): boolean {
  const hash = crypto
    .createHmac('sha256', LINE_CHANNEL_SECRET)
    .update(body)
    .digest('base64');
  return hash === signature;
}

// Send message to LINE
async function sendLineMessage(userId: string, message: string) {
  try {
    await axios.post(
      'https://api.line.me/v2/bot/message/push',
      {
        to: userId,
        messages: [
          {
            type: 'text',
            text: message,
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`,
        },
      }
    );
  } catch (error) {
    console.error('Error sending LINE message:', error);
    throw error;
  }
}

export async function handleLineWebhook(req: Request, res: Response) {
  try {
    // Verify signature
    const signature = req.headers['x-line-signature'] as string;
    const body = JSON.stringify(req.body);
    
    if (!verifyLineSignature(body, signature)) {
      console.error('Invalid LINE signature');
      return res.status(401).send('Unauthorized');
    }

    const { events } = req.body;

    for (const event of events) {
      if (event.type === 'message' && event.message.type === 'text') {
        const userId = event.source.userId;
        const userMessage = event.message.text;
        const replyToken = event.replyToken;

        // Get or create customer (using LINE userId)
        // For LINE, we need to get user profile first
        let customerName: string | undefined;
        try {
          const profileRes = await axios.get(
            `https://api.line.me/v2/bot/profile/${userId}`,
            {
              headers: {
                Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`,
              },
            }
          );
          customerName = profileRes.data.displayName;
        } catch (err) {
          console.warn('Could not get LINE profile:', err);
        }

        // Get branchId from environment variable or webhook config
        // TODO: Map LINE userId to branchId from webhook config
        const branchId = process.env.DEFAULT_BRANCH_ID || 'default-branch-id';

        // Get or create customer
        const customerId = await getOrCreateCustomer(
          userId,
          branchId,
          'line',
          customerName
        );

        // Get or create conversation
        const conversationId = await getOrCreateConversation(
          customerId,
          branchId,
          'line'
        );

        // Save user message
        await saveMessage(
          conversationId,
          userMessage,
          'user',
          branchId,
          customerId,
          'line'
        );

        // Get AI response (ใช้ general agent สำหรับแชทปกติ)
        const aiResponse = await getAIResponse(
          userMessage,
          customerId,
          branchId,
          conversationId,
          'general'
        );

        // Save AI message
        await saveMessage(
          conversationId,
          aiResponse,
          'ai',
          branchId,
          customerId,
          'line',
          'general'
        );

        // Send reply to LINE
        await axios.post(
          'https://api.line.me/v2/bot/message/reply',
          {
            replyToken,
            messages: [
              {
                type: 'text',
                text: aiResponse,
              },
            ],
          },
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`,
            },
          }
        );
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling LINE webhook:', error);
    res.status(500).send('Internal Server Error');
  }
}


