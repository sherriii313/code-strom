import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
import { fetchReports } from "../lib/api";
import { SeverityBadge, CategoryBadge } from "../components/Badges";

const COLORS = {
  Critical: "#e11d48",
  Medium: "#d97706",
  Low: "#059669",
};

function pinIcon(severity) {
  const color = COLORS[severity] || COLORS.Low;
  return L.divIcon({
    className: "",
    html: `<div style="
        background:${color};
        width:22px;height:22px;border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        border:2.5px solid white;
        box-shadow:0 1px 4px rgba(0,0,0,0.3);
      "></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
  });
}

const KARACHI = [24.8607, 67.0011];

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 14, { duration: 0.6 });
  }, [position]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function MapView() {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [focused, setFocused] = useState(null);

  useEffect(() => {
    fetchReports()
      .then(setReports)
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(reports.map((r) => r.category));
    return ["All", ...Array.from(set)];
  }, [reports]);

  const filtered =
    filter === "All" ? reports : reports.filter((r) => r.category === filter);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Karachi Pulse Map
          </h1>
          <p className="text-sm text-muted">
            {reports.length} reports raised so far
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink outline-none focus:border-brand-500"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Sidebar list */}
        <div className="card order-2 max-h-[560px] overflow-y-auto lg:order-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-8 text-center text-muted">
              <MapPin size={20} />
              <p className="text-sm">
                Abhi koi report nahi hai. Report page par jaake pehla report
                karein!
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {filtered.map((r) => (
                <li key={r.id}>
                  <button
                    onClick={() => setFocused([r.lat, r.lng])}
                    className="w-full px-4 py-3.5 text-left transition-colors hover:bg-bg"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {r.title_en}
                      </p>
                      <SeverityBadge severity={r.severity} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <CategoryBadge category={r.category} />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-muted">
                      <MapPin size={10} /> {r.area_guess}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Map */}
        <div className="card order-1 overflow-hidden lg:order-2">
          <MapContainer
            center={KARACHI}
            zoom={11}
            style={{ height: "560px", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {focused && <FlyTo position={focused} />}
            {filtered.map((r) => (
              <Marker
                key={r.id}
                position={[r.lat, r.lng]}
                icon={pinIcon(r.severity)}
              >
                <Popup>
                  <div className="w-56 text-left">
                    <p className="font-semibold">{r.title_en}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <CategoryBadge category={r.category} />
                      <SeverityBadge severity={r.severity} />
                    </div>
                    <p className="mt-2 text-xs text-gray-600">
                      {r.description_en}
                    </p>
                    <p className="mt-1 text-[11px] text-gray-400">
                      {r.area_guess}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
