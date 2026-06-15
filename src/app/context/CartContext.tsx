import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product } from "../data/products";

export type CartItem = {
  product: Product;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
};

type WishlistItem = { productId: string };

type CartContextType = {
  items: CartItem[];
  addToCart: (product: Product, color: string, size: string) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  updateQuantity: (productId: string, color: string, size: string, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  wishlist: WishlistItem[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recentlyViewed: string[];
  addRecentlyViewed: (productId: string) => void;
  notifyList: Record<string, string[]>;
  addNotify: (productId: string, size: string, email: string) => void;
};

const CartContext = createContext<CartContextType | null>(null);

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
}
function save(key: string, val: unknown) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

// Serialize cart items (strip non-serializable bits — products are plain objects so fine)
function serializeCart(items: CartItem[]) { return JSON.stringify(items); }
function deserializeCart(raw: string | null): CartItem[] {
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems]               = useState<CartItem[]>(() => deserializeCart(localStorage.getItem("percept_cart")));
  const [wishlist, setWishlist]         = useState<WishlistItem[]>(() => load("percept_wishlist", []));
  const [recentlyViewed, setRecent]     = useState<string[]>(() => load("percept_recent", []));
  const [notifyList, setNotifyList]     = useState<Record<string, string[]>>(() => load("percept_notify", {}));

  // Persist cart to localStorage on every change
  useEffect(() => { save("percept_cart", items); }, [items]);

  const addToCart = (product: Product, color: string, size: string) => {
    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id && i.selectedColor === color && i.selectedSize === size);
      if (existing) return prev.map(i => i.product.id === product.id && i.selectedColor === color && i.selectedSize === size ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, selectedColor: color, selectedSize: size, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string, color: string, size: string) =>
    setItems(prev => prev.filter(i => !(i.product.id === productId && i.selectedColor === color && i.selectedSize === size)));

  const updateQuantity = (productId: string, color: string, size: string, qty: number) => {
    if (qty < 1) { removeFromCart(productId, color, size); return; }
    setItems(prev => prev.map(i => i.product.id === productId && i.selectedColor === color && i.selectedSize === size ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => { setItems([]); save("percept_cart", []); };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      const next = prev.some(w => w.productId === productId) ? prev.filter(w => w.productId !== productId) : [...prev, { productId }];
      save("percept_wishlist", next);
      return next;
    });
  };

  const isWishlisted = (productId: string) => wishlist.some(w => w.productId === productId);

  const addRecentlyViewed = (productId: string) => {
    setRecent(prev => {
      const next = [productId, ...prev.filter(id => id !== productId)].slice(0, 8);
      save("percept_recent", next);
      return next;
    });
  };

  const addNotify = (productId: string, size: string, email: string) => {
    const key = `${productId}__${size}`;
    setNotifyList(prev => {
      const existing = prev[key] || [];
      if (existing.includes(email)) return prev;
      const next = { ...prev, [key]: [...existing, email] };
      save("percept_notify", next);
      return next;
    });
  };

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, wishlist, toggleWishlist, isWishlisted, recentlyViewed, addRecentlyViewed, notifyList, addNotify }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
