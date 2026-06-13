import { useState } from "react";
import { Filter, Star, Heart, X, SlidersHorizontal } from "lucide-react";
import { products, Product } from "../data/products";
import { useCart } from "../context/CartContext";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type ProductCatalogProps = {
  onNavigate: (page: Page, productId?: string, filter?: "all" | "tshirt" | "polo") => void;
  initialFilter?: "all" | "tshirt" | "polo";
};

const sortOptions = ["Featured", "Price: Low to High", "Price: High to Low", "Newest", "Best Rated"];
const outOfStockSizes: Record<string, string[]> = {
  "ts-001": ["XS"], "po-001": ["XS", "XXL"], "ts-003": [], "po-002": ["XS"],
};

export function ProductCatalog({ onNavigate, initialFilter = "all" }: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | "tshirt" | "polo">(initialFilter);
  const [sortBy, setSortBy] = useState("Featured");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 3000]);
  const [sizeFilter, setSizeFilter] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);

  const allSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

  const filtered = products.filter((p) => {
    if (activeCategory !== "all" && p.category !== activeCategory) return false;
    if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
    if (sizeFilter.length > 0 && !sizeFilter.some(s => p.sizes.includes(s))) return false;
    if (p.rating < minRating) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "Price: Low to High") return a.price - b.price;
    if (sortBy === "Price: High to Low") return b.price - a.price;
    if (sortBy === "Best Rated") return b.rating - a.rating;
    return 0;
  });

  const toggleSize = (s: string) =>
    setSizeFilter(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const hasActiveFilters = priceRange[0] > 0 || priceRange[1] < 3000 || sizeFilter.length > 0 || minRating > 0;

  const clearFilters = () => { setPriceRange([0, 3000]); setSizeFilter([]); setMinRating(0); };

  return (
    <div style={{ background: "#ffffff", minHeight: "100vh", paddingTop: "64px" }}>
      {/* Page Header */}
      <div className="border-b" style={{ borderColor: "rgba(0,0,0,0.08)", background: "#f9f9f9" }}>
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px w-6" style={{ background: "#111111" }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#888888", textTransform: "uppercase" }}>Men's Collection</span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(36px, 5vw, 60px)", fontWeight: 700, color: "#111111", lineHeight: 1.05 }}>All Products</h1>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sticky top-16 z-40 border-b" style={{ background: "rgba(255,255,255,0.97)", backdropFilter: "blur(12px)", borderColor: "rgba(0,0,0,0.08)" }}>
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex gap-0">
            {[
              { label: "All", value: "all" as const },
              { label: "T-Shirts", value: "tshirt" as const },
              { label: "Polos", value: "polo" as const },
            ].map((cat) => (
              <button key={cat.value} onClick={() => setActiveCategory(cat.value)}
                className="px-5 py-2.5 transition-all duration-200"
                style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600,
                  letterSpacing: "0.08em", textTransform: "uppercase",
                  color: activeCategory === cat.value ? "#ffffff" : "#666666",
                  background: activeCategory === cat.value ? "#111111" : "transparent",
                }}>
                {cat.label} ({cat.value === "all" ? products.length : products.filter(p => p.category === cat.value).length})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Filter button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 py-1.5 border transition-colors"
              style={{ borderColor: hasActiveFilters ? "#111111" : "rgba(0,0,0,0.15)", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: hasActiveFilters ? "#111111" : "#666", fontWeight: hasActiveFilters ? 700 : 400 }}
            >
              <SlidersHorizontal size={13} />
              Filters {hasActiveFilters && `(${(priceRange[0]>0||priceRange[1]<3000?1:0)+sizeFilter.length+(minRating>0?1:0)})`}
            </button>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              className="border px-3 py-1.5 text-sm outline-none cursor-pointer"
              style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.15)", color: "#555555", fontFamily: "'DM Sans', sans-serif", fontSize: "12px" }}>
              {sortOptions.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>

            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#aaaaaa" }}>{sorted.length} items</span>
          </div>
        </div>

        {/* Expanded filter panel */}
        {showFilters && (
          <div className="border-t" style={{ borderColor: "rgba(0,0,0,0.06)", background: "#fafafa" }}>
            <div className="max-w-7xl mx-auto px-6 py-5 grid md:grid-cols-3 gap-8">
              {/* Price */}
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", marginBottom: 10 }}>
                  Price Range: ₹{priceRange[0].toLocaleString("en-IN")} – ₹{priceRange[1].toLocaleString("en-IN")}
                </div>
                <input type="range" min={0} max={3000} step={100} value={priceRange[1]}
                  onChange={e => setPriceRange([priceRange[0], +e.target.value])}
                  style={{ width: "100%", accentColor: "#111111" }} />
              </div>
              {/* Size */}
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", marginBottom: 10 }}>Size</div>
                <div className="flex flex-wrap gap-2">
                  {allSizes.map(s => (
                    <button key={s} onClick={() => toggleSize(s)}
                      className="w-10 h-10 border transition-all"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, background: sizeFilter.includes(s) ? "#111111" : "#ffffff", color: sizeFilter.includes(s) ? "#ffffff" : "#888", borderColor: sizeFilter.includes(s) ? "#111111" : "rgba(0,0,0,0.15)" }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              {/* Rating */}
              <div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", marginBottom: 10 }}>Min Rating</div>
                <div className="flex gap-2">
                  {[0, 3, 4, 4.5].map(r => (
                    <button key={r} onClick={() => setMinRating(r)}
                      className="px-3 py-1.5 border transition-all text-sm"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, background: minRating === r ? "#111111" : "#ffffff", color: minRating === r ? "#ffffff" : "#888", borderColor: minRating === r ? "#111111" : "rgba(0,0,0,0.15)" }}>
                      {r === 0 ? "Any" : `${r}+★`}
                    </button>
                  ))}
                </div>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="mt-3 flex items-center gap-1 text-sm"
                    style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#cc2222", fontWeight: 600 }}>
                    <X size={12} /> Clear all filters
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        {sorted.length === 0 ? (
          <div className="text-center py-20">
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", color: "#111111", marginBottom: 8 }}>No products match your filters</p>
            <button onClick={clearFilters} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#111111", fontWeight: 700, textDecoration: "underline" }}>Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {sorted.map((product) => (
              <ProductCard key={product.id} product={product} onNavigate={onNavigate} oosForProduct={outOfStockSizes[product.id] || []} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, onNavigate, oosForProduct }: {
  product: Product;
  onNavigate: (page: Page, id?: string) => void;
  oosForProduct: string[];
}) {
  const { toggleWishlist, isWishlisted, addToCart } = useCart();
  const [hovered, setHovered] = useState(false);
  const [quickSize, setQuickSize] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const wishlisted = isWishlisted(product.id);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null;

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.stopPropagation();
    addToCart(product, product.colors[0].name, size);
    setAddedToCart(true);
    setQuickSize(null);
    setTimeout(() => setAddedToCart(false), 1800);
  };

  return (
    <div className="group cursor-pointer" onClick={() => onNavigate("product", product.id)}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => { setHovered(false); setQuickSize(null); }}>
      <div className="relative overflow-hidden mb-3" style={{ background: "#f5f5f5", aspectRatio: "3/4" }}>
        <img
          src={hovered && product.colors[0].images[1] ? product.colors[0].images[1] : product.colors[0].images[0]}
          alt={`Percept ${product.name} — ${product.category === "tshirt" ? "T-Shirt" : "Polo"}`}
          className="w-full h-full object-cover object-center transition-all duration-500"
          style={{ transform: hovered ? "scale(1.03)" : "scale(1)" }}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.badge && (
            <div className="px-2 py-1" style={{ background: product.badge === "SALE" ? "#cc2222" : "#111111", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, letterSpacing: "0.15em", color: "#fff", textTransform: "uppercase" }}>
              {product.badge}
            </div>
          )}
          {discount && (
            <div className="px-2 py-1" style={{ background: "#cc2222", fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, color: "#fff" }}>
              -{discount}%
            </div>
          )}
        </div>

        {/* Wishlist heart */}
        <button
          onClick={e => { e.stopPropagation(); toggleWishlist(product.id); }}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center transition-all duration-200"
          style={{ background: "rgba(255,255,255,0.92)", border: "1px solid rgba(0,0,0,0.1)" }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={14} fill={wishlisted ? "#cc2222" : "transparent"} stroke={wishlisted ? "#cc2222" : "#555"} />
        </button>

        {/* Quick add to cart overlay */}
        {hovered && (
          <div className="absolute bottom-0 left-0 right-0 p-3" style={{ background: "rgba(255,255,255,0.96)" }} onClick={e => e.stopPropagation()}>
            {addedToCart ? (
              <div className="text-center py-1" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#22aa44", letterSpacing: "0.08em" }}>
                ✓ Added to cart!
              </div>
            ) : quickSize ? (
              <div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#888", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>Select size</p>
                <div className="flex gap-1.5 flex-wrap">
                  {product.sizes.map(s => {
                    const oos = oosForProduct.includes(s);
                    return (
                      <button key={s} onClick={e => !oos && handleQuickAdd(e, s)}
                        disabled={oos}
                        className="w-9 h-9 border text-xs font-bold transition-colors relative"
                        style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", background: oos ? "#f5f5f5" : "#111111", color: oos ? "#bbb" : "#fff", borderColor: oos ? "rgba(0,0,0,0.1)" : "#111111", cursor: oos ? "not-allowed" : "pointer", textDecoration: oos ? "line-through" : "none" }}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <button
                onClick={e => { e.stopPropagation(); setQuickSize("open"); }}
                className="w-full py-1.5 text-center transition-colors"
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#111111", textTransform: "uppercase", background: "transparent" }}
              >
                + Quick Add
              </button>
            )}
          </div>
        )}

        {/* Color swatches on hover */}
        {!hovered && null}
        <div className="absolute bottom-12 right-3 flex gap-1 transition-opacity duration-300" style={{ opacity: hovered && !quickSize && !addedToCart ? 1 : 0 }}>
          {product.colors.slice(0, 4).map(c => (
            <div key={c.hex} className="w-4 h-4 rounded-full border" style={{ background: c.hex, borderColor: "rgba(0,0,0,0.2)" }} title={c.name} />
          ))}
          {product.colors.length > 4 && (
            <div className="w-4 h-4 rounded-full border flex items-center justify-center" style={{ background: "#fff", borderColor: "rgba(0,0,0,0.15)" }}>
              <span style={{ fontSize: "7px", color: "#666" }}>+{product.colors.length - 4}</span>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, letterSpacing: "0.12em", color: "#aaaaaa", textTransform: "uppercase", marginBottom: "4px" }}>
          {product.category === "tshirt" ? "T-Shirt" : "Polo"}
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "16px", fontWeight: 600, color: "#111111", marginBottom: "6px", lineHeight: 1.2 }}>{product.name}</div>
        <div className="flex items-center gap-1.5 mb-2">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={10} fill={i < Math.floor(product.rating) ? "#111111" : "transparent"} stroke={i < Math.floor(product.rating) ? "#111111" : "#cccccc"} />
            ))}
          </div>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaaaaa" }}>({product.reviews})</span>
        </div>
        <div className="flex items-center gap-2">
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "16px", fontWeight: 700, color: "#111111" }}>₹{product.price.toLocaleString("en-IN")}</span>
          {product.originalPrice && (
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#bbbbbb", textDecoration: "line-through" }}>₹{product.originalPrice.toLocaleString("en-IN")}</span>
          )}
        </div>
      </div>
    </div>
  );
}
