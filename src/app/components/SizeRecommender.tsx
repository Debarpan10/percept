import { useState } from "react";
import { X, Ruler, ChevronRight } from "lucide-react";

type Fit = "slim" | "regular" | "relaxed";
type SizeRecommenderProps = { fit: Fit; onClose: () => void; onSelect: (size: string) => void; };

// Mapping table: [minHeight_cm, maxHeight_cm, minWeight_kg, maxWeight_kg] → size
type SizeRule = { hMin: number; hMax: number; wMin: number; wMax: number; size: string };

const RULES: SizeRule[] = [
  { hMin: 0,   hMax: 165, wMin: 0,   wMax: 55,  size: "XS"  },
  { hMin: 0,   hMax: 165, wMin: 55,  wMax: 70,  size: "S"   },
  { hMin: 0,   hMax: 165, wMin: 70,  wMax: 85,  size: "M"   },
  { hMin: 0,   hMax: 165, wMin: 85,  wMax: 999, size: "L"   },
  { hMin: 165, hMax: 175, wMin: 0,   wMax: 60,  size: "S"   },
  { hMin: 165, hMax: 175, wMin: 60,  wMax: 75,  size: "M"   },
  { hMin: 165, hMax: 175, wMin: 75,  wMax: 90,  size: "L"   },
  { hMin: 165, hMax: 175, wMin: 90,  wMax: 999, size: "XL"  },
  { hMin: 175, hMax: 182, wMin: 0,   wMax: 65,  size: "M"   },
  { hMin: 175, hMax: 182, wMin: 65,  wMax: 80,  size: "L"   },
  { hMin: 175, hMax: 182, wMin: 80,  wMax: 95,  size: "XL"  },
  { hMin: 175, hMax: 182, wMin: 95,  wMax: 999, size: "XXL" },
  { hMin: 182, hMax: 190, wMin: 0,   wMax: 75,  size: "L"   },
  { hMin: 182, hMax: 190, wMin: 75,  wMax: 90,  size: "XL"  },
  { hMin: 182, hMax: 190, wMin: 90,  wMax: 110, size: "XXL" },
  { hMin: 182, hMax: 190, wMin: 110, wMax: 999, size: "3XL" },
  { hMin: 190, hMax: 999, wMin: 0,   wMax: 85,  size: "XL"  },
  { hMin: 190, hMax: 999, wMin: 85,  wMax: 105, size: "XXL" },
  { hMin: 190, hMax: 999, wMin: 105, wMax: 999, size: "3XL" },
];

// Fit adjusts the base recommendation
function adjustForFit(size: string, fit: Fit): string {
  const order = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
  const i = order.indexOf(size);
  if (fit === "slim")    return order[Math.max(0, i - 1)];
  if (fit === "relaxed") return order[Math.min(order.length - 1, i + 1)];
  return size;
}

function recommend(h: number, w: number, fit: Fit) {
  const rule = RULES.find(r => h >= r.hMin && h < r.hMax && w >= r.wMin && w < r.wMax);
  if (!rule) return null;
  return adjustForFit(rule.size, fit);
}

const fitLabels: Record<Fit, string> = {
  slim:    "Slim / Tailored",
  regular: "Regular / Classic",
  relaxed: "Relaxed / Oversized",
};

export function SizeRecommender({ fit, onClose, onSelect }: SizeRecommenderProps) {
  const [height, setHeight]   = useState("");
  const [weight, setWeight]   = useState("");
  const [result, setResult]   = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const inStyle: React.CSSProperties = {
    width: "100%", padding: "12px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: "16px",
    color: "#111111", background: "#f8f8f8", border: "1px solid rgba(0,0,0,0.15)", outline: "none",
    textAlign: "center", fontWeight: 600,
  };

  const handle = () => {
    const h = parseFloat(height), w = parseFloat(weight);
    if (!h || !w || h < 140 || h > 220 || w < 30 || w > 200) return;
    setResult(recommend(h, w, fit));
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-[400] flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)" }}
      onClick={onClose}>
      <div className="w-full sm:max-w-md" style={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.08)" }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
          <div className="flex items-center gap-2">
            <Ruler size={18} style={{ color: "#111111" }} />
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 600, color: "#111111" }}>Size Recommender</span>
          </div>
          <button onClick={onClose} style={{ color: "#888" }}><X size={20} /></button>
        </div>

        <div className="px-6 py-6">
          {!submitted ? (
            <>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#666", lineHeight: 1.7, marginBottom: "20px" }}>
                Enter your measurements below. We'll recommend the best size for this product's <strong style={{ color: "#111" }}>{fitLabels[fit]}</strong> fit.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
                    Height (cm)
                  </label>
                  <input type="number" placeholder="e.g. 178" min={140} max={220} value={height}
                    onChange={e => setHeight(e.target.value)} style={inStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.15)")} />
                </div>
                <div>
                  <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
                    Weight (kg)
                  </label>
                  <input type="number" placeholder="e.g. 72" min={30} max={200} value={weight}
                    onChange={e => setWeight(e.target.value)} style={inStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.15)")} />
                </div>
              </div>

              <button onClick={handle}
                disabled={!height || !weight}
                className="w-full py-3.5 flex items-center justify-center gap-2 transition-all"
                style={{ background: (!height || !weight) ? "#ccc" : "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#fff", textTransform: "uppercase", cursor: (!height || !weight) ? "not-allowed" : "pointer" }}>
                Find My Size <ChevronRight size={15} />
              </button>

              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#bbb", textAlign: "center", marginTop: "12px" }}>
                Your measurements are never stored or shared.
              </p>
            </>
          ) : (
            <div className="text-center py-4">
              {result ? (
                <>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.15em", color: "#888", textTransform: "uppercase", marginBottom: "8px" }}>
                    Recommended Size
                  </div>
                  <div className="inline-flex items-center justify-center w-20 h-20 border-2 mb-4" style={{ borderColor: "#111111", fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 700, color: "#111111" }}>
                    {result}
                  </div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#666", lineHeight: 1.7, marginBottom: "24px" }}>
                    For {parseFloat(height)} cm & {parseFloat(weight)} kg with a <strong>{fitLabels[fit]}</strong> preference, we recommend <strong style={{ color: "#111" }}>{result}</strong>.
                    {fit === "relaxed" && " We've sized up one for the oversized look."}
                    {fit === "slim" && " We've sized down one for a tailored fit."}
                  </p>
                  <div className="flex gap-3">
                    <button onClick={() => { setSubmitted(false); setResult(null); setHeight(""); setWeight(""); }}
                      className="flex-1 py-3 border transition-all"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, color: "#888", borderColor: "rgba(0,0,0,0.15)" }}>
                      Try Again
                    </button>
                    <button onClick={() => { onSelect(result); onClose(); }}
                      className="flex-1 py-3 transition-all"
                      style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>
                      Select {result}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#cc2222", marginBottom: "16px" }}>
                    We couldn't find a match. Please check your measurements (height 140–220 cm, weight 30–200 kg).
                  </p>
                  <button onClick={() => { setSubmitted(false); setResult(null); }} className="px-6 py-3"
                    style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#fff" }}>
                    Try Again
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
