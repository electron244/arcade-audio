import { usePlayer, useProgress } from "../context/PlayerContext";
import { formatTime } from "../utils/formatTime";
import ProgressBar from "./ProgressBar";

// layout "inline": 0:12 [=====   ] 3:45      layout "stacked": times under the bar
export default function SeekBar({ layout = "stacked", timesClassName = "" }) {
  const { seek } = usePlayer();
  const { elapsed, duration } = useProgress();
  const bar = (
    <ProgressBar
      value={duration ? elapsed / duration : 0}
      onChange={seek}
      step={duration ? 5 / duration : 0}
      label="Seek"
      valueText={`${formatTime(elapsed)} of ${formatTime(duration)}`}
    />
  );

  if (layout === "inline") {
    return (
      <div className="progress-row">
        <span className="time">{formatTime(elapsed)}</span>
        {bar}
        <span className="time">{formatTime(duration)}</span>
      </div>
    );
  }
  return (
    <>
      {bar}
      <div className={timesClassName}>
        <span>{formatTime(elapsed)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </>
  );
}
