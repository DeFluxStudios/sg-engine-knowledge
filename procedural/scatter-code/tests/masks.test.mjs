import test from 'node:test';
import assert from 'node:assert/strict';
import { poissonDisc } from '../poisson.mjs';
import { applyMasks, slopeDegrees, slopeKeep, wetnessKeep } from '../masks.mjs';

const pts = poissonDisc({ width: 100, height: 100, minDistance: 2, seed: 4 });
// Slope grows with x: height = x^2 / 100, so slope angle = atan(x / 50).
const heightAt = (x) => (x * x) / 100;

test('slopeDegrees on a plane', () => {
  assert.ok(Math.abs(slopeDegrees((x) => x, 3, 3) - 45) < 1e-9);
});

test('no kept point steeper than Steepness', () => {
  const kept = applyMasks(pts, { heightAt, steepness: 35, seed: 1 });
  assert.ok(kept.length > 0 && kept.length < pts.length);
  for (const p of kept) assert.ok(slopeDegrees(heightAt, p.x, p.y) < 35);
});

test('determinism', () => {
  const o = { heightAt, wetnessAt: (x, y) => y / 100, wetness: 0.8, seed: 3 };
  assert.deepEqual(applyMasks(pts, o), applyMasks(pts, o));
  assert.notDeepEqual(applyMasks(pts, o), applyMasks(pts, { ...o, seed: 4 }));
});

test('wetness preference', () => {
  assert.equal(wetnessKeep(0.2, 0), 1);
  assert.ok(wetnessKeep(0.9, 1) > wetnessKeep(0.1, 1));
  assert.ok(wetnessKeep(0.1, -1) > wetnessKeep(0.9, -1));
  const wetnessAt = (x, y) => y / 100;
  const kept = applyMasks(pts, { wetnessAt, wetness: 1, seed: 2 });
  const wetHalf = kept.filter((p) => p.y > 50).length;
  assert.ok(wetHalf > (kept.length - wetHalf) * 1.5);
  assert.equal(slopeKeep(10), 1);
});
