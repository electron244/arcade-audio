import PixelArt from "./PixelArt";

export default function TrackArt({ song, size = 64 }) {
  if (song?.cover) {
    return (
      <img
        src={song.cover}
        alt=""
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          objectFit: "cover",
          border: "3px solid var(--c-border)",
          boxShadow: "var(--shadow-sm)",
          flexShrink: 0,
        }}
      />
    );
  }
  return <PixelArt color={song?.color} size={size} seed={song?.id} />;
}