import test from 'node:test';
import assert from 'node:assert/strict';
import { poissonDisc } from '../poisson.mjs';
import { clump } from '../clump.mjs';

const W = 200, H = 200;
const base = poissonDisc({ width: W, height: H, minDistance: 3, seed: 5 });

// Index of dispersion of counts in 20 m cells: 1 ~ random, higher = more clustered.
function dispersion(pts) {
  const n = 10, counts = new Array(n * n).fill(0);
  for (const p of pts) counts[Math.floor(p.y / 20) * n + Math.floor(p.x / 20)]++;
  const mean = counts.reduce((a, b) => a + b) / counts.length;
  const v = counts.reduce((a, c) => a + (c - mean) ** 2, 0) / counts.length;
  return v / mean;
}

test('determinism', () => {
  const o = { width: W, height: H, clumping: 0.5, seed: 9 };
  assert.deepEqual(clump(base, o), clump(base, o));
  assert.notDeepEqual(clump(base, o), clump(base, { ...o, seed: 10 }));
});

test('clumping 0 keeps everything', () => {
  assert.equal(clump(base, { width: W, height: H, clumping: 0 }).length, base.length);
});

test('clustering statistic rises monotonically with Clumping', () => {
  const stats = [0, 0.25, 0.5, 0.75, 1].map((c) => {
    let s = 0;
    for (let seed = 1; seed <= 5; seed++) s += dispersion(clump(base, { width: W, height: H, clumping: c, seed }));
    return s / 5;
  });
  for (let i = 1; i < stats.length; i++) assert.ok(stats[i] > stats[i - 1], stats.join(', '));
});
