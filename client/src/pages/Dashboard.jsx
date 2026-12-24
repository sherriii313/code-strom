import { useEffect, useState } from "react";
import {
  Megaphone,
  AlertOctagon,
  AlertTriangle,
  CircleDot,
  Sparkles,
  Flame,
  MapPin,
} from "lucide-react";
import { fetchReports, fetchInsight } from "../lib/api";
import { SeverityBadge, CategoryBadge } from "../components/Badges";

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={`rounded-lg p-1.5 ${tone.bg}`}>
          <Icon size={16} className={tone.text} />
        </span>
      </div>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
        {value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchReports(), fetchInsight()])
      .then(([r, i]) => {
        setReports(r);
        setInsight(i);
      })
      .finally(() => setLoading(false));
  }, []);

  const critical = reports.filter((r) => r.severity === "Critical").length;
  const medium = reports.filter((r) => r.severity === "Medium").length;
  const low = reports.filter((r) => r.severity === "Low").length;

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">
        Insights
      </h1>
      <p className="mb-6 text-sm text-muted">
        AI-generated trends from the awaaz of Karachi's citizens
      </p>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Total Reports"
          value={reports.length}
          icon={Megaphone}
          tone={{ bg: "bg-brand-100", text: "text-brand-600" }}
        />
        <StatCard
          label="Critical"
          value={critical}
          icon={AlertOctagon}
          tone={{ bg: "bg-danger-soft", text: "text-danger" }}
        />
        <StatCard
          label="Medium"
          value={medium}
          icon={AlertTriangle}
          tone={{ bg: "bg-warning-soft", text: "text-warning" }}
        />
        <StatCard
          label="Low"
          value={low}
          icon={CircleDot}
          tone={{ bg: "bg-success-soft", text: "text-success" }}
        />
      </div>

      <div className="card mt-6 p-6">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-brand-600" />
          <h2 className="text-base font-bold text-ink">
            This Week's AI Summary
          </h2>
        </div>
        {loading ? (
          <p className="mt-2 text-sm text-muted">Loading insight…</p>
        ) : insight ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">
              {insight.summary_en}
            </p>
            <p className="font-urdu mt-1 text-base text-muted">
              {insight.summary_ur}
            </p>
            {insight.top_category && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-3 py-1 text-xs font-semibold text-danger">
                  <Flame size={12} /> Top issue: {insight.top_category}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                  <MapPin size={12} /> Hotspot: {insight.top_area}
                </span>
              </div>
            )}
          </>
        ) : null}
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-base font-bold text-ink">Recent Reports</h2>
        <div className="space-y-2.5">
          {reports.slice(0, 8).map((r) => (
            <div
              key={r.id}
              className="card flex flex-wrap items-center justify-between gap-2 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-ink">
                  {r.title_en}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                  <MapPin size={11} /> {r.area_guess}
                </p>
              </div>
              <div className="flex gap-2">
                <CategoryBadge category={r.category} />
                <SeverityBadge severity={r.severity} />
              </div>
            </div>
          ))}
          {!loading && reports.length === 0 && (
            <p className="text-sm text-muted">No reports yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
