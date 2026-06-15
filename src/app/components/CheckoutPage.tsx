import { useState } from "react";
import { Lock, CheckCircle2, CreditCard, Banknote, Tag, X, AlertCircle, Mail, Phone } from "lucide-react";
import { useCart } from "../context/CartContext";
import { CaptchaCheckbox } from "./CaptchaCheckbox";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type CheckoutPageProps = { onNavigate: (page: Page) => void };
type PaymentMethod = "upi_gpay" | "upi_paytm" | "upi_phonepe" | "upi_razorpay" | "upi_bharatpay" | "credit_card" | "debit_card" | "cod";

const PROMO_CODES: Record<string, { type: "percent" | "flat"; value: number; label: string }> = {
  PERCEPT10: { type: "percent", value: 10, label: "10% off" },
  PERCEPT20: { type: "percent", value: 20, label: "20% off" },
  WELCOME:   { type: "flat",    value: 100, label: "₹100 off" },
  FIRST50:   { type: "flat",    value: 50,  label: "₹50 off" },
};

function GPay({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 2.2} height={size} viewBox="0 0 54 24" fill="none">
      <text x="0" y="18" fontFamily="Arial" fontWeight="700" fontSize="16" fill="#4285F4">G</text>
      <text x="12" y="18" fontFamily="Arial" fontWeight="400" fontSize="16" fill="#EA4335">P</text>
      <text x="22" y="18" fontFamily="Arial" fontWeight="400" fontSize="16" fill="#FBBC05">a</text>
      <text x="31" y="18" fontFamily="Arial" fontWeight="400" fontSize="16" fill="#34A853">y</text>
    </svg>
  );
}
function PhonePe({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 3} height={size} viewBox="0 0 80 24" fill="none">
      <rect x="0" y="2" width="20" height="20" rx="4" fill="#5F259F" />
      <text x="3" y="17" fontFamily="Arial" fontWeight="900" fontSize="14" fill="#fff">P</text>
      <text x="23" y="18" fontFamily="Arial" fontWeight="700" fontSize="14" fill="#5F259F">PhonePe</text>
    </svg>
  );
}
function PayTM({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 3} height={size} viewBox="0 0 80 24" fill="none">
      <rect x="0" y="2" width="20" height="20" rx="2" fill="#00BAF2" />
      <text x="3" y="17" fontFamily="Arial" fontWeight="900" fontSize="13" fill="#fff">P</text>
      <text x="23" y="18" fontFamily="Arial" fontWeight="800" fontSize="14" fill="#00BAF2">Paytm</text>
    </svg>
  );
}
function Razorpay({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 3.2} height={size} viewBox="0 0 88 24" fill="none">
      <rect x="0" y="2" width="20" height="20" rx="2" fill="#2D74F4" />
      <text x="3" y="17" fontFamily="Arial" fontWeight="900" fontSize="13" fill="#fff">R</text>
      <text x="23" y="18" fontFamily="Arial" fontWeight="700" fontSize="14" fill="#2D74F4">Razorpay</text>
    </svg>
  );
}
function BharatPe({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 3.2} height={size} viewBox="0 0 88 24" fill="none">
      <rect x="0" y="2" width="20" height="20" rx="2" fill="#00B551" />
      <text x="3" y="17" fontFamily="Arial" fontWeight="900" fontSize="12" fill="#fff">B</text>
      <text x="23" y="18" fontFamily="Arial" fontWeight="700" fontSize="14" fill="#00B551">BharatPe</text>
    </svg>
  );
}

const UPI_APPS = [
  { id: "upi_gpay"     as PaymentMethod, Logo: GPay,     color: "#4285F4" },
  { id: "upi_paytm"    as PaymentMethod, Logo: PayTM,    color: "#00BAF2" },
  { id: "upi_phonepe"  as PaymentMethod, Logo: PhonePe,  color: "#5F259F" },
  { id: "upi_razorpay" as PaymentMethod, Logo: Razorpay, color: "#2D74F4" },
  { id: "upi_bharatpay"as PaymentMethod, Logo: BharatPe, color: "#00B551" },
];

const STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan",
  "Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Delhi","Jammu & Kashmir","Ladakh","Chandigarh","Puducherry",
];

const IS = (s: React.CSSProperties = {}): React.CSSProperties => ({
  width: "100%", padding: "11px 13px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px",
  outline: "none", background: "#f8f8f8", border: "1px solid rgba(0,0,0,0.12)", color: "#111111",
  transition: "border-color 0.2s", ...s,
});

function Radio({ on }: { on: boolean }) {
  return (
    <div style={{ width: "16px", height: "16px", borderRadius: "50%", border: `2px solid ${on ? "#111111" : "#cccccc"}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {on && <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#111111" }} />}
    </div>
  );
}

function CardForm({ card, setCard, inputStyle }: { card: { number: string; expiry: string; cvv: string; name: string }; setCard: (c: any) => void; inputStyle: React.CSSProperties }) {
  const lbl: React.CSSProperties = { fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#888888", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: "6px" };
  return (
    <div className="space-y-3">
      <div>
        <label style={lbl}>Card Number</label>
        <input type="text" placeholder="4242 4242 4242 4242" maxLength={19} value={card.number}
          onChange={e => { const v = e.target.value.replace(/\D/g, "").slice(0, 16); setCard({ ...card, number: v.replace(/(.{4})/g, "$1 ").trim() }); }}
          style={inputStyle} onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label style={lbl}>Expiry</label>
          <input type="text" placeholder="MM / YY" maxLength={7} value={card.expiry}
            onChange={e => { const v = e.target.value.replace(/\D/g, "").slice(0, 4); setCard({ ...card, expiry: v.length > 2 ? v.slice(0,2) + " / " + v.slice(2) : v }); }}
            style={inputStyle} onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
        </div>
        <div>
          <label style={lbl}>CVV</label>
          <input type="password" placeholder="•••" maxLength={4} value={card.cvv}
            onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            style={inputStyle} onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
        </div>
      </div>
      <div>
        <label style={lbl}>Cardholder Name</label>
        <input type="text" placeholder="Name on card" value={card.name} onChange={e => setCard({ ...card, name: e.target.value })}
          style={inputStyle} onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
      </div>
    </div>
  );
}

const SAVED_ADDR_KEY = "percept_saved_addr";
function loadSavedAddr() { try { return JSON.parse(localStorage.getItem(SAVED_ADDR_KEY) || "null"); } catch { return null; } }
function saveAddr(form: Record<string, string>) { try { localStorage.setItem(SAVED_ADDR_KEY, JSON.stringify(form)); } catch {} }

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { items, totalPrice, clearCart } = useCart();
  const savedAddr = loadSavedAddr();
  const [step, setStep]               = useState<"address" | "payment">("address");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi_gpay");
  const [processing, setProcessing]   = useState(false);
  const [saveAddress, setSaveAddress] = useState(false);

  // Verification states
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [emailVerified,   setEmailVerified]   = useState(false);
  const [emailCode,       setEmailCode]       = useState("");
  const [emailSent,       setEmailSent]       = useState(false);
  const [emailInput,      setEmailInput]      = useState("");
  const [emailError,      setEmailError]      = useState("");
  const [phoneVerified,   setPhoneVerified]   = useState(false);
  const [phoneCode,       setPhoneCode]       = useState("");
  const [phoneSent,       setPhoneSent]       = useState(false);
  const [phoneInput,      setPhoneInput]      = useState("");
  const [phoneError,      setPhoneError]      = useState("");
  const MOCK_CODE = "123456"; // mocked OTP for both channels

  const [form, setForm] = useState(savedAddr || { fullName: "", phone: "", email: "", address: "", city: "", state: "", pincode: "" });
  const [upiId, setUpiId]   = useState("");
  const [card, setCard]     = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [promoInput, setPromoInput]   = useState("");
  const [appliedPromo, setAppliedPromo] = useState<typeof PROMO_CODES[string] | null>(null);
  const [promoError, setPromoError]   = useState("");

  const shipping  = totalPrice >= 999 ? 0 : 99;
  const tax       = Math.round(totalPrice * 0.05);
  const discount  = appliedPromo ? (appliedPromo.type === "percent" ? Math.round(totalPrice * appliedPromo.value / 100) : appliedPromo.value) : 0;
  const codFee    = paymentMethod === "cod" ? 30 : 0;
  const total     = totalPrice + shipping + tax - discount + codFee;

  const sendEmailCode  = () => { setEmailSent(true);  setEmailError("");  };
  const verifyEmail    = () => {
    if (emailInput.trim() === MOCK_CODE) { setEmailVerified(true); setEmailError(""); }
    else setEmailError("Incorrect code. (Hint: use 123456)");
  };
  const sendPhoneCode  = () => { setPhoneSent(true);  setPhoneError("");  };
  const verifyPhone    = () => {
    if (phoneInput.trim() === MOCK_CODE) { setPhoneVerified(true); setPhoneError(""); }
    else setPhoneError("Incorrect code. (Hint: use 123456)");
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const promo = PROMO_CODES[code];
    if (!promo) { setPromoError("Invalid code. Try PERCEPT10, WELCOME, or FIRST50."); return; }
    setAppliedPromo(promo); setPromoError("");
  };

  const inputStyle = IS();
  const isUpi = paymentMethod.startsWith("upi_");

  const handleContinue = () => {
    if (saveAddress) saveAddr(form);
    setStep("payment");
  };

  const handlePlaceOrder = () => {
    setProcessing(true);
    setTimeout(() => { clearCart(); onNavigate("confirmation"); }, 2200);
  };

  const lbl: React.CSSProperties = { fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888", textTransform: "uppercase", display: "block", marginBottom: "6px" };

  return (
    <div style={{ background: "#ffffff", minHeight: "100vh", paddingTop: "64px" }}>
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-6" style={{ background: "#111111" }} />
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px,4vw,42px)", fontWeight: 700, color: "#111111" }}>Checkout</h1>
          <div className="flex items-center gap-1 ml-2">
            <Lock size={13} style={{ color: "#22aa44" }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#22aa44" }}>Secure</span>
          </div>
        </div>

        {/* Steps */}
        <div className="flex items-center gap-0 mb-10 max-w-xs">
          {[{ id: "address", label: "Address" }, { id: "payment", label: "Payment" }].map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 flex items-center justify-center"
                  style={{ background: (step === s.id || (s.id === "address" && step === "payment")) ? "#111111" : "#f0f0f0", color: (step === s.id || (s.id === "address" && step === "payment")) ? "#fff" : "#aaa", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 800 }}>
                  {s.id === "address" && step === "payment" ? <CheckCircle2 size={14} /> : i + 1}
                </div>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: step === s.id ? "#111111" : "#aaaaaa" }}>{s.label}</span>
              </div>
              {i < 1 && <div className="w-8 h-px mx-3" style={{ background: "rgba(0,0,0,0.12)" }} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {/* ── ADDRESS ── */}
            {step === "address" && (
              <div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: "#111111", marginBottom: "16px" }}>Delivery Address</h2>
                {savedAddr && (
                  <div className="mb-4 p-3 border flex items-center justify-between" style={{ background: "#f9f9f9", borderColor: "rgba(0,0,0,0.08)" }}>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#666" }}>Pre-filled from saved address</span>
                    <button onClick={() => setForm({ fullName: "", phone: "", email: "", address: "", city: "", state: "", pincode: "" })} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#cc2222", fontWeight: 700 }}>Clear</button>
                  </div>
                )}
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { key: "fullName", label: "Full Name",      placeholder: "Arjun Mehta",         col: 1 },
                    { key: "phone",    label: "Phone Number",   placeholder: "+91 98765 43210",      col: 1 },
                    { key: "email",    label: "Email Address",  placeholder: "arjun@email.com",      col: 2 },
                    { key: "address",  label: "Street Address", placeholder: "123, Building, Street",col: 2 },
                    { key: "city",     label: "City",           placeholder: "Mumbai",               col: 1 },
                    { key: "pincode",  label: "PIN Code",       placeholder: "400001",               col: 1 },
                  ].map(f => (
                    <div key={f.key} className={f.col === 2 ? "md:col-span-2" : ""}>
                      <label style={lbl}>{f.label}</label>
                      <input type="text" placeholder={f.placeholder} value={form[f.key as keyof typeof form]}
                        onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                        style={inputStyle} onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
                    </div>
                  ))}
                  <div className="md:col-span-2">
                    <label style={lbl}>State</label>
                    <select value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} style={{ ...inputStyle, cursor: "pointer" }}
                      onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")}>
                      <option value="">Select State</option>
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                {/* Save address toggle */}
                <label className="flex items-center gap-3 mt-5 cursor-pointer">
                  <div onClick={() => setSaveAddress(!saveAddress)}
                    className="w-10 h-5 relative transition-colors"
                    style={{ background: saveAddress ? "#111111" : "#cccccc", borderRadius: "10px" }}>
                    <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform" style={{ transform: saveAddress ? "translateX(22px)" : "translateX(2px)" }} />
                  </div>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#555" }}>Save this address for future orders</span>
                </label>
                <button onClick={handleContinue} className="mt-8 w-full py-4 transition-all duration-200"
                  style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff", textTransform: "uppercase" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#333333")} onMouseLeave={e => (e.currentTarget.style.background = "#111111")}>
                  Continue to Payment
                </button>
              </div>
            )}

            {/* ── PAYMENT ── */}
            {step === "payment" && (
              <div>
                <div className="flex items-start justify-between p-4 mb-8 border" style={{ background: "#f8f8f8", borderColor: "rgba(0,0,0,0.06)" }}>
                  <div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#111111", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>Delivering to</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#111111" }}>{form.fullName || "Arjun Mehta"}, {form.city || "Mumbai"}, {form.state || "Maharashtra"}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>{form.address || "123, Bandra West"} — {form.pincode || "400050"}</div>
                  </div>
                  <button onClick={() => setStep("address")} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#111111", fontWeight: 700, textDecoration: "underline" }}>Edit</button>
                </div>

                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: "#111111", marginBottom: "16px" }}>Payment Method</h2>

                <div className="space-y-3">
                  {/* UPI */}
                  <div style={{ border: `1px solid ${isUpi ? "#111111" : "rgba(0,0,0,0.1)"}`, background: "#fafafa", overflow: "hidden" }}>
                    <button className="w-full flex items-center gap-3 p-4" onClick={() => setPaymentMethod("upi_gpay")}>
                      <Radio on={isUpi} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: isUpi ? "#111111" : "#999999" }}>Pay via UPI</span>
                      <span className="ml-auto px-2 py-0.5" style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, color: "#ffffff", letterSpacing: "0.1em" }}>INSTANT</span>
                    </button>
                    {isUpi && (
                      <div className="px-4 pb-5 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                        <div className="flex flex-wrap gap-3 mt-4 mb-4">
                          {UPI_APPS.map(({ id, Logo, color }) => (
                            <button key={id} onClick={() => setPaymentMethod(id)}
                              className="flex items-center gap-2 px-3 py-2.5 border transition-all duration-200"
                              style={{ borderColor: paymentMethod === id ? color : "rgba(0,0,0,0.1)", background: paymentMethod === id ? `${color}12` : "#ffffff", borderWidth: paymentMethod === id ? "2px" : "1px" }}>
                              <Logo size={18} />
                            </button>
                          ))}
                        </div>
                        <label style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#888888", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: "6px" }}>UPI ID / Mobile Number</label>
                        <input type="text" placeholder="yourname@upi or 9876543210" value={upiId} onChange={e => setUpiId(e.target.value)}
                          style={inputStyle} onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
                      </div>
                    )}
                  </div>

                  {/* Credit Card */}
                  <div style={{ border: `1px solid ${paymentMethod === "credit_card" ? "#111111" : "rgba(0,0,0,0.1)"}`, background: "#fafafa", overflow: "hidden" }}>
                    <button className="w-full flex items-center gap-3 p-4" onClick={() => setPaymentMethod("credit_card")}>
                      <Radio on={paymentMethod === "credit_card"} />
                      <CreditCard size={17} style={{ color: paymentMethod === "credit_card" ? "#111111" : "#aaa" }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: paymentMethod === "credit_card" ? "#111111" : "#999999" }}>Credit Card</span>
                    </button>
                    {paymentMethod === "credit_card" && <div className="px-4 pb-4 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}><div className="mt-3"><CardForm card={card} setCard={setCard} inputStyle={inputStyle} /></div></div>}
                  </div>

                  {/* Debit Card */}
                  <div style={{ border: `1px solid ${paymentMethod === "debit_card" ? "#111111" : "rgba(0,0,0,0.1)"}`, background: "#fafafa", overflow: "hidden" }}>
                    <button className="w-full flex items-center gap-3 p-4" onClick={() => setPaymentMethod("debit_card")}>
                      <Radio on={paymentMethod === "debit_card"} />
                      <CreditCard size={17} style={{ color: paymentMethod === "debit_card" ? "#111111" : "#aaa" }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: paymentMethod === "debit_card" ? "#111111" : "#999999" }}>Debit Card</span>
                    </button>
                    {paymentMethod === "debit_card" && <div className="px-4 pb-4 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}><div className="mt-3"><CardForm card={card} setCard={setCard} inputStyle={inputStyle} /></div></div>}
                  </div>

                  {/* COD */}
                  <div style={{ border: `1px solid ${paymentMethod === "cod" ? "#111111" : "rgba(0,0,0,0.1)"}`, background: "#fafafa", overflow: "hidden" }}>
                    <button className="w-full flex items-center gap-3 p-4" onClick={() => setPaymentMethod("cod")}>
                      <Radio on={paymentMethod === "cod"} />
                      <Banknote size={17} style={{ color: paymentMethod === "cod" ? "#111111" : "#aaa" }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: paymentMethod === "cod" ? "#111111" : "#999999" }}>Cash on Delivery</span>
                      <span className="ml-auto px-2 py-0.5" style={{ background: "rgba(0,0,0,0.06)", fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, color: "#888888" }}>+ ₹30 fee</span>
                    </button>
                    {paymentMethod === "cod" && (
                      <div className="px-4 pb-4 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                        <div className="mt-3">
                          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888", lineHeight: 1.6 }}>
                            Pay ₹{total.toLocaleString("en-IN")} in cash when your order arrives. A ₹30 COD handling charge applies.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Optional Email Verification ── */}
                <div className="mt-6 p-4 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Mail size={14} style={{ color: "#111" }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#111", textTransform: "uppercase" }}>
                        Email Verification
                      </span>
                      <span className="px-2 py-0.5" style={{ background: "#f0f0f0", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 700, color: "#888", letterSpacing: "0.1em" }}>OPTIONAL</span>
                    </div>
                    {emailVerified && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#22aa44" }}>✓ Verified</span>}
                  </div>
                  {!emailVerified ? (
                    !emailSent ? (
                      <div className="flex gap-2">
                        <input type="email" placeholder="Enter your email address"
                          value={form.email} readOnly
                          style={{ flex: 1, padding: "9px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#555", background: "#f0f0f0", border: "1px solid rgba(0,0,0,0.1)", outline: "none" }} />
                        <button onClick={sendEmailCode}
                          style={{ background: "#111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, padding: "0 16px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                          Send Code
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#22aa44", marginBottom: "8px" }}>
                          ✓ Code sent to {form.email || "your email"} · <span style={{ color: "#888" }}>(use 123456 to verify)</span>
                        </p>
                        <div className="flex gap-2">
                          <input type="text" placeholder="Enter 6-digit code" maxLength={6}
                            value={emailCode} onChange={e => { setEmailCode(e.target.value); setEmailError(""); }}
                            style={{ flex: 1, padding: "9px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 700, letterSpacing: "0.2em", color: "#111", background: "#fff", border: `1px solid ${emailError ? "#cc2222" : "rgba(0,0,0,0.15)"}`, outline: "none" }}
                            onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = emailError ? "#cc2222" : "rgba(0,0,0,0.15)")} />
                          <button onClick={() => { setEmailInput(emailCode); verifyEmail(); }}
                            style={{ background: "#111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, padding: "0 16px", textTransform: "uppercase" }}>
                            Verify
                          </button>
                        </div>
                        {emailError && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#cc2222", marginTop: "6px" }}>{emailError}</p>}
                      </div>
                    )
                  ) : (
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#555" }}>{form.email} verified successfully.</p>
                  )}
                </div>

                {/* ── Optional Phone Verification ── */}
                <div className="mt-3 p-4 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Phone size={14} style={{ color: "#111" }} />
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#111", textTransform: "uppercase" }}>
                        Phone Verification
                      </span>
                      <span className="px-2 py-0.5" style={{ background: "#f0f0f0", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 700, color: "#888", letterSpacing: "0.1em" }}>OPTIONAL</span>
                    </div>
                    {phoneVerified && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#22aa44" }}>✓ Verified</span>}
                  </div>
                  {!phoneVerified ? (
                    !phoneSent ? (
                      <div className="flex gap-2">
                        <input type="text" placeholder="Enter your phone number"
                          value={form.phone} readOnly
                          style={{ flex: 1, padding: "9px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#555", background: "#f0f0f0", border: "1px solid rgba(0,0,0,0.1)", outline: "none" }} />
                        <button onClick={sendPhoneCode}
                          style={{ background: "#111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, padding: "0 16px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                          Send OTP
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontFamily: "'DM Sans', sans-serif', fontSize: '12px', color: '#22aa44', marginBottom: '8px'" }}>
                          ✓ OTP sent to {form.phone || "your phone"} · <span style={{ color: "#888" }}>(use 123456 to verify)</span>
                        </p>
                        <div className="flex gap-2">
                          <input type="text" placeholder="Enter OTP" maxLength={6}
                            value={phoneCode} onChange={e => { setPhoneCode(e.target.value); setPhoneError(""); }}
                            style={{ flex: 1, padding: "9px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 700, letterSpacing: "0.2em", color: "#111", background: "#fff", border: `1px solid ${phoneError ? "#cc2222" : "rgba(0,0,0,0.15)"}`, outline: "none" }}
                            onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = phoneError ? "#cc2222" : "rgba(0,0,0,0.15)")} />
                          <button onClick={() => { setPhoneInput(phoneCode); verifyPhone(); }}
                            style={{ background: "#111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, padding: "0 16px", textTransform: "uppercase" }}>
                            Verify
                          </button>
                        </div>
                        {phoneError && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#cc2222", marginTop: "6px" }}>{phoneError}</p>}
                      </div>
                    )
                  ) : (
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#555" }}>{form.phone} verified successfully.</p>
                  )}
                </div>

                {/* ── CAPTCHA ── */}
                <div className="mt-3">
                  <CaptchaCheckbox onVerified={setCaptchaVerified} />
                </div>

                <button onClick={handlePlaceOrder} disabled={processing || !captchaVerified} className="mt-4 w-full py-4 flex items-center justify-center gap-3 transition-all duration-200"
                  style={{ background: processing ? "#888" : !captchaVerified ? "#cccccc" : "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff", textTransform: "uppercase", cursor: (processing || !captchaVerified) ? "not-allowed" : "pointer" }}>
                  {processing
                    ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" style={{ animation: "spin 0.8s linear infinite" }} /> Processing...</>
                    : !captchaVerified
                    ? <>Complete the CAPTCHA above to place order</>
                    : <><Lock size={14} /> Place Order — ₹{total.toLocaleString("en-IN")}</>}
                </button>
                <p className="mt-3 text-center" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#bbbbbb" }}>
                  By placing an order you agree to our Terms of Service and Privacy Policy.
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="sticky top-24 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.06)" }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 600, color: "#111111" }}>
                  Order ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </h3>
              </div>
              <div className="px-5 py-4 space-y-4">
                {items.map(item => {
                  const colorObj = item.product.colors.find(c => c.name === item.selectedColor) || item.product.colors[0];
                  return (
                    <div key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`} className="flex gap-3">
                      <div className="flex-shrink-0 overflow-hidden" style={{ width: "56px", height: "70px", background: "#f0f0f0" }}>
                        {/* FIX: correct color image */}
                        <img src={colorObj.images[0]} alt={item.product.name} className="w-full h-full object-cover object-center" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "14px", fontWeight: 600, color: "#111111", marginBottom: "2px" }}>{item.product.name}</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaaaaa" }}>{item.selectedColor} · {item.selectedSize} · Qty {item.quantity}</div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 700, color: "#111111", marginTop: "4px" }}>₹{(item.product.price * item.quantity).toLocaleString("en-IN")}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo in sidebar during payment step */}
              {step === "payment" && (
                <div className="px-5 pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Tag size={13} style={{ color: "#111111" }} />
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#111111", textTransform: "uppercase", letterSpacing: "0.08em" }}>Promo</span>
                  </div>
                  {appliedPromo ? (
                    <div className="flex items-center justify-between p-2" style={{ background: "#f0fff4", border: "1px solid #b2f2cc" }}>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#22aa44" }}>{promoInput.toUpperCase()} — {appliedPromo.label}</span>
                      <button onClick={() => { setAppliedPromo(null); setPromoInput(""); setPromoError(""); }} style={{ color: "#888" }}><X size={14} /></button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-2">
                        <input type="text" placeholder="PERCEPT10" value={promoInput}
                          onChange={e => { setPromoInput(e.target.value); setPromoError(""); }}
                          onKeyDown={e => e.key === "Enter" && applyPromo()}
                          style={{ flex: 1, padding: "8px 10px", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#111111", background: "#f8f8f8", border: "1px solid rgba(0,0,0,0.12)", outline: "none" }}
                          onFocus={e => (e.currentTarget.style.borderColor = "#111111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
                        <button onClick={applyPromo}
                          style={{ background: "#111111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, padding: "0 12px", textTransform: "uppercase" }}>Apply</button>
                      </div>
                      {promoError && <div className="flex items-center gap-1 mt-1"><AlertCircle size={11} style={{ color: "#cc2222" }} /><span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#cc2222" }}>{promoError}</span></div>}
                    </div>
                  )}
                </div>
              )}

              <div className="px-5 py-4 border-t space-y-2" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                {[
                  { label: "Subtotal",  value: `₹${totalPrice.toLocaleString("en-IN")}` },
                  { label: "Shipping",  value: shipping === 0 ? "FREE" : `₹${shipping}`, green: shipping === 0 },
                  { label: "GST (5%)", value: `₹${tax}` },
                  ...(discount > 0 ? [{ label: `Promo (${promoInput.toUpperCase()})`, value: `-₹${discount}`, green: true }] : []),
                  ...(codFee > 0  ? [{ label: "COD Fee",  value: "₹30" }] : []),
                ].map((row, i) => (
                  <div key={i} className="flex justify-between">
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888" }}>{row.label}</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: (row as any).green ? "#22aa44" : "#111111" }}>{row.value}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 border-t" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>Total</span>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", fontWeight: 700, color: "#111111" }}>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
