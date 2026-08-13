import { usePlayer } from "../context/PlayerContext";
import PixelArt from "./PixelArt";
import { formatTime } from "../utils/formatTime";
import "./PlayerBar.css";

export default function PlayerBar() {
  const {
    current,
    isPlaying,
    elapsed,
    liked,
    togglePlay,
    goNext,
    goPrev,
    seek,
    toggleLike,
    setSheetOpen,
    shuffle,
    repeat,
    setShuffle,
    setRepeat,
  } = usePlayer();

  const pct = current.duration ? (elapsed / current.duration) * 100 : 0;

  function handleSeek(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    seek(Math.min(1, Math.max(0, ratio)));
  }

  return (
    <div className="player-bar">
      <button
        className="player-bar-track"
        onClick={() => setSheetOpen(true)}
        aria-label="Open now playing"
      >
        <PixelArt color={current.color} size={48} seed={current.id} />
        <div className="player-bar-meta">
          <span className="player-bar-title">{current.title}</span>
          <span className="player-bar-artist">{current.artist}</span>
        </div>
      </button>

      <button
        className={"pixel-icon-btn like-btn" + (liked.has(current.id) ? " active" : "")}
        onClick={(e) => {
          e.stopPropagation();
          toggleLike(current.id);
        }}
        aria-label="Like song"
      >
        {liked.has(current.id) ? "♥" : "♡"}
      </button>

      <div className="player-bar-controls">
        <div className="transport-row">
          <button className="pixel-icon-btn transport-side" onClick={goPrev} aria-label="Previous">
            ⏮
          </button>
          <button className="pixel-icon-btn transport-main" onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? "⏸" : "▶"}
          </button>
          <button className="pixel-icon-btn transport-side" onClick={goNext} aria-label="Next">
            ⏭
          </button>
        </div>
        <div className="progress-row">
          <span className="time">{formatTime(elapsed)}</span>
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
          <span className="time">{formatTime(current.duration)}</span>
        </div>
      </div>

      <div className="player-bar-extra">
        <button
          className={"pixel-icon-btn" + (shuffle ? " active" : "")}
          onClick={() => setShuffle((s) => !s)}
          aria-label="Shuffle"
        >
          🔀
        </button>
        <button
          className={"pixel-icon-btn" + (repeat ? " active" : "")}
          onClick={() => setRepeat((r) => !r)}
          aria-label="Repeat"
        >
          🔁
        </button>
      </div>
    </div>
  );
}
