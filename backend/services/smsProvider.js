// Simple pluggable SMS provider. Replace implementation with Twilio or other gateway.
const util = require('util');

async function sendSms({to, message}){
  // For demo: log to console. For production, integrate Twilio / MSG91 / etc.
  console.log(`SMS -> ${to}: ${message}`);
  // Simulate async
  await new Promise(r=>setTimeout(r,100));
  return { success: true, provider: 'mock', messageId: `mock-${Date.now()}` };
}

module.exports = { sendSms };
