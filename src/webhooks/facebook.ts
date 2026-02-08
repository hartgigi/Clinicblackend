import { Request, Response } from 'express';
import axios from 'axios';
import { getAIResponse } from '../services/aiService';
import { saveMessage, getOrCreateConversation, getOrCreateCustomer } from '../services/messageService';

const FACEBOOK_VERIFY_TOKEN = process.env.FACEBOOK_VERIFY_TOKEN || '';
const FACEBOOK_PAGE_ACCESS_TOKEN = process.env.FACEBOOK_PAGE_ACCESS_TOKEN || '';

// Send message to Facebook
async function sendFacebookMessage(psid: string, message: string) {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/me/messages?access_token=${FACEBOOK_PAGE_ACCESS_TOKEN}`,
      {
        recipient: { id: psid },
        message: { text: message },
      }
    );
  } catch (error) {
    console.error('Error sending Facebook message:', error);
    throw error;
  }
}

export async function handleFacebookWebhook(req: Request, res: Response) {
  try {
    // Webhook verification (GET request)
    if (req.method === 'GET') {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      if (mode === 'subscribe' && token === FACEBOOK_VERIFY_TOKEN) {
        return res.status(200).send(challenge);
      } else {
        return res.status(403).send('Forbidden');
      }
    }

    // Handle webhook events (POST request)
    const { entry } = req.body;

    for (const entryItem of entry) {
      const messaging = entryItem.messaging;

      for (const event of messaging) {
        if (event.message && !event.message.is_echo) {
          const psid = event.sender.id;
          const messageText = event.message.text;
          const timestamp = event.timestamp;

          // Get branchId from environment variable or webhook config
          // TODO: Map Facebook Page ID to branchId
          const branchId = process.env.DEFAULT_BRANCH_ID || 'default-branch-id';

          // Get or create customer
          const customerId = await getOrCreateCustomer(
            psid,
            branchId,
            'facebook'
          );

          // Get or create conversation
          const conversationId = await getOrCreateConversation(
            customerId,
            branchId,
            'facebook'
          );

          // Save user message
          await saveMessage(
            conversationId,
            messageText,
            'user',
            branchId,
            customerId,
            'facebook'
          );

          // Get AI response (ใช้ general agent สำหรับแชทปกติ)
          const aiResponse = await getAIResponse(
            messageText,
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
            'facebook',
            'general'
          );

          // Send reply to Facebook
          await sendFacebookMessage(psid, aiResponse);
        }
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling Facebook webhook:', error);
    res.status(500).send('Internal Server Error');
  }
}


