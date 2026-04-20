import { Router } from "express";
import Word from "../models/Word";
import { generateWord } from "../services/wordService";

const router = Router();

router.get("/daily", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    let word = await Word.findOne({ date: today });

    if (!word) {
      const data = await generateWord();
      word = await Word.create({ ...data, date: today });
    }

    // ✅ correct check
    const isAdded = word.isSaved;

    res.json({
      ...word.toObject(),
      isAdded,
    });

  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});
// SAVE word
router.post("/save", async (req, res) => {
  try {
    const word = await Word.findOne({ word: req.body.word });

    if (!word) {
      return res.status(404).json({ error: "Word not found" });
    }

    if (word.isSaved) {
      return res.json({ message: "Already saved" });
    }

    word.isSaved = true;
    await word.save();

    res.json(word);

  } catch {
    res.status(500).json({ error: "Failed to save" });
  }
});
// GET all words
router.get("/", async (req, res) => {
  const words = await Word.find({ isSaved: true }).sort({ createdAt: -1 });
  res.json(words);
});
export default router;