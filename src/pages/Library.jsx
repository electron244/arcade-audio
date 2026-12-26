import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { mixes } from "../data/catalog";
import { useLibrary } from "../context/LibraryContext";
import { usePlayer } from "../context/PlayerContext";
import { useUI } from "../context/UIContext";
import SongList from "../components/SongList";
import { countLabel, songSummary } from "../utils/countLabel";
import "./Library.css";

const lift = { whileHover: { y: -4 }, whileTap: { y: 2 } };

export default function Library() {
  const { songs, liked, playlists } = useLibrary();
  const { playAll } = usePlayer();
  const { openCreatePlaylist, openImport } = useUI();

  return (
    <div className="page library-page">
      <h1 className="visually-hidden">Library</h1>
      <div className="pixel-panel liked-card">
        <Link to="/library/liked" className="liked-art" aria-label="Open Liked Songs">
          <span>♥</span>
        </Link>
        <div className="liked-info">
          <span className="liked-label">Playlist</span>
          <h2>Liked Songs</h2>
          <p>{liked.length ? songSummary(liked) : "Tap ♡ on any song to save it here"}</p>
          <div className="button-row">
            <button type="button" className="pixel-btn" onClick={() => playAll(liked)} disabled={!liked.length}>
              ▶ Play
            </button>
            <Link to="/library/liked" className="pixel-btn ghost">
              Open
            </Link>
          </div>
        </div>
      </div>

      <div className="library-songs-head">
        <h2 className="section-title">Your Playlists</h2>
        <button type="button" className="pixel-btn ghost" onClick={openImport}>
          Import from Spotify
        </button>
      </div>
      <div className="playlist-grid">
        <motion.button {...lift} type="button" className="playlist-create pixel-panel" onClick={() => openCreatePlaylist()}>
          <span className="playlist-create-icon" aria-hidden="true">＋</span>
          Create New
        </motion.button>
        {playlists.map((p) => (
          <PlaylistCard key={p.id} id={p.id} name={p.name} color={p.color} icon="♪" note={countLabel(p.songs.length)} />
        ))}
        {mixes.map((m) => (
          <PlaylistCard key={m.id} id={m.id} name={m.name} color={m.color} icon={m.icon} note={m.tagline} />
        ))}
      </div>

      <div className="library-songs-head">
        <h2 className="section-title">Your Songs</h2>
        {songs.length > 0 && (
          <div className="button-row">
            <button type="button" className="pixel-btn" onClick={() => playAll(songs, { shuffle: false })}>
              ▶ Play all
            </button>
            <button type="button" className="pixel-btn ghost" onClick={() => playAll(songs, { shuffle: true })}>
              Shuffle
            </button>
          </div>
        )}
      </div>
      <SongList songs={songs} empty="Add music files to src/assets/audio and they'll show up here." />
    </div>
  );
}

function PlaylistCard({ id, name, color, icon, note }) {
  return (
    <motion.div {...lift}>
      <Link to={`/library/${id}`} className="pixel-panel playlist-card" style={{ background: color }}>
        <span className="playlist-card-inner" aria-hidden="true">{icon}</span>
        <span className="playlist-name">{name}</span>
        <span className="playlist-count">{note}</span>
      </Link>
    </motion.div>
  );
}
