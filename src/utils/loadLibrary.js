import jsmediatags from "jsmediatags/dist/jsmediatags.min.js";
import { colorFor } from "./color";

// import.meta.glob only works for files inside src/ — Vite doesn't scan public/.
// eager + query "?url" gives us { "/src/assets/audio/foo.mp3": "/assets/foo-abc123.mp3" }
const audioFiles = import.meta.glob("/src/assets/audio/*.{mp3,wav,ogg,m4a,flac}", {
  eager: true,
  query: "?url",
  import: "default",
});

const NO_TAG_BYTES = 512 * 1024; // how much to read when there is no ID3 header
const MAX_TAG_BYTES = 6 * 1024 * 1024;

// The full list, available immediately. Names come from "Artist - Title.mp3";
// cover art, exact tags and durations are filled in afterwards by hydrateLibrary().
export const localSongs = Object.entries(audioFiles).map(([path, url]) => {
  const filename = path.split("/").pop().replace(/\.[^.]+$/, "");
  const dash = filename.indexOf(" - ");
  return {
    id: `local:${filename}`,
    source: "local",
    title: dash > 0 ? filename.slice(dash + 3) : filename,
    artist: dash > 0 ? filename.slice(0, dash) : "Unknown Artist",
    album: "",
    duration: 0,
    color: colorFor(filename),
    cover: null,
    src: url,
  };
});

// Reads only the start of the file (where the tags and cover live) and then
// drops the connection, instead of downloading every song in full.
async function readFileStart(url) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  let needed = null;

  while (needed === null || total < needed) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.length;
    if (needed === null && total >= 10) {
      const head = new Uint8Array(await new Blob(chunks).slice(0, 10).arrayBuffer());
      const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
      const size = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9];
      needed = isId3 ? Math.min(size + 20, MAX_TAG_BYTES) : NO_TAG_BYTES;
    }
  }
  reader.cancel().catch(() => {});
  return new Blob(chunks);
}

function readTags(blob) {
  return new Promise((resolve) => {
    try {
      jsmediatags.read(blob, {
        onSuccess: ({ tags }) => resolve(tags),
        onError: () => resolve(null),
      });
    } catch {
      resolve(null);
    }
  });
}

function readDuration(url) {
  return new Promise((resolve) => {
    const audio = new Audio();
    const finish = (value) => {
      clearTimeout(timer);
      audio.removeAttribute("src");
      audio.load();
      resolve(value);
    };
    const timer = setTimeout(() => finish(0), 15000);
    audio.preload = "metadata";
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0);
    audio.onerror = () => finish(0);
    audio.src = url;
  });
}

function coverUrl(tags) {
  const pic = tags?.picture;
  if (!pic?.data?.length) return null;
  const type = pic.format?.includes("/") ? pic.format : "image/jpeg";
  return URL.createObjectURL(new Blob([new Uint8Array(pic.data)], { type }));
}

async function readDetails(song) {
  const [tags, duration] = await Promise.all([
    readFileStart(song.src).then(readTags).catch(() => null),
    readDuration(song.src),
  ]);
  return {
    title: tags?.title?.trim() || song.title,
    // ID3 joins several artists with "/" — show them the way people write them.
    artist: tags?.artist?.trim().replace(/\/(?!DC\b)/g, ", ") || song.artist,
    album: tags?.album?.trim() || "",
    duration,
    cover: coverUrl(tags),
  };
}

let hydration = null;

// Fills in details a few songs at a time so playback is never starved of connections.
export function hydrateLibrary(onDetails) {
  hydration ??= new Map();
  let cancelled = false;
  const pending = [...localSongs];

  async function worker() {
    while (pending.length && !cancelled) {
      const song = pending.shift();
      if (!hydration.has(song.id)) hydration.set(song.id, readDetails(song));
      const details = await hydration.get(song.id);
      if (!cancelled) onDetails(song.id, details);
    }
  }
  for (let i = 0; i < 3; i++) worker();

  return () => {
    cancelled = true;
  };
}
