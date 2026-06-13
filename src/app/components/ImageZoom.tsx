import { useState, useRef, useCallback } from "react";
import { ZoomIn, X } from "lucide-react";

type ImageZoomProps = {
  src: string;
  alt: string;
};

export function ImageZoom({ src, alt }: ImageZoomProps) {
  const [lightbox, setLightbox] = useState(false);
  const [zoomPos, setZoomPos]   = useState({ x: 50, y: 50 });
  const [zoomed, setZoomed]     = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const calcPos = useCallback((e: React.MouseEvent<HTMLImageElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width)  * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;
    setZoomPos({ x, y });
  }, []);

  return (
    <>
      {/* Zoom trigger button overlaid on the product viewer */}
      <button
        onClick={() => setLightbox(true)}
        className="absolute bottom-14 left-3 flex items-center gap-1.5 px-2.5 py-1.5 z-10 transition-opacity hover:opacity-80"
        style={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(0,0,0,0.1)", backdropFilter: "blur(4px)" }}
        aria-label="Zoom image"
      >
        <ZoomIn size={11} style={{ color: "#111" }} />
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, letterSpacing: "0.12em", color: "#111", textTransform: "uppercase" }}>
          Zoom
        </span>
      </button>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(12px)" }}
          onClick={() => { setLightbox(false); setZoomed(false); }}
        >
          {/* Close */}
          <button
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center transition-opacity hover:opacity-60"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "50%", color: "#fff", zIndex: 201 }}
            onClick={() => { setLightbox(false); setZoomed(false); }}
          >
            <X size={18} />
          </button>

          <div
            className="relative overflow-hidden"
            style={{
              maxWidth: "min(90vw, 680px)",
              maxHeight: "85vh",
              cursor: zoomed ? "zoom-out" : "zoom-in",
            }}
            onClick={e => { e.stopPropagation(); setZoomed(!zoomed); }}
            onMouseMove={e => { if (zoomed) calcPos(e); }}
          >
            <img
              ref={imgRef}
              src={src}
              alt={alt}
              draggable={false}
              style={{
                display: "block",
                maxWidth: "100%",
                maxHeight: "85vh",
                objectFit: "contain",
                transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                transform: zoomed ? "scale(2.5)" : "scale(1)",
                transition: zoomed ? "transform 0.05s linear" : "transform 0.3s ease",
                userSelect: "none",
                WebkitUserSelect: "none",
              }}
            />

            {!zoomed && (
              <div
                className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2"
                style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)", pointerEvents: "none" }}
              >
                <ZoomIn size={14} style={{ color: "#fff" }} />
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, color: "#fff", letterSpacing: "0.06em" }}>
                  Click to zoom · Move mouse to pan
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
