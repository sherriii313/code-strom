// Offline / rule-based fallback — used automatically whenever the Gemini API
// call fails (e.g. invalid/unavailable key), so the app keeps working for
// demos. It is NOT as smart as Gemini, but gives a sensible structured
// result from simple keyword matching across English / Urdu / Roman Urdu.

const CATEGORY_RULES = [
  {
    category: "Fire/Electrical Hazard",
    keywords: [
      "fire", "aag", "wire", "short circuit", "spark", "cable", "tar khuli",
      "khuli tar", "tar lehra", "electric shock", "bijli ka tar", "bijli ki tar",
    ],
    severity: "Critical",
    title_en: "Fire/Electrical Hazard",
    title_ur: "آگ یا بجلی کا خطرہ",
    desc_en: "An exposed wire or fire hazard has been reported, requiring urgent attention.",
    desc_ur: "کھلی تار یا آگ لگنے کا خطرہ رپورٹ کیا گیا ہے جس پر فوری توجہ درکار ہے۔",
    action: "Send electrical safety team immediately to secure the hazard.",
  },
  {
    category: "Street Lighting",
    keywords: [
      "streetlight", "street light", "batti band", "lamp", "andhera",
      "andhiyara", "bulb fused", "light band",
    ],
    severity: "Medium",
    title_en: "Streetlight Not Working",
    title_ur: "اسٹریٹ لائٹ خراب ہے",
    desc_en: "A streetlight in the area appears to be non-functional, creating a safety risk at night.",
    desc_ur: "علاقے میں اسٹریٹ لائٹ خراب ہے جس سے رات کے وقت حفاظتی خطرہ پیدا ہو رہا ہے۔",
    action: "Dispatch electrical maintenance team to inspect and repair the streetlight.",
  },
  {
    category: "Open Manhole/Drainage",
    keywords: [
      "manhole", "gutter", "drain", "nala", "nali", "sewer", "gutar", "khula",
      "gaddha pani", "sewerage",
    ],
    severity: "Critical",
    title_en: "Open Manhole / Drainage Hazard",
    title_ur: "کھلا مین ہول / نکاسی آب کا مسئلہ",
    desc_en: "An open manhole or blocked drainage has been reported, posing an immediate safety risk.",
    desc_ur: "ایک کھلا مین ہول یا بند نالی رپورٹ کی گئی ہے جو فوری حفاظتی خطرہ ہے۔",
    action: "Urgently cover/repair the manhole and clear the drainage to prevent accidents.",
  },
  {
    category: "Road & Footpath",
    keywords: [
      "road", "footpath", "sadak", "gaddha", "pothole", "pul", "bridge",
      "crack", "toota", "tooti", "rasta",
    ],
    severity: "Medium",
    title_en: "Damaged Road or Footpath",
    title_ur: "ٹوٹی سڑک یا فٹ پاتھ",
    desc_en: "A damaged road or footpath has been reported, making the area difficult or unsafe to walk/drive through.",
    desc_ur: "سڑک یا فٹ پاتھ خراب ہونے کی اطلاع ملی ہے جس سے آمدورفت مشکل ہو گئی ہے۔",
    action: "Schedule road/footpath repair with the relevant municipal department.",
  },
  {
    category: "Harassment/Unsafe Area",
    keywords: [
      "harassment", "unsafe", "chain snatching", "chor", "dacoit", "chain",
      "mobile snatching", "dar", "khatarnak", "ladies", "women", "girl",
    ],
    severity: "Critical",
    title_en: "Unsafe Area Reported",
    title_ur: "غیر محفوظ علاقہ",
    desc_en: "Citizens have flagged this area as unsafe, with concerns about harassment or crime.",
    desc_ur: "شہریوں نے اس علاقے کو غیر محفوظ قرار دیا ہے، ہراسانی یا جرائم کے خدشات کے ساتھ۔",
    action: "Increase police patrolling and improve lighting/visibility in this area.",
  },
];

const AREA_LIST = [
  "Nazimabad", "Gulshan-e-Iqbal", "Gulshan", "Korangi", "Malir", "Liaquatabad",
  "Clifton", "Saddar", "North Karachi", "North Nazimabad", "Landhi", "Orangi",
  "Lyari", "DHA", "Defence", "PECHS", "Gulistan-e-Johar", "FB Area",
  "Federal B Area", "Shah Faisal", "Baldia", "Kemari", "Keamari", "SITE",
  "Model Colony", "Johar", "Nazimabad", "Surjani", "New Karachi",
];

function detectArea(text) {
  const lower = text.toLowerCase();
  for (const area of AREA_LIST) {
    if (lower.includes(area.toLowerCase())) return area;
  }
  return "Unknown";
}

function detectCategory(text) {
  const lower = text.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((k) => lower.includes(k.toLowerCase()))) {
      return rule;
    }
  }
  return {
    category: "Other",
    severity: "Low",
    title_en: "Public Safety Issue Reported",
    title_ur: "عوامی تحفظ کا مسئلہ رپورٹ ہوا",
    desc_en: "A citizen has reported a public safety concern in their area.",
    desc_ur: "ایک شہری نے اپنے علاقے میں حفاظتی مسئلے کی اطلاع دی ہے۔",
    action: "Route to the relevant municipal department for review.",
  };
}

export function fallbackAnalyze({ text }) {
  const input = text && text.trim() ? text.trim() : "Voice report received (offline mode)";
  const rule = detectCategory(input);
  const area = detectArea(input);

  return {
    transcript: input,
    category: rule.category,
    severity: rule.severity,
    title_en: rule.title_en,
    title_ur: rule.title_ur,
    description_en: rule.desc_en,
    description_ur: rule.desc_ur,
    area_guess: area,
    recommended_action: rule.action,
    _offline: true,
  };
}

export function fallbackInsight(reports) {
  if (!reports.length) {
    return {
      summary_en: "No reports yet. Be the first to raise your awaaz!",
      summary_ur: "ابھی کوئی رپورٹ نہیں۔ سب سے پہلے اپنی آواز اٹھائیں!",
      top_category: "N/A",
      top_area: "N/A",
      _offline: true,
    };
  }

  const counts = {};
  const areaCounts = {};
  for (const r of reports) {
    counts[r.category] = (counts[r.category] || 0) + 1;
    if (r.area_guess && r.area_guess !== "Unknown") {
      areaCounts[r.area_guess] = (areaCounts[r.area_guess] || 0) + 1;
    }
  }
  const topCategory = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
  const topArea = Object.entries(areaCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "Various";

  return {
    summary_en: `Out of ${reports.length} reports so far, "${topCategory}" is the most common issue${
      topArea !== "Various" ? `, with ${topArea} as a hotspot` : ""
    }. Citizens are actively raising their voice for a safer Karachi.`,
    summary_ur: `اب تک موصول ہونے والی ${reports.length} رپورٹس میں سے "${topCategory}" سب سے عام مسئلہ ہے۔ شہری ایک محفوظ کراچی کے لیے اپنی آواز بلند کر رہے ہیں۔`,
    top_category: topCategory,
    top_area: topArea,
    _offline: true,
  };
}
