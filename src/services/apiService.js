const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const callClaude = async (messages) => {
  if (!GROQ_API_KEY) {
    throw new Error('API Key não encontrada no .env');
  }

  console.log('🚀 Chamando Groq...');

  const groqMessages = messages.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'assistant',
    content: msg.content
  }));

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: groqMessages,
        max_tokens: 400,  // 👈 REDUZIDO!
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('✅ API Success');
    return data.choices[0].message.content;
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
};