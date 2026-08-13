import jsmediatags from "jsmediatags/dist/jsmediatags.min.js";

// import.meta.glob only works for files inside src/ — Vite doesn't scan public/.
// eager + query "?url" gives us { "/src/assets/audio/foo.mp3": "/assets/foo-abc123.mp3" }
const audioFiles = import.meta.glob("/src/assets/audio/*.{mp3,wav,ogg,m4a,flac}", {
  eager: true,
  query: "?url",
  import: "default",
});

const PALETTE = ["#6a3fa0", "#e08a3c", "#4fa5c9", "#c94f7c", "#3f7fa0", "#8a4fc9", "#c9527f", "#2f5216", "#8a5a2f", "#5a5a5a"];

function colorFor(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % PALETTE.length;
  return PALETTE[h];
}

function readTags(blob) {
  return new Promise((resolve) => {
    jsmediatags.read(blob, {
      onSuccess: ({ tags }) => resolve(tags),
      onError: () => resolve(null),
    });
  });
}

function readDuration(url) {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.addEventListener("loadedmetadata", () => resolve(audio.duration || 0));
    audio.addEventListener("error", () => resolve(0));
    audio.src = url;
  });
}

function tagPicture(tags) {
  const pic = tags?.picture;
  if (!pic) return null;
  const bytes = new Uint8Array(pic.data);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `data:${pic.format};base64,${btoa(binary)}`;
}

// Reads every file once and returns a ready-to-use songs[] array.
export async function loadLibrary() {
  const entries = Object.entries(audioFiles); // [path, url][]

  const songs = await Promise.all(
    entries.map(async ([path, url], index) => {
      const filename = path.split("/").pop().replace(/\.[^.]+$/, "");

      let blob = null;
      try {
        blob = await fetch(url).then((r) => r.blob());
      } catch {
        blob = null;
      }

      const [tags, duration] = await Promise.all([
        blob ? readTags(blob) : Promise.resolve(null),
        readDuration(url),
      ]);

      return {
        id: index + 1,
        title: tags?.title || filename,
        artist: tags?.artist || "Unknown Artist",
        album: tags?.album || "",
        duration: Math.round(duration),
        color: colorFor(filename),
        cover: tagPicture(tags), // data URL from embedded artwork, or null
        src: url,
      };
    })
  );

  return songs;
}