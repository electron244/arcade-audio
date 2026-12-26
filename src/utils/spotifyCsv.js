// Reads the CSV files that Exportify makes from Spotify playlists.
import { colorFor } from "./color";

// Handles quoted cells, "" inside quotes, and commas or line breaks inside a cell.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (input[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

// Column names differ a little between Exportify versions.
const COLUMNS = {
  uri: /^(track|spotify) (uri|id)$/i,
  title: /^track name$/i,
  artist: /^artist name(\(s\)|s)?$/i,
  album: /^album name$/i,
  duration: /^(track )?duration \(ms\)$/i,
  cover: /^album image url$/i,
  preview: /^track preview url$/i,
};

// Spotify serves each cover in three sizes, picked by this part of the address.
const mediumCover = (url) => url.replace("ab67616d0000b273", "ab67616d00001e02");
const httpsOnly = (url) => (/^https:\/\//.test(url) ? url : null);

function toSong(row) {
  const trackId = row.uri.match(/^(?:spotify:track:)?([A-Za-z0-9]{22})$/)?.[1];
  const id = `spotify:${trackId ?? `${row.title}|${row.artist}`}`;
  const cover = httpsOnly(row.cover);
  return {
    id,
    source: "spotify",
    preview: true,
    title: row.title,
    artist: row.artist || "Unknown Artist",
    album: row.album,
    duration: 30,
    fullDuration: Math.round(Number(row.duration) / 1000) || 0,
    color: colorFor(id),
    cover: cover && mediumCover(cover),
    coverLarge: cover,
    src: httpsOnly(row.preview),
    link: trackId ? `https://open.spotify.com/track/${trackId}` : null,
  };
}

// "this_is_arijit_singh (1).csv" -> "This Is Arijit Singh"
export function playlistName(filename) {
  const words = filename
    .replace(/\.csv$/i, "")
    .replace(/\s*\(\d+\)$/, "")
    .replace(/_+/g, " ")
    .trim();
  return words.replace(/(^|\s)\p{Ll}/gu, (c) => c.toUpperCase()).slice(0, 40) || "Spotify playlist";
}

// Returns null when the file isn't a list of songs (saved_albums.csv, for example).
export function readPlaylist(filename, text) {
  const [header = [], ...rows] = parseCsv(text);
  const at = Object.fromEntries(
    Object.entries(COLUMNS).map(([key, pattern]) => [key, header.findIndex((h) => pattern.test(h.trim()))])
  );
  if (at.title < 0 || at.artist < 0) return null;

  const songs = new Map();
  let unavailable = 0;
  for (const cells of rows) {
    if (cells.every((c) => !c)) continue;
    const row = Object.fromEntries(Object.entries(at).map(([key, i]) => [key, cells[i]?.trim() ?? ""]));
    if (!row.title) {
      unavailable++; // removed from Spotify: the export only has an empty row left
      continue;
    }
    const song = toSong(row);
    if (!songs.has(song.id)) songs.set(song.id, song);
  }

  const name = playlistName(filename);
  const liked = /^liked( songs)?$/i.test(name);
  return { name: liked ? "Liked Songs" : name, liked, songs: [...songs.values()], unavailable };
}
