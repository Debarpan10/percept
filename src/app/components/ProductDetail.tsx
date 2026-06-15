import { useState, useEffect } from "react";
import { ShoppingBag, Zap, Star, ChevronDown, ChevronUp, Ruler, Shield, Truck, RefreshCw, AlertCircle, Heart, Share2, Sparkles, Bell } from "lucide-react";
import { products } from "../data/products";
import { useCart } from "../context/CartContext";
import { ProductViewer360 } from "./ProductViewer360";
import { SizeChart } from "./SizeChart";
import { SizeRecommender } from "./SizeRecommender";
import { ImageZoom } from "./ImageZoom";
import { NotifyModal } from "./NotifyModal";
import { ReviewsSection } from "./ReviewsSection";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type ProductDetailProps = { productId: string; onNavigate: (page: Page, id?: string) => void };

const OUT_OF_STOCK: Record<string, string[]> = {
  "ts-001": ["XS"], "po-001": ["XS", "XXL"], "po-002": ["XS"],
};

export function ProductDetail({ productId, onNavigate }: ProductDetailProps) {
  const product = products.find(p => p.id === productId);
  const { addToCart, toggleWishlist, isWishlisted, addRecentlyViewed, recentlyViewed } = useCart();

  const [colorIdx,       setColorIdx]       = useState(0);
  const [selectedSize,   setSelectedSize]   = useState<string | null>(null);
  const [showSizeChart,  setShowSizeChart]  = useState(false);
  const [showRecommender,setShowRecommender]= useState(false);
  const [showNotify,     setShowNotify]     = useState(false);
  const [notifySize,     setNotifySize]     = useState("");
  const [addedToCart,    setAddedToCart]    = useState(false);
  const [expanded,       setExpanded]       = useState<string | null>("details");
  const [sizeError,      setSizeError]      = useState(false);
  const [shareMsg,       setShareMsg]       = useState("");
  const [zoomSrc,        setZoomSrc]        = useState<string | null>(null);

  // Track recently viewed
  useEffect(() => {
    if (product) addRecentlyViewed(product.id);
  }, [product?.id]);

  if (!product) return (
    <div className="flex items-center justify-center h-screen" style={{ background: "#fff" }}>
      <p style={{ color: "#111", fontFamily: "'DM Sans', sans-serif" }}>Product not found.</p>
    </div>
  );

  const wishlisted     = isWishlisted(product.id);
  const currentColor   = product.colors[colorIdx];
  const oosForProduct  = OUT_OF_STOCK[product.id] || [];
  const discount       = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;

  // Recently viewed — exclude current product
  const recentProducts = recentlyViewed
    .filter(id => id !== product.id)
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)
    .slice(0, 4) as typeof products;

  // Fit type for size recommender
  const fitType: "slim" | "regular" | "relaxed" =
    product.fit.toLowerCase().includes("slim") || product.fit.toLowerCase().includes("athletic") ? "slim"
    : product.fit.toLowerCase().includes("boxy") || product.fit.toLowerCase().includes("oversized") || product.fit.toLowerCase().includes("relaxed") || product.fit.toLowerCase().includes("resort") ? "relaxed"
    : "regular";

  const handleAddToCart = () => {
    if (!selectedSize) { setSizeError(true); return; }
    setSizeError(false);
    addToCart(product, currentColor.name, selectedSize);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2200);
  };

  const handleBuyNow = () => {
    if (!selectedSize) { setSizeError(true); return; }
    setSizeError(false);
    addToCart(product, currentColor.name, selectedSize);
    onNavigate("checkout");
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: `Percept — ${product.name}`, text: product.tagline, url }); } catch {}
    } else {
      try { await navigator.clipboard.writeText(url); setShareMsg("Link copied!"); setTimeout(() => setShareMsg(""), 2000); } catch {}
    }
  };

  const accordionSections = [
    {
      id: "details", title: "Product Details",
      content: (
        <div className="space-y-3">
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#666", lineHeight: 1.8 }}>{product.description}</p>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {[
              { label: "Material", value: product.material },
              { label: "Fit",      value: product.fit },
              { label: "Category", value: product.category === "tshirt" ? "T-Shirt" : "Polo" },
              { label: "Origin",   value: "Made in India" },
            ].map(item => (
              <div key={item.label}>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", color: "#aaa", textTransform: "uppercase", marginBottom: "2px" }}>{item.label}</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#333" }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "care", title: "Care Instructions",
      content: (
        <ul className="space-y-2">
          {["Machine wash cold, gentle cycle", "Do not bleach", "Tumble dry low or hang dry", "Iron on low heat if needed (inside out)", "Do not dry clean"].map(item => (
            <li key={item} className="flex items-start gap-2" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#666" }}>
              <span style={{ color: "#111", marginTop: "2px" }}>—</span> {item}
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "shipping", title: "Shipping & Returns",
      content: (
        <div className="space-y-3">
          {[
            { icon: <Truck size={14} />, title: "Free Shipping",     desc: "On orders above ₹999. Delivered in 4–7 business days." },
            { icon: <RefreshCw size={14} />, title: "7-Day Exchange", desc: "Easy size/colour exchange within 7 days of delivery." },
            { icon: <Shield size={14} />, title: "Quality Guarantee", desc: "Every piece quality-checked before dispatch." },
          ].map(item => (
            <div key={item.title} className="flex gap-3">
              <span style={{ color: "#111", marginTop: "2px" }}>{item.icon}</span>
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#111", marginBottom: "2px" }}>{item.title}</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888" }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div style={{ background: "#fff", minHeight: "100vh", paddingTop: "64px" }}>
      {/* Modals */}
      {showSizeChart   && <SizeChart onClose={() => setShowSizeChart(false)} />}
      {showRecommender && (
        <SizeRecommender fit={fitType} onClose={() => setShowRecommender(false)}
          onSelect={size => { setSelectedSize(size); setSizeError(false); setShowRecommender(false); }} />
      )}
      {showNotify && notifySize && (
        <NotifyModal productId={product.id} productName={product.name} size={notifySize} onClose={() => { setShowNotify(false); setNotifySize(""); }} />
      )}

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2">
        {[{ label: "Home", page: "home" as Page }, { label: "Catalog", page: "catalog" as Page }, { label: product.name, page: null }].map((crumb, i, arr) => (
          <span key={i} className="flex items-center gap-2">
            {crumb.page
              ? <button onClick={() => onNavigate(crumb.page!)} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#aaa" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#111")} onMouseLeave={e => (e.currentTarget.style.color = "#aaa")}>{crumb.label}</button>
              : <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#555" }}>{crumb.label}</span>}
            {i < arr.length - 1 && <span style={{ color: "#ccc" }}>/</span>}
          </span>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-20">
          {/* LEFT — viewer + zoom button below it */}
          <div className="flex flex-col">
            <ProductViewer360 images={currentColor.images} productName={`${product.name} — ${currentColor.name}`} colorHex={currentColor.hex} />
            <ImageZoom src={currentColor.images[colorIdx] || currentColor.images[0]} alt={`${product.name} — ${currentColor.name} full view`} />
          </div>

          {/* RIGHT */}
          <div className="lg:pt-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#aaa", textTransform: "uppercase" }}>
                  {product.category === "tshirt" ? "T-Shirt" : "Polo"}
                </span>
                {product.badge && (
                  <span className="px-2 py-0.5" style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, letterSpacing: "0.15em", color: "#fff", textTransform: "uppercase" }}>
                    {product.badge}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleWishlist(product.id)}
                  className="p-2 border transition-all"
                  style={{ borderColor: wishlisted ? "#cc2222" : "rgba(0,0,0,0.15)" }}
                  title={wishlisted ? "Saved" : "Save to wishlist"}>
                  <Heart size={16} fill={wishlisted ? "#cc2222" : "transparent"} stroke={wishlisted ? "#cc2222" : "#555"} />
                </button>
                <div className="relative">
                  <button onClick={handleShare} className="p-2 border" style={{ borderColor: "rgba(0,0,0,0.15)" }}>
                    <Share2 size={16} style={{ color: "#555" }} />
                  </button>
                  {shareMsg && (
                    <div className="absolute right-0 top-10 px-3 py-1.5 whitespace-nowrap z-10"
                      style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#fff" }}>
                      {shareMsg}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(32px,4vw,48px)", fontWeight: 700, color: "#111", lineHeight: 1.1, marginBottom: "8px" }}>
              {product.name}
            </h1>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 300, fontStyle: "italic", color: "#999", marginBottom: "16px" }}>
              {product.tagline}
            </p>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} fill={i < Math.floor(product.rating) ? "#111" : "transparent"} stroke={i < Math.floor(product.rating) ? "#111" : "#ccc"} />
                ))}
              </div>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#111" }}>{product.rating}</span>
              <a href="#reviews" onClick={e => { e.preventDefault(); document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" }); }}
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#aaa", textDecoration: "underline", cursor: "pointer" }}>
                ({product.reviews} reviews)
              </a>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-8 pb-8 border-b" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 700, color: "#111" }}>₹{product.price.toLocaleString("en-IN")}</span>
              {product.originalPrice && (
                <>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "18px", color: "#ccc", textDecoration: "line-through" }}>₹{product.originalPrice.toLocaleString("en-IN")}</span>
                  <span className="px-2 py-1" style={{ background: "#cc2222", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#fff" }}>{discount}% OFF</span>
                </>
              )}
            </div>

            {/* Colour */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", color: "#111", textTransform: "uppercase" }}>
                  Colour: <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "#555" }}>{currentColor.name}</span>
                </span>
              </div>
              <div className="flex gap-2.5 flex-wrap">
                {product.colors.map((color, i) => (
                  <button key={color.hex} onClick={() => { setColorIdx(i); setSelectedSize(null); setSizeError(false); }} title={color.name}
                    style={{ width: 36, height: 36, borderRadius: "50%", background: color.hex, outline: i === colorIdx ? "2.5px solid #111" : "2.5px solid transparent", outlineOffset: 3, border: "1px solid rgba(0,0,0,0.15)", transition: "outline 0.15s" }} />
                ))}
              </div>
            </div>

            {/* Size — with OOS, recommender, notify */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", color: sizeError ? "#cc2222" : "#111", textTransform: "uppercase" }}>
                  Size {!selectedSize && <span style={{ color: "#cc2222" }}>*</span>}
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Find My Size */}
                  <button
                    type="button"
                    onClick={e => { e.preventDefault(); e.stopPropagation(); setShowRecommender(true); }}
                    style={{
                      display: "flex", alignItems: "center", gap: "6px",
                      padding: "6px 12px",
                      fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700,
                      color: "#ffffff", background: "#111111",
                      border: "none", outline: "none", cursor: "pointer",
                      letterSpacing: "0.08em", textTransform: "uppercase",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#333333")}
                    onMouseLeave={e => (e.currentTarget.style.background = "#111111")}
                  >
                    <Sparkles size={11} /> Find My Size
                  </button>
                  {/* Size Chart */}
                  <button
                    type="button"
                    onClick={e => { e.preventDefault(); e.stopPropagation(); setShowSizeChart(true); }}
                    style={{
                      display: "flex", alignItems: "center", gap: "6px",
                      padding: "6px 12px",
                      fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700,
                      color: "#111111", background: "#ffffff",
                      border: "1px solid rgba(0,0,0,0.25)", outline: "none", cursor: "pointer",
                      letterSpacing: "0.08em", textTransform: "uppercase",
                      transition: "border-color 0.15s",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "#111111")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.25)")}
                  >
                    <Ruler size={11} /> Size Chart
                  </button>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map(size => {
                  const oos = oosForProduct.includes(size);
                  return (
                    <div key={size} className="relative group">
                      <button
                        onClick={() => {
                          if (oos) { setNotifySize(size); setShowNotify(true); return; }
                          setSelectedSize(size); setSizeError(false);
                        }}
                        title={oos ? `${size} — Out of stock. Click to get notified.` : size}
                        className="w-12 h-12 border transition-all duration-200 relative overflow-hidden"
                        style={{
                          fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700,
                          background: selectedSize === size ? "#111" : oos ? "#f5f5f5" : "#fff",
                          color:      selectedSize === size ? "#fff"  : oos ? "#ccc"   : "#888",
                          borderColor: selectedSize === size ? "#111" : sizeError && !oos ? "#cc2222" : oos ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.15)",
                          cursor: "pointer",
                          textDecoration: oos ? "line-through" : "none",
                        }}>
                        {size}
                        {oos && <div className="absolute inset-0 pointer-events-none" style={{ background: "repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(0,0,0,0.06) 4px, rgba(0,0,0,0.06) 5px)" }} />}
                      </button>
                      {/* OOS tooltip with notify CTA */}
                      {oos && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none"
                          style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#fff", fontWeight: 600 }}>
                          <Bell size={9} className="inline mr-1" />Out of stock · Click to notify
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent" style={{ borderTopColor: "#111" }} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {sizeError && (
                <div className="mt-2 flex items-center gap-2 p-3" style={{ background: "#fff5f5", border: "1px solid #ffcccc" }}>
                  <AlertCircle size={14} style={{ color: "#cc2222" }} />
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#cc2222" }}>Please select a size before adding to cart.</span>
                </div>
              )}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <button onClick={handleBuyNow} className="flex-1 flex items-center justify-center gap-2 py-4 transition-all duration-200"
                style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#fff", textTransform: "uppercase" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#333")} onMouseLeave={e => (e.currentTarget.style.background = "#111")}>
                <Zap size={15} /> Buy Now
              </button>
              <button onClick={handleAddToCart} className="flex-1 flex items-center justify-center gap-2 py-4 border transition-all duration-200"
                style={{ background: addedToCart ? "#f8f8f8" : "#fff", borderColor: addedToCart ? "#111" : "rgba(0,0,0,0.2)", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#111", textTransform: "uppercase" }}>
                <ShoppingBag size={15} />
                {addedToCart ? "✓ Added to Cart!" : "Add to Cart"}
              </button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-5 py-4 border-t border-b mb-6" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
              {[{ icon: <Shield size={13} />, text: "Secure Checkout" }, { icon: <Truck size={13} />, text: "Free Shipping ₹999+" }, { icon: <RefreshCw size={13} />, text: "7-Day Exchange" }].map(item => (
                <div key={item.text} className="flex items-center gap-2">
                  <span style={{ color: "#111" }}>{item.icon}</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#888" }}>{item.text}</span>
                </div>
              ))}
            </div>

            {/* Accordion */}
            <div className="space-y-0">
              {accordionSections.map(section => (
                <div key={section.id} className="border-b" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                  <button onClick={() => setExpanded(expanded === section.id ? null : section.id)}
                    className="w-full flex items-center justify-between py-4 text-left">
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", color: "#111", textTransform: "uppercase" }}>{section.title}</span>
                    {expanded === section.id ? <ChevronUp size={16} style={{ color: "#111" }} /> : <ChevronDown size={16} style={{ color: "#aaa" }} />}
                  </button>
                  {expanded === section.id && <div className="pb-5">{section.content}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div id="reviews">
          <ReviewsSection productId={product.id} productName={product.name} />
        </div>

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px w-6" style={{ background: "#111" }} />
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 700, color: "#111" }}>Recently Viewed</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recentProducts.map(p => (
                <button key={p.id} onClick={() => onNavigate("product", p.id)} className="group text-left">
                  <div className="overflow-hidden mb-2" style={{ background: "#f5f5f5", aspectRatio: "3/4" }}>
                    <img src={p.colors[0].images[0]} alt={p.name} className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "14px", fontWeight: 600, color: "#111", marginBottom: "2px" }}>{p.name}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#111" }}>₹{p.price.toLocaleString("en-IN")}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* You May Also Like */}
        {(() => {
          const related = products.filter(p => p.id !== product.id && p.category === product.category).slice(0, 4);
          return related.length > 0 ? (
            <div className="mt-20">
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px w-6" style={{ background: "#111" }} />
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", fontWeight: 700, color: "#111" }}>You May Also Like</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {related.map(p => (
                  <button key={p.id} onClick={() => onNavigate("product", p.id)} className="group text-left">
                    <div className="relative overflow-hidden mb-2" style={{ background: "#f5f5f5", aspectRatio: "3/4" }}>
                      <img src={p.colors[0].images[0]} alt={p.name} className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3"
                        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.4), transparent 60%)" }}>
                        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, color: "#fff", letterSpacing: "0.1em", textTransform: "uppercase" }}>View →</span>
                      </div>
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "15px", fontWeight: 600, color: "#111", marginBottom: "4px" }}>{p.name}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 700, color: "#111" }}>₹{p.price.toLocaleString("en-IN")}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : null;
        })()}
      </div>
    </div>
  );
}
