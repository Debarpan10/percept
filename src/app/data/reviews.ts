// Per-product review store — seeded with realistic data, persisted to localStorage.

export type Review = {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number;            // 1-5
  title: string;
  body: string;
  size: string;
  fit: "runs small" | "true to size" | "runs large";
  verified: boolean;
  date: string;              // ISO date string
  helpful: number;
  photoUrl?: string;
};

const SEED: Review[] = [
  // ts-001
  { id: "r1",  productId: "ts-001", author: "Arjun M.",   city: "Mumbai",    rating: 5, title: "Best tee I've owned",           body: "The 240 GSM weight is perfect. Not too heavy, not flimsy. The Obsidian colour is a true deep black — no fading after 10 washes.",               size: "L",  fit: "true to size", verified: true,  date: "2026-04-12", helpful: 34 },
  { id: "r2",  productId: "ts-001", author: "Rahul S.",   city: "Delhi",     rating: 4, title: "Great quality, slight sizing issue", body: "The fabric and print are excellent. Sizing runs slightly large — I'm usually a M but the M felt like an L. Size down.",                  size: "M",  fit: "runs large",   verified: true,  date: "2026-03-28", helpful: 21, photoUrl: "https://images.unsplash.com/photo-1622519407650-3df9883f76a5?w=200&h=250&fit=crop" },
  { id: "r3",  productId: "ts-001", author: "Vikram P.",  city: "Bangalore", rating: 5, title: "The drop shoulder is perfect",   body: "I was skeptical about the oversized fit but it looks amazing. The geometric print is subtle and premium, not loud.",                             size: "XL", fit: "true to size", verified: true,  date: "2026-03-15", helpful: 18 },
  { id: "r4",  productId: "ts-001", author: "Dev K.",     city: "Pune",      rating: 3, title: "Good, but not great",            body: "The fabric quality is solid. The print started cracking slightly at the edges after aggressive washing. Wash cold.",                           size: "L",  fit: "true to size", verified: false, date: "2026-02-20", helpful: 9  },
  // ts-002
  { id: "r5",  productId: "ts-002", author: "Karan J.",   city: "Hyderabad", rating: 5, title: "Colour is stunning in person",   body: "The Ember Orange is so much richer IRL than on screen. The reactive dye gives it incredible depth. Already ordered two more.",                size: "M",  fit: "true to size", verified: true,  date: "2026-05-02", helpful: 27 },
  { id: "r6",  productId: "ts-002", author: "Ankit R.",   city: "Chennai",   rating: 4, title: "Solid everyday tee",             body: "220 GSM is the right weight for Chennai weather. Comfortable all day. The collar maintains shape well.",                                       size: "L",  fit: "true to size", verified: true,  date: "2026-04-18", helpful: 14 },
  // ts-003
  { id: "r7",  productId: "ts-003", author: "Rohan T.",   city: "Kolkata",   rating: 5, title: "260 GSM is a different league",  body: "This is the heaviest tee I own. The boxy cut and raw hem look incredible with joggers. The jacquard logo is a premium touch.",               size: "L",  fit: "runs large",   verified: true,  date: "2026-04-30", helpful: 41, photoUrl: "https://images.unsplash.com/photo-1678872844677-d650b788709b?w=200&h=250&fit=crop" },
  { id: "r8",  productId: "ts-003", author: "Siddharth B.", city: "Gurgaon", rating: 5, title: "Worth every rupee",             body: "₹1499 for this quality is honestly a steal. The Ash colour is a perfect warm grey — goes with everything.",                                    size: "M",  fit: "true to size", verified: true,  date: "2026-04-10", helpful: 33 },
  // ts-004
  { id: "r9",  productId: "ts-004", author: "Nikhil A.",  city: "Mumbai",    rating: 5, title: "The reflective ink is magical",  body: "Wore this to a rooftop party. The glow ink absolutely popped under the lights. Slim fit is athletic and well-cut.",                          size: "M",  fit: "runs small",   verified: true,  date: "2026-05-08", helpful: 52, photoUrl: "https://images.unsplash.com/photo-1622519407650-3df9883f76a5?w=200&h=250&fit=crop" },
  { id: "r10", productId: "ts-004", author: "Priya's partner", city: "Delhi", rating: 4, title: "Gift that was a hit",          body: "Bought as a gift. The packaging alone was impressive. He loved it — the circuit print is unique.",                                             size: "L",  fit: "true to size", verified: true,  date: "2026-04-22", helpful: 19 },
  // po-001
  { id: "r11", productId: "po-001", author: "Sameer V.",  city: "Ahmedabad", rating: 5, title: "My go-to work polo",            body: "I own 3 Classic Piques now. The double pique fabric is incredibly structured — holds its shape all day. The Navy colour is rich.",           size: "L",  fit: "true to size", verified: true,  date: "2026-03-10", helpful: 67, photoUrl: "https://images.unsplash.com/photo-1625910513399-c9fcba54338c?w=200&h=250&fit=crop" },
  { id: "r12", productId: "po-001", author: "Vivek N.",   city: "Bangalore", rating: 5, title: "Best polo under ₹2000",         body: "The embroidered chest mark is subtle and premium. Washed 15+ times with zero fading. The side vents make it great for tucking in.",             size: "M",  fit: "true to size", verified: true,  date: "2026-02-28", helpful: 48 },
  { id: "r13", productId: "po-001", author: "Aarav P.",   city: "Pune",      rating: 4, title: "Excellent but collar folds",    body: "The polo is excellent overall but the collar folds slightly after ironing. Not a dealbreaker, just iron it every time.",                       size: "XL", fit: "true to size", verified: true,  date: "2026-02-14", helpful: 23 },
  // po-002
  { id: "r14", productId: "po-002", author: "Manish D.",  city: "Mumbai",    rating: 5, title: "Boardroom-ready from day one",  body: "The herringbone weave is subtle but visible up close. The tailored fit is flattering. Wore to client meetings and got multiple compliments.", size: "M",  fit: "runs small",   verified: true,  date: "2026-04-25", helpful: 39 },
  { id: "r15", productId: "po-002", author: "Kabir R.",   city: "Delhi",     rating: 5, title: "The modal blend makes it silky", body: "The 40% modal content gives this a silky hand-feel unlike any other polo I've owned. The tonal embroidery is super classy.",                 size: "L",  fit: "true to size", verified: true,  date: "2026-04-01", helpful: 31, photoUrl: "https://images.unsplash.com/photo-1669791777450-d1ab3816c26d?w=200&h=250&fit=crop" },
  // po-003
  { id: "r16", productId: "po-003", author: "Aditya S.",  city: "Goa",       rating: 5, title: "Perfect for Indian summers",    body: "The linen-cotton blend is genuinely breathable. I wore the Sky colour for a full day in Goa heat — no sweat marks, stayed crisp.",              size: "M",  fit: "true to size", verified: true,  date: "2026-05-05", helpful: 44 },
  { id: "r17", productId: "po-003", author: "Parth M.",   city: "Surat",     rating: 4, title: "Good but wrinkles easily",      body: "The linen content means it wrinkles more than pure cotton. But it looks fantastic and the Coral colour is exactly as shown.",                   size: "L",  fit: "true to size", verified: true,  date: "2026-04-19", helpful: 16 },
  // po-004
  { id: "r18", productId: "po-004", author: "Rohit M.",   city: "Kolkata",   rating: 5, title: "Contrast tipping is a statement", body: "The contrast collar and cuff tipping is what sets this apart. The Deep Olive colour with white tipping looks sharp.",                        size: "L",  fit: "true to size", verified: true,  date: "2026-03-22", helpful: 28 },
];

const STORAGE_KEY = "percept_reviews";

export function loadReviews(): Review[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
    return SEED;
  } catch { return SEED; }
}

export function saveReview(review: Review) {
  const all = loadReviews();
  const next = [review, ...all];
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function getProductReviews(productId: string): Review[] {
  return loadReviews().filter(r => r.productId === productId);
}

export function getProductRating(productId: string): { avg: number; count: number; dist: number[] } {
  const rs = getProductReviews(productId);
  if (rs.length === 0) return { avg: 0, count: 0, dist: [0, 0, 0, 0, 0] };
  const dist = [0, 0, 0, 0, 0];
  let total = 0;
  rs.forEach(r => { total += r.rating; dist[r.rating - 1]++; });
  return { avg: Math.round((total / rs.length) * 10) / 10, count: rs.length, dist };
}
