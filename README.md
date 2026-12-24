# 🛺 Karachi Ki Awaaz (کراچی کی آواز)

**CodeStorm Karachi – Hack Day 2026**
Track: **MeriSaaf – Public Safety** · Bonus: **Best Use of Google Gemini API**

> *"Bolo apni problem, Karachi sunay ga"*

Citizens record or type a public-safety issue (broken footpath, dead streetlight,
open manhole, unsafe/harassment-prone spot, fire/electrical hazard...) in Urdu,
Roman Urdu or English. **Google Gemini** transcribes/understands it, classifies
the category + severity, writes a clean bilingual (Urdu + English) report, and
pins it on a live **Karachi Pulse Map**. A dashboard shows Gemini-generated
weekly trend insights.

Design: clean modern UI (emerald accent, dark hero panel, Inter font, Lucide
icons), split-view Pulse Map (list + map), animated mic button with waveform.

---

## 🧱 Stack

- **Frontend:** React 19 + Vite + Tailwind CSS v4 + React Router + Leaflet (map)
- **Backend:** Node.js + Express
- **AI:** Google Gemini API (`gemini-2.0-flash`, multimodal: audio + text)
- **Storage:** simple JSON file (no external DB account needed — zero setup)
- **Offline fallback:** `server/lib/fallbackAnalyzer.js` — a keyword-based
  local analyzer that kicks in automatically if the Gemini API call fails for
  any reason (invalid key, quota, no internet). **The app never shows an
  error to the end user** — it always returns a structured bilingual report,
  live demo never breaks even if Gemini is down.

## 📁 Structure

```
karachi-ki-awaaz/
├─ client/          # React frontend (Vite)
│  └─ src/
│     ├─ pages/     # Report.jsx, MapView.jsx, Dashboard.jsx
│     ├─ components/
│     └─ lib/api.js
└─ server/          # Express backend
   ├─ index.js
   ├─ routes/reports.js
   ├─ lib/gemini.js   # Gemini prompt + call logic
   ├─ lib/db.js       # tiny JSON file store
   └─ data/db.json    # reports get saved here
```

## 🔑 Setup

### 1. Get a free Gemini API key (optional for testing, required for real AI)
Go to **https://aistudio.google.com/apikey** → Create API key.

⚠️ **Known 2026 issue:** Google now requires the key's Google Cloud project
to have **billing linked** (even on the free tier / $300 trial) or the API
returns `API_KEY_INVALID` even with a perfectly formatted key. If you don't
have a card, ask the event's Google Cloud/Gemini booth/mentors for a working
key or credits — this hackathon is co-organized with Google Cloud.
**The app works and demos fine even without a valid key** — see "Offline
fallback" above.

### 2. Backend

```powershell
cd server
copy .env.example .env
```
Open `.env` and paste your key into `GEMINI_API_KEY=...`

```powershell
npm install
npm run dev
```
Server runs at **http://localhost:5000**

### 3. Frontend (new terminal)

```powershell
cd client
npm install
npm run dev
```
App runs at **http://localhost:5173** (already proxies `/api` → port 5000, see
`vite.config.js`).

### 4. Open it
Go to `http://localhost:5173` in Chrome/Edge (mic access needs a real browser,
not the Claude preview pane, for live recording). Allow microphone access when
prompted.

---

## 🗣️ How it works

1. **Report page (`/`)** — user taps the mic, speaks their issue (or types it
   as a fallback), browser's `MediaRecorder` captures audio → sent to
   `POST /api/reports` as `multipart/form-data`.
2. **`server/lib/gemini.js`** sends the audio (or text) to Gemini with a
   structured-JSON prompt: transcribe → classify category/severity → generate
   bilingual title/description → recommend an action.
3. Result is saved to `server/data/db.json` with a lat/lng (device geolocation
   if granted, else a randomized point near Karachi for demo purposes).
4. **Pulse Map (`/map`)** — Leaflet map, color-coded pins by severity
   (red = Critical, gold = Medium, teal = Low), filterable by category.
5. **Insights (`/dashboard`)** — stat cards + a Gemini-generated weekly trend
   summary (top category, hotspot area) over all stored reports.

## 🎤 Demo tips

- If the hackathon venue's wifi/judging laptop has no mic permission or is
  noisy, use the **"Prefer typing instead"** fallback — it hits the exact same
  pipeline via text instead of audio.
- **6 demo reports are already seeded** (`server/data/db.json`) across
  different Karachi areas and categories so Map/Insights aren't empty for
  judges. Add more any time by submitting through the Report page, or delete
  the file's contents to reset.
- Mention in your pitch: Gemini isn't a bolted-on chatbot — it's the **core
  engine** doing transcription + classification + bilingual generation +
  trend analysis, which is what should win "Best Use of Gemini API" too. If
  the live key isn't working during judging, the offline fallback keeps the
  full experience working end-to-end.

## ⚠️ Notes

- `server/data/db.json` is the whole "database" — fine for a hackathon demo,
  resets are just editing/deleting that file.
- No Firebase/cloud account needed — one Gemini API key is the only secret.
