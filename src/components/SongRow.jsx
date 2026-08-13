import { usePlayer } from "../context/PlayerContext";
import PixelArt from "./PixelArt";
import { formatTime } from "../utils/formatTime";
import "./SongRow.css";

export default function SongRow({ song, index }) {
  const { current, isPlaying, playSong, liked, toggleLike } = usePlayer();
  const isCurrent = current.id === song.id;

  return (
    <button className={"song-row" + (isCurrent ? " active" : "")} onClick={() => playSong(song)}>
      <span className="song-row-index">{isCurrent && isPlaying ? "♪" : index}</span>
      <PixelArt color={song.color} size={40} seed={song.id} />
      <span className="song-row-meta">
        <span className="song-row-title">{song.title}</span>
        <span className="song-row-artist">{song.artist}</span>
      </span>
      <span className="song-row-time">{formatTime(song.duration)}</span>
      <span
        className={"song-row-like" + (liked.has(song.id) ? " active" : "")}
        onClick={(e) => {
          e.stopPropagation();
          toggleLike(song.id);
        }}
        role="button"
        aria-label="Like"
      >
        {liked.has(song.id) ? "♥" : "♡"}
      </span>
    </button>
  );
}
