export const countLabel = (n) => `${n} ${n === 1 ? "Track" : "Tracks"}`;

// "57 Tracks · 3 full, 54 previews"
export function songSummary(songs) {
  const previews = songs.filter((s) => s.preview).length;
  if (!previews) return countLabel(songs.length);
  if (previews === songs.length) return `${countLabel(previews)} · 30-second previews`;
  return `${countLabel(songs.length)} · ${songs.length - previews} full, ${previews} ${previews === 1 ? "preview" : "previews"}`;
}
