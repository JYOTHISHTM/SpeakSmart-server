import { Schema, model } from "mongoose";

const wordSchema = new Schema({
  word: String,
  meaning: String,
  sentences: [String],
 isSaved: {         // 👈 ADD THIS
    type: Boolean,
    default: false
  },
  date: {
    type: String, // store YYYY-MM-DD
    unique: true,
  },
}, { timestamps: true });

export default model("Word", wordSchema);