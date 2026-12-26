import { titleKey } from "./matchSong";

const artistsOf = (song) => song.artist.split(/\s*(?:,|&|\bfeat\.?|\bft\.?)\s*/i).filter(Boolean);

// The artist this listener is into most: every song owned counts once,
// songs played recently count double and liked songs count triple.
export function favouriteArtist(songs, recent, liked) {
  const score = new Map();
  const add = (list, weight) => {
    for (const song of list) {
      if (song.source === "audius") continue; // uploader names rarely match iTunes artists
      for (const name of artistsOf(song)) score.set(name, (score.get(name) ?? 0) + weight);
    }
  };
  add(songs, 1);
  add(recent, 2);
  add(liked, 3);
  score.delete("Unknown Artist");
  return [...score].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function withoutOwned(suggestions, owned) {
  const have = new Set(owned.map((s) => titleKey(s.title)));
  return suggestions.filter((s) => !have.has(titleKey(s.title)));
}
