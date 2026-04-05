// FILE: backend/tmp/test_ai.js
import dotenv from 'dotenv';
dotenv.config();
import axios from 'axios';

async function testAI() {
  const apiKey = process.env.GROQ_API_KEY;
  console.log('API Key present:', !!apiKey);
  if (!apiKey) {
    console.error('❌ GROQ_API_KEY not found in .env');
    return;
  }

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: "Say hello" }],
        temperature: 0.5,
        max_tokens: 10
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log('✅ AI Response:', response.data.choices[0].message.content);
  } catch (error) {
    console.error('❌ AI Request Failed:', error.response?.data || error.message);
  }
}

testAI();
