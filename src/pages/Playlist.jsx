import { Link, useParams } from "react-router-dom";
import { mixes } from "../data/catalog";
import { useLibrary } from "../context/LibraryContext";
import { usePlayer } from "../context/PlayerContext";
import { useUI } from "../context/UIContext";
import { loadSource } from "../services/onlineMusic";
import { useAsync } from "../utils/useAsync";
import { songSummary } from "../utils/countLabel";
import SongList from "../components/SongList";
import "./Library.css";

// One page for Liked Songs, the user's own playlists and the online mixes.
export default function Playlist() {
  const { id } = useParams();
  const { liked, playlists, removeFromPlaylist } = useLibrary();
  const { playAll } = usePlayer();
  const { openRenamePlaylist, openDeletePlaylist } = useUI();

  const mix = mixes.find((m) => m.id === id);
  const own = playlists.find((p) => p.id === id);
  const online = useAsync(mix?.id, () => loadSource(mix.source));

  const view =
    id === "liked"
      ? { label: "Playlist", name: "Liked Songs", icon: "♥", songs: liked, empty: "Tap ♡ on any song to save it here." }
      : mix
        ? { ...mix, label: mix.tagline, songs: online.data, state: online, empty: "Nothing in this mix right now." }
        : own
          ? { ...own, label: "Playlist", icon: "♪", empty: "No songs yet. Use the ＋ next to any song to add it here." }
          : null;

  if (!view) {
    return (
      <div className="page">
        <p className="empty-note">This playlist doesn't exist any more.</p>
        <Link to="/library" className="pixel-btn back-link">◀ Library</Link>
      </div>
    );
  }

  return (
    <div className="page library-page">
      <Link to="/library" className="pixel-btn ghost back-link">◀ Library</Link>
      <div className="pixel-panel liked-card">
        <div className="liked-art" style={view.color ? { background: view.color, color: "#fff" } : undefined} aria-hidden="true">
          <span>{view.icon}</span>
        </div>
        <div className="liked-info">
          <span className="liked-label">{view.label}</span>
          <h1>{view.name}</h1>
          <p>{view.state?.status === "loading" ? "Loading…" : songSummary(view.songs)}</p>
          <div className="button-row">
            <button type="button" className="pixel-btn" onClick={() => playAll(view.songs, { shuffle: false })} disabled={!view.songs.length}>
              ▶ Play
            </button>
            <button type="button" className="pixel-btn ghost" onClick={() => playAll(view.songs, { shuffle: true })} disabled={!view.songs.length}>
              Shuffle
            </button>
            {own && (
              <>
                <button type="button" className="pixel-btn ghost" onClick={() => openRenamePlaylist(own)}>
                  Rename
                </button>
                <button type="button" className="pixel-btn ghost" onClick={() => openDeletePlaylist(own)}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      <SongList songs={view.songs} state={view.state} empty={view.empty} onRemove={own && ((song) => removeFromPlaylist(own.id, song.id))} />
    </div>
  );
}
