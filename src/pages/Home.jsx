import { usePlayer } from "../context/PlayerContext";
import TrackArt from "../components/TrackArt.jsx";
import PixelArt from "../components/PixelArt.jsx";
import { formatTime } from "../utils/formatTime";
import { recommended } from "../data/mockData";
import "./Home.css";

export default function Home() {
  const { current, queue, isPlaying, elapsed, togglePlay, liked, toggleLike, playSong } = usePlayer();
  const pct = current.duration ? (elapsed / current.duration) * 100 : 0;
  const currentIdx = queue.findIndex((s) => s.id === current.id);
  const upNext =
    currentIdx === -1 || queue.length < 2
      ? []
      : [1, 2, 3]
          .filter((n) => n < queue.length)
          .map((n) => queue[(currentIdx + n) % queue.length])
          .filter(Boolean);

  return (
    <div className="page home-page">
      <div className="home-topbar">
        <h1 className="pixel-font">Welcome Back, Player 1</h1>
        <span className="status-pill">● Status: Online</span>
      </div>

      <div className="home-hero-row">
        <div className="pixel-panel hero-card">
          <div className="hero-art">
            <TrackArt song={current} size={140} />
            <button className="hero-play-overlay" onClick={togglePlay} aria-label="Play/Pause">
              {isPlaying ? "⏸" : "▶"}
            </button>
          </div>
          <span className="now-playing-tag">Now Playing</span>
          <h2>{current.title}</h2>
          <p>{current.artist}</p>
          <div className="hero-progress-row">
            <div className="pixel-progress" style={{ "--pct": `${pct}%` }} />
          </div>
          <div className="hero-times">
            <span>{formatTime(elapsed)}</span>
            <span>{formatTime(current.duration)}</span>
          </div>
          <button
            className={"pixel-icon-btn hero-like" + (liked.has(current.id) ? " active" : "")}
            onClick={() => toggleLike(current.id)}
            aria-label="Like"
          >
            {liked.has(current.id) ? "♥" : "♡"}
          </button>
        </div>

        <div className="pixel-panel up-next-card">
          <h3>Up Next</h3>
          {upNext.length === 0 ? (
            <p className="up-next-empty">Add a few more songs to see what's next.</p>
          ) : (
            <ul className="up-next-list">
              {upNext.map((s) => (
                <li key={s.id} onClick={() => playSong(s)}>
                  <TrackArt song={s} size={40} />
                  <div className="up-next-meta">
                    <span className="up-next-title">{s.title}</span>
                    <span className="up-next-artist">{s.artist}</span>
                  </div>
                  <span className="up-next-time">{formatTime(s.duration)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <h3 className="section-title">Recommended Blocks</h3>
      <div className="recommended-grid">
        {recommended.map((r) => (
          <div key={r.id} className="pixel-panel recommended-card">
            <PixelArt color={r.color} size={100} seed={r.id} />
            <div className="recommended-meta">
              <span className="recommended-title">{r.title}</span>
              <span className="recommended-sub">{r.subtitle}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}