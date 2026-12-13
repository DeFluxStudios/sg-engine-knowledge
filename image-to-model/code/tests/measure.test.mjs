import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { measure, suggestCategory, convexHull, polygonArea } from '../measure.mjs';
import { cutOut } from '../cutout.mjs';
import { paint, figureImage, ellipseShape } from '../test-fixtures/fixtures.mjs';

const outlineOf = (img) => cutOut(img).outline;

test('rectangle: size, aspect, convexity, symmetry, straightness', () => {
  const rect = [[10, 10], [110, 10], [110, 210], [10, 210]];
  const m = measure(rect, { realHeightM: 2 });
  assert.equal(m.heightPx, 200); // seen failing: flipped assertion
  assert.equal(m.widthPx, 100); // seen failing: flipped assertion
  assert.equal(m.aspect, 2); // seen failing: aspect computed as width / height
  assert.ok(Math.abs(m.convexity - 1) < 1e-9); // seen failing: flipped assertion
  assert.ok(m.symmetry.iou > 0.98, `iou ${m.symmetry.iou}`); // seen failing: mirror index replaced by x + 20 (no real mirror)
  assert.ok(m.straightness > 0.8, `straightness ${m.straightness}`); // seen failing: window threshold 0.015 changed to -1
  assert.equal(m.meters.width, 1); // seen failing: flipped assertion
  assert.equal(suggestCategory(m).suggested, 'prop-boxy'); // seen failing: flipped assertion
});

test('convex hull of an L shape', () => {
  const L = [[0, 0], [10, 0], [10, 2], [2, 2], [2, 10], [0, 10]];
  assert.equal(polygonArea(convexHull(L)), 10 * 10 - 0.5 * 8 * 8); // seen failing: hull cross test <= changed to >=
  assert.ok(Math.abs(measure(L).convexity - 36 / 68) < 1e-9); // seen failing: flipped assertion
});

test('A-pose figure: five limbs, symmetric, humanoid suggested', () => {
  const m = measure(outlineOf(figureImage()), { realHeightM: 1.8 });
  assert.equal(m.branches, 5); // seen failing: junction test by crossing number replaced by neighbor count >= 3
  assert.ok(m.aspect > 1.8 && m.aspect < 2.3, `aspect ${m.aspect}`); // seen failing: flipped assertion
  assert.ok(m.symmetry.iou > 0.9); // seen failing: flipped assertion
  assert.ok(Math.abs(m.symmetry.axisX - 80) < 2, `axis ${m.symmetry.axisX}`); // seen failing: flipped assertion
  assert.ok(m.body.legRatio > 0.4 && m.body.legRatio < 0.55, `leg ${m.body.legRatio}`); // seen failing: flipped assertion
  assert.ok(m.body.headRatio > 0.1 && m.body.headRatio < 0.2, `head ${m.body.headRatio}`); // seen failing: flipped assertion
  assert.ok(m.head.top < 16); // seen failing: flipped assertion
  assert.ok(Math.abs(m.meters.height - 1.8) < 1e-9); // seen failing: flipped assertion
  const s = suggestCategory(m);
  assert.equal(s.suggested, 'humanoid'); // seen failing: humanoid rule aspect threshold set to 3
  assert.equal(s.scores.humanoid, 1); // seen failing: flipped assertion
  assert.ok(s.reasons[0].startsWith('humanoid:')); // seen failing: flipped assertion
});

test('lumpy round shape is not a prop-boxy and has at most 2 branches', () => {
  const blob = (x, y) => { const a = Math.atan2(y - 210, x - 230); return Math.hypot(x - 230, y - 210) < 170 * (1 + 0.08 * Math.sin(3 * a) + 0.05 * Math.cos(7 * a)); };
  const m = measure(outlineOf(paint(460, 420, blob)));
  assert.equal(m.straightnessReliable, true); // seen failing: flipped assertion
  assert.ok(m.branches <= 2, `branches ${m.branches}`); // seen failing: pruning length 0.08 changed to 0
  assert.ok(m.straightness < 0.3, `straightness ${m.straightness}`); // seen failing: flipped assertion
  assert.notEqual(suggestCategory(m).suggested, 'prop-boxy'); // seen failing: flipped assertion
});

test('long thin shape suggests serpent; flat option suggests prop-flat; nothing else is blob', () => {
  const snake = (x, y) => x > 20 && x < 580 && Math.abs(y - (60 + 25 * Math.sin(x / 45))) < 10;
  const m = measure(outlineOf(paint(600, 120, snake)));
  assert.equal(suggestCategory(m).suggested, 'serpent'); // seen failing: flipped assertion
  const star = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 20 : 100; star.push([150 + r * Math.cos(a), 150 + r * Math.sin(a)]); }
  const ms = measure(star);
  assert.equal(suggestCategory(ms, { flat: true }).suggested, 'prop-flat'); // seen failing: flipped assertion
  const tri = measure([[0, 0], [100, 0], [50, 30]]);
  assert.ok(typeof suggestCategory(tri).suggested === 'string'); // seen failing: flipped assertion
});

test('measure is deterministic', () => {
  const o = outlineOf(figureImage());
  const h = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
  assert.equal(h(measure(o)), h(measure(o.map((p) => p.slice())))); // seen failing: flipped assertion
  assert.throws(() => measure([[0, 0]])); // seen failing: flipped assertion
});
