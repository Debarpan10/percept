import { useState, useRef, useEffect, useCallback } from "react";
import { X, Send, MessageCircle, ChevronDown, RotateCcw, Sparkles } from "lucide-react";

// ── Types ────────────────────────────────────────────────────
type Role = "bot" | "user";
type MsgType = "text" | "chips";
interface Msg {
  id:      number;
  role:    Role;
  text:    string;
  chips?:  string[];
  time:    string;
}

// ── Knowledge base ───────────────────────────────────────────
const KB: Record<string, { answer: string; chips?: string[] }> = {
  // Greetings
  greeting: {
    answer: "Hello! 👋 Welcome to **Percept** — India's premium men's clothing brand.\n\nI'm **Percepta**, your style assistant. I can help you with orders, products, sizing, colours, returns, and anything else about Percept.\n\nWhat can I help you with today?",
    chips: ["Our Products", "Sizing Help", "Track My Order", "Returns & Exchange", "Contact Support"],
  },

  // Products
  products: {
    answer: "Percept currently offers two premium categories:\n\n👕 **T-Shirts** — Graphic, oversized, and essential cuts in 220–260 GSM cotton\n👔 **Polos** — Classic pique, resort linen, and herringbone weave\n\nEvery piece features in-house prints — nothing outsourced, nothing generic.",
    chips: ["T-Shirt Collection", "Polo Collection", "Best Sellers", "New Arrivals", "Pricing"],
  },
  tshirts: {
    answer: "Our **T-Shirt Collection** includes:\n\n• **Urban Phantom** — 240 GSM oversized drop-shoulder, geometric print, ₹1,299\n• **Solar Flare** — 220 GSM slim-fit, reactive dye wash, ₹1,099\n• **Studio Boxy** — 260 GSM premium boxy cut, jacquard logo, ₹1,499\n• **Neon Circuit** — 230 GSM slim, reflective circuit-board print, ₹1,199\n\nAll tees are 100% combed ring-spun cotton with in-house prints.",
    chips: ["Polo Collection", "Sizing Help", "Which Fit is Right for Me?"],
  },
  polos: {
    answer: "Our **Polo Collection** includes:\n\n• **Classic Pique** — Double-pique cotton, tailored fit, ₹1,799\n• **Herringbone Luxe** — Cotton-modal blend, slim boardroom fit, ₹2,199\n• **Resort Linen** — Linen-cotton, relaxed vacation fit, ₹1,999\n• **Contrast Tipped** — Pique with contrast collar & cuffs, ₹1,899\n\nAll polos feature embroidered Percept marks and ribbed side vents.",
    chips: ["T-Shirt Collection", "Sizing Help", "Colours Available"],
  },
  bestsellers: {
    answer: "Our **top-selling products** right now:\n\n🏆 **Urban Phantom T-Shirt** — Bestseller for 3 months running\n🏆 **Classic Pique Polo** — Favourite for office & casual wear\n🏆 **Herringbone Luxe Polo** — Most premium pick\n🏆 **Studio Boxy T-Shirt** — 260 GSM crowd favourite\n\nAll available in multiple colours.",
    chips: ["Pricing", "Colours Available", "Sizing Help"],
  },
  newarrivals: {
    answer: "Our **latest arrivals** just dropped:\n\n✨ **Contrast Tipped Polo** — Bold collar contrast, 3 new colourways\n✨ **Neon Circuit T-Shirt** — Reflective ink that glows under UV\n✨ **Resort Linen Polo** — Perfect for Indian summers\n\nNew drops happen every 4–6 weeks. Follow us @perceptclothing for alerts.",
    chips: ["Best Sellers", "Pricing", "Colours Available"],
  },

  // Pricing
  pricing: {
    answer: "Here's our **current price range**:\n\n👕 T-Shirts: ₹1,099 – ₹1,499\n👔 Polos: ₹1,799 – ₹2,199\n\n**Active promo codes:**\n• `PERCEPT10` — 10% off your order\n• `WELCOME` — ₹100 off\n• `FIRST50` — ₹50 off\n\nFree shipping on all orders above ₹999.",
    chips: ["Apply Promo Code", "Free Shipping Details", "Payment Methods"],
  },

  // Sizing
  sizing: {
    answer: "Finding the right size is important! Here's how Percept sizes work:\n\n📏 **Our sizes:** XS → S → M → L → XL → XXL → 3XL\n\n🔍 **Quick guide:**\n• Slim/Athletic fit → Size up by one\n• Oversized/Boxy → True to size or down one\n• Regular/Polo → True to size for most builds\n\nUse the **Size Predictor** on any product page — enter your height and weight to get a personalised recommendation.\n\nOr open our **Size Chart** for exact cm measurements.",
    chips: ["Size Chart Details", "Which Fit is Right for Me?", "Returns if Wrong Size"],
  },
  sizechart: {
    answer: "Here's a quick reference for Percept sizing (chest measurements):\n\n| Size | Chest (cm) | Shoulder (cm) |\n|------|------------|---------------|\n| XS   | 84–88      | 41            |\n| S    | 88–92      | 43            |\n| M    | 92–97      | 45            |\n| L    | 97–102     | 47            |\n| XL   | 102–108    | 49            |\n| XXL  | 108–114    | 51            |\n| 3XL  | 114–120    | 53            |\n\nMeasure around the fullest part of your chest for the most accurate fit.",
    chips: ["Which Fit is Right for Me?", "Returns if Wrong Size"],
  },
  fitguide: {
    answer: "**Which fit is right for you?**\n\n👔 **Slim Fit** (Herringbone Luxe, Classic Pique, Neon Circuit)\n→ Athletic and tailored. Best for lean to medium builds. Size up if broad-shouldered.\n\n👕 **Regular Fit** (Solar Flare, Resort Linen, Contrast Tipped)\n→ Classic silhouette. True to size for most builds.\n\n🟫 **Relaxed/Oversized** (Urban Phantom, Studio Boxy)\n→ Dropped shoulders, boxy cut. Size down for a modern streetwear look, or go true to size for maximum comfort.",
    chips: ["Size Chart Details", "Sizing Help", "Returns if Wrong Size"],
  },

  // Colours
  colours: {
    answer: "Percept products are available in a wide range of colours:\n\n**T-Shirts:** Obsidian (black), Ember Orange, Forest Teal, Slate Grey, Ash, Cobalt Blue, Coral Pink\n\n**Polos:** Navy, Ivory, Olive Green, Sky Blue, Burgundy, Charcoal, Stone\n\nEach product page has a colour swatch selector that updates the 360° product view in real time. Colours are as accurate as screen calibration allows — we always shoot under natural light.",
    chips: ["Products Available", "Sizing Help", "Out of Stock Sizes"],
  },
  outofstock: {
    answer: "If a size shows as **crossed out** or **Out of Stock** on the product page, it means that size is temporarily unavailable.\n\n🔔 **Get notified:** Click on the OOS size and a **'Notify Me'** popup will appear. Enter your email — we'll send you a one-time alert the moment that size is restocked.\n\nRestocking typically happens every 3–4 weeks. No spam, just one notification.",
    chips: ["Sizing Help", "Returns if Wrong Size", "Contact Support"],
  },

  // Orders
  orders: {
    answer: "Here's what you need to know about **orders at Percept:**\n\n📦 **Order Confirmation** — You'll receive an email immediately after placing your order\n🚚 **Shipping** — 4–7 business days across India\n📬 **Tracking** — Tracking link sent once dispatched\n✏️ **Modifications** — Contact us within 2 hours of placing the order\n❌ **Cancellation** — Free cancellation within 3 days of placing",
    chips: ["Track My Order", "Cancel My Order", "Shipping Details"],
  },
  trackorder: {
    answer: "To **track your Percept order:**\n\n1. Check the email sent to your registered address after dispatch — it contains your tracking link\n2. Or go to your **Order Confirmation** page and note your Order ID (e.g. PRC-XXXXXX)\n3. Contact us at **info@gmail.com** or **+91 87775 63015** with your Order ID\n\nWe'll send you live tracking info within 2 hours.",
    chips: ["Cancel My Order", "Contact Support", "Shipping Details"],
  },
  cancelorder: {
    answer: "**Cancelling your Percept order:**\n\n✅ Free cancellation within **3 days** of placing the order\n💸 Full refund within **5–7 business days** to your original payment method\n\nTo cancel:\n1. Go to your **Order Confirmation** page in the app\n2. Click **'Cancel this order'**\n3. Select a reason and confirm\n\nAfter 3 days, orders cannot be cancelled as they are already dispatched.",
    chips: ["Returns & Exchange", "Refund Policy", "Contact Support"],
  },
  shipping: {
    answer: "**Percept Shipping Policy:**\n\n🚚 Standard delivery: **4–7 business days** across India\n💰 **Free shipping** on all orders above **₹999**\n📦 Shipping charge: ₹99 for orders below ₹999\n🏠 We ship to all PIN codes in India\n💳 COD available with a ₹30 handling charge\n\nOrders are dispatched within 24–48 hours of confirmation.",
    chips: ["Track My Order", "Payment Methods", "Returns & Exchange"],
  },

  // Returns
  returns: {
    answer: "**Percept Returns & Exchange Policy:**\n\n✅ **7-day exchange** from the date of delivery\n🔄 Exchange for a different size or colour (same product)\n❌ No returns for change of mind after 7 days\n\n**How to initiate:**\n1. Email **info@gmail.com** with your Order ID and reason\n2. Our team will arrange a reverse pickup within 2–3 days\n3. Replacement dispatched within 48 hours of receiving the returned item\n\n**Condition:** Item must be unworn, unwashed, with tags intact.",
    chips: ["Refund Policy", "Wrong Size?", "Contact Support"],
  },
  refund: {
    answer: "**Refund Policy:**\n\n💰 Refunds are applicable for:\n• Defective/damaged products\n• Wrong item delivered\n• Order cancelled within 3 days\n\n⏱️ Refund timeline: **5–7 business days** after we receive the returned item\n\nRefunds are credited to your **original payment method** (UPI, card, or bank account).\n\nFor COD orders, refunds are done via bank transfer — share your account details when contacting us.",
    chips: ["Returns & Exchange", "Contact Support", "Cancel My Order"],
  },

  // Payment
  payment: {
    answer: "**Payment Methods accepted at Percept:**\n\n📱 **UPI:** Google Pay, PhonePe, Paytm, Razorpay, BharatPe\n💳 **Cards:** Visa, Mastercard, Rupay (Credit & Debit)\n💵 **Cash on Delivery (COD):** Available with ₹30 handling fee\n\nAll online payments are **SSL-encrypted** and processed securely. We do not store card details.\n\n**EMI options** are available on select credit cards for orders above ₹2,000.",
    chips: ["Promo Codes", "Pricing", "Shipping Details"],
  },
  promoCodes: {
    answer: "**Active Promo Codes:**\n\n🏷️ `PERCEPT10` — 10% off your entire order\n🏷️ `PERCEPT20` — 20% off your entire order\n🏷️ `WELCOME` — Flat ₹100 off\n🏷️ `FIRST50` — Flat ₹50 off\n\n**How to use:** Enter the code in the Promo Code field in your **Cart** or at **Checkout**. Only one code can be applied per order.",
    chips: ["Pricing", "Payment Methods", "Free Shipping Details"],
  },

  // Company
  company: {
    answer: "**About Percept:**\n\nPercept is a premium Indian men's clothing brand founded on one simple belief — everyday clothing deserves extraordinary design.\n\n🏭 Every design originates from our **in-house print studio**\n🇮🇳 **Made in India** — 100%\n🧵 We use **combed ring-spun cotton** (220–260 GSM) for all products\n♻️ We're working towards sustainable packaging by end of 2026\n\nWe currently sell exclusively online at **perceptclothing.in**",
    chips: ["Our Products", "Sustainability", "Contact Support"],
  },
  sustainability: {
    answer: "**Percept's Sustainability Commitment:**\n\n🌱 We're transitioning to **recycled packaging** by Q4 2026\n💧 Our dye processes use **low-water reactive dyes**\n🏭 All manufacturing is done at **certified Indian factories** with fair wages\n📦 We use **minimal packaging** — no single-use plastic in our boxes\n\nWe're not perfect yet, but we're getting there — one garment at a time.",
    chips: ["About Percept", "Contact Support"],
  },

  // Reviews
  reviews: {
    answer: "**What customers say about Percept:**\n\n⭐⭐⭐⭐⭐ *\"The Urban Phantom is the best tee I've owned. 240 GSM and the print hasn't faded once.\"* — Arjun M., Mumbai\n\n⭐⭐⭐⭐⭐ *\"My go-to work polo. The double pique holds its shape all day.\"* — Sameer V., Ahmedabad\n\n⭐⭐⭐⭐ *\"Great quality. Sizing runs slightly slim — size up if broad-shouldered.\"* — Rohan S., Bangalore\n\nWe have **4.8/5 stars** from 1,800+ verified buyers. You can read all reviews on individual product pages.",
    chips: ["Write a Review", "Products Available", "Sizing Help"],
  },
  writereview: {
    answer: "We'd love your feedback! 🙏\n\n**To write a review:**\n1. Go to any **Product page** you've purchased\n2. Scroll down to the **'What Buyers Say'** section\n3. Click **'Write a Review'**\n4. Rate the product, describe your experience, select your size & fit, and optionally attach a photo\n\nAll reviews are published publicly. Verified purchase reviews are marked with a ✓ badge.",
    chips: ["Our Products", "Returns & Exchange"],
  },

  // Contact
  contact: {
    answer: "**Contact Percept Support:**\n\n📧 **Email:** info@gmail.com\n📞 **Phone:** +91 87775 63015\n⏰ **Support Hours:** Monday – Saturday, 10:00 AM – 7:00 PM IST\n\nWe typically respond to emails within **2–4 hours** during working hours.\n\nFor urgent issues (wrong item, damaged product), please call directly.",
    chips: ["Track My Order", "Returns & Exchange", "Cancel My Order"],
  },
  freeshipping: {
    answer: "**Free Shipping Details:**\n\n✅ Free standard shipping on all orders **above ₹999**\n📦 ₹99 shipping fee for orders below ₹999\n⏱️ Delivery in **4–7 business days** across India\n🇮🇳 We ship to **all PIN codes in India**\n\nTip: Add one more item to cross ₹999 and save the shipping fee!",
    chips: ["Track My Order", "Payment Methods", "Pricing"],
  },
};

