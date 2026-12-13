// Slope and wetness masks. The engine supplies heightAt(x,y) in meters and
// wetnessAt(x,y) in 0..1 (0 dry, 1 wet).
import { subRng } from './rng.mjs';

export function slopeDegrees(heightAt, x, y, step = 0.5) {
  const dx = (heightAt(x + step, y) - heightAt(x - step, y)) / (2 * step);
  const dy = (heightAt(x, y + step) - heightAt(x, y - step)) / (2 * step);
  return (Math.atan(Math.hypot(dx, dy)) * 180) / Math.PI;
}

// 1 on gentle ground, fading to 0 over `softness` degrees, 0 above Steepness.
export function slopeKeep(deg, steepness = 35, softness = 5) {
  if (deg >= steepness) return 0;
  if (deg <= steepness - softness) return 1;
  return (steepness - deg) / softness;
}

// wetness: -1 prefers dry, 0 no preference, +1 prefers wet.
export function wetnessKeep(wet, wetness = 0) {
  const miss = wetness > 0 ? 1 - wet : wet;
  return Math.min(1, Math.max(0, 1 - Math.abs(wetness) * miss));
}

export function applyMasks(points, { heightAt, wetnessAt, steepness = 35, wetness = 0, seed = 1 } = {}) {
  const rand = subRng(seed, 'masks');
  return points.filter((p) => {
    let keep = 1;
    if (heightAt) keep *= slopeKeep(slopeDegrees(heightAt, p.x, p.y), steepness);
    if (wetnessAt) keep *= wetnessKeep(wetnessAt(p.x, p.y), wetness);
    return rand() < keep;
  });
}
