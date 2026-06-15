import { useState } from "react";
import { Star, ThumbsUp, Camera, X, CheckCircle2, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { Review, getProductReviews, getProductRating, saveReview } from "../data/reviews";

type ReviewsSectionProps = { productId: string; productName: string; };

const FIT_LABELS = { "runs small": "Runs Small", "true to size": "True to Size", "runs large": "Runs Large" };
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

function StarRow({ rating, interactive = false, onRate }: { rating: number; interactive?: boolean; onRate?: (n: number) => void }) {
  const [hov, setHov] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <button key={s} disabled={!interactive}
          onMouseEnter={() => interactive && setHov(s)}
          onMouseLeave={() => interactive && setHov(0)}
          onClick={() => interactive && onRate?.(s)}
          style={{ cursor: interactive ? "pointer" : "default", lineHeight: 0 }}>
          <Star size={interactive ? 26 : 13}
            fill={(hov || rating) >= s ? "#111111" : "transparent"}
            stroke={(hov || rating) >= s ? "#111111" : "#cccccc"}
            style={{ transition: "all 0.1s" }} />
        </button>
      ))}
    </div>
  );
}

export function ReviewsSection({ productId, productName }: ReviewsSectionProps) {
  const [reviews, setReviews]       = useState<Review[]>(() => getProductReviews(productId));
  const stats                       = getProductRating(productId);
  const [filterStar, setFilterStar] = useState<number | null>(null);
  const [filterFit, setFilterFit]   = useState<string | null>(null);
  const [sortBy, setSortBy]         = useState<"recent" | "helpful" | "rating_asc" | "rating_desc">("helpful");
  const [showForm, setShowForm]     = useState(false);
  const [expanded, setExpanded]     = useState<Set<string>>(new Set());
  const [helpfulVoted, setHelpful]  = useState<Set<string>>(new Set());

  // form state
  const [fRating, setFRating]   = useState(0);
  const [fTitle, setFTitle]     = useState("");
  const [fBody, setFBody]       = useState("");
  const [fSize, setFSize]       = useState("");
  const [fFit, setFFit]         = useState<Review["fit"] | "">("");
  const [fName, setFName]       = useState("");
  const [fCity, setFCity]       = useState("");
  const [fPhoto, setFPhoto]     = useState<string | undefined>();
  const [fErr, setFErr]         = useState("");
  const [submitted, setSubmitted] = useState(false);

  const filtered = reviews
    .filter(r => filterStar ? r.rating === filterStar : true)
    .filter(r => filterFit  ? r.fit === filterFit     : true)
    .sort((a, b) => {
      if (sortBy === "recent")      return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "helpful")     return b.helpful - a.helpful;
      if (sortBy === "rating_asc")  return a.rating - b.rating;
      if (sortBy === "rating_desc") return b.rating - a.rating;
      return 0;
    });

  const fitDist = (["runs small","true to size","runs large"] as Review["fit"][]).map(f => ({
    label: FIT_LABELS[f], key: f,
    pct: reviews.length ? Math.round(reviews.filter(r => r.fit === f).length / reviews.length * 100) : 0,
  }));

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setFPhoto(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const submitReview = () => {
    if (!fRating) { setFErr("Please select a star rating."); return; }
    if (!fTitle.trim()) { setFErr("Please add a review title."); return; }
    if (!fBody.trim() || fBody.length < 30) { setFErr("Review must be at least 30 characters."); return; }
    if (!fSize) { setFErr("Please select the size you purchased."); return; }
    if (!fFit)  { setFErr("Please select a fit rating."); return; }
    if (!fName.trim()) { setFErr("Please enter your name."); return; }
    setFErr("");
    const newReview: Review = {
      id:        `u-${Date.now()}`,
      productId,
      author:    fName.trim(),
      city:      fCity.trim() || "India",
      rating:    fRating,
      title:     fTitle.trim(),
      body:      fBody.trim(),
      size:      fSize,
      fit:       fFit as Review["fit"],
      verified:  false,
      date:      new Date().toISOString().slice(0, 10),
      helpful:   0,
      photoUrl:  fPhoto,
    };
    const updated = saveReview(newReview);
    setReviews(updated.filter(r => r.productId === productId));
    setSubmitted(true);
    setShowForm(false);
  };

  const toggleExpand = (id: string) => setExpanded(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const voteHelpful = (id: string) => {
    if (helpfulVoted.has(id)) return;
    setHelpful(prev => new Set(prev).add(id));
    setReviews(prev => prev.map(r => r.id === id ? { ...r, helpful: r.helpful + 1 } : r));
  };

  const lbl: React.CSSProperties = { fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#888", textTransform: "uppercase", display: "block", marginBottom: "6px" };
  const inp: React.CSSProperties = { width: "100%", padding: "10px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#111", background: "#f8f8f8", border: "1px solid rgba(0,0,0,0.12)", outline: "none" };

  return (
    <div className="mt-20 border-t pt-16" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px w-6" style={{ background: "#111" }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#888", textTransform: "uppercase" }}>Customer Reviews</span>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 700, color: "#111" }}>What Buyers Say</h2>
        </div>
        {!submitted ? (
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-5 py-3 border-2 transition-all duration-200"
            style={{ borderColor: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", color: "#111", textTransform: "uppercase" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#111"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#111"; }}>
            {showForm ? <><X size={14} /> Cancel</> : <><Star size={14} /> Write a Review</>}
          </button>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2" style={{ background: "#f0fff4", border: "1px solid #b2f2cc" }}>
            <CheckCircle2 size={14} style={{ color: "#22aa44" }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#22aa44", fontWeight: 600 }}>Review submitted!</span>
          </div>
        )}
      </div>

      {/* Summary grid */}
      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {/* Overall score */}
        <div className="flex flex-col items-center justify-center p-6 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "60px", fontWeight: 700, color: "#111", lineHeight: 1 }}>{stats.avg}</div>
          <div className="flex gap-0.5 my-2">
            {[1,2,3,4,5].map(s => <Star key={s} size={16} fill={stats.avg >= s ? "#111" : "transparent"} stroke={stats.avg >= s ? "#111" : "#ccc"} />)}
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#888" }}>{stats.count} reviews</div>
        </div>

        {/* Star distribution */}
        <div className="p-6 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "12px" }}>Rating Breakdown</div>
          {[5,4,3,2,1].map(star => {
            const count = stats.dist[star - 1];
            const pct   = stats.count ? Math.round(count / stats.count * 100) : 0;
            return (
              <button key={star} onClick={() => setFilterStar(filterStar === star ? null : star)}
                className="flex items-center gap-2 w-full mb-2 group">
                <div className="flex gap-0.5 flex-shrink-0">
                  {[1,2,3,4,5].map(s => <Star key={s} size={10} fill={s <= star ? "#111" : "transparent"} stroke={s <= star ? "#111" : "#ccc"} />)}
                </div>
                <div className="flex-1 h-2 overflow-hidden" style={{ background: "#ebebeb" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: filterStar === star ? "#111" : "#888", transition: "width 0.4s" }} />
                </div>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#888", width: "28px", textAlign: "right" }}>{pct}%</span>
              </button>
            );
          })}
        </div>

        {/* Fit distribution */}
        <div className="p-6 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.08)" }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "12px" }}>Fit Rating</div>
          {fitDist.map(f => (
            <button key={f.key} onClick={() => setFilterFit(filterFit === f.key ? null : f.key)}
              className="flex items-center justify-between w-full mb-3 pb-3 border-b last:border-b-0 last:mb-0 last:pb-0"
              style={{ borderColor: "rgba(0,0,0,0.05)" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: filterFit === f.key ? "#111" : "#666", fontWeight: filterFit === f.key ? 700 : 400 }}>{f.label}</span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, color: "#111" }}>{f.pct}%</span>
            </button>
          ))}
          <div className="mt-4 h-2 relative overflow-hidden" style={{ background: "#f0f0f0" }}>
            <div style={{ position: "absolute", left: 0, width: `${fitDist[0].pct}%`, height: "100%", background: "#cc2222" }} />
            <div style={{ position: "absolute", left: `${fitDist[0].pct}%`, width: `${fitDist[1].pct}%`, height: "100%", background: "#22aa44" }} />
            <div style={{ position: "absolute", left: `${fitDist[0].pct + fitDist[1].pct}%`, width: `${fitDist[2].pct}%`, height: "100%", background: "#f59e0b" }} />
          </div>
          <div className="flex justify-between mt-1">
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#cc2222" }}>Small</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#22aa44" }}>True</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#f59e0b" }}>Large</span>
          </div>
        </div>
      </div>

      {/* Write review form */}
      {showForm && (
        <div className="mb-10 p-6 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.1)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", fontWeight: 600, color: "#111", marginBottom: "20px" }}>
            Review {productName}
          </h3>
          <div className="space-y-5">
            <div>
              <label style={lbl}>Your Rating *</label>
              <StarRow rating={fRating} interactive onRate={setFRating} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={lbl}>Your Name *</label>
                <input type="text" placeholder="Arjun M." value={fName} onChange={e => setFName(e.target.value)}
                  style={inp} onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
              </div>
              <div>
                <label style={lbl}>City</label>
                <input type="text" placeholder="Mumbai" value={fCity} onChange={e => setFCity(e.target.value)}
                  style={inp} onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
              </div>
            </div>
            <div>
              <label style={lbl}>Review Title *</label>
              <input type="text" placeholder="Summarise your experience" value={fTitle} onChange={e => setFTitle(e.target.value)}
                style={inp} onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
            </div>
            <div>
              <label style={lbl}>Detailed Review * (min 30 chars)</label>
              <textarea rows={4} placeholder="Tell buyers what you loved, what could be better, and how it fits..." value={fBody}
                onChange={e => setFBody(e.target.value)} style={{ ...inp, resize: "vertical", lineHeight: 1.6 }}
                onFocus={e => (e.currentTarget.style.borderColor = "#111")} onBlur={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)")} />
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: fBody.length < 30 ? "#cc2222" : "#888", marginTop: "4px", textAlign: "right" }}>
                {fBody.length}/30 min
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={lbl}>Size Purchased *</label>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map(s => (
                    <button key={s} onClick={() => setFSize(s)}
                      className="w-10 h-10 border transition-all"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, background: fSize === s ? "#111" : "#fff", color: fSize === s ? "#fff" : "#888", borderColor: fSize === s ? "#111" : "rgba(0,0,0,0.15)" }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={lbl}>How Did It Fit? *</label>
                <div className="flex flex-col gap-2">
                  {(["runs small","true to size","runs large"] as Review["fit"][]).map(f => (
                    <button key={f} onClick={() => setFFit(f)}
                      className="px-3 py-2 border text-left transition-all"
                      style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, background: fFit === f ? "#111" : "#fff", color: fFit === f ? "#fff" : "#888", borderColor: fFit === f ? "#111" : "rgba(0,0,0,0.15)" }}>
                      {FIT_LABELS[f]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {/* Photo upload */}
            <div>
              <label style={lbl}>Add Photo (optional)</label>
              <label className="flex items-center gap-3 cursor-pointer p-3 border border-dashed transition-colors"
                style={{ borderColor: "rgba(0,0,0,0.2)" }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "#111")} onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(0,0,0,0.2)")}>
                <Camera size={18} style={{ color: "#888" }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888" }}>Click to upload a photo</span>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </label>
              {fPhoto && (
                <div className="mt-2 relative inline-block">
                  <img src={fPhoto} alt="preview" style={{ width: 80, height: 80, objectFit: "cover", border: "1px solid rgba(0,0,0,0.1)" }} />
                  <button onClick={() => setFPhoto(undefined)} className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center"
                    style={{ background: "#cc2222", borderRadius: "50%" }}>
                    <X size={10} style={{ color: "#fff" }} />
                  </button>
                </div>
              )}
            </div>
            {fErr && (
              <div className="flex items-center gap-2 p-3" style={{ background: "#fff5f5", border: "1px solid #ffcccc" }}>
                <AlertCircle size={14} style={{ color: "#cc2222" }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#cc2222" }}>{fErr}</span>
              </div>
            )}
            <button onClick={submitReview}
              className="w-full py-4 transition-all duration-200"
              style={{ background: "#111", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 700, letterSpacing: "0.12em", color: "#fff", textTransform: "uppercase" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#333")} onMouseLeave={e => (e.currentTarget.style.background = "#111")}>
              Submit Review
            </button>
          </div>
        </div>
      )}

      {/* Filters & sort */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex flex-wrap gap-2">
          {(filterStar || filterFit) && (
            <button onClick={() => { setFilterStar(null); setFilterFit(null); }}
              className="flex items-center gap-1 px-3 py-1.5 border"
              style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#cc2222", borderColor: "#cc2222" }}>
              <X size={11} /> Clear filters
            </button>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#888" }}>Sort:</span>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
            style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#555", background: "#fff", border: "1px solid rgba(0,0,0,0.15)", padding: "5px 10px", outline: "none" }}>
            <option value="helpful">Most Helpful</option>
            <option value="recent">Most Recent</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="rating_asc">Lowest Rated</option>
          </select>
        </div>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#aaa" }}>{filtered.length} review{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Review cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#888" }}>No reviews match your filter. <button onClick={() => { setFilterStar(null); setFilterFit(null); }} style={{ color: "#111", fontWeight: 700, textDecoration: "underline" }}>Clear filters</button></p>
          </div>
        ) : filtered.map(review => {
          const isLong    = review.body.length > 200;
          const isExpanded = expanded.has(review.id);
          const voted     = helpfulVoted.has(review.id);
          const dateStr   = new Date(review.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
          return (
            <div key={review.id} className="p-5 border" style={{ background: "#fafafa", borderColor: "rgba(0,0,0,0.07)" }}>
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center"
                  style={{ background: "#111", fontFamily: "'Playfair Display', serif", fontSize: "16px", fontWeight: 700, color: "#fff" }}>
                  {review.author[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1">
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: "#111" }}>{review.author}</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "#aaa" }}>· {review.city}</span>
                    {review.verified && (
                      <span className="flex items-center gap-1 px-2 py-0.5"
                        style={{ background: "#f0fff4", border: "1px solid #b2f2cc", fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 700, color: "#22aa44" }}>
                        <CheckCircle2 size={9} /> Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mb-2">
                    <StarRow rating={review.rating} />
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaa" }}>{dateStr}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="px-2 py-0.5 border" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, color: "#666", borderColor: "rgba(0,0,0,0.12)" }}>Size: {review.size}</span>
                    <span className="px-2 py-0.5 border" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 600, color: "#666", borderColor: "rgba(0,0,0,0.12)" }}>{FIT_LABELS[review.fit]}</span>
                  </div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", fontWeight: 600, color: "#111", marginBottom: "6px" }}>{review.title}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: "#555", lineHeight: 1.75 }}>
                    {isLong && !isExpanded ? `${review.body.slice(0, 200)}…` : review.body}
                    {isLong && (
                      <button onClick={() => toggleExpand(review.id)}
                        className="ml-2 inline-flex items-center gap-1"
                        style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#111", textDecoration: "underline" }}>
                        {isExpanded ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> Read more</>}
                      </button>
                    )}
                  </div>
                  {review.photoUrl && (
                    <div className="mt-3">
                      <img src={review.photoUrl} alt="Customer photo" style={{ width: 80, height: 100, objectFit: "cover", border: "1px solid rgba(0,0,0,0.1)" }} />
                    </div>
                  )}
                  <button onClick={() => voteHelpful(review.id)} disabled={voted}
                    className="mt-3 flex items-center gap-2 transition-all"
                    style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: voted ? "#22aa44" : "#888", cursor: voted ? "default" : "pointer" }}>
                    <ThumbsUp size={13} fill={voted ? "#22aa44" : "transparent"} stroke={voted ? "#22aa44" : "#888"} />
                    {voted ? "Marked helpful" : `Helpful (${review.helpful})`}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
