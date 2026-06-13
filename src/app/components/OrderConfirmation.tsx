import { useState, useRef } from "react";
import { CheckCircle2, Package, Truck, Download, Star, Send, XCircle, Upload, X, ArrowRight, AlertCircle } from "lucide-react";
import { products } from "../data/products";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type OrderConfirmationProps = { onNavigate: (page: Page, productId?: string) => void };

const CANCEL_REASONS = [
  "Changed my mind", "Found a better price elsewhere", "Ordered by mistake",
  "Shipping is taking too long", "Product quality concern",
  "Defective or wrong item received", "Size/colour mismatch", "Other",
];

const RATING_QUESTIONS = [
  { id: "overall",  label: "Overall Shopping Experience" },
  { id: "quality",  label: "Product Quality" },
  { id: "delivery", label: "Delivery & Packaging" },
  { id: "support",  label: "Customer Support" },
  { id: "value",    label: "Value for Money" },
];

export function OrderConfirmation({ onNavigate }: OrderConfirmationProps) {
  const orderId    = useRef(`PRC-${Math.random().toString(36).toUpperCase().slice(2, 8)}`).current;
  const orderDate  = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const estDate    = new Date(Date.now() + 5 * 864e5).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  const [view, setView]             = useState<"receipt" | "feedback" | "cancel" | "cancel_done">("receipt");
  const [ratings, setRatings]       = useState<Record<string, number>>({});
  const [hovered, setHovered]       = useState<Record<string, number>>({});
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelDetail, setCancelDetail] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; type: string; preview?: string }[]>([]);
  const [cancelConfirmed, setCancelConfirmed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Suggested cross-sell products
  const crossSell = products.slice(0, 4);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const mapped = files.map(f => ({ name: f.name, type: f.type, preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined }));
    setUploadedFiles(prev => [...prev, ...mapped].slice(0, 5));
    e.target.value = "";
  };

  const submitFeedback = () => {
    if (Object.keys(ratings).length < RATING_QUESTIONS.length) return;
    setFeedbackDone(true);
  };

  const submitCancel = () => {
    if (!cancelReason) return;
    setCancelConfirmed(true);
    setTimeout(() => setView("cancel_done"), 1500);
  };

  const S = (extra: React.CSSProperties = {}): React.CSSProperties => ({
    fontFamily: "'DM Sans', sans-serif", ...extra,
  });

  // ── RECEIPT ──────────────────────────────────────────────────
  if (view === "receipt") return (
    <div style={{ background: "#f8f8f8", minHeight: "100vh", paddingTop: "64px" }}>
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Success header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 flex items-center justify-center border-2" style={{ borderColor: "#22aa44" }}>
              <CheckCircle2 size={36} style={{ color: "#22aa44" }} />
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-px w-6" style={{ background: "#111111" }} />
            <span style={S({ fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#22aa44", textTransform: "uppercase" })}>Order Confirmed</span>
            <div className="h-px w-6" style={{ background: "#111111" }} />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px,4vw,40px)", fontWeight: 700, color: "#111111", marginBottom: "8px" }}>Thank You for Shopping!</h1>
          <p style={S({ fontSize: "14px", color: "#888888" })}>A confirmation has been sent to your registered email address.</p>
        </div>

        {/* Digital Receipt */}
        <div className="border" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.08)" }}>
          <div className="px-8 py-6 border-b flex items-center justify-between" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
            <div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 800, color: "#111111", letterSpacing: "0.08em" }}>PERCEPT</div>
              <div style={S({ fontSize: "11px", color: "#aaaaaa", marginTop: "2px" })}>Premium Men's Clothing · India</div>
            </div>
            <div className="text-right">
              <div style={S({ fontSize: "11px", fontWeight: 700, color: "#aaaaaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "2px" })}>Tax Invoice</div>
              <div style={S({ fontSize: "20px", fontWeight: 800, color: "#111111" })}>{orderId}</div>
            </div>
          </div>

          <div className="px-8 py-5 border-b grid grid-cols-2 md:grid-cols-4 gap-4" style={{ borderColor: "rgba(0,0,0,0.06)", background: "#fafafa" }}>
            {[{ label: "Order Date", value: orderDate }, { label: "Est. Delivery", value: estDate }, { label: "Payment", value: "UPI / Online" }, { label: "Status", value: "Confirmed ✓" }].map(item => (
              <div key={item.label}>
                <div style={S({ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", color: "#aaaaaa", textTransform: "uppercase", marginBottom: "3px" })}>{item.label}</div>
                <div style={S({ fontSize: "13px", fontWeight: 600, color: "#111111" })}>{item.value}</div>
              </div>
            ))}
          </div>

          <div className="px-8 py-5">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
                  {["Item", "Colour", "Size", "Qty", "Unit Price", "Total"].map(h => (
                    <th key={h} style={S({ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#aaaaaa", textTransform: "uppercase", padding: "8px 6px", textAlign: h === "Item" ? "left" : "right" })}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Urban Phantom", colour: "Obsidian", size: "L",  qty: 1, price: 1299 },
                  { name: "Classic Pique",  colour: "Navy",    size: "M",  qty: 2, price: 1799 },
                ].map((item, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(0,0,0,0.04)" }}>
                    <td style={{ padding: "10px 6px", fontFamily: "'Playfair Display', serif", fontSize: "14px", fontWeight: 600, color: "#111111" }}>{item.name}</td>
                    <td style={S({ padding: "10px 6px", fontSize: "13px", color: "#666666", textAlign: "right" })}>{item.colour}</td>
                    <td style={S({ padding: "10px 6px", fontSize: "13px", color: "#666666", textAlign: "right" })}>{item.size}</td>
                    <td style={S({ padding: "10px 6px", fontSize: "13px", color: "#666666", textAlign: "right" })}>{item.qty}</td>
                    <td style={S({ padding: "10px 6px", fontSize: "13px", color: "#666666", textAlign: "right" })}>₹{item.price.toLocaleString("en-IN")}</td>
                    <td style={S({ padding: "10px 6px", fontSize: "14px", fontWeight: 700, color: "#111111", textAlign: "right" })}>₹{(item.price * item.qty).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-8 py-5 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
            {[{ label: "Subtotal", value: "₹4,897" }, { label: "Shipping", value: "FREE", green: true }, { label: "GST (5%)", value: "₹245" }, { label: "Promo Discount", value: "—" }].map(row => (
              <div key={row.label} className="flex justify-between py-1">
                <span style={S({ fontSize: "13px", color: "#888888" })}>{row.label}</span>
                <span style={S({ fontSize: "13px", fontWeight: 600, color: (row as any).green ? "#22aa44" : "#111111" })}>{row.value}</span>
              </div>
            ))}
            <div className="flex justify-between pt-3 mt-2 border-t" style={{ borderColor: "rgba(0,0,0,0.1)" }}>
              <span style={S({ fontSize: "15px", fontWeight: 700, color: "#111111" })}>Grand Total</span>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 700, color: "#111111" }}>₹5,142</span>
            </div>
          </div>

          {/* Delivery timeline */}
          <div className="px-8 py-5 border-t" style={{ borderColor: "rgba(0,0,0,0.06)", background: "#fafafa" }}>
            <div style={S({ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", color: "#aaaaaa", textTransform: "uppercase", marginBottom: "16px" })}>Order Status</div>
            <div className="flex items-start justify-between relative">
              <div className="absolute left-4 right-4 top-4 h-px" style={{ background: "rgba(0,0,0,0.08)" }} />
              {[
                { icon: <CheckCircle2 size={16} />, label: "Confirmed", done: true },
                { icon: <Package size={16} />, label: "Preparing",  done: true },
                { icon: <Truck size={16} />,        label: "Dispatched", done: false },
                { icon: <CheckCircle2 size={16} />, label: "Delivered",  done: false },
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-2 relative z-10">
                  <div className="w-8 h-8 flex items-center justify-center"
                    style={{ background: step.done ? "#111111" : "#ffffff", border: `1px solid ${step.done ? "#111111" : "rgba(0,0,0,0.15)"}`, color: step.done ? "#ffffff" : "#cccccc" }}>
                    {step.icon}
                  </div>
                  <span style={S({ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", color: step.done ? "#111111" : "#aaaaaa", textTransform: "uppercase" })}>{step.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="px-8 py-4 border-t text-center" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
            <p style={S({ fontSize: "11px", color: "#aaaaaa" })}>
              This is a computer-generated receipt and does not require a physical signature. · PERCEPT © 2026
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button onClick={() => setView("feedback")} className="flex-1 flex items-center justify-center gap-2 py-3.5 border-2 transition-all duration-200"
            style={{ borderColor: "#111111", ...S({ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#111111", textTransform: "uppercase" }) }}
            onMouseEnter={e => { e.currentTarget.style.background = "#111111"; e.currentTarget.style.color = "#ffffff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#111111"; }}>
            <Star size={15} /> Rate Your Experience
          </button>
          <button onClick={() => onNavigate("catalog")} className="flex-1 flex items-center justify-center gap-2 py-3.5 transition-all duration-200"
            style={{ background: "#111111", ...S({ fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#ffffff", textTransform: "uppercase" }) }}
            onMouseEnter={e => (e.currentTarget.style.background = "#333333")} onMouseLeave={e => (e.currentTarget.style.background = "#111111")}>
            Continue Shopping <ArrowRight size={14} />
          </button>
        </div>

        <div className="mt-5 text-center">
          <p style={S({ fontSize: "12px", color: "#aaaaaa" })}>
            Changed your mind?{" "}
            <button onClick={() => setView("cancel")} style={{ color: "#cc2222", fontWeight: 700, textDecoration: "underline" }}>
              Cancel this order
            </button>
            {" "}(free cancellation within 3 days)
          </p>
        </div>

        {/* ── Cross-sell: Complete the Look ── */}
        <div className="mt-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-6" style={{ background: "#111111" }} />
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 700, color: "#111111" }}>Complete the Look</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {crossSell.map(p => (
              <button key={p.id} onClick={() => onNavigate("product", p.id)} className="group text-left">
                <div className="overflow-hidden mb-2" style={{ background: "#f5f5f5", aspectRatio: "3/4" }}>
                  <img src={p.colors[0].images[0]} alt={p.name} className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "14px", fontWeight: 600, color: "#111111", marginBottom: "2px" }}>{p.name}</div>
                <div style={S({ fontSize: "13px", fontWeight: 700, color: "#111111" })}>₹{p.price.toLocaleString("en-IN")}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ── FEEDBACK ─────────────────────────────────────────────────
  if (view === "feedback") return (
    <div style={{ background: "#f8f8f8", minHeight: "100vh", paddingTop: "64px" }}>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <button onClick={() => setView("receipt")} className="flex items-center gap-2 mb-8" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>← Back to Receipt</button>
        {feedbackDone ? (
          <div className="text-center py-16">
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 flex items-center justify-center border-2" style={{ borderColor: "#22aa44" }}>
                <CheckCircle2 size={36} style={{ color: "#22aa44" }} />
              </div>
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 700, color: "#111111", marginBottom: "12px" }}>Thank You for Your Feedback!</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#888888", lineHeight: 1.7, marginBottom: "28px" }}>Your ratings help us serve you better.</p>
            <button onClick={() => onNavigate("home")} className="px-8 py-3.5"
              style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#ffffff", textTransform: "uppercase" }}>
              Back to Home
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-px w-6" style={{ background: "#111111" }} />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#111111", textTransform: "uppercase" }}>Order {orderId}</span>
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "30px", fontWeight: 700, color: "#111111", marginBottom: "8px" }}>How was your experience?</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#888888", marginBottom: "28px" }}>Rate each area below and share any additional thoughts.</p>

            <div className="space-y-4 mb-8">
              {RATING_QUESTIONS.map(q => (
                <div key={q.id} className="flex items-center justify-between p-4 border" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.08)" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 500, color: "#333333" }}>{q.label}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star}
                        onMouseEnter={() => setHovered(h => ({ ...h, [q.id]: star }))}
                        onMouseLeave={() => setHovered(h => { const x = { ...h }; delete x[q.id]; return x; })}
                        onClick={() => setRatings(r => ({ ...r, [q.id]: star }))}>
                        <Star size={22} fill={(hovered[q.id] || ratings[q.id] || 0) >= star ? "#111111" : "transparent"} stroke={(hovered[q.id] || ratings[q.id] || 0) >= star ? "#111111" : "#cccccc"} className="transition-all duration-100" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Additional Comments (optional)</label>
              <textarea rows={4} placeholder="Tell us what you loved or what could be improved..."
                value={feedbackText} onChange={e => setFeedbackText(e.target.value)}
                style={{ width: "100%", padding: "12px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#111111", background: "#ffffff", border: "1px solid rgba(0,0,0,0.12)", outline: "none", resize: "vertical", lineHeight: 1.6 }}
                onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
            </div>

            {Object.keys(ratings).length < RATING_QUESTIONS.length && (
              <div className="flex items-center gap-2 mb-4 p-3" style={{ background: "#fff8e1", border: "1px solid #ffe082" }}>
                <AlertCircle size={14} style={{ color: "#f59e0b" }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#92400e" }}>Please rate all {RATING_QUESTIONS.length} areas to submit.</span>
              </div>
            )}

            <button onClick={submitFeedback} disabled={Object.keys(ratings).length < RATING_QUESTIONS.length}
              className="w-full py-4 flex items-center justify-center gap-2 transition-all duration-200"
              style={{ background: Object.keys(ratings).length < RATING_QUESTIONS.length ? "#cccccc" : "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff", textTransform: "uppercase", cursor: Object.keys(ratings).length < RATING_QUESTIONS.length ? "not-allowed" : "pointer" }}>
              <Send size={14} /> Submit Feedback
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // ── CANCEL ───────────────────────────────────────────────────
  if (view === "cancel") return (
    <div style={{ background: "#f8f8f8", minHeight: "100vh", paddingTop: "64px" }}>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <button onClick={() => setView("receipt")} className="flex items-center gap-2 mb-8" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>← Back to Receipt</button>

        <div className="flex items-start gap-3 p-4 mb-8 border" style={{ background: "#fff8e1", borderColor: "#ffe082" }}>
          <AlertCircle size={18} style={{ color: "#f59e0b", flexShrink: 0, marginTop: "1px" }} />
          <div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#92400e", marginBottom: "4px" }}>Cancellation & Refund Policy</div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#92400e", lineHeight: 1.6 }}>
              Orders cancelled within <strong>3 days</strong> are eligible for a <strong>full refund</strong> within 5–7 business days. Cancellations after 3 days are not eligible.
            </p>
          </div>
        </div>

        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 700, color: "#111111", marginBottom: "8px" }}>Cancel Order {orderId}</h2>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#888888", marginBottom: "28px" }}>Please help us understand why you're cancelling.</p>

        <div className="mb-5">
          <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Reason for Cancellation *</label>
          <div className="space-y-2">
            {CANCEL_REASONS.map(reason => (
              <label key={reason} className="flex items-center gap-3 cursor-pointer p-3 border transition-all duration-150"
                style={{ background: cancelReason === reason ? "#f5f5f5" : "#ffffff", borderColor: cancelReason === reason ? "#111111" : "rgba(0,0,0,0.08)" }}>
                <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                  style={{ borderColor: cancelReason === reason ? "#111111" : "#cccccc" }} onClick={() => setCancelReason(reason)}>
                  {cancelReason === reason && <div className="w-2 h-2 rounded-full" style={{ background: "#111111" }} />}
                </div>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#333333" }} onClick={() => setCancelReason(reason)}>{reason}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Additional Details (optional)</label>
          <textarea rows={3} placeholder="Describe the issue in more detail..." value={cancelDetail} onChange={e => setCancelDetail(e.target.value)}
            style={{ width: "100%", padding: "12px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#111111", background: "#ffffff", border: "1px solid rgba(0,0,0,0.12)", outline: "none", resize: "vertical" }}
            onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
        </div>

        <div className="mb-8">
          <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Attach Images / Videos (optional — up to 5 files)</label>
          <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleFileUpload} />
          <button onClick={() => fileRef.current?.click()} className="w-full flex flex-col items-center justify-center gap-2 py-8 border-2 border-dashed transition-colors"
            style={{ borderColor: "rgba(0,0,0,0.15)", background: "#ffffff" }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#111111")} onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.15)")}>
            <Upload size={24} style={{ color: "#aaaaaa" }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>Click to upload images or videos</span>
          </button>
          {uploadedFiles.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {uploadedFiles.map((f, i) => (
                <div key={i} className="relative group">
                  {f.preview
                    ? <img src={f.preview} alt={f.name} className="w-20 h-20 object-cover border" style={{ borderColor: "rgba(0,0,0,0.1)" }} />
                    : <div className="w-20 h-20 flex items-center justify-center border text-center p-2" style={{ background: "#f5f5f5", borderColor: "rgba(0,0,0,0.1)" }}>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "9px", color: "#888888" }}>{f.name.slice(0, 12)}</span>
                      </div>}
                  <button onClick={() => setUploadedFiles(prev => prev.filter((_, j) => j !== i))}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: "#cc2222", borderRadius: "50%" }}>
                    <X size={10} style={{ color: "#ffffff" }} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={() => setView("receipt")} className="flex-1 py-4 border transition-all"
            style={{ borderColor: "rgba(0,0,0,0.15)", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#888888", textTransform: "uppercase" }}>
            Keep Order
          </button>
          <button onClick={submitCancel} disabled={!cancelReason} className="flex-1 py-4 flex items-center justify-center gap-2 transition-all"
            style={{ background: !cancelReason ? "#cccccc" : "#cc2222", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#ffffff", textTransform: "uppercase", cursor: !cancelReason ? "not-allowed" : "pointer" }}>
            <XCircle size={15} /> {cancelConfirmed ? "Processing..." : "Confirm Cancellation"}
          </button>
        </div>
      </div>
    </div>
  );

  // ── CANCEL DONE ───────────────────────────────────────────────
  return (
    <div className="flex items-center justify-center min-h-screen px-6" style={{ background: "#f8f8f8", paddingTop: "64px" }}>
      <div className="max-w-lg w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 flex items-center justify-center border-2" style={{ borderColor: "#cc2222" }}>
            <XCircle size={36} style={{ color: "#cc2222" }} />
          </div>
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "30px", fontWeight: 700, color: "#111111", marginBottom: "12px" }}>Order Cancelled</h2>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#888888", lineHeight: 1.7, marginBottom: "24px" }}>
          Order <strong>{orderId}</strong> has been cancelled. Your refund will be processed within <strong>5–7 business days</strong>.
        </p>
        <div className="p-5 mb-8 border text-left" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.08)" }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#aaaaaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "12px" }}>Refund Summary</div>
          {[
            { label: "Reason",         value: cancelReason },
            { label: "Refund Amount",  value: "₹5,142" },
            { label: "Refund Mode",    value: "Original Payment Method" },
            { label: "Expected by",    value: new Date(Date.now() + 7 * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) },
          ].map(row => (
            <div key={row.label} className="flex justify-between py-2 border-b last:border-b-0" style={{ borderColor: "rgba(0,0,0,0.04)" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>{row.label}</span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#111111" }}>{row.value}</span>
            </div>
          ))}
        </div>
        <button onClick={() => onNavigate("home")} className="w-full py-4 transition-all"
          style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#ffffff", textTransform: "uppercase" }}
          onMouseEnter={e => (e.currentTarget.style.background = "#333333")} onMouseLeave={e => (e.currentTarget.style.background = "#111111")}>
          Back to Home
        </button>
      </div>
    </div>
  );
}
