import { useState } from "react";
import PixelArt from "./PixelArt";

// Real cover art when there is any, otherwise the generated pixel blocks.
// `size` is a number of pixels, or "100%" to fill a square container.
export default function TrackArt({ song, size = 64 }) {
  const [failed, setFailed] = useState(null);
  const isLarge = typeof size !== "number" || size > 100;
  const cover = (isLarge && song?.coverLarge) || song?.cover;

  if (!cover || failed === cover) return <PixelArt color={song?.color} size={size} seed={song?.id ?? 0} />;
  return (
    <img
      className="track-art"
      src={cover}
      alt=""
      loading="lazy"
      draggable={false}
      style={{ width: size, height: typeof size === "number" ? size : undefined }}
      onError={() => setFailed(cover)}
    />
  );
}
