import { useState } from "react";
import { X, Ruler } from "lucide-react";

type SizeChartProps = { onClose: () => void };

const sizeDataCm = [
  { size: "XS",  chest: "84–88",   shoulder: "41", length: "68", sleeve: "22" },
  { size: "S",   chest: "88–92",   shoulder: "43", length: "70", sleeve: "23" },
  { size: "M",   chest: "92–97",   shoulder: "45", length: "72", sleeve: "24" },
  { size: "L",   chest: "97–102",  shoulder: "47", length: "74", sleeve: "25" },
  { size: "XL",  chest: "102–108", shoulder: "49", length: "76", sleeve: "26" },
  { size: "XXL", chest: "108–114", shoulder: "51", length: "78", sleeve: "27" },
  { size: "3XL", chest: "114–120", shoulder: "53", length: "80", sleeve: "28" },
];

const sizeDataIn = [
  { size: "XS",  chest: '33–34.5"', shoulder: '16"',   length: '26.7"', sleeve: '8.7"'  },
  { size: "S",   chest: '34.5–36"', shoulder: '17"',   length: '27.5"', sleeve: '9"'    },
  { size: "M",   chest: '36–38"',   shoulder: '17.7"', length: '28.3"', sleeve: '9.4"'  },
  { size: "L",   chest: '38–40"',   shoulder: '18.5"', length: '29"',   sleeve: '9.8"'  },
  { size: "XL",  chest: '40–42.5"', shoulder: '19.3"', length: '30"',   sleeve: '10.2"' },
  { size: "XXL", chest: '42.5–45"', shoulder: '20"',   length: '30.7"', sleeve: '10.6"' },
  { size: "3XL", chest: '45–47"',   shoulder: '20.9"', length: '31.5"', sleeve: '11"'   },
];

const tipMap: Record<string, string> = {
  XS:  "Best for slim builds with narrow shoulders.",
  S:   "Fits most average slim frames.",
  M:   "Our most versatile fit. True to size.",
  L:   "Ideal for athletic or broader builds.",
  XL:  "Great for a relaxed, comfortable fit.",
  XXL: "Roomy and comfortable for larger frames.",
  "3XL": "Generous cut for extra comfort.",
};

export function SizeChart({ onClose }: SizeChartProps) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [hovered, setHovered] = useState<string | null>(null);
  const data = unit === "cm" ? sizeDataCm : sizeDataIn;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{ background: "#ffffff", borderTop: "1px solid rgba(0,0,0,0.08)" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
          <div className="flex items-center gap-3">
            <Ruler size={18} style={{ color: "#111111" }} />
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 600, color: "#111111", letterSpacing: "0.04em" }}>
              Size Guide
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex overflow-hidden border" style={{ borderColor: "rgba(0,0,0,0.15)" }}>
              {(["cm", "in"] as const).map(u => (
                <button key={u} onClick={() => setUnit(u)} className="px-4 py-1.5 transition-all duration-200"
                  style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.08em", background: unit === u ? "#111111" : "transparent", color: unit === u ? "#ffffff" : "#888888", textTransform: "uppercase" }}>
                  {u}
                </button>
              ))}
            </div>
            <button onClick={onClose} style={{ color: "#888888" }} className="hover:text-black transition-colors"><X size={20} /></button>
          </div>
        </div>

        {/* How to measure */}
        <div className="px-6 py-4 border-b" style={{ background: "#f9f9f9", borderColor: "rgba(0,0,0,0.06)" }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#666666", lineHeight: 1.7 }}>
            <strong style={{ color: "#111111" }}>How to measure:</strong> Stand straight. Measure{" "}
            <strong style={{ color: "#111111" }}>chest</strong> around the fullest part,{" "}
            <strong style={{ color: "#111111" }}>shoulder</strong> from seam to seam across the back,{" "}
            <strong style={{ color: "#111111" }}>length</strong> from the highest shoulder point to the hem.
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(0,0,0,0.08)", background: "#fafafa" }}>
                {["Size", `Chest (${unit})`, `Shoulder (${unit})`, `Length (${unit})`, `Sleeve (${unit})`].map(col => (
                  <th key={col} className="px-6 py-3 text-left"
                    style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase" }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.size}
                  onMouseEnter={() => setHovered(row.size)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ background: hovered === row.size ? "#f5f5f5" : "transparent", borderBottom: "1px solid rgba(0,0,0,0.04)", cursor: "default", transition: "background 0.15s" }}>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center justify-center w-8 h-8 border"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#111111", borderColor: "rgba(0,0,0,0.2)" }}>
                      {row.size}
                    </span>
                  </td>
                  {[row.chest, row.shoulder, row.length, row.sleeve].map((val, i) => (
                    <td key={i} className="px-6 py-3"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#333333" }}>{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Hover tip */}
        <div className="px-6 py-4 min-h-[52px] border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
          {hovered ? (
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#111111" }}>
              <strong>{hovered}:</strong>{" "}
              <span style={{ color: "#666666" }}>{tipMap[hovered]}</span>
            </p>
          ) : (
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#aaaaaa" }}>Hover over a size for fit guidance.</p>
          )}
        </div>

        <div className="px-6 pb-6">
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaaaaa", lineHeight: 1.6 }}>
            Measurements may vary ±1–2 {unit} due to fabric stretch and production tolerances. When between sizes, we recommend sizing up for a relaxed fit.
          </p>
        </div>
      </div>
    </div>
  );
}
