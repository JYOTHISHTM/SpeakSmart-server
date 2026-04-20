import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.VITE_GEMINI_API_KEY!);

export const generateWord = async () => {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const prompt = `
Generate a "Word of the Day".

Return JSON:
{
  "word": "",
  "meaning": "",
  "sentences": ["", "", ""]
}
`;

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
};