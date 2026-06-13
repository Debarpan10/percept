import { useState, useRef, useEffect } from "react";
import { ShoppingBag, Menu, X, Search, Heart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { products } from "../data/products";
import perceptLogo from "../../imports/WhatsApp_Image_2026-06-10_at_10.44.23.jpeg";

type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";
type NavbarProps = {
  currentPage: Page;
  onNavigate: (page: Page, productId?: string, filter?: "all" | "tshirt" | "polo") => void;
};

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { totalItems, wishlist } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const links = [
    { label: "Home",     page: "home"    as Page, filter: undefined },
    { label: "T-Shirts", page: "catalog" as Page, filter: "tshirt"  as const },
    { label: "Polos",    page: "catalog" as Page, filter: "polo"    as const },
  ];

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  const results = query.trim().length > 1
    ? products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.tagline.toLowerCase().includes(query.toLowerCase()) ||
        p.material.toLowerCase().includes(query.toLowerCase()) ||
        p.category.includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 border-b"
        style={{ background: "rgba(255,255,255,0.97)", backdropFilter: "blur(16px)", borderColor: "rgba(0,0,0,0.08)" }}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => onNavigate("home")} className="flex items-center">
            <img src={perceptLogo} alt="PERCEPT" style={{ height: "36px", width: "auto", objectFit: "contain", filter: "invert(1)" }} />
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((link) => {
              const active = link.page === currentPage;
              return (
                <button
                  key={link.label}
                  onClick={() => onNavigate(link.page, undefined, link.filter)}
                  style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600,
                    letterSpacing: "0.1em", color: active ? "#111111" : "#999999",
                    textTransform: "uppercase", transition: "color 0.15s",
                    borderBottom: active ? "1.5px solid #111111" : "1.5px solid transparent",
                    paddingBottom: "2px",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#111111")}
                  onMouseLeave={e => (e.currentTarget.style.color = active ? "#111111" : "#999999")}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Search — visible on all screen sizes */}
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 transition-opacity hover:opacity-60"
              style={{ color: "#111111" }}
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            {/* Wishlist */}
            <button
              onClick={() => onNavigate("catalog")}
              className="relative p-2 transition-opacity hover:opacity-60"
              style={{ color: "#111111" }}
              aria-label="Wishlist"
            >
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center"
                  style={{ background: "#111111", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: "9px", borderRadius: "50%" }}>
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => onNavigate("cart")}
              className="relative p-2 hover:opacity-60 transition-opacity"
              style={{ color: "#111111" }}
              aria-label="Cart"
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center"
                  style={{ background: "#111111", color: "#ffffff", fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: "10px", borderRadius: "50%" }}>
                  {totalItems}
                </span>
              )}
            </button>

            {/* Mobile hamburger */}
            <button className="md:hidden p-2" style={{ color: "#111111" }} onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t" style={{ background: "#ffffff", borderColor: "rgba(0,0,0,0.06)" }}>
            {links.map((link) => (
              <button
                key={link.label}
                onClick={() => { onNavigate(link.page, undefined, link.filter); setMobileOpen(false); }}
                className="w-full text-left px-6 py-4 border-b"
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#555555", borderColor: "rgba(0,0,0,0.04)" }}
              >
                {link.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col"
          style={{ background: "rgba(255,255,255,0.98)", backdropFilter: "blur(12px)" }}
        >
          <div className="max-w-2xl mx-auto w-full px-6 pt-20">
            <div className="flex items-center gap-4 border-b pb-4" style={{ borderColor: "rgba(0,0,0,0.12)" }}>
              <Search size={20} style={{ color: "#999" }} />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search for products, materials, styles..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{ flex: 1, fontFamily: "'DM Sans', sans-serif", fontSize: "18px", color: "#111111", border: "none", outline: "none", background: "transparent" }}
              />
              <button onClick={() => { setSearchOpen(false); setQuery(""); }} style={{ color: "#999" }}>
                <X size={22} />
              </button>
            </div>

            {query.trim().length > 1 && (
              <div className="mt-4">
                {results.length === 0 ? (
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#999", padding: "20px 0" }}>
                    No results for "{query}"
                  </p>
                ) : (
                  <div className="space-y-1">
                    {results.map(p => (
                      <button
                        key={p.id}
                        onClick={() => { onNavigate("product", p.id); setSearchOpen(false); setQuery(""); }}
                        className="w-full flex items-center gap-4 p-3 text-left transition-colors hover:bg-gray-50"
                        style={{ borderBottom: "1px solid rgba(0,0,0,0.04)" }}
                      >
                        <img
                          src={p.colors[0].images[0]}
                          alt={p.name}
                          style={{ width: 48, height: 60, objectFit: "cover", background: "#f5f5f5", flexShrink: 0 }}
                        />
                        <div>
                          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "15px", fontWeight: 600, color: "#111111" }}>{p.name}</div>
                          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#999" }}>{p.category === "tshirt" ? "T-Shirt" : "Polo"} · ₹{p.price.toLocaleString("en-IN")}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!query && (
              <div className="mt-8">
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#aaa", textTransform: "uppercase", marginBottom: 12 }}>Popular searches</p>
                <div className="flex flex-wrap gap-2">
                  {["Oversized", "Polo", "Slim fit", "Cotton", "New arrivals", "Sale"].map(term => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-4 py-2 border transition-colors"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#555", borderColor: "rgba(0,0,0,0.12)" }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
