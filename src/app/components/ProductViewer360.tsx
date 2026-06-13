import { useState, useRef, useEffect, useCallback } from "react";
import { RotateCcw } from "lucide-react";

type ProductViewer360Props = {
  images: string[];
  productName: string;
  colorHex?: string;
};

export function ProductViewer360({ images, productName, colorHex }: ProductViewer360Props) {
  const FRAME_COUNT = Math.max(images.length, 1);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const lastX = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const frameIndex = Math.floor(((rotationDeg % 360) + 360) % 360 / (360 / FRAME_COUNT)) % FRAME_COUNT;
  const spinAngle = ((rotationDeg % 360) + 360) % 360;
  const frameProgress = (spinAngle % (360 / FRAME_COUNT)) / (360 / FRAME_COUNT);
  const scaleX = Math.abs(Math.cos(frameProgress * Math.PI));
  const SENSITIVITY = 1.4;

  const handleDrag = useCallback((dx: number) => {
    setRotationDeg(prev => prev - dx * SENSITIVITY);
  }, []);

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setHasInteracted(true);
    setShowHint(false);
    lastX.current = e.clientX;
  };

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: MouseEvent) => {
      if (lastX.current === null) return;
      handleDrag(e.clientX - lastX.current);
      lastX.current = e.clientX;
    };
    const onUp = () => { setIsDragging(false); lastX.current = null; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [isDragging, handleDrag]);

  const onTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setHasInteracted(true);
    setShowHint(false);
    lastX.current = e.touches[0].clientX;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (lastX.current === null) return;
    handleDrag(e.touches[0].clientX - lastX.current);
    lastX.current = e.touches[0].clientX;
  };
  const onTouchEnd = () => { setIsDragging(false); lastX.current = null; };

  // Gentle auto-rotate hint animation before first interaction
  useEffect(() => {
    if (hasInteracted) return;
    const id = setInterval(() => setRotationDeg(d => d + 1.2), 50);
    return () => clearInterval(id);
  }, [hasInteracted]);

  useEffect(() => {
    setRotationDeg(0);
    setHasInteracted(false);
    setShowHint(true);
  }, [images]);

  return (
    <div ref={containerRef} className="select-none w-full">
      {/* Angle dots */}
      <div className="flex justify-center gap-2 mb-3">
        {Array.from({ length: FRAME_COUNT }).map((_, i) => (
          <button key={i} onClick={() => { setRotationDeg(i * (360 / FRAME_COUNT)); setHasInteracted(true); setShowHint(false); }}
            style={{ width: i === frameIndex ? "22px" : "6px", height: "4px", borderRadius: "2px", background: i === frameIndex ? "#111111" : "rgba(0,0,0,0.15)", transition: "all 0.2s" }} />
        ))}
      </div>

      {/* Viewer */}
      <div className="relative overflow-hidden"
        style={{ background: "#f5f5f5", aspectRatio: "4/5", cursor: isDragging ? "grabbing" : "grab", userSelect: "none", WebkitUserSelect: "none" }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}>

        {images.map((src, i) => {
          const isActive = i === frameIndex;
          return (
            <div key={`${src}-${i}`} className="absolute inset-0 w-full h-full"
              style={{ opacity: isActive ? 1 : 0, transform: isActive ? `perspective(1200px) scaleX(${Math.max(scaleX, 0.06)})` : "none", transformOrigin: "center center", transition: isDragging ? "none" : "opacity 0.05s", pointerEvents: "none" }}>
              <img src={src} alt={`${productName} — angle ${i + 1}`} draggable={false}
                className="w-full h-full object-cover object-center" style={{ pointerEvents: "none" }} />
              {colorHex && colorHex !== "#ffffff" && colorHex !== "#f5f0e8" && colorHex !== "#f0e8d0" && (
                <div className="absolute inset-0" style={{ background: colorHex, mixBlendMode: "color", opacity: 0.55, pointerEvents: "none" }} />
              )}
            </div>
          );
        })}

        {/* 360° badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5"
          style={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(0,0,0,0.1)", backdropFilter: "blur(6px)" }}>
          <RotateCcw size={11} style={{ color: "#111111" }} />
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "9px", fontWeight: 800, letterSpacing: "0.12em", color: "#111111", textTransform: "uppercase" }}>
            360° View
          </span>
        </div>

        {/* Drag hint — visible until first interaction, clearly labelled */}
        {showHint && (
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-12 pointer-events-none">
            <div className="flex items-center gap-2 px-4 py-2"
              style={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(0,0,0,0.12)", animation: "hintBounce 1.5s ease-in-out infinite alternate" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#111111", letterSpacing: "0.06em" }}>
                ← Drag to rotate →
              </span>
            </div>
          </div>
        )}

        {/* Animated arrows hint */}
        {showHint && (
          <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none" style={{ animation: "hintPulse 1.4s ease-in-out infinite alternate" }}>
            {["‹", "›"].map((arrow, i) => (
              <div key={i} className="w-9 h-9 flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.88)", border: "1px solid rgba(0,0,0,0.1)", fontSize: "20px", color: "#333333", lineHeight: 1 }}>
                {arrow}
              </div>
            ))}
          </div>
        )}

        {/* Degree indicator */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2 py-1"
          style={{ background: "rgba(255,255,255,0.88)", border: "1px solid rgba(0,0,0,0.08)" }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", fontWeight: 600, color: "#555555" }}>
            {Math.round(spinAngle)}°
          </span>
        </div>
      </div>

      {/* Bottom label */}
      <div className="flex items-center justify-center gap-4 mt-2.5">
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: "#aaaaaa" }}>
          View {frameIndex + 1} of {FRAME_COUNT} · Drag to rotate
        </span>
        <button onClick={() => { setRotationDeg(0); setHasInteracted(false); setShowHint(true); }} className="flex items-center gap-1 hover:opacity-70 transition-opacity">
          <RotateCcw size={11} style={{ color: "#888888" }} />
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: "#888888" }}>Reset</span>
        </button>
      </div>

      <style>{`
        @keyframes hintPulse { from { opacity: 0.35; } to { opacity: 0.85; } }
        @keyframes hintBounce { from { transform: translateY(0); } to { transform: translateY(-6px); } }
      `}</style>
    </div>
  );
}
