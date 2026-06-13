// Skeleton screen components for page-level loading states

const shimmer = `
  @keyframes shimmer {
    0%   { background-position: -800px 0; }
    100% { background-position: 800px 0; }
  }
`;

const shimmerStyle: React.CSSProperties = {
  background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 37%, #f0f0f0 63%)",
  backgroundSize: "800px 100%",
  animation: "shimmer 1.4s infinite linear",
};

function Bone({ w = "100%", h = 16, style = {} }: { w?: string | number; h?: number; style?: React.CSSProperties }) {
  return <div style={{ width: w, height: h, ...shimmerStyle, ...style }} />;
}

export function ProductDetailSkeleton() {
  return (
    <>
      <style>{shimmer}</style>
      <div style={{ paddingTop: 64, minHeight: "100vh", background: "#fff" }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Bone w={200} h={12} style={{ marginBottom: 32 }} />
        </div>
        <div className="max-w-7xl mx-auto px-6 pb-20">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left – image */}
            <Bone h={580} />
            {/* Right – info */}
            <div className="space-y-4 pt-4">
              <Bone w={80} h={10} />
              <Bone w="70%" h={40} />
              <Bone w="50%" h={14} />
              <Bone w={120} h={32} style={{ marginTop: 8 }} />
              <div style={{ height: 1, background: "#f0f0f0", margin: "16px 0" }} />
              <div className="flex gap-2">
                {[1,2,3,4].map(i => <Bone key={i} w={36} h={36} />)}
              </div>
              <div style={{ height: 1, background: "#f0f0f0", margin: "16px 0" }} />
              <div className="flex gap-2">
                {["XS","S","M","L","XL","XXL"].map(s => <Bone key={s} w={48} h={48} />)}
              </div>
              <div className="flex gap-3 mt-4">
                <Bone h={52} style={{ flex: 1 }} />
                <Bone h={52} style={{ flex: 1 }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function CatalogSkeleton() {
  return (
    <>
      <style>{shimmer}</style>
      <div style={{ paddingTop: 64, minHeight: "100vh", background: "#fff" }}>
        <div style={{ background: "#f9f9f9", borderBottom: "1px solid rgba(0,0,0,0.08)", padding: "48px 24px 48px" }}>
          <div className="max-w-7xl mx-auto">
            <Bone w={80}  h={10} style={{ marginBottom: 12 }} />
            <Bone w={240} h={48} />
          </div>
        </div>
        <div style={{ borderBottom: "1px solid rgba(0,0,0,0.08)", padding: "12px 24px" }}>
          <div className="max-w-7xl mx-auto flex gap-3">
            {[1,2,3].map(i => <Bone key={i} w={90} h={36} />)}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i}>
                <Bone h={320} style={{ marginBottom: 10 }} />
                <Bone w="60%" h={10} style={{ marginBottom: 6 }} />
                <Bone w="80%" h={16} style={{ marginBottom: 6 }} />
                <Bone w="40%" h={14} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function HomeSkeleton() {
  return (
    <>
      <style>{shimmer}</style>
      <div style={{ paddingTop: 64 }}>
        <Bone h="100vh" style={{ maxHeight: 700 }} />
        <div style={{ background: "#f9f9f9", borderTop: "1px solid rgba(0,0,0,0.08)", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
          <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Bone key={i} h={48} />)}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <Bone w={200} h={40} style={{ marginBottom: 32 }} />
          <div className="grid grid-cols-4 gap-5">
            {[1,2,3,4].map(i => <Bone key={i} h={320} />)}
          </div>
        </div>
      </div>
    </>
  );
}
