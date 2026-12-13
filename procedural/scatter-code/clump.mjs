// Clumping: thin points so survivors gather round seeded cluster centers.
// clumping 0 keeps every point; 1 keeps almost only points near centers.
import { subRng } from './rng.mjs';

export function clump(points, { width, height, clumping = 0.4, seed = 1, clusterRadius = 12, clusterCount } = {}) {
  if (clumping <= 0) return points.slice();
  const rand = subRng(seed, 'clump');
  const n = clusterCount ?? Math.max(1, Math.round((width * height) / (clusterRadius * clusterRadius * 12)));
  const centers = Array.from({ length: n }, () => ({ x: rand() * width, y: rand() * height }));
  const s2 = 2 * clusterRadius * clusterRadius;
  return points.filter((p) => {
    let best = Infinity;
    for (const c of centers) best = Math.min(best, (p.x - c.x) ** 2 + (p.y - c.y) ** 2);
    const keep = 1 - clumping + clumping * Math.exp(-best / s2);
    return rand() < keep;
  });
}
