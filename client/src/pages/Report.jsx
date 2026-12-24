import { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2, MapPin, Lightbulb, Keyboard, RotateCcw, ShieldCheck } from "lucide-react";
import { submitAudioReport, submitTextReport } from "../lib/api";
import { SeverityBadge, CategoryBadge } from "../components/Badges";

function Waveform({ active }) {
  const bars = [0.1, 0.25, 0.05, 0.3, 0.15, 0.22, 0.08];
  return (
    <div className="flex h-6 items-end justify-center gap-1">
      {bars.map((delay, i) => (
        <span
          key={i}
          className={`w-1 rounded-full bg-brand-500 ${active ? "wave-bar" : ""}`}
          style={{
            height: active ? "100%" : "20%",
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function Report() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | recording | processing | done | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [textFallback, setTextFallback] = useState("");
  const [showTextInput, setShowTextInput] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const coordsRef = useRef(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          coordsRef.current = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
        },
        () => {
          coordsRef.current = null;
        },
        { timeout: 4000 }
      );
    }
  }, []);

  async function startRecording() {
    setErrorMsg("");
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => chunksRef.current.push(e.data);
      mr.onstop = handleStop;
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
      setStatus("recording");
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setShowTextInput(true);
      setErrorMsg(
        "Mic access nahi mil saka. Neeche text box mein apni problem likh dein."
      );
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    clearInterval(timerRef.current);
    setRecording(false);
  }

  async function handleStop() {
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    setStatus("processing");
    try {
      const data = await submitAudioReport(blob, coordsRef.current);
      setResult(data);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  }

  async function handleTextSubmit(e) {
    e.preventDefault();
    if (!textFallback.trim()) return;
    setStatus("processing");
    setErrorMsg("");
    try {
      const data = await submitTextReport(textFallback, coordsRef.current);
      setResult(data);
      setStatus("done");
      setTextFallback("");
    } catch (err) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  }

  function reset() {
    setResult(null);
    setStatus("idle");
    setErrorMsg("");
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      {/* Dark hero panel */}
      <div className="hero-dark overflow-hidden rounded-3xl px-8 py-12 text-center shadow-xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
          <ShieldCheck size={12} /> MeriSaaf &middot; Public Safety Reporting
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white">
          Bolo apni problem,
          <br />
          <span className="text-brand-500">Karachi sunay ga</span>
        </h1>
        <p className="font-urdu mt-2 text-lg text-white/50">
          بولو، اپنی کراچی کی آواز
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-white/50">
          Apne area ka koi safety issue bata dein — toota footpath, band
          streetlight, open manhole, ya koi unsafe spot.
        </p>

        {status !== "done" && (
          <div className="mt-9 flex flex-col items-center">
            <button
              onClick={recording ? stopRecording : startRecording}
              disabled={status === "processing"}
              className={`relative flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition-all active:scale-95 disabled:opacity-60 ${
                recording
                  ? "mic-pulse bg-danger text-white"
                  : "brand-gradient text-white hover:scale-105"
              }`}
            >
              {status === "processing" ? (
                <Loader2 size={28} className="animate-spin" />
              ) : recording ? (
                <Square size={24} fill="currentColor" />
              ) : (
                <Mic size={28} strokeWidth={2} />
              )}
            </button>

            <div className="mt-4 flex h-6 items-center justify-center">
              <Waveform active={recording} />
            </div>

            <div className="mt-2 h-5 text-sm font-medium">
              {recording && (
                <span className="text-rose-400">Recording… {seconds}s</span>
              )}
              {status === "processing" && (
                <span className="text-brand-400">Samajh raha hoon…</span>
              )}
              {status === "idle" && (
                <span className="text-white/40">Tap to speak</span>
              )}
            </div>
          </div>
        )}

        {!showTextInput && status === "idle" && (
          <button
            onClick={() => setShowTextInput(true)}
            className="mx-auto mt-2 flex items-center gap-1.5 text-sm text-white/40 transition-colors hover:text-white"
          >
            <Keyboard size={14} /> Prefer typing instead
          </button>
        )}

        {(showTextInput || status === "error") && status !== "done" && (
          <form onSubmit={handleTextSubmit} className="mx-auto mt-5 flex max-w-sm gap-2">
            <input
              value={textFallback}
              onChange={(e) => setTextFallback(e.target.value)}
              placeholder="Apni problem likhein…"
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-brand-500"
            />
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
            >
              Send
            </button>
          </form>
        )}

        {errorMsg && (
          <p className="mx-auto mt-4 max-w-sm rounded-xl bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
            {errorMsg}
          </p>
        )}
      </div>

      {result && (
        <div className="fade-up card mt-8 p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-ink">{result.title_en}</h2>
              <p className="font-urdu mt-0.5 text-base text-muted">
                {result.title_ur}
              </p>
            </div>
            <SeverityBadge severity={result.severity} />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <CategoryBadge category={result.category} />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-2.5 py-1 text-xs font-medium text-ink/70">
              <MapPin size={12} /> {result.area_guess}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink/80">
            {result.description_en}
          </p>
          <p className="font-urdu mt-1 text-[15px] text-muted">
            {result.description_ur}
          </p>

          <div className="mt-4 flex gap-2.5 rounded-xl bg-brand-50 p-3.5 text-sm text-brand-700">
            <Lightbulb size={16} className="mt-0.5 shrink-0" />
            <p>
              <strong className="font-semibold">Recommended action: </strong>
              {result.recommended_action}
            </p>
          </div>

          <p className="mt-4 border-t border-border pt-3 text-xs italic text-muted">
            "{result.transcript}"
          </p>

          <button
            onClick={reset}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-bg"
          >
            <RotateCcw size={15} /> Report another issue
          </button>
        </div>
      )}
    </div>
  );
}
