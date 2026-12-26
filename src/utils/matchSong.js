// "Yellow (Live)" and "Yellow" count as the same song when removing duplicates.
export function titleKey(title) {
  return title.toLowerCase().replace(/[([].*$/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const artistKeys = (artist) =>
  artist
    .toLowerCase()
    .split(/\s*[,&/]\s*/)
    .map((a) => a.replace(/[^\p{L}\p{N}]+/gu, ""))
    .filter(Boolean);

const plain = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

// The length check keeps covers, remixes and other versions of a song apart. Files are
// often a little longer or shorter than Spotify's copy, so when the full title and every
// artist are identical a bigger gap is fine.
export function isSameSong(a, b) {
  const key = titleKey(a.title);
  if (!key || key !== titleKey(b.title) || !a.seconds || !b.seconds) return false;
  const artistsA = new Set(artistKeys(a.artist));
  const artistsB = new Set(artistKeys(b.artist));
  const shared = [...artistsA].filter((name) => artistsB.has(name)).length;
  if (!shared) return false;
  const identical = shared === artistsA.size && shared === artistsB.size && plain(a.title) === plain(b.title);
  return Math.abs(a.seconds - b.seconds) <= (identical ? 12 : 5);
}

// Given a Spotify song, finds the same recording among the user's own files.
export function createLocalMatcher(localSongs) {
  const byTitle = new Map();
  for (const song of localSongs) {
    const key = titleKey(song.title);
    if (key) byTitle.set(key, [...(byTitle.get(key) ?? []), song]);
  }
  return (song) =>
    byTitle
      .get(titleKey(song.title))
      ?.find((local) =>
        isSameSong(
          { title: song.title, artist: song.artist, seconds: song.fullDuration },
          { title: local.title, artist: local.artist, seconds: local.duration }
        )
      ) ?? null;
}
