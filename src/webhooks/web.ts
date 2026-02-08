import { Request, Response } from 'express';
import { getAIResponse } from '../services/aiService';
import { saveMessage, getOrCreateConversation, getOrCreateCustomer } from '../services/messageService';

export async function handleWebChat(req: Request, res: Response) {
  try {
    const { message, customerId, branchId, conversationId, agentType } = req.body;

    if (!message || !branchId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // ใช้ general agent เป็น default สำหรับแชทปกติ
    const finalAgentType = agentType || 'general';

    // Get or create customer
    const finalCustomerId = customerId || await getOrCreateCustomer(
      `web-${Date.now()}`,
      branchId,
      'web'
    );

    // Get or create conversation
    const finalConversationId = conversationId || await getOrCreateConversation(
      finalCustomerId,
      branchId,
      'web'
    );

    // Save user message
    await saveMessage(
      finalConversationId,
      message,
      'user',
      branchId,
      finalCustomerId,
      'web'
    );

    // Get AI response
    const aiResponse = await getAIResponse(
      message,
      finalCustomerId,
      branchId,
      finalConversationId,
      finalAgentType
    );

    // Save AI message
    await saveMessage(
      finalConversationId,
      aiResponse,
      'ai',
      branchId,
      finalCustomerId,
      'web',
      finalAgentType
    );

    res.json({
      success: true,
      response: aiResponse,
      conversationId: finalConversationId,
      customerId: finalCustomerId,
    });
  } catch (error) {
    console.error('Error handling web chat:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}


