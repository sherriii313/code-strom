import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import reportsRouter from "./routes/reports.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", name: "Karachi Ki Awaaz API" });
});

app.use("/api/reports", reportsRouter);

app.listen(PORT, () => {
  console.log(`🚨 Karachi Ki Awaaz server running at http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn(
      "⚠️  GEMINI_API_KEY not set. Copy .env.example to .env and add your key."
    );
  }
});
