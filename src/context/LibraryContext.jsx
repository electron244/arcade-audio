import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { hydrateLibrary, localSongs } from "../utils/loadLibrary";
import { load, save } from "../utils/storage";
import { PALETTE } from "../utils/color";
import { createLocalMatcher } from "../utils/matchSong";

const LibraryContext = createContext(null);

// Songs from src/assets/audio are saved by id only, because their file URLs change on
// every build. Online songs are saved whole so they still play next time.
function toSaved(song) {
  return song.source === "local" ? { id: song.id, source: "local" } : (song.original ?? song);
}

const randomColor = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

function mergeSongs(first, second) {
  const ids = new Set(first.map((s) => s.id));
  return [...first, ...second.filter((s) => !ids.has(s.id))];
}

export function LibraryProvider({ children }) {
  const [songs, setSongs] = useState(localSongs);
  const [likedSaved, setLikedSaved] = useState(() => load("liked", []));
  const [playlistsSaved, setPlaylistsSaved] = useState(() => load("playlists", []));
  const [recentSaved, setRecentSaved] = useState(() => load("recent", []));

  // Replacement preview links for Spotify songs whose own link is missing or dead.
  const [previews, setPreviews] = useState(() => load("previews", {}));

  useEffect(
    () => hydrateLibrary((id, details) => setSongs((all) => all.map((s) => (s.id === id ? { ...s, ...details } : s)))),
    []
  );

  useEffect(() => save("liked", likedSaved), [likedSaved]);
  useEffect(() => save("playlists", playlistsSaved), [playlistsSaved]);
  useEffect(() => save("recent", recentSaved), [recentSaved]);
  useEffect(() => save("previews", previews), [previews]);

  const resolve = useMemo(() => {
    const byId = new Map(songs.map((s) => [s.id, s]));
    const findLocal = createLocalMatcher(songs);
    const done = new WeakMap(); // same input, same object, so nothing re-renders for no reason

    // A Spotify song plays from the user's own file when they have it, otherwise as a preview.
    function resolveSpotify(original) {
      const file = findLocal(original);
      if (file) {
        const { src, duration, cover } = file;
        return { ...original, original, src, duration, cover: cover ?? original.cover, preview: false };
      }
      const src = previews[original.id];
      return src ? { ...original, original, src } : original;
    }

    return (song) => {
      if (!song) return null;
      if (song.source === "local") return byId.get(song.id) ?? null;
      if (song.source !== "spotify") return song;
      const original = song.original ?? song;
      if (!done.has(original)) done.set(original, resolveSpotify(original));
      return done.get(original);
    };
  }, [songs, previews]);

  const actions = useMemo(
    () => ({
      toggleLike(song) {
        if (!song?.id) return;
        setLikedSaved((all) =>
          all.some((s) => s.id === song.id) ? all.filter((s) => s.id !== song.id) : [toSaved(song), ...all]
        );
      },
      createPlaylist(name, song) {
        const id = `pl-${Date.now().toString(36)}`;
        setPlaylistsSaved((all) => [...all, { id, name, color: randomColor(), songs: song ? [toSaved(song)] : [] }]);
        return id;
      },
      renamePlaylist(id, name) {
        setPlaylistsSaved((all) => all.map((p) => (p.id === id ? { ...p, name } : p)));
      },
      deletePlaylist(id) {
        setPlaylistsSaved((all) => all.filter((p) => p.id !== id));
      },
      addToPlaylist(id, song) {
        setPlaylistsSaved((all) =>
          all.map((p) =>
            p.id === id && !p.songs.some((s) => s.id === song.id) ? { ...p, songs: [...p.songs, toSaved(song)] } : p
          )
        );
      },
      removeFromPlaylist(id, songId) {
        setPlaylistsSaved((all) =>
          all.map((p) => (p.id === id ? { ...p, songs: p.songs.filter((s) => s.id !== songId) } : p))
        );
      },
      // Importing the same playlist again updates it instead of making a second copy.
      // Songs added by hand inside the app are kept.
      importPlaylists(imported) {
        const stamp = Date.now().toString(36);
        for (const p of imported.filter((entry) => entry.liked)) {
          setLikedSaved((all) => mergeSongs(all, p.songs));
        }
        setPlaylistsSaved((all) =>
          imported
            .filter((entry) => !entry.liked)
            .reduce((list, p, i) => {
              const old = list.find((entry) => entry.importedAs === p.name);
              if (!old) {
                return [...list, { id: `pl-${stamp}-${i}`, name: p.name, importedAs: p.name, color: PALETTE[list.length % PALETTE.length], songs: p.songs }];
              }
              const added = old.songs.filter((s) => s.source !== "spotify");
              return list.map((entry) => (entry === old ? { ...old, songs: mergeSongs(p.songs, added) } : entry));
            }, all)
        );
      },
      savePreview(id, src) {
        setPreviews((all) => ({ ...all, [id]: src }));
      },
      addRecent(song) {
        setRecentSaved((all) => [toSaved(song), ...all.filter((s) => s.id !== song.id)].slice(0, 30));
      },
    }),
    []
  );

  const value = useMemo(() => {
    const resolveAll = (list) => list.map(resolve).filter(Boolean);
    const liked = resolveAll(likedSaved);
    const playlists = playlistsSaved.map((p) => ({ ...p, songs: resolveAll(p.songs) }));
    // Everything the user has. Spotify songs that match a file are already in `songs`.
    const saved = [...liked, ...playlists.flatMap((p) => p.songs)].filter((s) => s.source !== "spotify" || s.preview);
    return {
      songs,
      everything: [...new Map([...songs, ...saved].map((s) => [s.id, s])).values()],
      resolve,
      liked,
      likedIds: new Set(likedSaved.map((s) => s.id)),
      playlists,
      recent: resolveAll(recentSaved),
      ...actions,
    };
  }, [songs, resolve, likedSaved, playlistsSaved, recentSaved, actions]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used within LibraryProvider");
  return ctx;
}
