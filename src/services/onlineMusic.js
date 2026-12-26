// Online songs from two free catalogues that need no account or key:
//   Audius  — full-length songs from independent artists
//   iTunes  — official 30-second previews of mainstream songs (incl. Bollywood)
import { colorFor } from "../utils/color";
import { isSameSong, titleKey } from "../utils/matchSong";

const AUDIUS = "https://api.audius.co/v1";
const APP = "app_name=arcade-audio";
const ITUNES = "https://itunes.apple.com/search";
const ITUNES_COUNTRY = "IN";

const cache = new Map();

function getJson(url) {
  if (!cache.has(url)) {
    const request = fetch(url, { signal: AbortSignal.timeout(12000) }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    });
    request.catch(() => cache.delete(url)); // let a failed request be retried
    cache.set(url, request);
  }
  return cache.get(url);
}

function fromAudius(t) {
  return {
    id: `audius:${t.id}`,
    source: "audius",
    title: t.title.trim(),
    artist: t.user?.name?.trim() || "Unknown Artist",
    album: "",
    duration: t.duration,
    color: colorFor(t.id),
    cover: t.artwork?.["150x150"] ?? null,
    coverLarge: t.artwork?.["480x480"] ?? null,
    src: `${AUDIUS}/tracks/${t.id}/stream?${APP}`,
    link: t.permalink ? `https://audius.co${t.permalink}` : null,
  };
}

// Skip paid/removed tracks, jingles, hour-long DJ sets and re-uploaded MP3 rips.
function isPlayable(t) {
  return (
    t?.title &&
    !t.is_delete &&
    !t.is_stream_gated &&
    t.is_streamable !== false &&
    t.duration >= 45 &&
    t.duration <= 900 &&
    !/\b\d{3}\s*k(bps)?\b|\.?mp3\b/i.test(t.title)
  );
}

function audiusList(json) {
  const seen = new Set();
  return (json.data ?? []).filter((t) => isPlayable(t) && !seen.has(t.id) && seen.add(t.id)).map(fromAudius);
}

function fromItunes(r) {
  return {
    id: `itunes:${r.trackId}`,
    source: "itunes",
    preview: true,
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName ?? "",
    duration: 30,
    color: colorFor(String(r.trackId)),
    cover: r.artworkUrl100?.replace("100x100", "200x200") ?? null,
    coverLarge: r.artworkUrl100?.replace("100x100", "600x600") ?? null,
    src: r.previewUrl,
    link: r.trackViewUrl ?? null,
  };
}

export async function searchFullSongs(query, limit = 12) {
  const url = `${AUDIUS}/tracks/search?query=${encodeURIComponent(query)}&limit=${limit * 2}&${APP}`;
  return audiusList(await getJson(url)).slice(0, limit);
}

export async function trendingSongs(genre, limit = 24) {
  const g = genre ? `&genre=${encodeURIComponent(genre)}` : "";
  const url = `${AUDIUS}/tracks/trending?time=${genre ? "month" : "week"}${g}&limit=${limit * 2}&${APP}`;
  return audiusList(await getJson(url)).slice(0, limit);
}

export async function searchPreviews(query, limit = 12) {
  const url = `${ITUNES}?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit * 2}&country=${ITUNES_COUNTRY}`;
  const seen = new Set();
  return ((await getJson(url)).results ?? [])
    .filter((r) => {
      const key = titleKey(r.trackName ?? "");
      return r.previewUrl && key && !seen.has(key) && seen.add(key);
    })
    .map(fromItunes)
    .slice(0, limit);
}

// For a Spotify song without a working preview: the same recording on iTunes, or null.
export async function findPreview(song) {
  const query = `${titleKey(song.title) || song.title} ${song.artist.split(",")[0]}`;
  const url = `${ITUNES}?term=${encodeURIComponent(query)}&media=music&entity=song&limit=10&country=${ITUNES_COUNTRY}`;
  const match = ((await getJson(url)).results ?? []).find(
    (r) =>
      r.previewUrl &&
      isSameSong(
        { title: song.title, artist: song.artist, seconds: song.fullDuration },
        { title: r.trackName, artist: r.artistName, seconds: Math.round(r.trackTimeMillis / 1000) }
      )
  );
  return match?.previewUrl ?? null;
}

export function loadSource(source, limit = 24) {
  return source.type === "search" ? searchFullSongs(source.query, limit) : trendingSongs(source.genre, limit);
}
