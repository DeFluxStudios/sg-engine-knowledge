import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRock, makeRockLOD, makeRockSet, TIERS } from '../rock.mjs';

const S = { size: 1.5, roughness: 0.7, flatness: 0.4, cracks: 0.6, sharpness: 0.5 };
const bytes = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);

test('same seed and settings give byte-identical arrays', () => {
  const a = makeRock(42, S), b = makeRock(42, S);
  for (const k of ['positions', 'normals', 'uvs', 'indices']) assert.ok(bytes(a[k]).equals(bytes(b[k])), k);
});

test('different seed gives different positions', () => {
  assert.ok(!bytes(makeRock(42, S).positions).equals(bytes(makeRock(43, S).positions)));
});

test('exact triangle counts per tier', () => {
  makeRockSet(7, S).forEach((m, d) => {
    assert.equal(m.triangleCount, TIERS[d]);
    assert.equal(m.indices.length, TIERS[d] * 3);
  });
  assert.deepEqual(TIERS, [5120, 1280, 320]);
});

test('indices in range, no NaN, unit normals, UVs in [0,1]', () => {
  for (const seed of [1, 2, 'boulder']) for (const m of makeRockSet(seed, S)) {
    const vc = m.positions.length / 3;
    for (const i of m.indices) assert.ok(i < vc);
    for (const k of ['positions', 'normals', 'uvs']) for (const x of m[k]) assert.ok(Number.isFinite(x), k);
    for (let i = 0; i < vc; i++) {
      const l = Math.hypot(m.normals[i * 3], m.normals[i * 3 + 1], m.normals[i * 3 + 2]);
      assert.ok(Math.abs(l - 1) < 1e-5);
    }
    for (const u of m.uvs) assert.ok(u >= 0 && u <= 1);
  }
});

test('bounding radius scales with size', () => {
  const r1 = makeRock(5, { ...S, size: 1 }).boundingRadius, r3 = makeRock(5, { ...S, size: 3 }).boundingRadius;
  assert.ok(Math.abs(r3 / r1 - 3) < 1e-5);
  const box = makeRock(5, S).collisionBox;
  for (let k = 0; k < 3; k++) assert.ok(box.min[k] < 0 && box.max[k] > 0);
});

test('distance version keeps the silhouette (mean radius within 3% of size)', () => {
  for (const seed of [1, 99, 'cliff']) {
    const full = makeRock(seed, S), far = makeRockLOD(seed, S);
    assert.equal(far.triangleCount, 320);
    // the first 12 vertices (icosahedron corners) are identical across tiers
    for (let i = 0; i < 36; i++) assert.equal(full.positions[i], far.positions[i]);
    const mean = (m) => { let s = 0; const n = m.positions.length / 3; for (let i = 0; i < n; i++) s += Math.hypot(m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2]); return s / n; };
    assert.ok(Math.abs(mean(full) - mean(far)) / S.size < 0.03, `${mean(full)} vs ${mean(far)}`);
  }
});
