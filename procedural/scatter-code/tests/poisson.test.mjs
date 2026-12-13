import test from 'node:test';
import assert from 'node:assert/strict';
import { poissonDisc } from '../poisson.mjs';
import { minPairDistance } from './helpers.mjs';

const opts = { width: 60, height: 40, minDistance: 3, seed: 42 };

test('determinism', () => {
  assert.deepEqual(poissonDisc(opts), poissonDisc(opts));
  assert.notDeepEqual(poissonDisc(opts), poissonDisc({ ...opts, seed: 43 }));
});

test('minimum distance never violated and points inside rect', () => {
  const pts = poissonDisc(opts);
  assert.ok(minPairDistance(pts) >= 3 - 1e-9);
  assert.ok(pts.every((p) => p.x >= 0 && p.x < 60 && p.y >= 0 && p.y < 40));
});

test('count within expected density bounds', () => {
  // Bridson fills give roughly 0.6-0.75 points per r^2 / ... ; use loose physical bounds:
  // upper: hexagonal packing area sqrt(3)/2 r^2 per point; lower: one point per (2r)^2.
  const pts = poissonDisc(opts), area = 60 * 40, r = 3;
  assert.ok(pts.length <= area / ((Math.sqrt(3) / 2) * r * r) * 1.1, `too many: ${pts.length}`);
  assert.ok(pts.length >= area / (4 * r * r), `too few: ${pts.length}`);
});

test('performance: 200x200 m at 3 m in under 1 s', () => {
  const t = performance.now();
  const pts = poissonDisc({ width: 200, height: 200, minDistance: 3, seed: 1 });
  const ms = performance.now() - t;
  assert.ok(ms < 1000, `took ${ms} ms`);
  assert.ok(pts.length > 2000);
});
