import { usePlayer } from "../context/PlayerContext";
import { useUI } from "../context/UIContext";
import TrackArt from "./TrackArt";
import LikeButton from "./LikeButton";
import SeekBar from "./SeekBar";
import ProgressBar from "./ProgressBar";
import Icon from "./Icon";
import { RepeatButton, ShuffleButton } from "./ModeButtons";
import "./PlayerBar.css";

export default function PlayerBar() {
  const { current, isPlaying, buffering, togglePlay, goNext, goPrev, volume, muted, changeVolume, toggleMute } = usePlayer();
  const { setSheetOpen } = useUI();
  const silent = muted || volume === 0;

  return (
    <section className="player-bar" aria-label="Player">
      <div className="player-bar-left">
        <button type="button" className="player-bar-track" onClick={() => setSheetOpen(true)} aria-label="Open now playing">
          <TrackArt song={current} size={48} />
          <span className="player-bar-meta">
            <span className="player-bar-title">{current.title}</span>
            <span className="player-bar-artist">{buffering && isPlaying ? "Loading…" : current.artist}</span>
          </span>
        </button>
        <LikeButton song={current} className="pixel-icon-btn like-btn" />
      </div>

      <div className="player-bar-controls">
        <div className="transport-row">
          <button type="button" className="pixel-icon-btn transport-side" onClick={goPrev} aria-label="Previous">
            <Icon name="prev" />
          </button>
          <button
            type="button"
            className="pixel-icon-btn transport-main"
            onClick={togglePlay}
            disabled={!current.id}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            <Icon name={isPlaying ? "pause" : "play"} />
          </button>
          <button type="button" className="pixel-icon-btn transport-side" onClick={goNext} aria-label="Next">
            <Icon name="next" />
          </button>
        </div>
        <SeekBar layout="inline" />
      </div>

      <div className="player-bar-extra">
        <ShuffleButton />
        <RepeatButton />
        <button type="button" className="pixel-icon-btn volume-btn" onClick={toggleMute} aria-label={silent ? "Unmute" : "Mute"}>
          <Icon name={silent ? "mute" : "volume"} />
        </button>
        <ProgressBar className="volume-bar" value={silent ? 0 : volume} onChange={changeVolume} label="Volume" />
      </div>
    </section>
  );
}
