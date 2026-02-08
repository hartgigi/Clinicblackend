/**
 * Script สำหรับสร้าง test data ใน Firestore
 * ใช้สำหรับทดสอบ AI chat
 * 
 * วิธีใช้:
 * 1. ตั้งค่า Firebase credentials ใน .env
 * 2. รัน: npx ts-node scripts/createTestData.ts
 */

import { db } from '../src/config/firebase';

async function createTestData() {
  try {
    console.log('🚀 เริ่มสร้าง test data...\n');

    // 1. สร้าง Branch
    const branchId = 'test-branch-001';
    const branchData = {
      name: 'คลินิคทดสอบ',
      address: '123 ถนนทดสอบ แขวงทดสอบ เขตทดสอบ กรุงเทพฯ 10110',
      phone: '02-123-4567',
      email: 'test@clinic.com',
      officeHours: {
        monday: { open: '09:00', close: '18:00', closed: false },
        tuesday: { open: '09:00', close: '18:00', closed: false },
        wednesday: { open: '09:00', close: '18:00', closed: false },
        thursday: { open: '09:00', close: '18:00', closed: false },
        friday: { open: '09:00', close: '18:00', closed: false },
        saturday: { open: '09:00', close: '17:00', closed: false },
        sunday: { open: '09:00', close: '17:00', closed: true },
      },
      services: [
        { id: '1', name: 'ทำฟัน', description: 'ทำฟันทั่วไป', price: 500, duration: 30, category: 'ทันตกรรม' },
        { id: '2', name: 'ฟอกสีฟัน', description: 'ฟอกสีฟันด้วยเลเซอร์', price: 5000, duration: 60, category: 'ทันตกรรม' },
        { id: '3', name: 'ทำเล็บ', description: 'ทำเล็บมือ', price: 300, duration: 45, category: 'ความงาม' },
      ],
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection('branches').doc(branchId).set(branchData);
    console.log('✅ สร้าง Branch สำเร็จ:', branchId);
    console.log('   ชื่อ:', branchData.name);
    console.log('   ที่อยู่:', branchData.address);
    console.log('   โทร:', branchData.phone);
    console.log('');

    // 2. สร้าง Agent Configs (6 ตัว)
    const agentTypes: Array<'general' | 'followup' | 'postcare' | 'promotion' | 'summary' | 'insight'> = [
      'general',
      'followup',
      'postcare',
      'promotion',
      'summary',
      'insight',
    ];

    const agentNames = {
      general: 'Agent ตอบคำถามทั่วไป',
      followup: 'Agent ติดตามลูกค้า',
      postcare: 'Agent ดูแลหลังการรักษา',
      promotion: 'Agent ส่งโปรโมชัน',
      summary: 'Agent สรุปข้อมูล',
      insight: 'Agent วิเคราะห์ข้อมูล',
    };

    for (const agentType of agentTypes) {
      const agentData = {
        branchId,
        agentType,
        enabled: agentType === 'general', // เปิดเฉพาะ general agent
        tone: 'friendly' as const,
        officeHours: branchData.officeHours,
        customPrompt: agentType === 'general' 
          ? 'คุณเป็นพนักงานต้อนรับที่ใจดีและเป็นมิตร ช่วยตอบคำถามและแนะนำบริการให้ลูกค้า'
          : undefined,
        settings: {
          autoReply: true,
          followUpDelay: 24, // hours
          maxConversationsPerDay: 100,
        },
        aiProvider: 'chatgpt' as const, // ใช้ ChatGPT เป็น default
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const agentRef = db.collection('agents').doc();
      await agentRef.set(agentData);
      console.log(`✅ สร้าง ${agentNames[agentType]} สำเร็จ (ID: ${agentRef.id})`);
    }

    console.log('\n🎉 สร้าง test data สำเร็จทั้งหมด!\n');
    console.log('📝 ข้อมูลที่สร้าง:');
    console.log(`   - Branch ID: ${branchId}`);
    console.log(`   - Agents: ${agentTypes.length} ตัว (general, followup, postcare, promotion, summary, insight)`);
    console.log('\n💡 ใส่ค่าใน .env:');
    console.log(`   DEFAULT_BRANCH_ID="${branchId}"`);
    console.log('\n✨ พร้อมทดสอบแล้ว!');

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error);
    process.exit(1);
  }
}

// รัน script
createTestData()
  .then(() => {
    console.log('\n✅ เสร็จสิ้น');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });

