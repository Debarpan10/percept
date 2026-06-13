export type Product = {
  id: string;
  name: string;
  category: "tshirt" | "polo";
  tagline: string;
  price: number;
  originalPrice?: number;
  colors: { name: string; hex: string; images: string[] }[];
  sizes: string[];
  badge?: string;
  description: string;
  material: string;
  fit: string;
  rating: number;
  reviews: number;
};

// Each product has 4 image angles (front, right, back, left) per color.
// The 360° viewer cycles these as user drags. The colorHex overlay tints the image.

const tshirtAngles = {
  front: "https://images.unsplash.com/photo-1622519407650-3df9883f76a5?w=800&h=1000&fit=crop&auto=format",
  sideR: "https://images.unsplash.com/photo-1620481624602-9ebb10054850?w=800&h=1000&fit=crop&auto=format",
  back:  "https://images.unsplash.com/photo-1553859943-a02c5418b798?w=800&h=1000&fit=crop&auto=format",
  sideL: "https://images.unsplash.com/photo-1678872844677-d650b788709b?w=800&h=1000&fit=crop&auto=format",
};
const ts1 = [tshirtAngles.front, tshirtAngles.sideR, tshirtAngles.back, tshirtAngles.sideL];

const tshirtAngles2 = {
  front: "https://images.unsplash.com/photo-1724306884625-0332ed2f8997?w=800&h=1000&fit=crop&auto=format",
  sideR: "https://images.unsplash.com/photo-1678872844677-d650b788709b?w=800&h=1000&fit=crop&auto=format",
  back:  "https://images.unsplash.com/photo-1622519407650-3df9883f76a5?w=800&h=1000&fit=crop&auto=format",
  sideL: "https://images.unsplash.com/photo-1553859943-a02c5418b798?w=800&h=1000&fit=crop&auto=format",
};
const ts2 = [tshirtAngles2.front, tshirtAngles2.sideR, tshirtAngles2.back, tshirtAngles2.sideL];

const tshirtAngles3 = {
  front: "https://images.unsplash.com/photo-1758538843183-c31eee9aca87?w=800&h=1000&fit=crop&auto=format",
  sideR: "https://images.unsplash.com/photo-1660983414551-b3758336be15?w=800&h=1000&fit=crop&auto=format",
  back:  "https://images.unsplash.com/photo-1620481624602-9ebb10054850?w=800&h=1000&fit=crop&auto=format",
  sideL: "https://images.unsplash.com/photo-1622519407650-3df9883f76a5?w=800&h=1000&fit=crop&auto=format",
};
const ts3 = [tshirtAngles3.front, tshirtAngles3.sideR, tshirtAngles3.back, tshirtAngles3.sideL];

const poloAngles = {
  front: "https://images.unsplash.com/photo-1625910513399-c9fcba54338c?w=800&h=1000&fit=crop&auto=format",
  sideR: "https://images.unsplash.com/photo-1604006852748-903fccbc4019?w=800&h=1000&fit=crop&auto=format",
  back:  "https://images.unsplash.com/photo-1631034527645-9c3a92b73abd?w=800&h=1000&fit=crop&auto=format",
  sideL: "https://images.unsplash.com/photo-1669791777450-d1ab3816c26d?w=800&h=1000&fit=crop&auto=format",
};
const po1 = [poloAngles.front, poloAngles.sideR, poloAngles.back, poloAngles.sideL];

const poloAngles2 = {
  front: "https://images.unsplash.com/photo-1669791777450-d1ab3816c26d?w=800&h=1000&fit=crop&auto=format",
  sideR: "https://images.unsplash.com/photo-1625910513399-c9fcba54338c?w=800&h=1000&fit=crop&auto=format",
  back:  "https://images.unsplash.com/photo-1660891950285-71ed267bf04d?w=800&h=1000&fit=crop&auto=format",
  sideL: "https://images.unsplash.com/photo-1744551358258-5a5b9b268eca?w=800&h=1000&fit=crop&auto=format",
};
const po2 = [poloAngles2.front, poloAngles2.sideR, poloAngles2.back, poloAngles2.sideL];

const poloAngles3 = {
  front: "https://images.unsplash.com/photo-1604006852748-903fccbc4019?w=800&h=1000&fit=crop&auto=format",
  sideR: "https://images.unsplash.com/photo-1744551358258-5a5b9b268eca?w=800&h=1000&fit=crop&auto=format",
  back:  "https://images.unsplash.com/photo-1625910513399-c9fcba54338c?w=800&h=1000&fit=crop&auto=format",
  sideL: "https://images.unsplash.com/photo-1660891950285-71ed267bf04d?w=800&h=1000&fit=crop&auto=format",
};
const po3 = [poloAngles3.front, poloAngles3.sideR, poloAngles3.back, poloAngles3.sideL];

