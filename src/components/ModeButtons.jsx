import { usePlayer } from "../context/PlayerContext";
import Icon from "./Icon";

export function ShuffleButton() {
  const { shuffle, toggleShuffle } = usePlayer();
  return (
    <button
      type="button"
      className={"pixel-icon-btn" + (shuffle ? " active" : "")}
      onClick={toggleShuffle}
      aria-pressed={shuffle}
      aria-label="Shuffle"
      title={`Shuffle: ${shuffle ? "on" : "off"}`}
    >
      <Icon name="shuffle" />
    </button>
  );
}

export function RepeatButton() {
  const { repeat, cycleRepeat } = usePlayer();
  const label = { off: "Repeat: off", all: "Repeat: all songs", one: "Repeat: this song" }[repeat];
  return (
    <button
      type="button"
      className={"pixel-icon-btn repeat-btn" + (repeat !== "off" ? " active" : "")}
      onClick={cycleRepeat}
      aria-label={label}
      title={label}
    >
      <Icon name="repeat" />
      {repeat === "one" && <span className="repeat-one">1</span>}
    </button>
  );
}
