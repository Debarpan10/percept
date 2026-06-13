import { useState } from "react";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X, CheckCircle2, AlertCircle } from "lucide-react";
import { useCart } from "../context/CartContext";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type CartPageProps = { onNavigate: (page: Page, productId?: string) => void };

const PROMO_CODES: Record<string, { type: "percent" | "flat"; value: number; label: string }> = {
  PERCEPT10: { type: "percent", value: 10, label: "10% off" },
  PERCEPT20: { type: "percent", value: 20, label: "20% off" },
  WELCOME:   { type: "flat",    value: 100, label: "₹100 off" },
  FIRST50:   { type: "flat",    value: 50,  label: "₹50 off" },
};

export function CartPage({ onNavigate }: CartPageProps) {
  const { items, removeFromCart, updateQuantity, totalPrice } = useCart();
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<typeof PROMO_CODES[string] | null>(null);
  const [promoError, setPromoError] = useState("");

  const shipping = totalPrice >= 999 ? 0 : 99;
  const tax = Math.round(totalPrice * 0.05);
  const discount = appliedPromo
    ? appliedPromo.type === "percent" ? Math.round(totalPrice * appliedPromo.value / 100) : appliedPromo.value : 0;
  const total = totalPrice + shipping + tax - discount;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const promo = PROMO_CODES[code];
    if (!promo) { setPromoError("Invalid code. Try PERCEPT10, WELCOME, or FIRST50."); return; }
    setAppliedPromo(promo); setPromoError("");
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6" style={{ background: "#ffffff", paddingTop: "64px" }}>
        <ShoppingBag size={48} style={{ color: "#cccccc" }} />
        <div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 600, color: "#111111", textAlign: "center", marginBottom: "8px" }}>Your Cart is Empty</h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#888888", textAlign: "center" }}>Add some pieces to your collection.</p>
        </div>
        <button onClick={() => onNavigate("catalog")} className="flex items-center gap-2 px-8 py-4 transition-all duration-200"
          style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff", textTransform: "uppercase" }}
          onMouseEnter={e => (e.currentTarget.style.background = "#333333")} onMouseLeave={e => (e.currentTarget.style.background = "#111111")}>
          Shop Now <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: "#ffffff", minHeight: "100vh", paddingTop: "64px" }}>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-10">
          <div className="h-px w-6" style={{ background: "#111111" }} />
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 700, color: "#111111" }}>Your Cart</h1>
          <span className="ml-2 px-2 py-0.5" style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 800, color: "#ffffff" }}>
            {items.reduce((s, i) => s + i.quantity, 0)} items
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const colorObj = item.product.colors.find(c => c.name === item.selectedColor) || item.product.colors[0];
              return (
                <div key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                  className="flex gap-4 p-4 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
                  <button onClick={() => onNavigate("product", item.product.id)} className="flex-shrink-0" style={{ width: "100px", height: "125px", background: "#f0f0f0", overflow: "hidden" }}>
                    {/* FIX: use the correct selected color's image */}
                    <img src={colorObj.images[0]} alt={item.product.name} className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.12em", color: "#aaaaaa", textTransform: "uppercase", marginBottom: "4px" }}>
                      {item.product.category === "tshirt" ? "T-Shirt" : "Polo"}
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 600, color: "#111111", marginBottom: "8px" }}>{item.product.name}</div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="px-2 py-1 border" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, color: "#666", borderColor: "rgba(0,0,0,0.12)" }}>{item.selectedColor}</span>
                      <span className="px-2 py-1 border" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, color: "#666", borderColor: "rgba(0,0,0,0.12)" }}>{item.selectedSize}</span>
                    </div>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center border" style={{ borderColor: "rgba(0,0,0,0.12)" }}>
                        <button onClick={() => updateQuantity(item.product.id, item.selectedColor, item.selectedSize, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors" style={{ color: "#888" }}>
                          <Minus size={12} />
                        </button>
                        <span className="w-10 text-center" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: "#111111" }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, item.selectedColor, item.selectedSize, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors" style={{ color: "#888" }}>
                          <Plus size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-4">
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "18px", fontWeight: 700, color: "#111111" }}>
                          ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                        <button onClick={() => removeFromCart(item.product.id, item.selectedColor, item.selectedSize)}
                          className="transition-colors hover:opacity-60" style={{ color: "#888" }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", fontWeight: 600, color: "#111111", marginBottom: "20px" }}>Order Summary</h3>

              {/* Promo Code — visible in cart */}
              <div className="mb-5 p-4 border" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.08)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <Tag size={13} style={{ color: "#111111" }} />
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#111111", textTransform: "uppercase" }}>Promo Code</span>
                </div>
                {appliedPromo ? (
                  <div className="flex items-center justify-between p-2" style={{ background: "#f0fff4", border: "1px solid #b2f2cc" }}>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} style={{ color: "#22aa44" }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#22aa44" }}>{promoInput.toUpperCase()} — {appliedPromo.label}</span>
                    </div>
                    <button onClick={() => { setAppliedPromo(null); setPromoInput(""); }} style={{ color: "#888" }}><X size={14} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input type="text" placeholder="PERCEPT10" value={promoInput}
                        onChange={e => { setPromoInput(e.target.value); setPromoError(""); }}
                        onKeyDown={e => e.key === "Enter" && applyPromo()}
                        style={{ flex: 1, padding: "8px 10px", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#111111", background: "#f8f8f8", border: "1px solid rgba(0,0,0,0.12)", outline: "none" }}
                        onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
                      <button onClick={applyPromo}
                        style={{ background: "#111111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, padding: "0 14px", textTransform: "uppercase" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#333")} onMouseLeave={e => (e.currentTarget.style.background = "#111111")}>
                        Apply
                      </button>
                    </div>
                    {promoError && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <AlertCircle size={12} style={{ color: "#cc2222" }} />
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#cc2222" }}>{promoError}</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="space-y-3 mb-6">
                {[
                  { label: "Subtotal", value: `₹${totalPrice.toLocaleString("en-IN")}` },
                  { label: "Shipping", value: shipping === 0 ? "FREE" : `₹${shipping}`, green: shipping === 0 },
                  { label: "GST (5%)", value: `₹${tax.toLocaleString("en-IN")}` },
                  ...(discount > 0 ? [{ label: `Promo (${promoInput.toUpperCase()})`, value: `-₹${discount}`, green: true }] : []),
                ].map((row, i) => (
                  <div key={i} className="flex justify-between">
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>{row.label}</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: (row as any).green ? "#22aa44" : "#111111" }}>{row.value}</span>
                  </div>
                ))}
              </div>

              {shipping > 0 && (
                <div className="mb-4 p-3" style={{ background: "#f8f8f8", border: "1px solid rgba(0,0,0,0.08)" }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#888888" }}>
                    Add <span style={{ color: "#111111", fontWeight: 600 }}>₹{(999 - totalPrice).toLocaleString("en-IN")}</span> more for free shipping
                  </p>
                </div>
              )}

              <div className="flex justify-between py-4 border-t border-b mb-6" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>Total</span>
                <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 700, color: "#111111" }}>₹{total.toLocaleString("en-IN")}</span>
              </div>

              <button onClick={() => onNavigate("checkout")} className="w-full flex items-center justify-center gap-2 py-4 mb-3 transition-all duration-200"
                style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff", textTransform: "uppercase" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#333333")} onMouseLeave={e => (e.currentTarget.style.background = "#111111")}>
                Proceed to Checkout <ArrowRight size={14} />
              </button>

              <button onClick={() => onNavigate("catalog")} className="w-full py-3 border transition-colors"
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase", borderColor: "rgba(0,0,0,0.12)" }}>
                Continue Shopping
              </button>

              {/* Payment logos */}
              <div className="mt-6 pt-4 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#aaaaaa", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.1em" }}>Secure Payment</p>
                <div className="flex gap-2 items-center flex-wrap">
                  {/* Real payment SVG logos */}
                  <svg width="38" height="24" viewBox="0 0 38 24" style={{ border: "1px solid rgba(0,0,0,0.1)", padding: "3px" }}>
                    <rect x="0" y="8" width="38" height="8" fill="#1A1F71"/>
                    <text x="5" y="17" fontFamily="Arial" fontWeight="900" fontSize="9" fill="#FFFFFF">VISA</text>
                  </svg>
                  <svg width="38" height="24" viewBox="0 0 38 24" style={{ border: "1px solid rgba(0,0,0,0.1)", padding: "2px" }}>
                    <circle cx="14" cy="12" r="8" fill="#EB001B"/>
                    <circle cx="24" cy="12" r="8" fill="#F79E1B"/>
                    <path d="M19 6.8a8 8 0 0 1 0 10.4 8 8 0 0 1 0-10.4z" fill="#FF5F00"/>
                  </svg>
                  <svg width="48" height="24" viewBox="0 0 48 24" style={{ border: "1px solid rgba(0,0,0,0.1)", padding: "3px" }}>
                    <rect width="48" height="24" fill="#097939"/>
                    <text x="6" y="16" fontFamily="Arial" fontWeight="900" fontSize="8" fill="#FFFFFF">RuPay</text>
                  </svg>
                  <svg width="38" height="24" viewBox="0 0 38 24" style={{ border: "1px solid rgba(0,0,0,0.1)", padding: "3px" }}>
                    <text x="4" y="16" fontFamily="Arial" fontWeight="700" fontSize="9" fill="#4285F4">G</text>
                    <text x="13" y="16" fontFamily="Arial" fontWeight="400" fontSize="9" fill="#EA4335">P</text>
                    <text x="21" y="16" fontFamily="Arial" fontWeight="400" fontSize="9" fill="#FBBC05">a</text>
                    <text x="28" y="16" fontFamily="Arial" fontWeight="400" fontSize="9" fill="#34A853">y</text>
                  </svg>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#aaaaaa", border: "1px solid rgba(0,0,0,0.1)", padding: "3px 6px" }}>COD</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
