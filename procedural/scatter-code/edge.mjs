// Forest-edge falloff. distanceToEdge(x,y) gives meters inside the forest
// (negative = outside). Density rises smoothly from 0 at the edge to full at `edge` meters in.
import { subRng } from './rng.mjs';

export function edgeKeep(d, edge = 15) {
  if (d <= 0) return 0;
  if (edge <= 0 || d >= edge) return 1;
  const t = d / edge;
  return t * t * (3 - 2 * t);
}

export function applyEdge(points, { distanceToEdge, edge = 15, seed = 1 } = {}) {
  if (!distanceToEdge) return points.slice();
  const rand = subRng(seed, 'edge');
  return points.filter((p) => rand() < edgeKeep(distanceToEdge(p.x, p.y), edge));
}
