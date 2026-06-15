import { useState } from "react";
import { X, Bell, CheckCircle2, AlertCircle } from "lucide-react";
import { useCart } from "../context/CartContext";

type NotifyModalProps = {
  productId: string;
  productName: string;
  size: string;
  onClose: () => void;
};

export function NotifyModal({ productId, productName, size, onClose }: NotifyModalProps) {
  const { addNotify, notifyList } = useCart();
  const key = `${productId}__${size}`;
  const alreadySigned = (notifyList[key] || []).length > 0;

  const [email, setEmail]     = useState("");
  const [done, setDone]       = useState(alreadySigned);
  const [error, setError]     = useState("");

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const submit = () => {
    if (!isValid) { setError("Please enter a valid email address."); return; }
    addNotify(productId, size, email.trim());
    setDone(true);
    setError("");
  };

  return (
    <div
      className="fixed inset-0 z-[400] flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md"
        style={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.08)" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
          <div className="flex items-center gap-2">
            <Bell size={18} style={{ color: "#111" }} />
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 600, color: "#111" }}>
              Notify Me
            </span>
          </div>
          <button onClick={onClose} style={{ color: "#888" }}><X size={20} /></button>
        </div>

        <div className="px-6 py-6">
          {done ? (
            <div className="text-center py-4">
              <div className="flex justify-center mb-4">
                <div className="w-14 h-14 flex items-center justify-center border-2" style={{ borderColor: "#22aa44" }}>
                  <CheckCircle2 size={28} style={{ color: "#22aa44" }} />
                </div>
              </div>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", fontWeight: 700, color: "#111", marginBottom: "8px" }}>
                You're on the list!
              </h3>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#666", lineHeight: 1.7, marginBottom: "20px" }}>
                We'll email you the moment size <strong style={{ color: "#111" }}>{size}</strong> of{" "}
                <strong style={{ color: "#111" }}>{productName}</strong> is back in stock.
              </p>
              <button onClick={onClose} className="px-8 py-3 transition-all"
                style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#fff", letterSpacing: "0.1em", textTransform: "uppercase" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#333")} onMouseLeave={e => (e.currentTarget.style.background = "#111")}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              {/* Product pill */}
              <div className="flex items-center gap-3 p-3 mb-5 border" style={{ background: "#f8f8f8", borderColor: "rgba(0,0,0,0.08)" }}>
                <div className="w-10 h-10 flex items-center justify-center border"
                  style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 800, color: "#111", borderColor: "rgba(0,0,0,0.2)", flexShrink: 0 }}>
                  {size}
                </div>
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#111" }}>{productName}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#888" }}>Size {size} — Currently out of stock</div>
                </div>
              </div>

              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#666", lineHeight: 1.7, marginBottom: "16px" }}>
                Enter your email and we'll send you a one-time notification the moment this size is restocked. No spam, ever.
              </p>

              <div className="mb-4">
                <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="yourname@email.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(""); }}
                  onKeyDown={e => e.key === "Enter" && submit()}
                  style={{ width: "100%", padding: "12px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#111", background: "#f8f8f8", border: `1px solid ${error ? "#cc2222" : "rgba(0,0,0,0.12)"}`, outline: "none" }}
                  onFocus={e => (e.currentTarget.style.borderColor = "#111")}
                  onBlur={e => (e.currentTarget.style.borderColor = error ? "#cc2222" : "rgba(0,0,0,0.12)")}
                />
                {error && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <AlertCircle size={12} style={{ color: "#cc2222" }} />
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#cc2222" }}>{error}</span>
                  </div>
                )}
              </div>

              <button onClick={submit}
                className="w-full py-3.5 flex items-center justify-center gap-2 transition-all duration-200"
                style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#fff", textTransform: "uppercase" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#333")} onMouseLeave={e => (e.currentTarget.style.background = "#111")}>
                <Bell size={14} /> Notify Me When Available
              </button>

              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#bbb", textAlign: "center", marginTop: "10px" }}>
                One email only. Unsubscribe anytime. No marketing.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
