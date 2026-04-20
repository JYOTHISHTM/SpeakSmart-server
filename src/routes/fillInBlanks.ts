

import { Router, Request, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const router = Router();

// -------- MULTI API KEYS --------
const keys = process.env.VITE_GEMINI_API_KEY?.split(",") || [];

async function generateWithFallback(prompt: string) {
  let lastError;

  for (const key of keys) {
    try {
      const genAI = new GoogleGenerativeAI(key.trim());

      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: {
          responseMimeType: "application/json",
        },
      });

      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (err: any) {
      lastError = err;

      // try next key only for quota issues
      if (
        !err.message?.toLowerCase().includes("quota") &&
        !err.message?.toLowerCase().includes("limit")
      ) {
        break;
      }
    }
  }

  throw lastError;
}

// -------- SHUFFLE --------
function shuffle(arr: string[]) {
  return arr.sort(() => Math.random() - 0.5);
}

// -------- ROUTE --------
router.post("/generate", async (req: Request, res: Response) => {
  try {
    const { difficulty = "medium", numBlanks = 5 } = req.body;

    const prompt = `
You are an expert English teacher creating a fill-in-the-blanks exercise.

Difficulty: ${difficulty}
Number of blanks: ${numBlanks}

Create ONE natural and engaging paragraph (80-150 words).
Replace exactly ${numBlanks} words with [BLANK_1] ... [BLANK_${numBlanks}].

Return ONLY valid JSON:

{
  "paragraph": "text...",
  "blanks": [
    {
      "id": 1,
      "correctWord": "word",
      "options": ["wrong1","wrong2","wrong3","word"],
      "hint": "simple meaning"
    }
  ]
}
`;

    const responseText = await generateWithFallback(prompt);
    const exercise = JSON.parse(responseText);

    if (!exercise.paragraph || !Array.isArray(exercise.blanks)) {
      throw new Error("Invalid AI response structure");
    }

    // shuffle options
    exercise.blanks = exercise.blanks.map((b: any) => ({
      ...b,
      options: shuffle(b.options),
    }));

    res.json(exercise);
  } catch (error: any) {
    console.error("❌ Error:", error);

    let message = "Failed to generate exercise";

    if (
      error.message?.toLowerCase().includes("quota") ||
      error.message?.toLowerCase().includes("limit")
    ) {
      message = "API limit exceeded. Try again later.";
    }

    res.status(500).json({
      error: message,
      details: error.message,
    });
  }
});

export default router;