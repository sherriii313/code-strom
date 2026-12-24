import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const MODEL_NAME = "gemini-2.0-flash";

const SYSTEM_PROMPT = `You are the AI engine behind "Karachi Ki Awaaz", a public safety reporting
platform for Karachi, Pakistan (MeriSaaf track). Citizens send a voice note or text message,
often in Urdu, Roman Urdu, or English (or a mix), describing a public safety hazard in their area
(e.g. broken footpath/road, open manhole, no streetlight, unsafe/harassment-prone spot, fire or
electrical hazard, stray animals, etc).

Your job: understand the message (transcribe audio if needed), and return ONLY a strict JSON
object with this exact shape, no markdown, no extra text:

{
  "transcript": "<what the citizen said, in the language they used>",
  "category": "<one of: Road & Footpath, Street Lighting, Open Manhole/Drainage, Harassment/Unsafe Area, Fire/Electrical Hazard, Other>",
  "severity": "<Low | Medium | Critical>",
  "title_en": "<short punchy English title, max 8 words>",
  "title_ur": "<same title translated to Urdu script>",
  "description_en": "<clean, formal 1-2 sentence English description of the issue>",
  "description_ur": "<same description in Urdu script>",
  "area_guess": "<area/neighbourhood name in Karachi if mentioned, else 'Unknown'>",
  "recommended_action": "<short recommendation for the relevant authority, in English>"
}

Severity guide: "Critical" = immediate risk to life (open manhole, exposed wires, major accident
spot), "Medium" = safety risk building up (broken footpath, no streetlight at night),
"Low" = nuisance/minor issue. Always respond with valid JSON only.`;

function stripCodeFences(text) {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

export async function analyzeReport({ text, audioBase64, mimeType }) {
  if (!genAI) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to server/.env (copy from .env.example)."
    );
  }

  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    generationConfig: { responseMimeType: "application/json" },
  });

  const parts = [{ text: SYSTEM_PROMPT }];

  if (audioBase64 && mimeType) {
    parts.push({
      inlineData: { data: audioBase64, mimeType },
    });
    parts.push({
      text: "The citizen's report is attached as an audio clip above. Transcribe it and analyze it as instructed.",
    });
  } else if (text) {
    parts.push({ text: `Citizen's report (text): "${text}"` });
  } else {
    throw new Error("No text or audio provided");
  }

  const result = await model.generateContent(parts);
  const raw = result.response.text();
  const cleaned = stripCodeFences(raw);

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error("Gemini did not return valid JSON: " + cleaned.slice(0, 300));
  }
}

export async function generateWeeklyInsight(reports) {
  if (!genAI) {
    return {
      summary_en: "Add GEMINI_API_KEY to see AI-generated weekly insights here.",
      summary_ur: "AI insights dekhne ke liye GEMINI_API_KEY set karein.",
    };
  }
  if (!reports.length) {
    return {
      summary_en: "No reports yet. Be the first to raise your awaaz!",
      summary_ur: "Abhi koi report nahi. Sab se pehle apni awaaz uthayein!",
    };
  }

  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    generationConfig: { responseMimeType: "application/json" },
  });

  const compact = reports.map((r) => ({
    category: r.category,
    severity: r.severity,
    area: r.area_guess,
  }));

  const prompt = `You are analyzing public safety reports for Karachi from the "Karachi Ki Awaaz" app.
Here is the raw data (JSON array of {category, severity, area}):
${JSON.stringify(compact)}

Return ONLY strict JSON of this shape:
{
  "summary_en": "<2-3 sentence punchy English summary of trends, mention top category and top area>",
  "summary_ur": "<same summary in Urdu script>",
  "top_category": "<most frequent category>",
  "top_area": "<most frequent area, or 'Various' if spread out>"
}`;

  const result = await model.generateContent(prompt);
  const cleaned = stripCodeFences(result.response.text());
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      summary_en: "Could not generate insight right now.",
      summary_ur: "Abhi insight generate nahi ho saka.",
    };
  }
}
