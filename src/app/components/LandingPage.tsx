import { useState, useEffect } from "react";
import { ArrowRight, Star, Shield, Truck, RefreshCw, ChevronDown } from "lucide-react";
import { useCart } from "../context/CartContext";
import { products } from "../data/products";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type LandingPageProps = {
  onNavigate: (page: Page, productId?: string, filter?: "all" | "tshirt" | "polo") => void;
};

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1622519407650-3df9883f76a5?w=1400&h=900&fit=crop&auto=format",
    tagline: "IN-HOUSE DESIGNS",
    headline: "Wear the\nDifference.",
    sub: "Exclusive prints. Premium cotton. Built for men who refuse to blend in.",
    cta: "Shop T-Shirts",
    filter: "tshirt" as const,
  },
  {
    image: "https://images.unsplash.com/photo-1625910513399-c9fcba54338c?w=1400&h=900&fit=crop&auto=format",
    tagline: "POLO COLLECTION",
    headline: "Command\nEvery Room.",
    sub: "Precision-crafted polos. From boardroom to weekend — unmatched.",
    cta: "Shop Polos",
    filter: "polo" as const,
  },
  {
    image: "https://images.unsplash.com/photo-1724306884625-0332ed2f8997?w=1400&h=900&fit=crop&auto=format",
    tagline: "NEW ARRIVALS",
    headline: "Born in\nthe Studio.",
    sub: "Every design originates from our in-house print studio. No outsourcing. No compromise.",
    cta: "Explore Now",
    filter: "all" as const,
  },
];

const testimonials = [
  { name: "Arjun M.", city: "Mumbai", rating: 5, tag: "Verified Purchase", text: "The Urban Phantom is genuinely the best tee I've worn. The 240 GSM weight is perfect — not flimsy, not stiff." },
  { name: "Rohan S.", city: "Bangalore", rating: 4, tag: "Verified Purchase", text: "Ordered two Classic Pique polos. Build quality is great for the price. Sizing runs slightly slim — recommend going one up." },
  { name: "Dev K.", city: "Delhi", rating: 5, tag: "Verified Purchase", text: "The in-house prints set Percept apart. They're bold without being loud. Very thoughtful design language." },
  { name: "Karan P.", city: "Pune", rating: 4, tag: "Verified Purchase", text: "Sizing is accurate, delivery was quick and the packaging is premium. Feels like a luxury brand but priced right." },
];

