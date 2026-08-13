import { playlists } from "../data/mockData";
import { usePlayer } from "../context/PlayerContext";
import "./Library.css";

export default function Library() {
  const { togglePlay, isPlaying } = usePlayer();
  const liked = playlists[0];
  const rest = playlists.slice(1);

  return (
    <div className="page library-page">
      <div className="pixel-panel liked-card">
        <div className="liked-art">
          <span>♥</span>
        </div>
        <div className="liked-info">
          <span className="liked-label">Playlist</span>
          <h2>{liked.name}</h2>
          <p>
            {liked.trackCount} Tracks · {liked.updated}
          </p>
          <button className="pixel-btn" onClick={togglePlay}>
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
        </div>
      </div>

      <h3 className="section-title">Your Playlists</h3>
      <div className="playlist-grid">
        <button className="playlist-create pixel-panel">
          <span className="playlist-create-icon">＋</span>
          Create New
        </button>
        {rest.map((p) => (
          <div key={p.id} className="pixel-panel playlist-card" style={{ background: p.color }}>
            <div className="playlist-card-inner">{iconFor(p.id)}</div>
            <span className="playlist-name">{p.name}</span>
            <span className="playlist-count">{p.trackCount} Tracks</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function iconFor(id) {
  if (id === "cyberdrive") return "◉";
  if (id === "chillzone") return "♫";
  if (id === "bossbattle") return "⚔";
  return "♪";
}
