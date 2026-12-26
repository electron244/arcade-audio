import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePlayer } from "../context/PlayerContext";
import { useUI } from "../context/UIContext";
import TrackArt from "./TrackArt";
import LikeButton from "./LikeButton";
import SeekBar from "./SeekBar";
import Icon from "./Icon";
import { SOURCE_NAMES } from "../data/catalog";
import { RepeatButton, ShuffleButton } from "./ModeButtons";
import "./NowPlayingSheet.css";

export default function NowPlayingSheet() {
  const { sheetOpen } = useUI();
  return <AnimatePresence>{sheetOpen && <Sheet />}</AnimatePresence>;
}

function Sheet() {
  const { current, isPlaying, togglePlay, goNext, goPrev } = usePlayer();
  const { setSheetOpen, openSongMenu } = useUI();
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    function onKey(e) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) setSheetOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [setSheetOpen]);

  return (
    <motion.div
      className="now-playing-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "tween", duration: 0.26, ease: "easeOut" }}
    >
      <header className="sheet-header">
        <button ref={closeRef} type="button" className="pixel-icon-btn" onClick={() => setSheetOpen(false)} aria-label="Close">
          <span className="sheet-chevron">▼</span>
        </button>
        <span className="sheet-title pixel-font">Now Playing</span>
        <button type="button" className="pixel-icon-btn" onClick={() => openSongMenu(current)} disabled={!current.id} aria-label="More options">
          •••
        </button>
      </header>

      <div className="sheet-art-wrap">
        <TrackArt song={current} size="100%" />
      </div>

      <div className="sheet-meta">
        <h2>{current.title}</h2>
        <p>{current.artist}</p>
        {current.preview && (
          <p className="sheet-note">
            30-second preview
            {current.link && (
              <>
                {" · "}
                <a href={current.link} target="_blank" rel="noreferrer">
                  Full song on {SOURCE_NAMES[current.source]} ↗
                </a>
              </>
            )}
          </p>
        )}
      </div>

      <div className="sheet-progress">
        <SeekBar timesClassName="sheet-times" />
      </div>

      <div className="sheet-controls">
        <ShuffleButton />
        <button type="button" className="pixel-icon-btn" onClick={goPrev} aria-label="Previous">
          <Icon name="prev" />
        </button>
        <button type="button" className="pixel-icon-btn sheet-play" onClick={togglePlay} disabled={!current.id} aria-label={isPlaying ? "Pause" : "Play"}>
          <Icon name={isPlaying ? "pause" : "play"} scale={3} />
        </button>
        <button type="button" className="pixel-icon-btn" onClick={goNext} aria-label="Next">
          <Icon name="next" />
        </button>
        <RepeatButton />
      </div>

      <LikeButton song={current} className="pixel-btn sheet-like" label />
    </motion.div>
  );
}
