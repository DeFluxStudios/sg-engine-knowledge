import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { qualityGate, pca } from '../gate.mjs';
import { boxGeometry, slabGeometry, latheGeometry, blobGeometry, creatureGeometry, flatColors, variedColors, paint, ellipseShape } from '../test-fixtures/fixtures.mjs';

const colored = (g) => ({ ...g, colors: variedColors(g.positions.length / 3) });
const rules = (r) => r.failures.map((f) => f.rule);

test('box fails as a box', () => {
  const r = qualityGate(colored(boxGeometry()));
  assert.ok(rules(r).includes('box')); // seen failing: box threshold set to 1.1
  assert.equal(r.pass, false); // seen failing: flipped assertion
});

test('constant-depth extruded slab fails as a slab', () => {
  const r = qualityGate(colored(slabGeometry(0.3)));
  assert.ok(rules(r).includes('slab')); // seen failing: cap test |n.axis| > 0.999 changed to > 2 (caps never counted)
  assert.equal(r.pass, false); // seen failing: flipped assertion
  assert.ok(!rules(r).includes('box')); // seen failing: flipped assertion
});

test('single lathe fails as a lathe', () => {
  const r = qualityGate(colored(latheGeometry()));
  assert.ok(rules(r).includes('lathe')); // seen failing: lathe threshold set to 0
  assert.equal(r.pass, false); // seen failing: flipped assertion
  assert.ok(!rules(r).includes('slab')); // seen failing: flipped assertion
});

test('flat color fails; no color fails; flat texture fails', () => {
  const g = blobGeometry();
  const n = g.positions.length / 3;
  assert.deepEqual(rules(qualityGate({ ...g, colors: flatColors(n) })), ['flat-color']); // seen failing: flat-color thresholds set to 0 (flatColor and minColors)
  assert.deepEqual(rules(qualityGate({ positions: g.positions, indices: g.indices })), ['flat-color']); // seen failing: flipped assertion
  const tex = paint(32, 32, () => false, { noise: 0 });
  assert.deepEqual(rules(qualityGate({ positions: g.positions, indices: g.indices, texture: tex })), ['flat-color']); // seen failing: flipped assertion
  const tex2 = paint(32, 32, ellipseShape(16, 16, 10, 8), { noise: 20 });
  assert.equal(qualityGate({ positions: g.positions, indices: g.indices, texture: tex2 }).pass, true); // seen failing: flipped assertion
});

test('organic shapes pass: lumpy sphere and multi-limb creature', () => {
  const blob = qualityGate(blobGeometry({ seed: 11 }));
  assert.equal(blob.pass, true, JSON.stringify(blob.failures)); // seen failing: lathe threshold raised to 0.2
  const cr = qualityGate(creatureGeometry());
  assert.equal(cr.pass, true, JSON.stringify(cr.failures)); // seen failing: slab threshold lowered to 0.05
  const thinBlob = qualityGate(blobGeometry({ rz: 0.25, seed: 12 }));
  assert.equal(thinBlob.pass, true, JSON.stringify(thinBlob.failures)); // seen failing: flipped assertion
});

test('PCA axes and determinism', () => {
  const { axes } = pca(boxGeometry(1, 4, 0.5).positions);
  assert.ok(Math.abs(Math.abs(axes[0][1]) - 1) < 1e-9); // seen failing: eigen sort ascending instead of descending
  const h = (g) => createHash('sha256').update(Buffer.from(g.positions.buffer)).digest('hex');
  assert.equal(h(creatureGeometry()), h(creatureGeometry())); // seen failing: flipped assertion
  assert.equal(JSON.stringify(qualityGate(creatureGeometry())), JSON.stringify(qualityGate(creatureGeometry()))); // seen failing: flipped assertion
  assert.equal(qualityGate({ positions: new Float32Array(3) }).pass, false); // seen failing: flipped assertion
});
