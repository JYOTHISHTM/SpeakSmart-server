import app from "./app";
import dotenv from "dotenv";
import connectDB from "./config/db";

dotenv.config();

// 🔥 CONNECT DB FIRST
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});