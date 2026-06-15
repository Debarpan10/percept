import { useState, useRef, useCallback, useEffect } from "react";
import { ZoomIn, X, Move } from "lucide-react";

type ImageZoomProps = {
  src: string;
  alt: string;
};

export function ImageZoom({ src, alt }: ImageZoomProps) {
  const [lightbox, setLightbox]   = useState(false);
  const [zoomed,   setZoomed]     = useState(false);
  const [origin,   setOrigin]     = useState({ x: 50, y: 50 });   // transform-origin %
  const [pan,      setPan]        = useState({ x: 0, y: 0 });     // translate px when zoomed
  const [dragging, setDragging]   = useState(false);
  const dragStart                 = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);
  const containerRef              = useRef<HTMLDivElement>(null);
  const imgRef                    = useRef<HTMLImageElement>(null);

  // Close on Escape key
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setLightbox(false); setZoomed(false); setPan({ x: 0, y: 0 }); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  // Reset pan when zoom is toggled off
  useEffect(() => { if (!zoomed) setPan({ x: 0, y: 0 }); }, [zoomed]);

  // ── Click to zoom — set transform-origin to click point ──
  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (zoomed) {
      setZoomed(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width)  * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    setOrigin({ x, y });
    setZoomed(true);
  }, [zoomed]);

  // ── Mouse move hover preview (magnifying glass feel) — only when not zoomed ──
  const handleHoverMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomed || dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width)  * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    setOrigin({ x, y });
  }, [zoomed, dragging]);

  // ── Drag to pan when zoomed ──
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!zoomed) return;
    e.preventDefault();
    setDragging(true);
    dragStart.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
  }, [zoomed, pan]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      if (!dragStart.current) return;
      setPan({ x: dragStart.current.px + (e.clientX - dragStart.current.mx), y: dragStart.current.py + (e.clientY - dragStart.current.my) });
    };
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [dragging]);

  // ── Touch pan when zoomed ──
  const touchStart = useRef<{ tx: number; ty: number; px: number; py: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!zoomed) return;
    touchStart.current = { tx: e.touches[0].clientX, ty: e.touches[0].clientY, px: pan.x, py: pan.y };
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!zoomed || !touchStart.current) return;
    e.preventDefault();
    setPan({ x: touchStart.current.px + (e.touches[0].clientX - touchStart.current.tx), y: touchStart.current.py + (e.touches[0].clientY - touchStart.current.ty) });
  };

  const openLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomed(false);
    setPan({ x: 0, y: 0 });
    setOrigin({ x: 50, y: 50 });
    setLightbox(true);
  };

  const closeLightbox = () => { setLightbox(false); setZoomed(false); setPan({ x: 0, y: 0 }); };

  return (
    <>
      {/* ── Zoom button badge on viewer ── */}
      <button
        onClick={openLightbox}
        className="flex items-center gap-1.5 px-2.5 py-1.5 transition-opacity hover:opacity-70"
        style={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(0,0,0,0.12)", backdropFilter: "blur(4px)", marginTop: "8px", alignSelf: "flex-start" }}
        aria-label="Zoom product image"
      >
        <ZoomIn size={12} style={{ color: "#111" }} />
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 800, letterSpacing: "0.12em", color: "#111", textTransform: "uppercase" }}>
          Zoom Image
        </span>
      </button>

      {/* ── Lightbox ── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[400] flex items-center justify-center select-none"
          style={{ background: "rgba(0,0,0,0.94)", backdropFilter: "blur(14px)" }}
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            className="absolute top-4 right-4 z-[401] w-10 h-10 flex items-center justify-center transition-opacity hover:opacity-70"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "50%", color: "#fff" }}
            onClick={closeLightbox}
            aria-label="Close zoom"
          >
            <X size={18} />
          </button>

          {/* Instruction badge */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[401] flex items-center gap-2 px-4 py-2"
            style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", pointerEvents: "none" }}>
            <ZoomIn size={13} style={{ color: "#fff" }} />
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, color: "rgba(255,255,255,0.85)", letterSpacing: "0.04em" }}>
              {zoomed ? "Click to zoom out · Drag to pan" : "Click anywhere on image to zoom in"}
            </span>
          </div>

          {/* Image container */}
          <div
            ref={containerRef}
            className="relative flex items-center justify-center"
            style={{
              width: "min(90vw, 700px)",
              height: "min(88vh, 700px)",
              cursor: zoomed ? (dragging ? "grabbing" : "grab") : "zoom-in",
              overflow: "hidden",
            }}
            onClick={handleClick}
            onMouseMove={handleHoverMove}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
          >
            <img
              ref={imgRef}
              src={src}
              alt={alt}
              draggable={false}
              style={{
                maxWidth:  "100%",
                maxHeight: "100%",
                objectFit: "contain",
                display:   "block",
                transformOrigin: `${origin.x}% ${origin.y}%`,
                transform: zoomed
                  ? `scale(2.8) translate(${pan.x / 2.8}px, ${pan.y / 2.8}px)`
                  : "scale(1)",
                transition: dragging ? "none" : zoomed ? "transform 0.25s cubic-bezier(0.25,0.46,0.45,0.94)" : "transform 0.3s ease",
                userSelect: "none",
                WebkitUserSelect: "none",
                pointerEvents: "none",
              }}
            />
          </div>

          {/* Zoom level indicator */}
          {zoomed && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5"
              style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", pointerEvents: "none" }}>
              <Move size={12} style={{ color: "rgba(255,255,255,0.7)" }} />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.7)", fontWeight: 600 }}>
                2.8× · Drag to pan
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
