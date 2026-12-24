import {
  AlertTriangle,
  AlertOctagon,
  CircleDot,
  Construction,
  Lightbulb,
  Droplets,
  ShieldAlert,
  Zap,
  MapPin,
} from "lucide-react";

const SEVERITY_CONFIG = {
  Critical: {
    icon: AlertOctagon,
    classes: "bg-danger-soft text-danger border-danger/15",
  },
  Medium: {
    icon: AlertTriangle,
    classes: "bg-warning-soft text-warning border-warning/15",
  },
  Low: {
    icon: CircleDot,
    classes: "bg-success-soft text-success border-success/15",
  },
};

const CATEGORY_CONFIG = {
  "Road & Footpath": Construction,
  "Street Lighting": Lightbulb,
  "Open Manhole/Drainage": Droplets,
  "Harassment/Unsafe Area": ShieldAlert,
  "Fire/Electrical Hazard": Zap,
  Other: MapPin,
};

export function SeverityBadge({ severity }) {
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.Low;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cfg.classes}`}
    >
      <Icon size={12} strokeWidth={2.5} />
      {severity}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const Icon = CATEGORY_CONFIG[category] || MapPin;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-2.5 py-1 text-xs font-medium text-ink/70">
      <Icon size={12} strokeWidth={2.25} />
      {category}
    </span>
  );
}
