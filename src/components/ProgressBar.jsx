import { useRef, useState } from "react";

// The segmented bar used for seeking and volume. Click, drag, or use the arrow keys.
export default function ProgressBar({ value, onChange, label, valueText, step = 0.05, className = "" }) {
  const [drag, setDrag] = useState(null);
  const ref = useRef(null);
  const shown = Math.min(1, Math.max(0, drag ?? value ?? 0));

  function ratioAt(e) {
    const rect = ref.current.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  }

  function onKeyDown(e) {
    const change = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
    if (!change) return;
    e.preventDefault();
    onChange(Math.min(1, Math.max(0, shown + change)));
  }

  return (
    <div
      ref={ref}
      className={`pixel-progress ${className}`}
      style={{ "--pct": `${shown * 100}%` }}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(shown * 100)}
      aria-valuetext={valueText}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(ratioAt(e));
      }}
      onPointerMove={(e) => drag !== null && setDrag(ratioAt(e))}
      onPointerUp={(e) => {
        if (drag === null) return;
        onChange(ratioAt(e));
        setDrag(null);
      }}
      onPointerCancel={() => setDrag(null)}
    />
  );
}
