import { motion } from "framer-motion";
import { usePlayer } from "../context/PlayerContext";
import TrackArt from "./TrackArt";
import Icon from "./Icon";

const grid = { show: { transition: { staggerChildren: 0.04 } } };
const card = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.2 } } };

export default function SongCards({ songs }) {
  const { current, isPlaying, playSong } = usePlayer();
  return (
    <motion.div className="recommended-grid" variants={grid} initial="hidden" animate="show">
      {songs.map((s) => {
        const active = current.id === s.id;
        return (
          <motion.button
            key={s.id}
            type="button"
            variants={card}
            whileHover={{ y: -4 }}
            whileTap={{ y: 2 }}
            className={"pixel-panel recommended-card" + (active ? " active" : "")}
            onClick={() => playSong(s, songs)}
            aria-label={`${active && isPlaying ? "Pause" : "Play"} ${s.title} by ${s.artist}`}
          >
            <span className="recommended-art">
              <TrackArt song={s} size="100%" />
              <span className="recommended-play">
                <Icon name={active && isPlaying ? "pause" : "play"} />
              </span>
            </span>
            <span className="recommended-meta">
              <span className="recommended-title">{s.title}</span>
              <span className="recommended-sub">{s.artist}</span>
            </span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}