export const products: Product[] = [
  {
    id: "ts-001",
    name: "Urban Phantom",
    category: "tshirt",
    tagline: "Born in the city. Built to last.",
    price: 1299,
    originalPrice: 1799,
    colors: [
      { name: "Obsidian",    hex: "#1a1a1a", images: ts1 },
      { name: "Chalk White", hex: "#f5f0e8", images: ts1 },
      { name: "Slate",       hex: "#6b7280", images: ts1 },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "BESTSELLER",
    description: "The Urban Phantom is our signature oversized drop-shoulder tee. Crafted from 240 GSM premium ring-spun cotton, it features an exclusive geometric print inspired by the midnight cityscape. Pigment-dyed for a lived-in feel.",
    material: "100% Ring-spun Cotton, 240 GSM",
    fit: "Oversized / Drop Shoulder",
    rating: 4.8,
    reviews: 312,
  },
  {
    id: "ts-002",
    name: "Solar Flare",
    category: "tshirt",
    tagline: "Burn bright. Every single day.",
    price: 1099,
    colors: [
      { name: "Ember Orange", hex: "#d45a1a", images: ts2 },
      { name: "Midnight",     hex: "#1a1a2e", images: ts2 },
      { name: "Stone",        hex: "#8a8070", images: ts2 },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "NEW",
    description: "Inspired by solar phenomena, the Solar Flare tee features our in-house abstract print using non-toxic reactive dyes. The regular-fit silhouette and ribbed collar make it a versatile essential for every wardrobe.",
    material: "100% Combed Cotton, 220 GSM",
    fit: "Regular Fit",
    rating: 4.6,
    reviews: 187,
  },
  {
    id: "ts-003",
    name: "Concrete Jungle",
    category: "tshirt",
    tagline: "The streets are your runway.",
    price: 1499,
    originalPrice: 1999,
    colors: [
      { name: "Ash",       hex: "#888880", images: ts3 },
      { name: "Charcoal",  hex: "#333330", images: ts3 },
      { name: "Raw White", hex: "#ece8df", images: ts3 },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: "Our heaviest tee at 260 GSM, the Concrete Jungle is built for longevity. The boxy cut and raw-hem detail give it a deconstructed streetwear feel, while the jacquard-print logo adds a subtle mark of craft.",
    material: "100% Heavyweight Cotton, 260 GSM",
    fit: "Boxy / Relaxed",
    rating: 4.9,
    reviews: 445,
  },
  {
    id: "ts-004",
    name: "Midnight Circuit",
    category: "tshirt",
    tagline: "Wired for the night.",
    price: 1199,
    colors: [
      { name: "Jet Black",     hex: "#0a0a0a", images: ts1 },
      { name: "Electric Blue", hex: "#1a3a6b", images: ts1 },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
    badge: "LIMITED",
    description: "A tribute to the digital underground. The Midnight Circuit sports a circuit-board-inspired screenprint across the chest, executed in glow-reflective ink that catches light after dark. Slim-athletic fit.",
    material: "95% Cotton, 5% Elastane, 210 GSM",
    fit: "Slim / Athletic",
    rating: 4.7,
    reviews: 223,
  },
  {
    id: "po-001",
    name: "Classic Pique",
    category: "polo",
    tagline: "Effortless refinement.",
    price: 1799,
    originalPrice: 2299,
    colors: [
      { name: "Navy",     hex: "#1a2a4a", images: po1 },
      { name: "White",    hex: "#f5f0e8", images: po1 },
      { name: "Forest",   hex: "#2d4a3e", images: po1 },
      { name: "Burgundy", hex: "#6b1a2a", images: po1 },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "BESTSELLER",
    description: "The polo that started it all. Woven from premium double-pique cotton, the Classic Pique features a two-button placket, reinforced side vents, and our signature embroidered chest mark. Timeless for a reason.",
    material: "100% Double-Pique Cotton, 230 GSM",
    fit: "Classic / Regular",
    rating: 4.9,
    reviews: 567,
  },
  {
    id: "po-002",
    name: "The Executive",
    category: "polo",
    tagline: "Command the room.",
    price: 2199,
    colors: [
      { name: "Charcoal",   hex: "#333330", images: po2 },
      { name: "Ivory",      hex: "#f0e8d0", images: po2 },
      { name: "Steel Blue", hex: "#4a6080", images: po2 },
    ],
    sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
    badge: "PREMIUM",
    description: "Engineered for the boardroom and the weekend alike. The Executive polo features a subtle herringbone weave, performance moisture-wicking finish, and tonal embroidery. A statement in understatement.",
    material: "60% Cotton, 40% Modal, 220 GSM",
    fit: "Tailored / Slim",
    rating: 4.8,
    reviews: 298,
  },
  {
    id: "po-003",
    name: "Coastal Breeze",
    category: "polo",
    tagline: "Salt, sun, and style.",
    price: 1599,
    colors: [
      { name: "Sky",   hex: "#7ab8d4", images: po3 },
      { name: "Coral", hex: "#e07a5f", images: po3 },
      { name: "Sand",  hex: "#c4a882", images: po3 },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "NEW",
    description: "Lightweight and breathable with a relaxed open collar. The Coastal Breeze is crafted from a linen-cotton blend that keeps you cool in Indian summers while looking effortlessly put together.",
    material: "55% Cotton, 45% Linen, 180 GSM",
    fit: "Relaxed / Resort",
    rating: 4.6,
    reviews: 134,
  },
  {
    id: "po-004",
    name: "Meridian",
    category: "polo",
    tagline: "Where style meets meridian.",
    price: 1999,
    originalPrice: 2499,
    colors: [
      { name: "Deep Olive", hex: "#4a5240", images: po1 },
      { name: "Black",      hex: "#111111", images: po1 },
      { name: "Maroon",     hex: "#5a1a1a", images: po1 },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: "The Meridian polo features a contrast tipping on the collar and cuffs — a bold design choice that gives it a distinctive character. Crafted in our signature heavyweight pique for year-round versatility.",
    material: "100% Pima Cotton Pique, 240 GSM",
    fit: "Classic / Regular",
    rating: 4.7,
    reviews: 189,
  },
];
