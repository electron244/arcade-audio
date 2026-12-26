export const PALETTE = ["#6a3fa0", "#e08a3c", "#4fa5c9", "#c94f7c", "#3f7fa0", "#8a4fc9", "#c9527f", "#2f5216", "#8a5a2f", "#5a5a5a"];

export function colorFor(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 100003;
  return PALETTE[h % PALETTE.length];
}
