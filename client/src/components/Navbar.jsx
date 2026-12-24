import { NavLink } from "react-router-dom";
import { Mic, Map, BarChart3, ShieldCheck } from "lucide-react";

const linkBase =
  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors";
const linkActive = "bg-brand-600 text-white";
const linkInactive = "text-white/60 hover:bg-white/10 hover:text-white";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-ink-900">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-white shadow-sm">
            <ShieldCheck size={18} strokeWidth={2.25} />
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-bold tracking-tight text-white">
              Karachi Ki Awaaz
            </p>
            <p className="font-urdu text-xs text-white/50">کراچی کی آواز</p>
          </div>
        </div>
        <nav className="flex gap-1 rounded-xl bg-white/5 p-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <Mic size={15} /> Report
          </NavLink>
          <NavLink
            to="/map"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <Map size={15} /> Pulse Map
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            <BarChart3 size={15} /> Insights
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
