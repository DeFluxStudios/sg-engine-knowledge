import test from 'node:test';
import assert from 'node:assert/strict';
import { poissonDisc } from '../poisson.mjs';
import { applyEdge, edgeKeep } from '../edge.mjs';

const pts = poissonDisc({ width: 100, height: 60, minDistance: 2, seed: 8 });
const distanceToEdge = (x) => x - 10; // forest boundary at x = 10, forest to the right

test('determinism', () => {
  const o = { distanceToEdge, edge: 15, seed: 1 };
  assert.deepEqual(applyEdge(pts, o), applyEdge(pts, o));
  assert.notDeepEqual(applyEdge(pts, o), applyEdge(pts, { ...o, seed: 2 }));
});

test('density lower near the edge than deep inside, zero outside', () => {
  const kept = applyEdge(pts, { distanceToEdge, edge: 15, seed: 1 });
  const band = (a, b, s) => s.filter((p) => p.x >= a && p.x < b).length;
  assert.equal(band(0, 10, kept), 0);
  const nearRatio = band(10, 20, kept) / band(10, 20, pts);
  const deepRatio = band(40, 100, kept) / band(40, 100, pts);
  assert.equal(deepRatio, 1);
  assert.ok(nearRatio < 0.6, String(nearRatio));
  assert.ok(edgeKeep(5) < edgeKeep(10) && edgeKeep(15) === 1);
});
