import { db } from '../config/firebase';
import { FieldValue } from 'firebase-admin/firestore';

export async function saveMessage(
  conversationId: string,
  content: string,
  sender: 'user' | 'ai' | 'admin',
  branchId: string,
  customerId: string,
  channel: string,
  agentType?: string
) {
  try {
    // Save message
    const messageRef = db.collection('messages').doc();
    await messageRef.set({
      conversationId,
      content,
      sender,
      branchId,
      timestamp: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      ...(agentType && { agentType }),
    });

    // Update conversation
    const conversationRef = db.collection('conversations').doc(conversationId);
    await conversationRef.update({
      lastMessageAt: FieldValue.serverTimestamp(),
      ...(sender === 'user' && { status: 'new' }),
    });

    // Update customer lastContactAt
    const customerRef = db.collection('customers').doc(customerId);
    await customerRef.update({
      lastContactAt: FieldValue.serverTimestamp(),
    });

    return messageRef.id;
  } catch (error) {
    console.error('Error saving message:', error);
    throw error;
  }
}

export async function getOrCreateConversation(
  customerId: string,
  branchId: string,
  channel: string
): Promise<string> {
  try {
    // Check for existing active conversation
    const existingConv = await db
      .collection('conversations')
      .where('customerId', '==', customerId)
      .where('branchId', '==', branchId)
      .where('status', 'in', ['new', 'following'])
      .orderBy('lastMessageAt', 'desc')
      .limit(1)
      .get();

    if (!existingConv.empty) {
      return existingConv.docs[0].id;
    }

    // Create new conversation
    const conversationRef = db.collection('conversations').doc();
    await conversationRef.set({
      customerId,
      branchId,
      channel,
      status: 'new',
      lastMessageAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    });

    return conversationRef.id;
  } catch (error) {
    console.error('Error getting/creating conversation:', error);
    throw error;
  }
}

export async function getOrCreateCustomer(
  userId: string,
  branchId: string,
  channel: string,
  name?: string,
  phone?: string,
  email?: string
): Promise<string> {
  try {
    // Try to find existing customer by userId (platform-specific ID)
    const existingCustomer = await db
      .collection('customers')
      .where('branchId', '==', branchId)
      .where('platformUserId', '==', userId)
      .limit(1)
      .get();

    if (!existingCustomer.empty) {
      const customerId = existingCustomer.docs[0].id;
      // Update customer info if provided
      if (name || phone || email) {
        await db.collection('customers').doc(customerId).update({
          ...(name && { name }),
          ...(phone && { phone }),
          ...(email && { email }),
          lastContactAt: FieldValue.serverTimestamp(),
        });
      }
      return customerId;
    }

    // Create new customer
    const customerRef = db.collection('customers').doc();
    await customerRef.set({
      branchId,
      channel,
      platformUserId: userId,
      ...(name && { name }),
      ...(phone && { phone }),
      ...(email && { email }),
      createdAt: FieldValue.serverTimestamp(),
      lastContactAt: FieldValue.serverTimestamp(),
    });

    return customerRef.id;
  } catch (error) {
    console.error('Error getting/creating customer:', error);
    throw error;
  }
}


