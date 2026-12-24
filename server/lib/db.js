import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedFile = path.join(__dirname, "..", "data", "db.json");
// Vercel's filesystem is read-only except /tmp, and /tmp doesn't persist
// across invocations — write there instead so new reports don't crash.
const file = process.env.VERCEL ? path.join("/tmp", "db.json") : seedFile;

function load() {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const seed = fs.existsSync(seedFile) ? fs.readFileSync(seedFile, "utf-8") : JSON.stringify({ reports: [] });
    fs.writeFileSync(file, seed);
  }
  const raw = fs.readFileSync(file, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    return { reports: [] };
  }
}

// Tiny lowdb-like wrapper so the rest of the app can keep using
// `await db.read()`, `db.data.reports`, `await db.write()`.
export const db = {
  data: load(),
  async read() {
    this.data = load();
  },
  async write() {
    fs.writeFileSync(file, JSON.stringify(this.data, null, 2));
  },
};
