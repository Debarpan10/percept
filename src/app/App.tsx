import { useState, useEffect, useCallback } from "react";
import "../styles/fonts.css";
import { CartProvider } from "./context/CartContext";
import { Navbar } from "./components/Navbar";
import { LandingPage } from "./components/LandingPage";
import { ProductCatalog } from "./components/ProductCatalog";
import { ProductDetail } from "./components/ProductDetail";
import { CartPage } from "./components/CartPage";
import { CheckoutPage } from "./components/CheckoutPage";
import { OrderConfirmation } from "./components/OrderConfirmation";
import { HomeSkeleton, CatalogSkeleton, ProductDetailSkeleton } from "./components/Skeleton";
import { PerceptaChat } from "./components/PerceptaChat";
import { products } from "./data/products";

export type Page = "home" | "catalog" | "product" | "cart" | "checkout" | "confirmation";

const globalStyles = `
  * { box-sizing: border-box; }
  body {
    background: #ffffff;
    font-family: 'DM Sans', sans-serif;
    margin: 0; padding: 0;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.2); border-radius: 2px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.4); }
  * { scrollbar-width: thin; scrollbar-color: rgba(0,0,0,0.2) transparent; }
  select option { background: #ffffff; color: #111111; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
  .page-enter { animation: fadeIn 0.3s ease forwards; }
`;

// ── SEO meta tag manager ─────────────────────────────────────
const SEO_MAP: Record<Page, (productName?: string) => { title: string; description: string; og: string }> = {
  home:         ()  => ({
    title:       "Percept — Premium Men's Clothing | T-Shirts & Polos | India",
    description: "Shop Percept's exclusive in-house designed T-Shirts and Polos. Premium 240–260 GSM cotton, unique prints, free shipping on orders above ₹999.",
    og:          "Percept — Wear the Difference. Premium men's T-Shirts and Polos crafted in India.",
  }),
  catalog:      ()  => ({
    title:       "Shop All — Percept Men's Collection",
    description: "Browse Percept's full collection of premium men's T-Shirts and Polos. Unique in-house prints, multiple fits, free shipping above ₹999.",
    og:          "Percept Men's Collection — T-Shirts & Polos",
  }),
  product:      (n) => ({
    title:       `${n || "Product"} — Percept Premium Men's Clothing`,
    description: `Shop the ${n} from Percept. Premium cotton, in-house print, multiple colours and sizes. Free shipping above ₹999.`,
    og:          `${n} — Shop now at Percept`,
  }),
  cart:         ()  => ({
    title:       "Your Cart — Percept",
    description: "Review your Percept cart and proceed to checkout.",
    og:          "Your Percept cart",
  }),
  checkout:     ()  => ({
    title:       "Secure Checkout — Percept",
    description: "Complete your Percept order securely. UPI, cards, and COD accepted.",
    og:          "Percept secure checkout",
  }),
  confirmation: ()  => ({
    title:       "Order Confirmed — Percept",
    description: "Your Percept order is confirmed. Thank you for shopping with us!",
    og:          "Order confirmed — Thank you for shopping with Percept!",
  }),
};

function updateSEO(page: Page, productId?: string) {
  const productName = productId ? products.find(p => p.id === productId)?.name : undefined;
  const seo = SEO_MAP[page](productName);

  document.title = seo.title;

  const setMeta = (name: string, content: string, prop = false) => {
    const attr = prop ? "property" : "name";
    let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
    if (!el) { el = document.createElement("meta"); el.setAttribute(attr, name); document.head.appendChild(el); }
    el.setAttribute("content", content);
  };

  setMeta("description", seo.description);
  setMeta("og:title", seo.title, true);
  setMeta("og:description", seo.og, true);
  setMeta("og:type", "website", true);
  setMeta("og:site_name", "Percept", true);
  setMeta("twitter:card", "summary_large_image");
  setMeta("twitter:title", seo.title);
  setMeta("twitter:description", seo.og);
}

// ── App ──────────────────────────────────────────────────────
function AppContent() {
  const [page,          setPage]          = useState<Page>("home");
  const [productId,     setProductId]     = useState<string | undefined>();
  const [catalogFilter, setCatalogFilter] = useState<"all" | "tshirt" | "polo">("all");
  const [loading,       setLoading]       = useState(false);
  const [pageKey,       setPageKey]       = useState(0); // forces remount for animation

  const navigate = useCallback((target: Page, id?: string, filter?: "all" | "tshirt" | "polo") => {
    // Show skeleton briefly for "heavy" pages
    const heavy = target === "home" || target === "catalog" || target === "product";
    if (heavy) {
      setLoading(true);
      setTimeout(() => {
        setPage(target);
        if (id)     setProductId(id);
        if (filter) setCatalogFilter(filter);
        setLoading(false);
        setPageKey(k => k + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        updateSEO(target, id);
      }, 320);
    } else {
      setPage(target);
      if (id)     setProductId(id);
      if (filter) setCatalogFilter(filter);
      setPageKey(k => k + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      updateSEO(target, id);
    }
  }, []);

  // Set initial SEO on mount
  useEffect(() => { updateSEO("home"); }, []);

  // Skeleton selection
  if (loading) {
    if (page === "home" || (!loading && page === "home")) return <HomeSkeleton />;
    if (page === "catalog") return <CatalogSkeleton />;
    if (page === "product") return <ProductDetailSkeleton />;
    return <HomeSkeleton />;
  }

  // Choose skeleton based on what we're ABOUT to show
  const renderSkeleton = () => {
    if (page === "home")    return <HomeSkeleton />;
    if (page === "catalog") return <CatalogSkeleton />;
    if (page === "product") return <ProductDetailSkeleton />;
    return <HomeSkeleton />;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#ffffff" }}>
      <Navbar currentPage={page} onNavigate={navigate} />
      <PerceptaChat />
      {loading ? renderSkeleton() : (
        <div key={pageKey} className="page-enter">
          {page === "home"         && <LandingPage onNavigate={navigate} />}
          {page === "catalog"      && <ProductCatalog onNavigate={navigate} initialFilter={catalogFilter} />}
          {page === "product"      && productId && <ProductDetail productId={productId} onNavigate={navigate} />}
          {page === "cart"         && <CartPage onNavigate={navigate} />}
          {page === "checkout"     && <CheckoutPage onNavigate={navigate} />}
          {page === "confirmation" && <OrderConfirmation onNavigate={navigate} />}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <>
      <style>{globalStyles}</style>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </>
  );
}
