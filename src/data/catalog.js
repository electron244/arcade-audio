// Search categories and ready-made mixes. Each `source` is loaded live from Audius
// (see services/onlineMusic.js), so there is no placeholder song data in the app.

export const categories = [
  { id: "pop", name: "Pop", color: "var(--c-pink)", icon: "🎵", source: { type: "trending", genre: "Pop" } },
  { id: "synthwave", name: "Synthwave", color: "var(--c-slate)", icon: "🌆", dark: true, source: { type: "search", query: "synthwave" } },
  { id: "retro", name: "Retro-bit", color: "var(--c-green-deep)", icon: "🕹️", dark: true, source: { type: "search", query: "chiptune" } },
  { id: "hiphop", name: "Hip Hop", color: "var(--c-green-dark)", icon: "🎧", dark: true, source: { type: "trending", genre: "Hip-Hop/Rap" } },
  { id: "lofi", name: "Lo-Fi", color: "var(--c-stone)", icon: "☕", source: { type: "trending", genre: "Lo-Fi" } },
];

export const mixes = [
  { id: "cyberdrive", name: "Cyber Drive", icon: "◉", color: "#6a3fa0", tagline: "Synthwave mix", source: { type: "search", query: "synthwave" } },
  { id: "chillzone", name: "Chill Zone", icon: "♫", color: "#2f5216", tagline: "Lo-fi mix", source: { type: "trending", genre: "Lo-Fi" } },
  { id: "bossbattle", name: "Boss Battle", icon: "⚔", color: "#7a2020", tagline: "Metal mix", source: { type: "trending", genre: "Metal" } },
];

// Where a song's "open the original" link goes.
export const SOURCE_NAMES = { audius: "Audius", itunes: "Apple Music", spotify: "Spotify" };
