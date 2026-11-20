export default function RunningCat() {
  return (
    <>
      <style>{`
        @keyframes cat-frames {
          to { background-position: -768px 0; }
        }
        @keyframes cat-pingpong {
          0%   { transform: translateX(0); }
          50%  { transform: translateX(calc(100vw - 96px)); }
          100% { transform: translateX(0); }
        }
        @keyframes cat-face {
          0%, 49.99% { background-image: url('../../public/cat-run-right.png'); }
          50%, 100%  { background-image: url('../../public/cat-run-left.png'); }
        }
      `}</style>

      {/* outer: goes right, then back left */}
      <div
        className="absolute bottom-6 left-0"
        style={{ animation: "cat-pingpong 12s linear infinite" }}
      >
        {/* inner: steps through frames and swaps image at the turn */}
        <div
          style={{
            width: 96,
            height: 96,
            backgroundSize: "768px 96px",
            imageRendering: "pixelated",
            animation:
              "cat-frames 0.7s steps(8) infinite, cat-face 12s linear infinite",
          }}
        />
      </div>
    </>
  );
}