import SongRow from "./SongRow";

// A panel of songs with loading, error and empty states. `state` comes from useAsync.
export default function SongList({ songs, state, onRemove, empty = "Nothing here yet." }) {
  if (state?.status === "loading") {
    return (
      <p className="empty-note loading-note" role="status">
        Loading songs
      </p>
    );
  }
  if (state?.status === "error") {
    return (
      <div className="empty-note" role="alert">
        <p>Couldn't reach the online catalogue. Check your connection.</p>
        <button type="button" className="pixel-btn" onClick={state.retry}>
          Try again
        </button>
      </div>
    );
  }
  if (!songs.length) return <p className="empty-note">{empty}</p>;
  return (
    <div className="pixel-panel results-list">
      {songs.map((s, i) => (
        <SongRow key={s.id} song={s} index={i + 1} list={songs} onRemove={onRemove} />
      ))}
    </div>
  );
}
