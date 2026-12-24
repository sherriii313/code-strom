const BASE = "/api";

export async function fetchReports() {
  const res = await fetch(`${BASE}/reports`);
  if (!res.ok) throw new Error("Failed to load reports");
  return res.json();
}

export async function submitTextReport(text, coords) {
  const res = await fetch(`${BASE}/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, lat: coords?.lat, lng: coords?.lng }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to submit report");
  return data;
}

export async function submitAudioReport(blob, coords) {
  const form = new FormData();
  form.append("audio", blob, "report.webm");
  if (coords?.lat) form.append("lat", coords.lat);
  if (coords?.lng) form.append("lng", coords.lng);
  const res = await fetch(`${BASE}/reports`, { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to submit report");
  return data;
}

export async function fetchInsight() {
  const res = await fetch(`${BASE}/reports/insights/summary`);
  if (!res.ok) throw new Error("Failed to load insight");
  return res.json();
}
