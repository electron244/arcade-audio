import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useLibrary } from "./LibraryContext";
import { useUI } from "./UIContext";
import { findPreview } from "../services/onlineMusic";
import { initQueue, queueReducer } from "./queueReducer";
import { localSongs } from "../utils/loadLibrary";
import { load, save } from "../utils/storage";

const PlayerContext = createContext(null);
const ProgressContext = createContext({ elapsed: 0, duration: 0 });

const EMPTY = {
  id: null,
  title: "No songs yet",
  artist: "Search online or add files to src/assets/audio",
  duration: 0,
  color: "#5a5a5a",
  src: null,
};

const MAX_FAILURES = 3;

function createAudio() {
  const audio = new Audio();
  audio.preload = "metadata";
  return audio;
}

function initialQueue() {
  const settings = load("settings", {});
  const last = localSongs.findIndex((s) => s.id === settings.lastSongId);
  return initQueue({
    list: localSongs,
    index: Math.max(0, last),
    shuffle: settings.shuffle === true,
    repeat: ["off", "all", "one"].includes(settings.repeat) ? settings.repeat : "off",
  });
}

export function PlayerProvider({ children }) {
  const { resolve, addRecent, savePreview } = useLibrary();
  const { showToast } = useUI();
  const [audio] = useState(createAudio);
  const [queue, dispatch] = useReducer(queueReducer, undefined, initialQueue);
  const [progress, setProgress] = useState({ elapsed: 0, duration: 0 });
  const [buffering, setBuffering] = useState(false);
  const [volume, setVolume] = useState(() => {
    const v = load("settings", {}).volume;
    return typeof v === "number" ? Math.min(1, Math.max(0, v)) : 0.8;
  });
  const [muted, setMuted] = useState(false);
  const failures = useRef(0);
  const searched = useRef(new Set()); // songs we already tried to find a preview for

  const current = resolve(queue.list[queue.order[queue.pos]]) ?? EMPTY;
  const { playing, token, shuffle, repeat } = queue;

  // Event handlers and actions read the newest values from here, so they never go stale.
  const latest = useRef(null);
  useEffect(() => {
    latest.current = { current, queue, resolve, addRecent, savePreview, showToast };
  });

  const [fail] = useState(() => {
    function skip(song) {
      const { queue: q, showToast: toast } = latest.current;
      setBuffering(false);
      if (!q.playing) return;
      failures.current += 1;
      const giveUp = failures.current >= MAX_FAILURES || q.order.length < 2;
      toast(giveUp ? `Can't play "${song.title}". Check your connection.` : `Can't play "${song.title}", skipping`);
      dispatch(giveUp ? { type: "PLAYING", value: false } : { type: "NEXT" });
    }
    // Spotify songs get one more chance: look for an official preview of the same recording.
    return async function onFail(song) {
      if (song.source !== "spotify" || searched.current.has(song.id)) return skip(song);
      searched.current.add(song.id);
      setBuffering(true);
      const src = await findPreview(song).catch(() => null);
      if (src) latest.current.savePreview(song.id, src);
      if (latest.current.current.id !== song.id || !latest.current.queue.playing) return;
      if (src) dispatch({ type: "RESTART" });
      else skip(song);
    };
  });

  // Load the track. Runs on first render too, so the very first Play press has something to play.
  useEffect(() => {
    const { current: song } = latest.current;
    setProgress({ elapsed: 0, duration: song.duration });
    setBuffering(false);
    if (!song.src) {
      audio.removeAttribute("src");
      audio.load();
      return;
    }
    audio.src = song.src;
    audio.load();
  }, [audio, token]);

  // Play or pause. Must come after the load effect above.
  useEffect(() => {
    if (!playing) {
      audio.pause();
      return;
    }
    const { current: song } = latest.current;
    if (!song.src) {
      fail(song);
      return;
    }
    if (audio.error) audio.load();
    audio.play().catch((err) => {
      // AbortError only means another track was picked before this one started.
      if (err.name === "NotAllowedError") dispatch({ type: "PLAYING", value: false });
    });
  }, [audio, playing, token, fail]);

  useEffect(() => {
    audio.volume = volume;
    audio.muted = muted;
  }, [audio, volume, muted]);

  useEffect(() => {
    save("settings", { volume, shuffle, repeat, lastSongId: current.id });
  }, [volume, shuffle, repeat, current.id]);

  useEffect(() => {
    const sync = () =>
      setProgress({
        elapsed: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : latest.current.current.duration,
      });
    const on = {
      timeupdate: sync,
      loadedmetadata: sync,
      seeked: sync,
      waiting: () => setBuffering(true),
      canplay: () => setBuffering(false),
      playing: () => {
        failures.current = 0;
        setBuffering(false);
        latest.current.addRecent(latest.current.current);
      },
      // Headphones unplugged, another app took over, etc. (a track ending also fires "pause").
      pause: () => {
        if (!audio.ended && !audio.error && audio.readyState > 0) dispatch({ type: "PLAYING", value: false });
      },
      ended: () => dispatch(latest.current.queue.repeat === "one" ? { type: "RESTART" } : { type: "NEXT", auto: true }),
      error: () => {
        const { current: song, queue: q } = latest.current;
        setBuffering(false);
        if (song.src && q.playing) fail(song);
      },
    };
    for (const [name, fn] of Object.entries(on)) audio.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of Object.entries(on)) audio.removeEventListener(name, fn);
      audio.pause();
    };
  }, [audio, fail]);

  const actions = useMemo(() => {
    const seekTo = (seconds) => {
      const max = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (!max) return;
      const time = Math.min(max, Math.max(0, seconds));
      audio.currentTime = time;
      setProgress({ elapsed: time, duration: max });
    };
    const togglePlay = () => {
      const { current: song, queue: q } = latest.current;
      failures.current = 0;
      if (song.id) dispatch({ type: "PLAYING", value: !q.playing });
    };
    return {
      togglePlay,
      // Plays `song` and queues the rest of the list it was picked from.
      playSong(song, list = [song]) {
        failures.current = 0;
        if (latest.current.current.id === song.id) return togglePlay();
        const index = list.findIndex((s) => s.id === song.id);
        dispatch({ type: "LOAD", list, index: Math.max(0, index) });
      },
      playAll(list, options = {}) {
        failures.current = 0;
        dispatch({ type: "LOAD", list, ...options });
      },
      playNext: (song) => dispatch({ type: "PLAY_NEXT", song }),
      jumpTo: (pos) => dispatch({ type: "JUMP", pos }),
      goNext: () => dispatch({ type: "NEXT" }),
      goPrev() {
        // Like every other player: a few seconds in, "previous" restarts the song first.
        if (audio.currentTime > 3) seekTo(0);
        else dispatch({ type: "PREV" });
      },
      seek: (ratio) => seekTo(ratio * (audio.duration || 0)),
      seekBy: (seconds) => seekTo(audio.currentTime + seconds),
      toggleShuffle: () => dispatch({ type: "TOGGLE_SHUFFLE" }),
      cycleRepeat: () => dispatch({ type: "CYCLE_REPEAT" }),
      changeVolume(v) {
        setVolume(Math.min(1, Math.max(0, v)));
        setMuted(false);
      },
      toggleMute: () => setMuted((m) => !m),
    };
  }, [audio]);

  // Keyboard media keys, lock screen and headset buttons.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const handlers = {
      play: () => dispatch({ type: "PLAYING", value: true }),
      pause: () => dispatch({ type: "PLAYING", value: false }),
      nexttrack: actions.goNext,
      previoustrack: actions.goPrev,
    };
    for (const [name, fn] of Object.entries(handlers)) navigator.mediaSession.setActionHandler(name, fn);
    return () => {
      for (const name of Object.keys(handlers)) navigator.mediaSession.setActionHandler(name, null);
    };
  }, [actions]);

  const cover = current.coverLarge ?? current.cover;
  useEffect(() => {
    document.title = playing ? `▶ ${current.title} · ${current.artist}` : "Arcade Audio — Voxel Player";
    if (!("mediaSession" in navigator) || !current.id) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist,
      album: current.album,
      artwork: cover ? [{ src: cover }] : [],
    });
    navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }, [playing, current.id, current.title, current.artist, current.album, cover]);

  // Space = play/pause, arrows = skip 5 seconds, M = mute.
  useEffect(() => {
    function onKey(e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, dialog")) return;
      if (e.key === " " && !e.target.closest?.("button, a")) actions.togglePlay();
      else if (e.key === "ArrowRight") actions.seekBy(5);
      else if (e.key === "ArrowLeft") actions.seekBy(-5);
      else if (e.key.toLowerCase() === "m") actions.toggleMute();
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions]);

  const value = useMemo(() => {
    const upNext = queue.order
      .slice(queue.pos + 1)
      .map((i, n) => ({ pos: queue.pos + 1 + n, song: resolve(queue.list[i]) }))
      .filter((entry) => entry.song);
    return { current, upNext, isPlaying: playing, buffering, shuffle, repeat, volume, muted, ...actions };
  }, [current, queue, resolve, playing, buffering, shuffle, repeat, volume, muted, actions]);

  return (
    <PlayerContext.Provider value={value}>
      <ProgressContext.Provider value={progress}>{children}</ProgressContext.Provider>
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

// Separate from usePlayer so the ticking clock doesn't re-render every song row.
export function useProgress() {
  return useContext(ProgressContext);
}
