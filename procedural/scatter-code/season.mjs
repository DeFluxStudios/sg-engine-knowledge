// Season tint: a color multiplier [r, g, b] for a plant kind at a point in the year.
// yearProgress 0 = 1 Jan, 0.25 ~ 1 Apr, 0.5 ~ 1 Jul, 0.75 ~ 1 Oct (northern hemisphere).
// A simple artistic model, not botanical data.
const KEYS = {
  //            Jan (winter)        Apr (spring)        Jul (summer)  Oct (autumn)
  deciduous: [[0.85, 0.82, 0.75], [0.95, 1.12, 0.85], [1, 1, 1], [1.25, 0.85, 0.55]],
  evergreen: [[0.92, 0.95, 0.92], [0.98, 1.02, 0.98], [1, 1, 1], [0.97, 0.98, 0.96]],
  fixed:     [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]],
};
export const SEASON_KEYS = KEYS;

export function seasonTint(yearProgress, kind = 'fixed', { southern = false, strength = 1 } = {}) {
  const keys = KEYS[kind] ?? KEYS.fixed;
  let t = Number(yearProgress) || 0;
  if (southern) t += 0.5;
  t = ((t % 1) + 1) % 1;                       // wrap into 0..1
  const pos = t * 4, i = Math.floor(pos) % 4, f = pos - Math.floor(pos);
  const w = (1 - Math.cos(Math.PI * f)) / 2;   // smooth: flat at each key, no jump at the wrap
  const a = keys[i], b = keys[(i + 1) % 4];
  const s = Math.min(1, Math.max(0, strength));
  return [0, 1, 2].map((k) => 1 + s * (a[k] + (b[k] - a[k]) * w - 1));
}
