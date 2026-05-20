import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export const getAIInsight = async (data: any, context: string) => {
  if (!genAI) {
    return "AI Insights currently offline. Please configure VITE_GEMINI_API_KEY in your .env file.";
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `
      You are a high-end Swiss wellness consultant for an athlete. 
      Context: ${context}
      Data: ${JSON.stringify(data)}
      
      Task: Provide a single-sentence, hyper-personalized insight or recommendation based on this data. 
      
      Analysis Guide:
      - If the data window is short (e.g., 7D), focus on acute changes, recovery quality, and immediate actions.
      - If the data window is long (e.g., 30D or 90D), focus on overall trends, consistency patterns, and progress toward long-term physiological adaptation.
      
      Style: Minimalist, direct, premium, slightly encouraging but objective. 
      Avoid generic advice. Use specific numbers from the data.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "Unable to generate insight at this moment.";
  }
};
