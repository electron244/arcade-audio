import { useLibrary } from "../context/LibraryContext";

export default function LikeButton({ song, className = "", label = false }) {
  const { likedIds, toggleLike } = useLibrary();
  const isLiked = likedIds.has(song.id);
  return (
    <button
      type="button"
      className={className + (isLiked ? " active" : "")}
      onClick={() => toggleLike(song)}
      disabled={!song.id}
      aria-pressed={isLiked}
      aria-label={label ? undefined : `Like ${song.title}`}
    >
      {isLiked ? "♥" : "♡"}
      {label && (isLiked ? " Liked" : " Like this track")}
    </button>
  );
}
