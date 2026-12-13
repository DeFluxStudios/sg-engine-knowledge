// Poisson disc placement in a rectangle, after Bridson 2007.
import { makeRng } from './rng.mjs';

export function poissonDisc({ width, height, minDistance = 3, seed = 1, maxTries = 30 }) {
  const rand = makeRng(seed);
  const r = minDistance, r2 = r * r;
  const cell = r / Math.SQRT2; // a cell this size holds at most one point
  const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
  const grid = new Int32Array(cols * rows).fill(-1);
  const points = [], active = [];

  const add = (x, y) => {
    grid[Math.floor(y / cell) * cols + Math.floor(x / cell)] = points.length;
    active.push(points.length);
    points.push({ x, y });
  };
  const farEnough = (x, y) => {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    for (let j = Math.max(0, cy - 2); j <= Math.min(rows - 1, cy + 2); j++)
      for (let i = Math.max(0, cx - 2); i <= Math.min(cols - 1, cx + 2); i++) {
        const k = grid[j * cols + i];
        if (k < 0) continue;
        const dx = points[k].x - x, dy = points[k].y - y;
        if (dx * dx + dy * dy < r2) return false;
      }
    return true;
  };

  add(rand() * width, rand() * height);
  while (active.length) {
    const ai = Math.floor(rand() * active.length);
    const p = points[active[ai]];
    let found = false;
    for (let t = 0; t < maxTries; t++) {
      const ang = rand() * 2 * Math.PI;
      const d = r * Math.sqrt(1 + 3 * rand()); // uniform by area in the ring r..2r
      const x = p.x + Math.cos(ang) * d, y = p.y + Math.sin(ang) * d;
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      if (farEnough(x, y)) { add(x, y); found = true; break; }
    }
    if (!found) { active[ai] = active[active.length - 1]; active.pop(); }
  }
  return points;
}
