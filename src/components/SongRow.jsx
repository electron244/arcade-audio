import { usePlayer } from "../context/PlayerContext";
import { useUI } from "../context/UIContext";
import TrackArt from "./TrackArt";
import LikeButton from "./LikeButton";
import { formatTime } from "../utils/formatTime";
import "./SongRow.css";

export default function SongRow({ song, index, list, onRemove }) {
  const { current, isPlaying, playSong } = usePlayer();
  const { openSongMenu } = useUI();
  const isCurrent = current.id === song.id;

  return (
    <div className={"song-row" + (isCurrent ? " active" : "")}>
      <button
        type="button"
        className="song-row-main"
        onClick={() => playSong(song, list)}
        aria-label={`${isCurrent && isPlaying ? "Pause" : "Play"} ${song.title} by ${song.artist}`}
      >
        <span className="song-row-index">{isCurrent && isPlaying ? "♪" : index}</span>
        <TrackArt song={song} size={40} />
        <span className="song-row-meta">
          <span className="song-row-title">{song.title}</span>
          <span className="song-row-artist">{song.artist}</span>
        </span>
        {song.preview ? (
          <span className="song-row-tag">Preview</span>
        ) : (
          <span className="song-row-time">{song.duration ? formatTime(song.duration) : "–:––"}</span>
        )}
      </button>
      <LikeButton song={song} className="song-row-btn song-row-like" />
      {onRemove ? (
        <button type="button" className="song-row-btn" onClick={() => onRemove(song)} aria-label={`Remove ${song.title} from playlist`}>
          ✕
        </button>
      ) : (
        <button type="button" className="song-row-btn" onClick={() => openSongMenu(song)} aria-label={`Options for ${song.title}`}>
          ＋
        </button>
      )}
    </div>
  );
}
