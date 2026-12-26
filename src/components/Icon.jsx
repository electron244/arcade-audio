// Pixel icons drawn on a grid, so they look the same on every device.
// (The emoji ⏮ ⏸ ⏭ 🔀 🔁 turn into glossy blue tiles on Windows and Android.)
const BITMAPS = {
  play: ["#......", "###....", "#####..", "#######", "#######", "#####..", "###....", "#......"],
  pause: ["###..###", "###..###", "###..###", "###..###", "###..###", "###..###", "###..###", "###..###"],
  next: ["#.....##", "###...##", "#####.##", "########", "########", "#####.##", "###...##", "#.....##"],
  shuffle: [
    ".........#..",
    "###....####.",
    "..##..######",
    "...#..#..#..",
    "....##......",
    "....##......",
    "...#..#..#..",
    "..##..######",
    "###....####.",
    ".........#..",
  ],
  repeat: [
    "........#...",
    "........##..",
    ".##########.",
    ".#......##..",
    ".#......#...",
    "...#......#.",
    "..##......#.",
    ".##########.",
    "..##........",
    "...#........",
  ],
  volume: [
    "....#......",
    "...##...#..",
    "#####....#.",
    "#####..#.#.",
    "#####..#.#.",
    "#####....#.",
    "...##...#..",
    "....#......",
  ],
  mute: [
    "....#......",
    "...##......",
    "#####.#...#",
    "#####..#.#.",
    "#####...#..",
    "#####..#.#.",
    "...##.#...#",
    "....#......",
  ],
};
BITMAPS.prev = BITMAPS.next.map((row) => [...row].reverse().join(""));

const SHAPES = Object.fromEntries(
  Object.entries(BITMAPS).map(([name, rows]) => {
    let d = "";
    rows.forEach((row, y) => {
      for (const run of row.matchAll(/#+/g)) d += `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`;
    });
    return [name, { d, w: rows[0].length, h: rows.length }];
  })
);

export default function Icon({ name, scale = 2 }) {
  const { d, w, h } = SHAPES[name];
  return (
    <svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
