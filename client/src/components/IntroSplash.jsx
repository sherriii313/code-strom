import { useState } from "react";
import { ShieldCheck, Target, Sparkles, ArrowRight } from "lucide-react";

export default function IntroSplash({ onEnter }) {
  const [leaving, setLeaving] = useState(false);

  function handleEnter() {
    setLeaving(true);
    setTimeout(onEnter, 500);
  }

  return (
    <div
      className={`hero-dark fixed inset-0 z-50 flex items-center justify-center px-6 ${
        leaving ? "splash-exit" : ""
      }`}
    >
      <div className="mx-auto max-w-md text-center">
        <div
          className="fade-up mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10"
          style={{ animationDelay: "0s" }}
        >
          <ShieldCheck size={28} className="text-brand-500" />
        </div>

        <h1
          className="fade-up mt-6 text-3xl font-extrabold tracking-tight text-white"
          style={{ animationDelay: "0.1s" }}
        >
          Karachi Ki Awaaz
        </h1>
        <p
          className="font-urdu fade-up mt-1 text-lg text-white/50"
          style={{ animationDelay: "0.18s" }}
        >
          کراچی کی آواز
        </p>

        <p
          className="fade-up mx-auto mt-5 max-w-sm text-sm leading-relaxed text-white/60"
          style={{ animationDelay: "0.26s" }}
        >
          Karachi ke citizens ko apne area ke safety issues &mdash; toote
          footpath, khule manhole, band streetlights, unsafe areas &mdash;
          voice ya text mein report karne deta hai. Google Gemini AI har
          report ko samajh kar category, severity aur area assign karta hai,
          taake authorities ko pata chale kahan sab se pehle kaam karna hai.
        </p>

        <div
          className="fade-up mt-5 flex flex-wrap items-center justify-center gap-2"
          style={{ animationDelay: "0.34s" }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
            <Target size={12} /> MeriSaaf &middot; Public Safety
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
            <Sparkles size={12} /> Powered by Google Gemini
          </span>
        </div>

        <button
          onClick={handleEnter}
          className="fade-up brand-gradient mx-auto mt-8 flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
          style={{ animationDelay: "0.42s" }}
        >
          Shuru Karein <ArrowRight size={16} />
        </button>

        <p
          className="fade-up mt-4 text-xs text-white/30"
          style={{ animationDelay: "0.5s" }}
        >
          Built for CodeStorm Karachi &middot; Hack Day 2026
        </p>
      </div>
    </div>
  );
}
