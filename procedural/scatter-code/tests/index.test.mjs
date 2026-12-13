import test from 'node:test';
import assert from 'node:assert/strict';
import { scatter, DEFAULTS } from '../index.mjs';
import { minPairDistance } from './helpers.mjs';

const params = {
  width: 120, height: 120, seed: 'valley',
  species: [{ name: 'pine', spacing: 4, priority: 2 }, { name: 'bush', spacing: 1.5, priority: 1, wetness: 0.5 }],
  heightAt: (x, y) => 0.2 * x, wetnessAt: (x, y) => y / 120, distanceToEdge: (x, y) => y,
};

test('defaults match natural-scatter.md', () => {
  assert.deepEqual(DEFAULTS, { spacing: 3, clumping: 0.4, crowding: 0.5, wetness: 0, steepness: 35, edge: 15, maxTries: 30 });
});

test('determinism', () => {
  assert.deepEqual(scatter(params), scatter(params));
  assert.notDeepEqual(scatter(params), scatter({ ...params, seed: 'hill' }));
});

test('per-species spacing kept and crowding rule held', () => {
  const [pine, bush] = scatter(params);
  assert.ok(pine.points.length > 0 && bush.points.length > 0);
  assert.ok(minPairDistance(pine.points) >= 4 - 1e-9);
  for (const p of pine.points) for (const q of bush.points) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 4 * 0.5);
});

test('performance: full chain 200x200 m at 3 m under 1 s', () => {
  const t = performance.now();
  scatter({ width: 200, height: 200, seed: 1 });
  assert.ok(performance.now() - t < 1000);
});
