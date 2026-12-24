import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import IntroSplash from "./components/IntroSplash";
import Report from "./pages/Report";
import MapView from "./pages/MapView";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      {showIntro && <IntroSplash onEnter={() => setShowIntro(false)} />}
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Report />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>

      <footer className="border-t border-border py-5 text-center text-xs text-muted">
        Built for CodeStorm Karachi · Hack Day 2026 — Powered by Google Gemini
      </footer>
    </div>
  );
}
