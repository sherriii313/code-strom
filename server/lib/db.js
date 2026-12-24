import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(__dirname, "..", "data", "db.json");

function load() {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ reports: [] }, null, 2));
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