const ratingDist = [
  { stars: 5, pct: 72 },
  { stars: 4, pct: 18 },
  { stars: 3, pct: 6 },
  { stars: 2, pct: 2 },
  { stars: 1, pct: 2 },
];

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [slide, setSlide] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const featured = products.filter((p) => p.badge).slice(0, 4);
  const { recentlyViewed } = useCart();
  const recentProducts = recentlyViewed.map(id => products.find(p => p.id === id)).filter(Boolean).slice(0, 4) as typeof products;

  useEffect(() => {
    const t = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => { setSlide((s) => (s + 1) % heroSlides.length); setTransitioning(false); }, 400);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const goToSlide = (i: number) => {
    setTransitioning(true);
    setTimeout(() => { setSlide(i); setTransitioning(false); }, 300);
  };

  const current = heroSlides[slide];
  const ACC = "#111111"; // accent: black (was gold)

  return (
    <div style={{ background: "#ffffff", minHeight: "100vh" }}>
      {/* HERO */}
      <section className="relative h-screen overflow-hidden">
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: transitioning ? 0 : 1 }}>
          <img
            src={current.image}
            alt={`Percept ${current.tagline} — ${current.headline.replace("\n", " ")}`}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(105deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.1) 100%)" }} />
        </div>

        <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-16 lg:px-24" style={{ opacity: transitioning ? 0 : 1, transition: "opacity 0.4s" }}>
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8" style={{ background: "#ffffff" }} />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#ffffff", textTransform: "uppercase" }}>
                {current.tagline}
              </span>
            </div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(52px, 8vw, 96px)", fontWeight: 800, lineHeight: 1.05, color: "#ffffff", whiteSpace: "pre-line", marginBottom: "24px" }}>
              {current.headline}
            </h1>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "16px", fontWeight: 300, color: "rgba(255,255,255,0.75)", lineHeight: 1.7, maxWidth: "480px", marginBottom: "40px" }}>
              {current.sub}
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => onNavigate("catalog", undefined, current.filter)}
                className="flex items-center gap-3 px-8 py-4 transition-all duration-200 group"
                style={{ background: "#ffffff", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#111111", textTransform: "uppercase" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#f0f0f0")}
                onMouseLeave={e => (e.currentTarget.style.background = "#ffffff")}
              >
                {current.cta}
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => onNavigate("catalog", undefined, "all")}
                className="flex items-center gap-3 px-8 py-4 border transition-all duration-200"
                style={{ borderColor: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#ffffff", textTransform: "uppercase" }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "#ffffff")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.4)")}
              >
                View All
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 left-8 md:left-16 flex gap-2 z-10">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => goToSlide(i)} className="h-0.5 transition-all duration-300"
              style={{ width: i === slide ? "32px" : "12px", background: i === slide ? "#ffffff" : "rgba(255,255,255,0.3)" }} />
          ))}
        </div>

        <div className="absolute bottom-10 right-8 md:right-16 z-10 flex flex-col items-center gap-2">
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.15em", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", writingMode: "vertical-rl" }}>Scroll</span>
          <ChevronDown size={14} style={{ color: "rgba(255,255,255,0.4)" }} />
        </div>
      </section>

      {/* VALUE PROPS STRIP */}
      <section className="border-y" style={{ background: "#f9f9f9", borderColor: "rgba(0,0,0,0.08)" }}>
        <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-0">
          {[
            { icon: <Truck size={18} />, label: "Free Shipping", sub: "Orders above ₹999" },
            { icon: <Shield size={18} />, label: "100% Authentic", sub: "In-house crafted" },
            { icon: <RefreshCw size={18} />, label: "Easy Returns", sub: "7-day exchange" },
            { icon: <Star size={18} />, label: "4.8 / 5 Rated", sub: "By 1800+ customers" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-6 py-4 border-r last:border-r-0" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
              <span style={{ color: ACC }}>{item.icon}</span>
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#111111" }}>{item.label}</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#888888" }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px w-6" style={{ background: ACC }} />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#888888", textTransform: "uppercase" }}>Featured</span>
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 700, color: "#111111", lineHeight: 1.1 }}>The Standouts</h2>
          </div>
          <button onClick={() => onNavigate("catalog", undefined, "all")}
            className="hidden md:flex items-center gap-2 pb-1 border-b transition-all"
            style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "#111111", textTransform: "uppercase", borderColor: "rgba(0,0,0,0.3)" }}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map((product) => (
            <button key={product.id} onClick={() => onNavigate("product", product.id)} className="group text-left">
              <div className="relative overflow-hidden mb-3" style={{ background: "#f5f5f5", aspectRatio: "3/4" }}>
                <img src={product.colors[0].images[0]} alt={`Percept ${product.name} — ${product.category === "tshirt" ? "T-Shirt" : "Polo"}`}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105" />
                {product.badge && (
                  <div className="absolute top-3 left-3 px-2 py-1"
                    style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, letterSpacing: "0.15em", color: "#ffffff", textTransform: "uppercase" }}>
                    {product.badge}
                  </div>
                )}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4"
                  style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em", color: "#ffffff", textTransform: "uppercase" }}>Quick View →</span>
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.12em", color: "#aaaaaa", textTransform: "uppercase", marginBottom: "4px" }}>
                  {product.category === "tshirt" ? "T-Shirt" : "Polo"}
                </div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "16px", fontWeight: 600, color: "#111111", marginBottom: "6px" }}>{product.name}</div>
                <div className="flex items-center gap-2">
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", fontWeight: 700, color: "#111111" }}>₹{product.price.toLocaleString("en-IN")}</span>
                  {product.originalPrice && (
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#bbbbbb", textDecoration: "line-through" }}>₹{product.originalPrice.toLocaleString("en-IN")}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* CATEGORY SPLIT */}
      <section className="px-6 pb-24 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { label: "T-Shirts", sub: "Graphic, oversized & essential cuts", image: "https://images.unsplash.com/photo-1678872844677-d650b788709b?w=800&h=600&fit=crop&auto=format", filter: "tshirt" as const },
            { label: "Polos",    sub: "Classic pique to resort linen",        image: "https://images.unsplash.com/photo-1669791777450-d1ab3816c26d?w=800&h=600&fit=crop&auto=format", filter: "polo"   as const },
          ].map((cat) => (
            <button key={cat.label} onClick={() => onNavigate("catalog", undefined, cat.filter)}
              className="group relative overflow-hidden text-left" style={{ background: "#f5f5f5", aspectRatio: "16/10" }}>
              <img src={cat.image} alt={`Percept ${cat.label} collection`} className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)" }} />
              <div className="absolute bottom-6 left-6">
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 700, color: "#ffffff", lineHeight: 1, marginBottom: "6px" }}>{cat.label}</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>{cat.sub}</div>
              </div>
              <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0"
                style={{ background: "#ffffff" }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#111111", textTransform: "uppercase" }}>Shop Now</span>
                <ArrowRight size={12} style={{ color: "#111111" }} />
              </div>
            </button>
          ))}
        </div>
      </section>


      {/* RECENTLY VIEWED */}
      {recentProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px w-6" style={{ background: ACC }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#888888", textTransform: "uppercase" }}>Continue Browsing</span>
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(24px, 3vw, 36px)", fontWeight: 700, color: "#111111", lineHeight: 1.1 }}>Recently Viewed</h2>
            </div>
            <button onClick={() => onNavigate("catalog", undefined, "all")}
              className="hidden md:flex items-center gap-2 pb-1 border-b transition-all"
              style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "#111111", textTransform: "uppercase", borderColor: "rgba(0,0,0,0.3)" }}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recentProducts.map(product => (
              <button key={product.id} onClick={() => onNavigate("product", product.id)} className="group text-left">
                <div className="relative overflow-hidden mb-3" style={{ background: "#f5f5f5", aspectRatio: "3/4" }}>
                  <img src={product.colors[0].images[0]} alt={`Percept ${product.name}`}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105" />
                  {product.badge && (
                    <div className="absolute top-3 left-3 px-2 py-1"
                      style={{ background: "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, letterSpacing: "0.15em", color: "#fff", textTransform: "uppercase" }}>
                      {product.badge}
                    </div>
                  )}
                </div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.12em", color: "#aaa", textTransform: "uppercase", marginBottom: "4px" }}>
                  {product.category === "tshirt" ? "T-Shirt" : "Polo"}
                </div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "15px", fontWeight: 600, color: "#111111", marginBottom: "4px" }}>{product.name}</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 700, color: "#111111" }}>₹{product.price.toLocaleString("en-IN")}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      <section className="border-t py-24" style={{ borderColor: "rgba(0,0,0,0.08)", background: "#f9f9f9" }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-6" style={{ background: ACC }} />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#888888", textTransform: "uppercase" }}>From Our Customers</span>
              <div className="h-px w-6" style={{ background: ACC }} />
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px, 3vw, 40px)", fontWeight: 700, color: "#111111" }}>Worn. Loved. Repeated.</h2>
          </div>

          {/* Rating distribution */}
          <div className="max-w-sm mx-auto mb-10 p-5 border" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.08)" }}>
            <div className="flex items-center gap-4 mb-4">
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "48px", fontWeight: 700, color: "#111111", lineHeight: 1 }}>4.8</div>
              <div>
                <div className="flex gap-0.5 mb-1">
                  {[1,2,3,4,5].map(s => <Star key={s} size={14} fill="#111111" stroke="#111111" />)}
                </div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#888" }}>Based on 1,800+ reviews</div>
              </div>
            </div>
            {ratingDist.map(r => (
              <div key={r.stars} className="flex items-center gap-2 mb-1">
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#888", width: "12px", textAlign: "right" }}>{r.stars}</span>
                <Star size={10} fill="#111" stroke="#111" />
                <div className="flex-1 h-1.5" style={{ background: "#ebebeb" }}>
                  <div style={{ width: `${r.pct}%`, height: "100%", background: "#111111", transition: "width 0.5s" }} />
                </div>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaa", width: "28px" }}>{r.pct}%</span>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            {testimonials.map((t, i) => (
              <div key={i} className="p-6 border" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.08)" }}>
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={12} fill={j < t.rating ? "#111111" : "transparent"} stroke={j < t.rating ? "#111111" : "#cccccc"} />
                  ))}
                </div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 300, color: "#555555", lineHeight: 1.7, marginBottom: "16px" }}>"{t.text}"</p>
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#111111" }}>{t.name}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaaaaa" }}>{t.city}</div>
                  <div className="mt-1 inline-block px-2 py-0.5" style={{ background: "#f0f0f0", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 700, color: "#666", letterSpacing: "0.08em" }}>
                    {t.tag}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t py-12" style={{ borderColor: "rgba(0,0,0,0.08)", background: "#111111" }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
            {/* Brand blurb */}
            <div className="col-span-2 md:col-span-1">
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 800, letterSpacing: "0.1em", color: "#ffffff", marginBottom: "12px" }}>PERCEPT</div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888888", lineHeight: 1.7 }}>
                Premium men's clothing with in-house designs and prints. Made to last.
              </p>
            </div>

            {/* Shop / Help / Company columns */}
            {[
              { title: "Shop",    links: ["T-Shirts", "Polos", "New Arrivals", "Sale"] },
              { title: "Help",    links: ["Size Guide", "Shipping Policy", "Returns", "Track Order"] },
              { title: "Company", links: ["About Us", "Our Studio", "Sustainability", "Careers"] },
            ].map((col) => (
              <div key={col.title}>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#ffffff", textTransform: "uppercase", marginBottom: "16px" }}>{col.title}</div>
                <div className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <button key={link} className="text-left transition-colors hover:text-white"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#666666" }}>
                      {link}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Contact column */}
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#ffffff", textTransform: "uppercase", marginBottom: "16px" }}>
                Contact Us
              </div>
              <div className="flex flex-col gap-4">
                {/* Email */}
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#555555", textTransform: "uppercase", marginBottom: "4px" }}>
                    Email Support
                  </div>
                  <a href="mailto:info@gmail.com"
                    style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#aaaaaa", textDecoration: "none", transition: "color 0.15s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#ffffff")}
                    onMouseLeave={e => (e.currentTarget.style.color = "#aaaaaa")}>
                    info@gmail.com
                  </a>
                </div>
                {/* Phone */}
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#555555", textTransform: "uppercase", marginBottom: "4px" }}>
                    Phone Support
                  </div>
                  <a href="tel:+918777563015"
                    style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#aaaaaa", textDecoration: "none", transition: "color 0.15s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#ffffff")}
                    onMouseLeave={e => (e.currentTarget.style.color = "#aaaaaa")}>
                    +91 87775 63015
                  </a>
                </div>
                {/* Hours */}
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#555555", textTransform: "uppercase", marginBottom: "4px" }}>
                    Support Hours
                  </div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#666666", lineHeight: 1.6, margin: 0 }}>
                    Mon – Sat<br />10:00 AM – 7:00 PM IST
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact highlight strip */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 py-5 px-5 mb-6 border"
            style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", color: "#555555", textTransform: "uppercase", flexShrink: 0 }}>
              Need help?
            </span>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
              <a href="mailto:info@gmail.com" className="flex items-center gap-2.5 group"
                style={{ textDecoration: "none" }}>
                <div style={{ width: 28, height: 28, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#aaaaaa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#555555", marginBottom: "1px" }}>Email us at</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#aaaaaa", transition: "color 0.15s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#ffffff")}
                    onMouseLeave={e => (e.currentTarget.style.color = "#aaaaaa")}>
                    info@gmail.com
                  </div>
                </div>
              </a>
              <a href="tel:+918777563015" className="flex items-center gap-2.5 group"
                style={{ textDecoration: "none" }}>
                <div style={{ width: 28, height: 28, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#aaaaaa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.73 16.92z"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#555555", marginBottom: "1px" }}>Call us at</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#aaaaaa", transition: "color 0.15s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#ffffff")}
                    onMouseLeave={e => (e.currentTarget.style.color = "#aaaaaa")}>
                    +91 87775 63015
                  </div>
                </div>
              </a>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t pt-6 flex flex-col md:flex-row justify-between items-center gap-3" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#444444" }}>© 2026 Percept. All rights reserved.</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#444444" }}>Designed & crafted in India 🇮🇳</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
