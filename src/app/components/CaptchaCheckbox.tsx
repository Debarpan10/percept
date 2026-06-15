import { useState, useEffect, useRef } from "react";
import { CheckCircle2, RefreshCw, Loader } from "lucide-react";

type CaptchaCheckboxProps = {
  onVerified: (verified: boolean) => void;
};

// Simple visual CAPTCHA puzzle: user must identify which images match a category
// (no external API needed — self-contained)
type Challenge = {
  question: string;
  options: { label: string; correct: boolean }[];
};

const CHALLENGES: Challenge[] = [
  {
    question: "Select all that are CLOTHING items:",
    options: [
      { label: "👕 T-Shirt",    correct: true  },
      { label: "🍕 Pizza",      correct: false },
      { label: "👖 Jeans",      correct: true  },
      { label: "🚗 Car",        correct: false },
      { label: "🧥 Jacket",     correct: true  },
      { label: "🍎 Apple",      correct: false },
    ],
  },
  {
    question: "Select all COLOURS:",
    options: [
      { label: "🔵 Blue",       correct: true  },
      { label: "🐶 Dog",        correct: false },
      { label: "🟢 Green",      correct: true  },
      { label: "📱 Phone",      correct: false },
      { label: "🔴 Red",        correct: true  },
      { label: "🎵 Music",      correct: false },
    ],
  },
  {
    question: "Select all NUMBERS:",
    options: [
      { label: "7",             correct: true  },
      { label: "Apple",         correct: false },
      { label: "42",            correct: true  },
      { label: "Blue",          correct: false },
      { label: "100",           correct: true  },
      { label: "Hello",         correct: false },
    ],
  },
  {
    question: "Select all ANIMALS:",
    options: [
      { label: "🐯 Tiger",      correct: true  },
      { label: "🏠 House",      correct: false },
      { label: "🐘 Elephant",   correct: true  },
      { label: "✏️ Pencil",     correct: false },
      { label: "🐬 Dolphin",    correct: true  },
      { label: "🌍 Globe",      correct: false },
    ],
  },
];

type State = "idle" | "loading" | "challenge" | "verified" | "failed";

export function CaptchaCheckbox({ onVerified }: CaptchaCheckboxProps) {
  const [state,     setState]    = useState<State>("idle");
  const [challenge, setChallenge]= useState<Challenge>(CHALLENGES[0]);
  const [selected,  setSelected] = useState<Set<number>>(new Set());
  const [attempts,  setAttempts] = useState(0);
  const [error,     setError]    = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pickChallenge = () => CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];

  const startChallenge = () => {
    setState("loading");
    setSelected(new Set());
    setError("");
    setChallenge(pickChallenge());
    // Simulate a brief "checking" delay for realism
    timerRef.current = setTimeout(() => setState("challenge"), 900);
  };

  const toggle = (i: number) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const verify = () => {
    const correctIndices = new Set(challenge.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0));
    const isCorrect =
      selected.size === correctIndices.size &&
      [...selected].every(i => correctIndices.has(i));

    if (isCorrect) {
      setState("verified");
      onVerified(true);
    } else {
      setAttempts(a => a + 1);
      setError("Incorrect — please try again.");
      setSelected(new Set());
      if (attempts >= 2) {
        // After 3 wrong attempts, refresh the challenge
        setChallenge(pickChallenge());
        setAttempts(0);
      }
    }
  };

  const reset = () => {
    setState("idle");
    setSelected(new Set());
    setError("");
    setAttempts(0);
    onVerified(false);
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return (
    <div className="w-full border" style={{ borderColor: "rgba(0,0,0,0.15)", background: "#fafafa" }}>
      {/* ── Idle: checkbox row ── */}
      {(state === "idle" || state === "loading") && (
        <div className="flex items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            {/* Checkbox button */}
            <button
              onClick={startChallenge}
              disabled={state === "loading"}
              className="w-6 h-6 border-2 flex items-center justify-center transition-all flex-shrink-0"
              style={{ borderColor: state === "loading" ? "#111" : "rgba(0,0,0,0.3)", background: "#fff", cursor: state === "loading" ? "not-allowed" : "pointer" }}
              aria-label="I am not a robot"
            >
              {state === "loading" && <Loader size={14} style={{ color: "#111", animation: "spin 0.8s linear infinite" }} />}
            </button>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 500, color: "#333" }}>
              I am not a robot
            </span>
          </div>
          {/* reCAPTCHA-style branding */}
          <div className="flex flex-col items-center" style={{ opacity: 0.5 }}>
            <div style={{ width: 32, height: 32, position: "relative" }}>
              <svg viewBox="0 0 64 64" width="32" height="32">
                <circle cx="32" cy="32" r="30" fill="none" stroke="#4A90D9" strokeWidth="4"/>
                <path d="M 20 32 A 12 12 0 1 1 44 32" fill="none" stroke="#4A90D9" strokeWidth="4" strokeLinecap="round"/>
                <path d="M 44 26 L 44 32 L 38 32" fill="none" stroke="#4A90D9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: "8px", color: "#555", lineHeight: 1, marginTop: "2px", textAlign: "center" }}>reCAPTCHA</span>
            <span style={{ fontFamily: "Arial, sans-serif", fontSize: "7px", color: "#888", lineHeight: 1 }}>Privacy · Terms</span>
          </div>
        </div>
      )}

      {/* ── Challenge panel ── */}
      {state === "challenge" && (
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#111", letterSpacing: "0.04em" }}>
              {challenge.question}
            </span>
            <button onClick={() => { setChallenge(pickChallenge()); setSelected(new Set()); setError(""); }}
              className="p-1 hover:opacity-60 transition-opacity" title="New challenge">
              <RefreshCw size={13} style={{ color: "#888" }} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {challenge.options.map((opt, i) => (
              <button key={i} onClick={() => toggle(i)}
                className="px-2 py-2.5 border text-center transition-all"
                style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 500,
                  background: selected.has(i) ? "#111" : "#fff",
                  color:      selected.has(i) ? "#fff" : "#333",
                  borderColor: selected.has(i) ? "#111" : "rgba(0,0,0,0.15)",
                  lineHeight: 1.3,
                }}>
                {opt.label}
              </button>
            ))}
          </div>

          {error && (
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#cc2222", marginBottom: "10px" }}>{error}</p>
          )}

          <div className="flex gap-2">
            <button onClick={reset} className="flex-1 py-2 border transition-all"
              style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, color: "#888", borderColor: "rgba(0,0,0,0.15)" }}>
              Cancel
            </button>
            <button onClick={verify} disabled={selected.size === 0}
              className="flex-1 py-2 transition-all"
              style={{ background: selected.size === 0 ? "#ccc" : "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#fff", cursor: selected.size === 0 ? "not-allowed" : "pointer" }}>
              Verify
            </button>
          </div>
        </div>
      )}

      {/* ── Verified state ── */}
      {state === "verified" && (
        <div className="flex items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={22} style={{ color: "#22aa44", flexShrink: 0 }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#22aa44" }}>
              Verified — you're not a robot!
            </span>
          </div>
          <button onClick={reset} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaa", textDecoration: "underline" }}>
            Reset
          </button>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