// ── Intent matching ──────────────────────────────────────────
const INTENT_MAP: [RegExp, string][] = [
  [/hello|hi|hey|namaste|good (morning|evening|afternoon)|start/i, "greeting"],
  [/t.?shirt|tee|graphic tee/i,      "tshirts"],
  [/polo|pique|linen|herringbone/i,   "polos"],
  [/best.?sell|popular|top pick/i,    "bestsellers"],
  [/new arriv|latest|just drop/i,     "newarrivals"],
  [/price|cost|how much|₹|rupee|cheap|afford/i, "pricing"],
  [/promo|coupon|discount|code|offer/i, "promoCodes"],
  [/size chart|measurement|chest|shoulder/i, "sizechart"],
  [/which fit|fit guide|oversized|slim|regular|boxy/i, "fitguide"],
  [/sizing|size|small|medium|large|xl|xxl|xs/i, "sizing"],
  [/colou?r|shade|hue|black|white|navy|olive|teal|grey|gray|burgundy/i, "colours"],
  [/out of stock|oos|unavailable|not available|notify/i, "outofstock"],
  [/track|where is my order|dispatch|shipped|delivery status/i, "trackorder"],
  [/cancel|cancellation/i,            "cancelorder"],
  [/ship|deliver|how long|when will/i, "shipping"],
  [/free ship/i,                      "freeshipping"],
  [/return|exchange|wrong size|swap/i, "returns"],
  [/refund|money back|reimburs/i,     "refund"],
  [/pay|upi|gpay|paytm|card|cod|cash/i, "payment"],
  [/order|my order|order id|purchase/i, "orders"],
  [/product|what do you sell|catalog|collection/i, "products"],
  [/about|company|brand|who are you|percept|made in|origin/i, "company"],
  [/sustain|eco|green|environment|plastic/i, "sustainability"],
  [/review|rating|feedback|testimonial|star/i, "reviews"],
  [/write.*review|leave.*review/i,    "writereview"],
  [/contact|email|phone|support|help|reach/i, "contact"],
];

