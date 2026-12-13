// One call: Poisson disc per species -> clumping -> masks -> edge -> crowding.
import { poissonDisc } from './poisson.mjs';
import { clump } from './clump.mjs';
import { applyMasks } from './masks.mjs';
import { applyEdge } from './edge.mjs';
import { crowd } from './crowding.mjs';
import { hashSeed } from './rng.mjs';

export const DEFAULTS = { spacing: 3, clumping: 0.4, crowding: 0.5, wetness: 0, steepness: 35, edge: 15, maxTries: 30 };

export function scatter(params) {
  const p = { ...DEFAULTS, seed: 1, ...params };
  const list = p.species ?? [{ name: 'tree', priority: 1 }];
  const staged = list.map((s, i) => {
    const sp = { spacing: p.spacing, wetness: p.wetness, steepness: p.steepness, priority: 0, ...s };
    const seed = hashSeed(p.seed, sp.name ?? String(i));
    let pts = poissonDisc({ width: p.width, height: p.height, minDistance: sp.spacing, seed, maxTries: p.maxTries });
    pts = clump(pts, { width: p.width, height: p.height, clumping: p.clumping, seed });
    pts = applyMasks(pts, { heightAt: p.heightAt, wetnessAt: p.wetnessAt, steepness: sp.steepness, wetness: sp.wetness, seed });
    pts = applyEdge(pts, { distanceToEdge: p.distanceToEdge, edge: p.edge, seed });
    return { name: sp.name ?? String(i), radius: sp.spacing, priority: sp.priority, points: pts };
  });
  return crowd(staged, { crowding: p.crowding });
}
