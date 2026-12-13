import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cutOut, signedArea } from '../cutout.mjs';
import { paint, figureImage, figureShape, ellipseShape } from '../test-fixtures/fixtures.mjs';

const hashJSON = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');

test('ellipse on a noisy plain background', () => {
  const img = paint(120, 100, ellipseShape(60, 50, 40, 30));
  const r = cutOut(img);
  const expected = Math.PI * 40 * 30;
  assert.ok(Math.abs(r.areaPx - expected) / expected < 0.03, `area ${r.areaPx}`); // seen failing: set bgTolerance default to 200 (no foreground)
  assert.deepEqual(r.bbox, { x: 20, y: 20, w: 80, h: 60 }); // seen failing: flipped assertion
  assert.ok(Math.abs(r.background.r - 235) <= 2); // seen failing: used mean of first border pixel only (r = d[0] + 10)
  assert.ok(r.confidence > 0.7, `confidence ${r.confidence}`); // seen failing: flipped assertion
  assert.ok(r.outline.length >= 8 && r.outline.length < 60, `points ${r.outline.length}`); // seen failing: simplifyPx 0 (hundreds of points)
  assert.ok(signedArea(r.outline) > 0); // seen failing: winding fix inverted (reverse when area > 0)
  assert.ok(Math.abs(signedArea(r.outline) - expected) / expected < 0.06); // seen failing: flipped assertion
});

test('keeps the largest component and fills holes', () => {
  const ring = (x, y) => { const d = Math.hypot(x - 50, y - 50); return d < 30 && d > 12; };
  const speck = ellipseShape(90, 10, 3, 3);
  const r = cutOut(paint(100, 100, (x, y) => ring(x, y) || speck(x, y)));
  const holeFilled = r.mask[50 * 100 + 50];
  assert.equal(holeFilled, 1); // seen failing: fillHoles: false forced in cutOut
  assert.equal(r.mask[10 * 100 + 90], 0); // seen failing: largestComponent returned its input
});

test('low confidence when the border is busy', () => {
  const img = paint(100, 100, ellipseShape(50, 50, 30, 30), { noise: 60 });
  const r = cutOut(img);
  assert.equal(r.lowConfidence, true); // seen failing: flipped assertion
  assert.ok(r.reasons.includes('background is not plain near the border')); // seen failing: flipped assertion
});

test('empty picture gives no outline', () => {
  const r = cutOut(paint(40, 40, () => false));
  assert.deepEqual(r.outline, []); // seen failing: flipped assertion
  assert.equal(r.confidence, 0); // seen failing: flipped assertion
});

test('figure: outline is deterministic and roughly covers the drawn shape', () => {
  const a = cutOut(figureImage()), b = cutOut(figureImage());
  assert.equal(hashJSON(a.outline), hashJSON(b.outline)); // seen failing: flipped assertion
  assert.equal(createHash('sha256').update(a.mask).digest('hex'), createHash('sha256').update(b.mask).digest('hex')); // seen failing: flipped assertion
  const f = figureShape(); let n = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 160; x++) if (f(x + 0.5, y + 0.5)) n++;
  assert.ok(Math.abs(a.areaPx - n) / n < 0.02, `${a.areaPx} vs ${n}`); // seen failing: flipped assertion
});

test('4-connectivity option still traces a closed outline', () => {
  const r = cutOut(paint(80, 80, ellipseShape(40, 40, 20, 25)), { connectivity: 4 });
  assert.ok(r.outline.length >= 6); // seen failing: flipped assertion
});
