// Minimum-gap filter for one kind of plant. Feed it candidate spots one at a
// time; it accepts a spot only if no accepted spot is closer than `gap`.
// A background grid with cell size = gap means only the 3x3 cells around a
// candidate need checking, so each check is O(1) on average.
// Same kind only (one filter per kind); spacing between kinds is crowding.mjs.
import { makeRng } from './rng.mjs';

export function createGapFilter({ gap = 0, width = 0, height = 0 } = {}) {
  const points = [];
  const state = { placed: 0, asked: 0, points };
  if (!(gap > 0)) {
    state.tryPlace = (x, y) => { state.asked++; points.push({ x, y }); state.placed++; return true; };
    return state;
  }
  const cols = Math.max(1, Math.ceil(width / gap)), rows = Math.max(1, Math.ceil(height / gap));
  const cells = new Map(); // key -> array of points (Map so out-of-range spots still work)
  const cellOf = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v / gap)));
  const g2 = gap * gap;
  state.tryPlace = (x, y) => {
    state.asked++;
    const cx = cellOf(x, cols), cy = cellOf(y, rows);
    for (let j = cy - 1; j <= cy + 1; j++)
      for (let i = cx - 1; i <= cx + 1; i++) {
        const list = cells.get(j * cols + i);
        if (!list || i < 0 || i >= cols) continue;
        for (const q of list) if ((x - q.x) ** 2 + (y - q.y) ** 2 < g2) return false;
      }
    const p = { x, y };
    const key = cy * cols + cx;
    (cells.get(key) ?? cells.set(key, []).get(key)).push(p);
    points.push(p);
    state.placed++;
    return true;
  };
  return state;
}

// Draw candidates until `count` are placed or count*maxAttemptsFactor tries are used.
// `candidate(rand)` may supply the engine's own spot rule; it must return {x, y}.
export function placeWithGap({ count, gap = 0, width, height, seed = 1, maxAttemptsFactor = 4, candidate } = {}) {
  const rand = makeRng(seed);
  const next = candidate ?? ((r) => ({ x: r() * width, y: r() * height }));
  const f = createGapFilter({ gap, width, height });
  const maxAttempts = count * maxAttemptsFactor;
  let attempts = 0;
  while (f.placed < count && attempts < maxAttempts) {
    const c = next(rand);
    attempts++;
    f.tryPlace(c.x, c.y);
  }
  return { points: f.points, placed: f.placed, asked: count, attempts };
}