function matchIntent(text: string): string | null {
  for (const [regex, intent] of INTENT_MAP) {
    if (regex.test(text)) return intent;
  }
  return null;
}

function getBotResponse(userText: string): { answer: string; chips?: string[] } {
  const intent = matchIntent(userText);
  if (intent && KB[intent]) return KB[intent];

  // Fallback
  return {
    answer: "I'm not sure I understood that completely 😅\n\nI can help you with:\n• Products & collections\n• Pricing & promo codes\n• Sizing & fit guidance\n• Orders & tracking\n• Returns & refunds\n• Contact & support\n\nWhat would you like to know?",
    chips: ["Our Products", "Sizing Help", "Contact Support", "Pricing"],
  };
}

// ── Markdown renderer (bold, newlines, tables) ───────────────
function RenderMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div>
      {lines.map((line, i) => {
        // Table row
        if (line.startsWith("|")) {
          const cells = line.split("|").filter(Boolean).map(c => c.trim());
          if (cells.every(c => c.match(/^-+$/))) return null; // separator
          return (
            <div key={i} className="flex gap-3 text-xs" style={{ borderBottom: "1px solid rgba(0,0,0,0.07)", padding: "3px 0" }}>
              {cells.map((cell, j) => (
                <span key={j} style={{ minWidth: "60px", fontWeight: j === 0 ? 700 : 400 }}>{cell}</span>
              ))}
            </div>
          );
        }
        // Bold inline
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i} style={{ margin: "2px 0", lineHeight: 1.65 }}>
            {parts.map((part, j) =>
              part.startsWith("**") && part.endsWith("**")
                ? <strong key={j}>{part.slice(2, -2)}</strong>
                : part
            )}
          </p>
        );
      })}
    </div>
  );
}

