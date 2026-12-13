import test from 'node:test';
import assert from 'node:assert/strict';
import { createGapFilter, placeWithGap } from '../gap.mjs';

const o = { count: 800, gap: 2, width: 60, height: 60, seed: 3 };

test('no two accepted points closer than gap (all pairs)', () => {
  const { points } = placeWithGap(o);
  for (let a = 0; a < points.length; a++)
    for (let b = a + 1; b < points.length; b++)
      assert.ok(Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y) >= o.gap);
});

test('determinism', () => {
  assert.deepEqual(placeWithGap(o), placeWithGap(o));
  assert.notDeepEqual(placeWithGap(o).points, placeWithGap({ ...o, seed: 4 }).points);
});

test('placed <= asked and attempts <= count * 4', () => {
  const r = placeWithGap(o);
  assert.ok(r.placed <= r.asked && r.placed === r.points.length);
  assert.ok(r.attempts <= o.count * 4);
  assert.equal(r.asked, o.count);
});

test('gap 0 or unset accepts every candidate', () => {
  const r = placeWithGap({ ...o, gap: 0 });
  assert.equal(r.placed, o.count);
  assert.equal(r.attempts, o.count);
  const f = createGapFilter({ width: 10, height: 10 });
  for (let i = 0; i < 50; i++) assert.ok(f.tryPlace(1, 1));
  assert.equal(f.placed, 50); assert.equal(f.asked, 50);
});

test('custom candidate function is used', () => {
  const r = placeWithGap({ ...o, candidate: (rand) => ({ x: rand() * 10, y: rand() * 10 }) });
  for (const p of r.points) assert.ok(p.x <= 10 && p.y <= 10);
});

test('performance: 20k candidates under 200 ms', () => {
  const t0 = performance.now();
  const r = placeWithGap({ count: 20000, maxAttemptsFactor: 1, gap: 1, width: 200, height: 200, seed: 1 });
  assert.equal(r.attempts, 20000);
  assert.ok(performance.now() - t0 < 200);
});
