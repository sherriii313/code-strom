import { Router } from "express";
import multer from "multer";
import { db } from "../lib/db.js";
import { analyzeReport, generateWeeklyInsight } from "../lib/gemini.js";
import { fallbackAnalyze, fallbackInsight } from "../lib/fallbackAnalyzer.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Rough Karachi bounding box for randomizing demo pins if user doesn't share location
const KARACHI_CENTER = { lat: 24.8607, lng: 67.0011 };

function randomNearKarachi() {
  return {
    lat: KARACHI_CENTER.lat + (Math.random() - 0.5) * 0.25,
    lng: KARACHI_CENTER.lng + (Math.random() - 0.5) * 0.25,
  };
}

// GET all reports (for map + dashboard)
router.get("/", async (req, res) => {
  await db.read();
  const reports = [...db.data.reports].sort((a, b) => b.createdAt - a.createdAt);
  res.json(reports);
});

// POST a new report - accepts either multipart audio ("audio" field) or JSON { text }
router.post("/", upload.single("audio"), async (req, res) => {
  try {
    let analysis;
    let lat = req.body.lat ? parseFloat(req.body.lat) : null;
    let lng = req.body.lng ? parseFloat(req.body.lng) : null;

    if (!req.file && !req.body.text) {
      return res.status(400).json({ error: "Provide audio file or text" });
    }

    try {
      if (req.file) {
        const audioBase64 = req.file.buffer.toString("base64");
        analysis = await analyzeReport({
          audioBase64,
          mimeType: req.file.mimetype || "audio/webm",
        });
      } else {
        analysis = await analyzeReport({ text: req.body.text });
      }
    } catch (geminiErr) {
      // Gemini unavailable (invalid/missing key, quota, network, etc.) —
      // fall back to a local rule-based analyzer so the demo never breaks.
      console.warn("Gemini unavailable, using offline fallback:", geminiErr.message);
      analysis = fallbackAnalyze({ text: req.body.text });
    }

    if (lat === null || lng === null || Number.isNaN(lat) || Number.isNaN(lng)) {
      const rnd = randomNearKarachi();
      lat = rnd.lat;
      lng = rnd.lng;
    }

    await db.read();
    const report = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      ...analysis,
      lat,
      lng,
      createdAt: Date.now(),
    };
    db.data.reports.push(report);
    await db.write();

    res.status(201).json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Failed to analyze report" });
  }
});

// GET AI-generated weekly insight summary
router.get("/insights/summary", async (req, res) => {
  await db.read();
  try {
    const insight = await generateWeeklyInsight(db.data.reports);
    res.json(insight);
  } catch (err) {
    console.warn("Gemini unavailable for insights, using offline fallback:", err.message);
    res.json(fallbackInsight(db.data.reports));
  }
});

export default router;
