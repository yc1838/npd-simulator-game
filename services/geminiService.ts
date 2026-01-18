import { GoogleGenAI } from "@google/genai";
import { NPD_SYSTEM_INSTRUCTION_EN, NPD_SYSTEM_INSTRUCTION_ZH, RESPONSE_SCHEMA } from "../constants";
import { Message, AIResponseSchema, Language } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateNPDResponse = async (
  history: Message[],
  userMessage: string,
  language: Language
): Promise<AIResponseSchema> => {
  try {
    const modelId = "gemini-2.0-flash"; 

    const systemInstruction = language === 'zh' ? NPD_SYSTEM_INSTRUCTION_ZH : NPD_SYSTEM_INSTRUCTION_EN;

    // Only keep last 6 messages to keep context tight and focused on immediate conflict
    const historyContext = history.slice(-6).map(msg => 
      `${msg.sender === 'user' ? 'Victim' : 'NPD'}: ${msg.text}`
    ).join('\n');

    const prompt = `
    HISTORY:
    ${historyContext}

    USER SAID:
    "${userMessage}"

    TASK:
    Reply as the NPD. 
    **CONSTRAINT**: Keep reply UNDER 20 WORDS. 
    Do NOT explain yourself. 
    Do NOT lecture. 
    Be dismissive or accusatory.
    
    Output JSON.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 1.2, // High temp for unpredictability/mood swings
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response");
    }

    return JSON.parse(responseText) as AIResponseSchema;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      reply: "...",
      subtext: "Silent treatment.",
      sanChange: -5,
      intimacyChange: 0,
      gameStatus: "CONTINUE",
      phaseAnalysis: "Stonewalling",
      options: ["...", "Say something!", "I'm sorry."]
    };
  }
};