// ── Typing indicator ─────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#aaa", animation: `chatDot 1.2s ${i * 0.2}s infinite ease-in-out` }} />
      ))}
    </div>
  );
}

// ── Time helper ──────────────────────────────────────────────
const getTime = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

// ── Main component ───────────────────────────────────────────
export function PerceptaChat() {
  const [open,    setOpen]    = useState(false);
  const [msgs,    setMsgs]    = useState<Msg[]>([]);
  const [input,   setInput]   = useState("");
  const [typing,  setTyping]  = useState(false);
  const [unread,  setUnread]  = useState(1);
  const [idSeq,   setIdSeq]   = useState(100);
  const endRef  = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const nextId = useCallback(() => { setIdSeq(n => n + 1); return idSeq; }, [idSeq]);

  // Init greeting on first open
  useEffect(() => {
    if (open && msgs.length === 0) {
      const grt = KB["greeting"];
      setMsgs([{ id: 1, role: "bot", text: grt.answer, chips: grt.chips, time: getTime() }]);
      setUnread(0);
    }
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  // Scroll to bottom
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const addBotMsg = useCallback((text: string, chips?: string[]) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs(prev => [...prev, { id: Date.now(), role: "bot", text, chips, time: getTime() }]);
    }, 800 + Math.random() * 600);
  }, []);

  const handleSend = useCallback((text: string) => {
    const t = text.trim();
    if (!t) return;
    setMsgs(prev => [...prev, { id: Date.now(), role: "user", text: t, time: getTime() }]);
    setInput("");
    const resp = getBotResponse(t);
    addBotMsg(resp.answer, resp.chips);
  }, [addBotMsg]);

  const handleChip = (chip: string) => {
    setMsgs(prev => [...prev, { id: Date.now(), role: "user", text: chip, time: getTime() }]);
    const key = chip.toLowerCase();
    const intentKey =
      key.includes("product") || key.includes("our product") ? "products"
      : key.includes("t-shirt") ? "tshirts"
      : key.includes("polo") ? "polos"
      : key.includes("best seller") ? "bestsellers"
      : key.includes("new arriv") ? "newarrivals"
      : key.includes("pric") ? "pricing"
      : key.includes("promo") || key.includes("coupon") ? "promoCodes"
      : key.includes("size chart") ? "sizechart"
      : key.includes("which fit") ? "fitguide"
      : key.includes("siz") ? "sizing"
      : key.includes("colour") ? "colours"
      : key.includes("out of stock") ? "outofstock"
      : key.includes("track") ? "trackorder"
      : key.includes("cancel") ? "cancelorder"
      : key.includes("ship") ? "shipping"
      : key.includes("free ship") ? "freeshipping"
      : key.includes("return") || key.includes("exchange") || key.includes("wrong size") ? "returns"
      : key.includes("refund") ? "refund"
      : key.includes("pay") ? "payment"
      : key.includes("order") ? "orders"
      : key.includes("contact") || key.includes("support") ? "contact"
      : key.includes("company") || key.includes("about") ? "company"
      : key.includes("sustain") ? "sustainability"
      : key.includes("review") && key.includes("write") ? "writereview"
      : key.includes("review") ? "reviews"
      : "greeting";
    const resp = KB[intentKey] || getBotResponse(chip);
    addBotMsg(resp.answer, resp.chips);
  };

  const resetChat = () => {
    setMsgs([]);
    const grt = KB["greeting"];
    setTimeout(() => setMsgs([{ id: Date.now(), role: "bot", text: grt.answer, chips: grt.chips, time: getTime() }]), 100);
  };

  return (
    <>
      <style>{`
        @keyframes chatDot { 0%,80%,100%{transform:scale(0.6);opacity:0.4} 40%{transform:scale(1);opacity:1} }
        @keyframes chatSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes chatPulse { 0%,100%{box-shadow:0 0 0 0 rgba(17,17,17,0.3)} 50%{box-shadow:0 0 0 8px rgba(17,17,17,0)} }
        .chat-window { animation: chatSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards; }
        .chat-msg    { animation: chatSlideUp 0.2s ease forwards; }
      `}</style>

      {/* ── FAB ── */}
      <div className="fixed bottom-6 right-6 z-[300] flex flex-col items-end gap-2">
        {!open && (
          <div className="flex items-center gap-2 px-3 py-1.5 mb-1"
            style={{ background: "#111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, borderRadius: "20px", whiteSpace: "nowrap", boxShadow: "0 4px 20px rgba(0,0,0,0.25)", animation: "chatSlideUp 0.4s ease" }}>
            <Sparkles size={12} /> Chat with Percepta
          </div>
        )}
        <button
          onClick={() => { setOpen(o => !o); setUnread(0); }}
          className="w-14 h-14 flex items-center justify-center transition-all duration-300"
          style={{ background: "#111", color: "#fff", borderRadius: "50%", boxShadow: "0 4px 24px rgba(0,0,0,0.28)", animation: !open ? "chatPulse 2.5s infinite" : "none", transform: open ? "rotate(0deg)" : "rotate(0deg)" }}
          aria-label="Open Percepta chat"
        >
          {open ? <ChevronDown size={24} /> : <MessageCircle size={24} />}
          {unread > 0 && !open && (
            <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center"
              style={{ background: "#cc2222", color: "#fff", fontSize: "10px", fontWeight: 800, borderRadius: "50%", fontFamily: "'DM Sans', sans-serif" }}>
              {unread}
            </span>
          )}
        </button>
      </div>

      {/* ── Chat window ── */}
      {open && (
        <div className="fixed bottom-24 right-6 z-[299] chat-window flex flex-col"
          style={{ width: "min(380px, calc(100vw - 32px))", height: "min(580px, calc(100vh - 140px))", background: "#fff", border: "1px solid rgba(0,0,0,0.1)", boxShadow: "0 20px 60px rgba(0,0,0,0.18)", borderRadius: "4px", overflow: "hidden" }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 flex-shrink-0"
            style={{ background: "#111", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "50%" }}>
                <Sparkles size={16} style={{ color: "#fff" }} />
              </div>
              <div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "15px", fontWeight: 700, color: "#fff", letterSpacing: "0.02em" }}>Percepta</div>
                <div className="flex items-center gap-1.5">
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80" }} />
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.6)" }}>Percept Style Assistant · Online</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={resetChat} title="Reset chat"
                className="p-2 transition-opacity hover:opacity-60" style={{ color: "rgba(255,255,255,0.6)" }}>
                <RotateCcw size={15} />
              </button>
              <button onClick={() => setOpen(false)}
                className="p-2 transition-opacity hover:opacity-60" style={{ color: "rgba(255,255,255,0.6)" }}>
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ background: "#f8f8f8" }}>
            {msgs.map(msg => (
              <div key={msg.id} className={`chat-msg flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                {msg.role === "bot" && (
                  <div className="w-7 h-7 flex-shrink-0 flex items-center justify-center mt-1"
                    style={{ background: "#111", borderRadius: "50%" }}>
                    <Sparkles size={12} style={{ color: "#fff" }} />
                  </div>
                )}
                <div style={{ maxWidth: "82%" }}>
                  <div className="px-3.5 py-2.5"
                    style={{
                      background: msg.role === "user" ? "#111" : "#fff",
                      color:      msg.role === "user" ? "#fff" : "#222",
                      fontFamily: "'DM Sans', sans-serif", fontSize: "13px", lineHeight: 1.65,
                      border: msg.role === "bot" ? "1px solid rgba(0,0,0,0.07)" : "none",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    }}>
                    {msg.role === "bot" ? <RenderMarkdown text={msg.text} /> : msg.text}
                  </div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#bbb", marginTop: "3px", textAlign: msg.role === "user" ? "right" : "left", paddingInline: "2px" }}>
                    {msg.time}
                  </div>
                  {/* Quick chips */}
                  {msg.chips && msg.role === "bot" && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.chips.map(chip => (
                        <button key={chip} onClick={() => handleChip(chip)}
                          className="px-3 py-1.5 border transition-all duration-150"
                          style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, color: "#111", borderColor: "rgba(0,0,0,0.18)", background: "#fff", whiteSpace: "nowrap" }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#111"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#111"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#111"; e.currentTarget.style.borderColor = "rgba(0,0,0,0.18)"; }}>
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start gap-2 chat-msg">
                <div className="w-7 h-7 flex-shrink-0 flex items-center justify-center mt-1" style={{ background: "#111", borderRadius: "50%" }}>
                  <Sparkles size={12} style={{ color: "#fff" }} />
                </div>
                <div style={{ background: "#fff", border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="flex-shrink-0 border-t px-3 py-3 flex items-center gap-2"
            style={{ borderColor: "rgba(0,0,0,0.08)", background: "#fff" }}>
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask me anything about Percept..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend(input)}
              style={{ flex: 1, padding: "10px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#111", background: "#f5f5f5", border: "1px solid rgba(0,0,0,0.1)", outline: "none" }}
              onFocus={e => (e.currentTarget.style.borderColor = "#111")}
              onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.1)")}
            />
            <button onClick={() => handleSend(input)} disabled={!input.trim()}
              className="w-10 h-10 flex items-center justify-center flex-shrink-0 transition-all"
              style={{ background: input.trim() ? "#111" : "#e0e0e0", color: "#fff", cursor: input.trim() ? "pointer" : "not-allowed" }}
              aria-label="Send message">
              <Send size={15} />
            </button>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 px-4 py-2 text-center" style={{ background: "#fafafa", borderTop: "1px solid rgba(0,0,0,0.05)" }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#bbb" }}>
              Powered by Percepta · Percept Style AI · info@gmail.com · +91 87775 63015
            </span>
          </div>
        </div>
      )}
    </>
  );
}
