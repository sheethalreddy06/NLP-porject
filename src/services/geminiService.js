import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function chatWithGemini(userMessage, chatHistory) {
  // Format history for @google/genai
  const contents = chatHistory.map(msg => ({
    role: msg.role === 'bot' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  }));
  
  contents.push({ role: 'user', parts: [{ text: userMessage }] });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
         systemInstruction: "You are a concise, helpful voice assistant. Provide brief conversational answers without complex markdown formatting.",
      }
    });
    return response.text;
  } catch (err) {
    console.error(err);
    throw err;
  }
}
