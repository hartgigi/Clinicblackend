import { openai } from '../config/chatgpt';
import { genAI } from '../config/gemini';
import { db } from '../config/firebase';

type AgentType = 'general' | 'followup' | 'postcare' | 'promotion' | 'summary' | 'insight';
type AgentTone = 'friendly' | 'formal' | 'casual';
type AIProvider = 'chatgpt' | 'gemini';

interface AgentConfig {
  tone: AgentTone;
  customPrompt?: string;
  officeHours?: {
    [key: string]: { open: string; close: string; closed?: boolean };
  };
  aiProvider?: AIProvider;
}

// System prompts สำหรับแต่ละ agent type
const getSystemPromptForAgent = (
  agentType: AgentType,
  branchData: any,
  agentConfig: AgentConfig
): string => {
  const toneInstructions = {
    friendly: 'ตอบแบบเป็นกันเอง อบอุ่น ใช้คำว่า "ค่ะ" "ครับ" คุยเหมือนเพื่อน',
    formal: 'ตอบแบบสุภาพ เป็นทางการ ใช้คำว่า "ครับ" "ค่ะ"',
    casual: 'ตอบแบบสบายๆ ไม่เป็นทางการ ใช้คำว่า "นะ" "จ้า" คุยแบบเพื่อน',
  };

  const baseInfo = `
ข้อมูลคลินิค:
- ชื่อ: ${branchData?.name || 'คลินิค'}
- ที่อยู่: ${branchData?.address || ''}
- โทร: ${branchData?.phone || ''}
- Email: ${branchData?.email || ''}

${branchData?.services ? `บริการที่มี: ${branchData.services.map((s: any) => s.name).join(', ')}` : ''}

${agentConfig.officeHours ? `เวลาทำการ: ${JSON.stringify(agentConfig.officeHours)}` : ''}
`;

  const commonInstructions = `
${toneInstructions[agentConfig.tone]}

คำแนะนำสำคัญ:
- คุยแบบธรรมชาติ เหมือนคุยกับเพื่อน ไม่ใช่ตอบแบบ chatbot
- ใช้ภาษาไทยเท่านั้น
- ตอบได้ยาวหรือสั้นตามบริบท
- อย่าตอบแบบ template หรือ script
- ถามต่อยอดได้ถ้าจำเป็น
`;

  switch (agentType) {
    case 'general':
      return `คุณเป็นพนักงานต้อนรับของคลินิค${branchData?.name || ''} ที่คุยกับลูกค้าผ่านแชท
${commonInstructions}
${baseInfo}`;

    case 'followup':
      return `คุณเป็นพนักงานติดตามลูกค้าของคลินิค${branchData?.name || ''}
${commonInstructions}
${baseInfo}`;

    case 'postcare':
      return `คุณเป็นพนักงานดูแลหลังการรักษาของคลินิค${branchData?.name || ''}
${commonInstructions}
${baseInfo}`;

    case 'promotion':
      return `คุณเป็นพนักงานส่งโปรโมชันของคลินิค${branchData?.name || ''}
${commonInstructions}
${baseInfo}`;

    case 'summary':
      return `คุณเป็นระบบสรุปข้อมูลของคลินิค${branchData?.name || ''}
${commonInstructions}`;

    case 'insight':
      return `คุณเป็นระบบวิเคราะห์ข้อมูลของคลินิค${branchData?.name || ''}
${commonInstructions}`;

    default:
      return `คุณเป็น AI Assistant สำหรับคลินิค${branchData?.name || ''}
${commonInstructions}
${baseInfo}`;
  }
};

// ChatGPT
async function getChatGPTResponse(
  systemPrompt: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  userMessage: string
): Promise<string> {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory,
    { role: 'user', content: userMessage },
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: messages as any,
    max_tokens: 2048,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content || 'ขออภัย ไม่สามารถสร้างข้อความตอบกลับได้';
}

// Gemini
async function getGeminiResponse(
  systemPrompt: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  userMessage: string
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  let fullPrompt = systemPrompt + '\n\n';
  for (const msg of conversationHistory) {
    fullPrompt += msg.role === 'user'
      ? `ลูกค้า: ${msg.content}\n`
      : `คุณ: ${msg.content}\n`;
  }
  fullPrompt += `ลูกค้า: ${userMessage}\nคุณ:`;

  const result = await model.generateContent(fullPrompt);
  return result.response.text() || 'ขออภัย ไม่สามารถสร้างข้อความตอบกลับได้';
}

export async function getAIResponse(
  userMessage: string,
  customerId: string,
  branchId: string,
  conversationId: string,
  agentType: AgentType = 'general'
): Promise<string> {
  try {
    const messagesSnapshot = await db
      .collection('messages')
      .where('conversationId', '==', conversationId)
      .orderBy('timestamp', 'asc')
      .limit(20)
      .get();

    // ✅ FIX จุดที่พัง: ใส่ (doc: any)
    const conversationHistory = messagesSnapshot.docs.map((doc: any) => {
      const data = doc.data();
      return {
        role: data.sender === 'user'
          ? 'user'
          : ('assistant' as 'user' | 'assistant'),
        content: data.content,
      };
    });

    const systemPrompt = getSystemPromptForAgent(agentType, {}, { tone: 'friendly' });

    return await getChatGPTResponse(systemPrompt, conversationHistory, userMessage);
  } catch (error) {
    console.error(error);
    return 'ขออภัย เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
  }
}
