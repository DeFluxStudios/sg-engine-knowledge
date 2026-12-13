import test from 'node:test';
import assert from 'node:assert/strict';
import { poissonDisc } from '../poisson.mjs';
import { crowd } from '../crowding.mjs';

const mk = () => [
  { name: 'oak', radius: 6, priority: 2, points: poissonDisc({ width: 80, height: 80, minDistance: 6, seed: 1 }) },
  { name: 'shrub', radius: 2, priority: 1, points: poissonDisc({ width: 80, height: 80, minDistance: 2, seed: 2 }) },
  { name: 'fern', radius: 1, priority: 0, points: poissonDisc({ width: 80, height: 80, minDistance: 1, seed: 3 }) },
];

test('determinism', () => {
  assert.deepEqual(crowd(mk(), { crowding: 0.5 }), crowd(mk(), { crowding: 0.5 }));
});

test('no cross-species pair closer than max(radius) * Crowding; top priority untouched', () => {
  for (const crowding of [0.25, 0.5, 1]) {
    const input = mk(), out = crowd(input, { crowding });
    assert.equal(out[0].points.length, input[0].points.length);
    for (let a = 0; a < out.length; a++)
      for (let b = a + 1; b < out.length; b++) {
        const lim = Math.max(out[a].radius, out[b].radius) * crowding;
        for (const p of out[a].points) for (const q of out[b].points)
          assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= lim);
      }
  }
});

test('more Crowding removes more low-priority points', () => {
  const n = (c) => crowd(mk(), { crowding: c })[2].points.length;
  assert.ok(n(0) > n(0.5) && n(0.5) > n(1));
});
