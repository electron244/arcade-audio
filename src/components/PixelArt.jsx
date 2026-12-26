import "./PixelArt.css";

// Deterministic little pixel-block "cover art" generated from a color + title,
// standing in for real album art without depending on image libraries.
export default function PixelArt({ color = "#3d6b1a", size = 64, seed = 0 }) {
  const blocks = [];
  const grid = 6;
  let n = typeof seed === "number" ? seed : hashString(String(seed));
  for (let i = 0; i < grid * grid; i++) {
    n = (n * 9301 + 49297) % 233280;
    const bright = (n / 233280) > 0.55;
    blocks.push(bright);
  }
  return (
    <div
      className="pixel-art"
      style={{ width: size, height: typeof size === "number" ? size : undefined, background: color }}
      aria-hidden="true"
    >
      <div className="pixel-art-grid" style={{ gridTemplateColumns: `repeat(${grid}, 1fr)` }}>
        {blocks.map((bright, i) => (
          <div key={i} className={bright ? "cell bright" : "cell"} />
        ))}
      </div>
    </div>
  );
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) % 100000;
  }
  return h || 1;
}
