import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useLibrary } from "../context/LibraryContext";
import { usePlayer } from "../context/PlayerContext";
import { useUI } from "../context/UIContext";
import { SOURCE_NAMES } from "../data/catalog";
import { Modal } from "./Modal";
import ImportDialog from "./ImportDialog";
import TrackArt from "./TrackArt";

export default function Dialogs() {
  const { dialog, toast } = useUI();
  return (
    <>
      {dialog?.type === "song" && <SongMenu key="song" song={dialog.song} />}
      {dialog?.type === "create" && <PlaylistForm key="create" song={dialog.song} />}
      {dialog?.type === "rename" && <PlaylistForm key="rename" playlist={dialog.playlist} />}
      {dialog?.type === "delete" && <DeletePlaylist key="delete" playlist={dialog.playlist} />}
      {dialog?.type === "import" && <ImportDialog key="import" />}
      <div className="toast-area" role="status">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast.id} className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

function SongMenu({ song }) {
  const { playlists, addToPlaylist, likedIds, toggleLike } = useLibrary();
  const { playNext } = usePlayer();
  const { closeDialog, openCreatePlaylist, showToast } = useUI();
  const isLiked = likedIds.has(song.id);

  function finish(action, message) {
    action();
    showToast(message);
    closeDialog();
  }

  return (
    <Modal title="Song options">
      <div className="modal-song">
        <TrackArt song={song} size={48} />
        <span className="song-row-meta">
          <span className="song-row-title">{song.title}</span>
          <span className="song-row-artist">{song.artist}</span>
        </span>
      </div>

      <div className="modal-list">
        <button type="button" className="modal-item" onClick={() => finish(() => playNext(song), "Playing next")}>
          <span aria-hidden="true">▶</span> Play next
        </button>
        <button type="button" className="modal-item" onClick={() => finish(() => toggleLike(song), isLiked ? "Removed from Liked Songs" : "Added to Liked Songs")}>
          <span aria-hidden="true">{isLiked ? "♥" : "♡"}</span> {isLiked ? "Remove from Liked Songs" : "Add to Liked Songs"}
        </button>
        {song.link && (
          <a className="modal-item" href={song.link} target="_blank" rel="noreferrer" onClick={closeDialog}>
            <span aria-hidden="true">↗</span> {song.preview ? "Full song" : "Open"} on {SOURCE_NAMES[song.source]}
          </a>
        )}
      </div>

      <h3 className="modal-subtitle">Add to playlist</h3>
      <div className="modal-list">
        <button type="button" className="modal-item" onClick={() => openCreatePlaylist(song)}>
          <span aria-hidden="true">＋</span> New playlist
        </button>
        {playlists.map((p) => {
          const added = p.songs.some((s) => s.id === song.id);
          return (
            <button key={p.id} type="button" className="modal-item" disabled={added} onClick={() => finish(() => addToPlaylist(p.id, song), `Added to ${p.name}`)}>
              <span className="modal-swatch" style={{ background: p.color }} aria-hidden="true" />
              <span className="modal-item-name">{p.name}</span>
              {added && <span className="modal-item-note">Added</span>}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function PlaylistForm({ song, playlist }) {
  const { createPlaylist, renamePlaylist } = useLibrary();
  const { closeDialog, showToast, setSheetOpen } = useUI();
  const navigate = useNavigate();
  const [name, setName] = useState(playlist?.name ?? "");
  const trimmed = name.trim();

  function onSubmit(e) {
    e.preventDefault();
    if (!trimmed) return;
    if (playlist) {
      renamePlaylist(playlist.id, trimmed);
    } else {
      const id = createPlaylist(trimmed, song);
      if (song) showToast(`Added to ${trimmed}`);
      else {
        setSheetOpen(false);
        navigate(`/library/${id}`);
      }
    }
    closeDialog();
  }

  return (
    <Modal title={playlist ? "Rename playlist" : "New playlist"}>
      <form onSubmit={onSubmit}>
        <label className="modal-label" htmlFor="playlist-name">
          Playlist name
        </label>
        <input id="playlist-name" className="search-input modal-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="off" autoFocus />
        <div className="modal-actions">
          <button type="button" className="pixel-btn ghost" onClick={closeDialog}>
            Cancel
          </button>
          <button type="submit" className="pixel-btn" disabled={!trimmed}>
            {playlist ? "Save" : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeletePlaylist({ playlist }) {
  const { deletePlaylist } = useLibrary();
  const { closeDialog, showToast } = useUI();
  const navigate = useNavigate();

  return (
    <Modal title="Delete playlist?">
      <p className="modal-text">"{playlist.name}" will be removed. The songs themselves stay in your library.</p>
      <div className="modal-actions">
        <button type="button" className="pixel-btn ghost" onClick={closeDialog}>
          Cancel
        </button>
        <button
          type="button"
          className="pixel-btn danger"
          onClick={() => {
            closeDialog();
            navigate("/library", { replace: true });
            deletePlaylist(playlist.id);
            showToast("Playlist deleted");
          }}
        >
          Delete
        </button>
      </div>
    </Modal>
  );
}
