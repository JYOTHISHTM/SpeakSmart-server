import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import fillBlanksRouter from "./routes/fillInBlanks";
import wordRoutes from "./routes/wordRoutes";
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API is running 🚀");
});


app.use("/api/words", wordRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/fill-blanks", fillBlanksRouter);


export default app;