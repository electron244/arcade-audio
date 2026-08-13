// Mock data — swap for real API later. Album art uses solid pixel-block placeholders via color+icon.

export const categories = [
  { id: "pop", name: "Pop", color: "var(--c-pink)", icon: "🎵" },
  { id: "synthwave", name: "Synthwave", color: "var(--c-slate)", icon: "🌆" },
  { id: "retro", name: "Retro-bit", color: "var(--c-green-deep)", icon: "🕹️" },
  { id: "hiphop", name: "Hip Hop", color: "var(--c-green-dark)", icon: "🎧" },
  { id: "lofi", name: "Lo-Fi", color: "var(--c-stone)", icon: "☕" },
];

export const songs = [
  { id: 1, title: "Baarishein", artist: "Anuv Jain", album: "Bit Crusher LP", duration: 225, color: "#6a3fa0", src: "/audio/Anuv Jain - Baarishein.mp3" },
  { id: 2, title: "Yellow", artist: "Cold Play", album: "Bit Crusher LP", duration: 225, color: "#6a3fa0", src: "/audio/Coldplay - Yellow.mp3" },
  
];

export const playlists = [
  { id: "liked", name: "Liked Songs", trackCount: 248, isLiked: true, updated: "Updated today" },
  { id: "cyberdrive", name: "Cyber Drive", trackCount: 42, color: "#6a3fa0" },
  { id: "chillzone", name: "Chill Zone", trackCount: 108, color: "#2f5216" },
  { id: "bossbattle", name: "Boss Battle", trackCount: 15, color: "#7a2020" },
];

export const upNext = [songs[7], songs[8], songs[9]];

export const recommended = [
  { id: "neonnights", title: "Neon Nights", subtitle: "Cyber Crafters", color: "#3a2f5c" },
  { id: "analogdreams", title: "Analog Dreams", subtitle: "The Grid Runners", color: "#8a5a2f" },
  { id: "deepwoods", title: "Deep Woods Beats", subtitle: "Lumberjacks", color: "#3f6b2f" },
  { id: "stonedeep", title: "Stone Deep", subtitle: "Miner 49er", color: "#4a4a4a" },
];
