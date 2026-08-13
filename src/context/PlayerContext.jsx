import { createContext, useContext, useEffect, useRef, useState } from "react";
import { loadLibrary } from "../utils/loadLibrary";

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const [libraryLoading, setLibraryLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [liked, setLiked] = useState(() => new Set());
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadLibrary().then((songs) => {
      if (cancelled) return;
      setQueue(songs);
      setLibraryLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const audioRef = useRef(null);
  if (!audioRef.current && typeof Audio !== "undefined") {
    audioRef.current = new Audio();
  }

  const current = queue[currentIndex] ?? queue[0] ?? {
    id: null,
    title: libraryLoading ? "Loading library…" : "No songs found",
    artist: libraryLoading ? "" : "Add files to src/assets/audio",
    duration: 0,
    color: "#5a5a5a",
    src: null,
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current?.src) return;
    audio.src = current.src;
    audio.loop = repeat;
    setElapsed(0);
    if (isPlaying) audio.play().catch(() => setIsPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.play().catch(() => setIsPlaying(false));
    else audio.pause();
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = repeat;
  }, [repeat]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setElapsed(audio.currentTime);
    const onEnded = () => {
      if (!repeat) goNext();
    };
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeat, currentIndex]);

  function playSong(song) {
    const idx = queue.findIndex((s) => s.id === song.id);
    if (idx === -1) return;
    setCurrentIndex(idx);
    setIsPlaying(true);
  }

  function togglePlay() {
    if (!queue.length) return;
    setIsPlaying((p) => !p);
  }

  function goNext() {
    if (!queue.length) return;
    setCurrentIndex((i) =>
      shuffle ? Math.floor(Math.random() * queue.length) : (i + 1) % queue.length
    );
  }

  function goPrev() {
    if (!queue.length) return;
    setCurrentIndex((i) => (i - 1 + queue.length) % queue.length);
  }

  function seek(pct) {
    if (!queue.length) return;
    const time = current.duration * pct;
    if (audioRef.current) audioRef.current.currentTime = time;
    setElapsed(time);
  }

  function toggleLike(id) {
    setLiked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const value = {
    queue,
    libraryLoading,
    current,
    isPlaying,
    elapsed,
    liked,
    shuffle,
    repeat,
    sheetOpen,
    setSheetOpen,
    playSong,
    togglePlay,
    goNext,
    goPrev,
    seek,
    toggleLike,
    setShuffle,
    setRepeat,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}