import { usePlayer } from "../context/PlayerContext";
import PixelArt from "./PixelArt";
import { formatTime } from "../utils/formatTime";
import "./NowPlayingSheet.css";

export default function NowPlayingSheet() {
  const {
    current,
    isPlaying,
    elapsed,
    liked,
    shuffle,
    repeat,
    sheetOpen,
    setSheetOpen,
    togglePlay,
    goNext,
    goPrev,
    seek,
    toggleLike,
    setShuffle,
    setRepeat,
  } = usePlayer();

  if (!sheetOpen) return null;

  const pct = current.duration ? (elapsed / current.duration) * 100 : 0;

  function handleSeek(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    seek(Math.min(1, Math.max(0, ratio)));
  }

  return (
    <div className="now-playing-sheet">
      <header className="sheet-header">
        <button className="pixel-icon-btn" onClick={() => setSheetOpen(false)} aria-label="Close">
          ⌄
        </button>
        <span className="sheet-title pixel-font">Now Playing</span>
        <button className="pixel-icon-btn" aria-label="More options">
          •••
        </button>
      </header>

      <div className="sheet-art-wrap">
        <PixelArt color={current.color} size={260} seed={current.id} />
      </div>

      <div className="sheet-meta">
        <h2>{current.title}</h2>
        <p>{current.artist}</p>
      </div>

      <div className="sheet-progress">
        <div
          className="pixel-progress"
          style={{ "--pct": `${pct}%` }}
          onClick={handleSeek}
          role="slider"
          aria-label="Seek"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
        />
        <div className="sheet-times">
          <span>{formatTime(elapsed)}</span>
          <span>{formatTime(current.duration)}</span>
        </div>
      </div>

      <div className="sheet-controls">
        <button
          className={"pixel-icon-btn" + (shuffle ? " active" : "")}
          onClick={() => setShuffle((s) => !s)}
          aria-label="Shuffle"
        >
          🔀
        </button>
        <button className="pixel-icon-btn" onClick={goPrev} aria-label="Previous">
          ⏮
        </button>
        <button
          className="pixel-icon-btn sheet-play"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
        <button className="pixel-icon-btn" onClick={goNext} aria-label="Next">
          ⏭
        </button>
        <button
          className={"pixel-icon-btn" + (repeat ? " active" : "")}
          onClick={() => setRepeat((r) => !r)}
          aria-label="Repeat"
        >
          🔁
        </button>
      </div>

      <button
        className={"pixel-btn sheet-like" + (liked.has(current.id) ? " active" : "")}
        onClick={() => toggleLike(current.id)}
      >
        {liked.has(current.id) ? "♥ Liked" : "♡ Like this track"}
      </button>
    </div>
  );
}
