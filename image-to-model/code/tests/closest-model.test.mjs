import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import * as CM from '../closest-model.mjs';
import { pickClosestModel, CANON, CHAINS, MATCH_KEYS, SLIDERS, RANGE, sliderFactor, factorToSlider, toAppearance } from '../closest-model.mjs';
import { measure } from '../measure.mjs';
import { cutOut } from '../cutout.mjs';
import { partsManifest, foxLegs, figureImage, paint } from '../test-fixtures/fixtures.mjs';

// The real per-base table (read only). Tests use its entries as fixtures.
const TABLE = JSON.parse(readFileSync(new URL('../../data/character-bases.json', import.meta.url), 'utf8'));
const BASES = TABLE.bases;
const base = (id) => structuredClone(BASES.find((b) => b.id === id));
const meas = (joints, height = 1.78) => ({ meters: { height }, joints: { ...joints } });

test('CANON is the 21 joints in the brief order', () => {
  assert.equal(CANON.length, 21); // seen failing: flipped assertion
  assert.equal(CANON.join(','), 'hips,spine,chest,neck,head,shoulder.L,upperArm.L,foreArm.L,hand.L,shoulder.R,upperArm.R,foreArm.R,hand.R,upLeg.L,leg.L,foot.L,toe.L,upLeg.R,leg.R,foot.R,toe.R'); // seen failing: swapped hand.L and foreArm.L in CANON
  for (const k of Object.keys(CHAINS)) for (const j of CHAINS[k]) assert.ok(CANON.includes(j), j); // seen failing: flipped assertion
});

// Changed: bases now come from character-bases.json and always carry joints ratios, so
// "height only" became "equal ratios: nearest height wins". The old kind filter is gone.
test('equal ratios: nearest height wins', () => {
  const a = { ...base('cool-man'), id: 'tall', heightM: 1.9 }, b = { ...base('cool-man'), id: 'short', heightM: 1.6 };
  const r = pickClosestModel(meas(a.joints), { bases: [b, a], realHeightM: 1.88 });
  assert.equal(r.baseId, 'tall'); // seen failing: height term replaced by constant 0 in pickClosestModel
  assert.ok(Math.abs(r.reshape.overall - 1.88 / 1.9) < 1e-12); // seen failing: flipped assertion
  assert.equal(r.baseUrl, '/sg-assets/characters/cool-man.glb'); // seen failing: flipped assertion
});

test('matching uses the joints ratios: same height, closer ratios win', () => {
  // fuse-civilian-1, lovesart-male and meshbase-male-slender are all 1.78 m tall.
  const bases = [base('lovesart-male'), base('meshbase-male-slender'), base('fuse-civilian-1')];
  const r = pickClosestModel(meas(base('fuse-civilian-1').joints, 1.78), { bases });
  assert.equal(r.baseId, 'fuse-civilian-1'); // seen failing: ratio terms read e.silhouette instead of e.joints in pickClosestModel
  const r2 = pickClosestModel(meas(base('meshbase-male-slender').joints, 1.78), { bases });
  assert.equal(r2.baseId, 'meshbase-male-slender'); // seen failing: ratio terms skipped in pickClosestModel (all tie on height, gave fuse-civilian-1 by id)
  // Changed: the measurement copies the base joints, which now include neckRatio, so that term may appear too.
  for (const s of r.scoreBreakdown) for (const k of Object.keys(s.terms)) assert.ok(k === 'height' || MATCH_KEYS.includes(k) || k === 'neckRatio', k); // seen failing: flipped assertion
  // Changing the T-pose silhouette numbers changes nothing.
  const odd = bases.map((b) => ({ ...b, silhouette: { aspect: 9, shoulderRatio: 9, hipRatio: 9, legRatio: 9, armRatio: 9, headRatio: 9 } }));
  assert.equal(pickClosestModel(meas(base('fuse-civilian-1').joints, 1.78), { bases: odd }).baseId, 'fuse-civilian-1'); // seen failing: flipped assertion
});

test('every base with sound joints is found from its own ratios and height', () => {
  for (const b of BASES) {
    if (b.joints.headRatio <= 0) continue; // dnc44 pair: suspect joints, flagged in the file
    assert.equal(pickClosestModel(meas(b.joints, b.heightM), { bases: TABLE }).baseId, b.id); // seen failing: flipped assertion
  }
});

// Changed: was "slider outputs stay within their ranges" with 0..1 and 0.25-0.75 clamps.
// The no-maximum rule (Oct 2026) removes every appearance clamp: values come through
// exact, with warnings outside 0..1, and rootScale is fixed at 1 (height carries stature).
test('slider outputs are exact and unclamped, with warnings outside 0..1', () => {
  const same = pickClosestModel(meas(base('cool-man').joints, 1.8), { bases: [base('cool-man')] });
  assert.deepEqual(same.appearance, { height: 0.5, build: 0.5, shoulders: 0.5, muscle: 0.5, headSize: 0.5 }); // seen failing: 0.5 in factorToSlider changed to 0.4
  assert.deepEqual(same.warnings, []); // seen failing: warning pushed for every slider in toAppearance
  assert.equal(same.rootScale, 1); // seen failing: flipped assertion
  const cm = base('cool-man');
  const huge = pickClosestModel(meas({ headRatio: 0.9, shoulderWidthRatio: 0.9, hipWidthRatio: 0.9, legRatio: 0.9, armRatio: 0.9 }, 3), { bases: [cm] });
  assert.deepEqual(Object.keys(huge.appearance), SLIDERS); // seen failing: flipped assertion
  assert.ok(Math.abs(huge.appearance.height - (0.5 + (3 / 1.8 - 1) / 0.28)) < 1e-12); // seen failing: 0..1 clamp re-added in toAppearance
  assert.ok(Math.abs(huge.appearance.build - (0.5 + (0.9 / cm.joints.hipWidthRatio - 1) / 0.44)) < 1e-12); // seen failing: appearance taken from the REGION_RANGE-clamped reshape
  for (const k of ['height', 'build', 'shoulders', 'headSize']) assert.ok(huge.appearance[k] > 1, k); // seen failing: 0..1 clamp re-added in toAppearance
  assert.equal(huge.rootScale, 1); // seen failing: rootScale computed as reshape.overall
  const tiny = pickClosestModel(meas({ headRatio: 0.01, shoulderWidthRatio: 0.01, hipWidthRatio: 0.01, legRatio: 0.01, armRatio: 0.01 }, 0.5), { bases: [cm] });
  for (const k of ['height', 'build', 'shoulders', 'headSize']) assert.ok(tiny.appearance[k] < 0, k); // seen failing: 0..1 clamp re-added in toAppearance
  assert.ok(Math.abs(tiny.appearance.height - (0.5 + (0.5 / 1.8 - 1) / 0.28)) < 1e-12); // seen failing: flipped assertion
});

test('no family word list: family values do not matter', () => {
  assert.equal('baseKind' in CM, false); // seen failing: flipped assertion
  const m = meas(base('fuse-woman').joints, 1.68);
  const a = pickClosestModel(m, { bases: TABLE });
  const relabeled = BASES.map((b) => ({ ...b, family: 'quadruped animal dog' }));
  const b = pickClosestModel(m, { bases: relabeled });
  assert.equal(a.baseId, 'fuse-woman'); // seen failing: flipped assertion
  assert.equal(b.baseId, a.baseId); // seen failing: re-added a filter dropping bases whose family matches /quadruped|animal|dog/ (gave null)
});

// Changed: there are no four-legged bases, so the quadruped base path is gone.
test('quadruped measurement gives a clear no-match, without throwing', () => {
  let r;
  assert.doesNotThrow(() => { r = pickClosestModel(meas(base('cool-man').joints), { bases: TABLE, category: 'quadruped' }); }); // seen failing: flipped assertion
  assert.equal(r.baseId, null); // seen failing: quadruped early return removed (gave cool-man)
  assert.match(r.reason, /no matching base/); // seen failing: flipped assertion
  const dog = (x, y) => (((x - 150) / 90) ** 2 + ((y - 70) / 30) ** 2 <= 1) || [80, 110, 190, 220].some((lx) => Math.abs(x - lx) < 8 && y > 70 && y < 150) || (((x - 250) / 22) ** 2 + ((y - 50) / 18) ** 2 <= 1);
  const dm = measure(cutOut(paint(300, 170, dog)).outline);
  let r2;
  assert.doesNotThrow(() => { r2 = pickClosestModel(dm, { bases: TABLE, category: 'quadruped' }); }); // seen failing: flipped assertion
  assert.equal(r2.baseId, null); // seen failing: flipped assertion
  assert.equal(pickClosestModel({}, { bases: TABLE }).baseId, null); // seen failing: "no body ratios" early return removed in pickClosestModel
  assert.equal(pickClosestModel(meas(base('cool-man').joints), { bases: [] }).baseId, null); // seen failing: flipped assertion
});

test('proposedLimbAxes is present and labeled as a proposal', () => {
  const b = base('cool-man');
  const r = pickClosestModel(meas({ ...b.joints, armRatio: b.joints.armRatio * 1.1, legRatio: b.joints.legRatio * 0.95 }, 1.8), { bases: [b] });
  assert.match(r.proposedLimbAxes.status, /proposal/); // seen failing: flipped assertion
  assert.ok(Math.abs(r.proposedLimbAxes.armLength - 1.1) < 1e-9); // seen failing: armLength computed from legRatio
  assert.ok(Math.abs(r.proposedLimbAxes.legLength - 0.95) < 1e-9); // seen failing: flipped assertion
  // Changed: was null; the measurement copies cool-man's joints, now with neckRatio, so it is 1.
  assert.equal(r.proposedLimbAxes.neckLength, 1); // seen failing: neckLength set back to null in proposeLimbAxes
  assert.ok(Number.isFinite(r.proposedLimbAxes.torsoLength)); // seen failing: flipped assertion
});

// Changed: parts carry pos, side is "L"/"R"/null, and the manifest is a flat array.
test('parts: one per slot, side and pos; L/R pairs from one donor; ties broken by id', () => {
  const r = pickClosestModel(meas(base('cool-man').joints, 1.8), { bases: TABLE, partsManifest: partsManifest() });
  assert.equal(r.baseId, 'cool-man'); // seen failing: flipped assertion
  assert.deepEqual(r.parts, [
    { id: 'cool-man-arm-L', slot: 'arm', side: 'L', pos: null }, { id: 'cool-man-arm-R', slot: 'arm', side: 'R', pos: null },
    { id: 'head-a', slot: 'head', side: null, pos: null },
    { id: 'cool-man-torso', slot: 'torso', side: null, pos: null },
  ]); // seen failing: part tie-break by id reversed in pickParts (gave head-b)
  const r2 = pickClosestModel(meas(base('cool-man').joints, 1.8), { bases: TABLE, partsManifest: partsManifest(), slots: ['head'] });
  assert.deepEqual(r2.parts, [{ id: 'head-a', slot: 'head', side: null, pos: null }]); // seen failing: flipped assertion
});

test('four-legged donor keeps all four legs', () => {
  const r = pickClosestModel(meas(base('cool-man').joints, 1.8), { bases: TABLE, partsManifest: foxLegs(), slots: ['leg'] });
  assert.deepEqual(r.parts.map((p) => `${p.side}-${p.pos}`), ['L-back', 'L-front', 'R-back', 'R-front']); // seen failing: pos dropped from the (side, pos) key in pickParts (gave two legs)
  assert.ok(r.parts.every((p) => p.id.startsWith('fox-leg-'))); // seen failing: flipped assertion
});

test('outline measurement gives every matched joints ratio and finds a base', () => {
  const m = measure(cutOut(figureImage()).outline, { realHeightM: 1.75 });
  for (const k of MATCH_KEYS) assert.ok(m.joints[k] > 0, k); // seen failing: joints.hipWidthRatio set to 0 in measure
  const r = pickClosestModel(m, { bases: TABLE });
  assert.equal(typeof r.baseId, 'string'); // seen failing: flipped assertion
});

test('deterministic and order independent', () => {
  const h = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
  const m = meas(base('scifi-male').joints, 1.8);
  const a = pickClosestModel(m, { bases: BASES, partsManifest: partsManifest().concat(foxLegs()) });
  const b = pickClosestModel(m, { bases: BASES.slice().reverse(), partsManifest: partsManifest().concat(foxLegs()).reverse() });
  assert.equal(h(a), h(b)); // seen failing: flipped assertion
});

// ---- second round of answers (10 Oct 2026): RANGE, height rule, neckRatio ----

test('slider factor is 1 + (s - 0.5) * 2 * range for each of the five RANGE values', () => {
  assert.deepEqual(RANGE, { height: 0.14, build: 0.22, shoulders: 0.18, muscle: 0.20, headSize: 0.12 }); // seen failing: build range set to 0.14 in RANGE
  for (const k of SLIDERS) for (const s of [0, 0.25, 0.5, 0.8, 1]) {
    assert.ok(Math.abs(sliderFactor(s, RANGE[k]) - (1 + (s - 0.5) * 2 * RANGE[k])) < 1e-12, k + s); // seen failing: sliderFactor used (s - 0.5) * range (no 2)
    assert.ok(Math.abs(factorToSlider(sliderFactor(s, RANGE[k]), RANGE[k]) - s) < 1e-12, k + s); // seen failing: factorToSlider divided by range instead of 2 * range
  }
  // each slider maps its own range: build 1.11 is s 0.75, shoulders 0.91 is s 0.25, headSize 1.12 is s 1
  const a = toAppearance({ overall: 1, regions: { head: 1.12, torso: 1.11, arms: 1, legs: 1 }, shoulders: 0.91 }).appearance;
  assert.ok(Math.abs(a.build - 0.75) < 1e-12); // seen failing: build used RANGE.shoulders in toAppearance
  assert.ok(Math.abs(a.shoulders - 0.25) < 1e-12); // seen failing: flipped assertion
  assert.ok(Math.abs(a.headSize - 1) < 1e-12); // seen failing: flipped assertion
  assert.equal(a.muscle, 0.5); // seen failing: flipped assertion
});

// Changed: was "full 0..1 range reachable" (no 0.25/0.75 clamp); now nothing clamps at all.
test('values beyond 1 and below 0 come through unclamped', () => {
  const up = toAppearance({ overall: 1.3, regions: { head: 1.3, torso: 1.4, arms: 1, legs: 1 }, shoulders: 1.3 }).appearance;
  const dn = toAppearance({ overall: 0.7, regions: { head: 0.8, torso: 0.6, arms: 1, legs: 1 }, shoulders: 0.7 }).appearance;
  for (const k of ['height', 'build', 'shoulders', 'headSize']) {
    const fu = { height: 1.3, build: 1.4, shoulders: 1.3, headSize: 1.3 }[k], fd = { height: 0.7, build: 0.6, shoulders: 0.7, headSize: 0.8 }[k];
    assert.ok(Math.abs(up[k] - (0.5 + (fu - 1) / (2 * RANGE[k]))) < 1e-12 && up[k] > 1, k); // seen failing: 0..1 clamp re-added in toAppearance
    assert.ok(Math.abs(dn[k] - (0.5 + (fd - 1) / (2 * RANGE[k]))) < 1e-12 && dn[k] < 0, k); // seen failing: lower clamp at 0 re-added in toAppearance
  }
});

test('a warning appears exactly when a value is outside 0..1', () => {
  const w = (f) => toAppearance({ overall: f, regions: { head: 1, torso: 1, arms: 1, legs: 1 }, shoulders: 1 }).warnings;
  for (const f of [0.86, 0.9, 1, 1.14]) assert.deepEqual(w(f), [], String(f)); // seen failing: upper warning bound changed to v > 0.99 in toAppearance
  const hi = w(1.2);
  assert.equal(hi.length, 1); // seen failing: warnings never pushed in toAppearance
  assert.equal(hi[0].slider, 'height'); // seen failing: flipped assertion
  assert.ok(Math.abs(hi[0].value - (0.5 + 0.2 / 0.28)) < 1e-12); // seen failing: warning value set to the clamped 1
  assert.match(hi[0].warning, /outside the tuned range/); // seen failing: flipped assertion
  assert.equal(w(0.8).length, 1); // seen failing: lower bound check removed in toAppearance
  const both = toAppearance({ overall: 1, regions: { head: 0.8, torso: 1.3, arms: 1, legs: 1 }, shoulders: 1 }).warnings;
  assert.deepEqual(both.map((x) => x.slider), ['build', 'headSize']); // seen failing: flipped assertion
});

test('a factor at or below 0 is rejected with a RangeError', () => {
  // Choice: reject (throw), since a non-positive scale turns the mesh inside out.
  assert.throws(() => sliderFactor(-10, RANGE.height), RangeError); // seen failing: factor > 0 check removed in sliderFactor
  assert.throws(() => sliderFactor(0.5 - 1 / (2 * RANGE.build), RANGE.build), RangeError); // seen failing: check changed to f >= 0 in sliderFactor
  assert.throws(() => factorToSlider(0, RANGE.build), RangeError); // seen failing: factor > 0 check removed in factorToSlider
  assert.throws(() => toAppearance({ overall: -1, regions: { head: 1, torso: 1, arms: 1, legs: 1 }, shoulders: 1 }), RangeError); // seen failing: factor > 0 check removed in factorToSlider
  assert.ok(sliderFactor(-2, RANGE.height) > 0); // seen failing: flipped assertion
});

test('height slider inverts the root-scale rule exactly, also beyond 0..1', () => {
  for (const f of [0.5, 0.86, 0.9, 1, 1.05, 1.14, 2]) {
    const { appearance, rootScale } = toAppearance({ overall: f, regions: { head: 1, torso: 1, arms: 1, legs: 1 }, shoulders: 1 });
    assert.ok(Math.abs(1 + (appearance.height - 0.5) * 2 * 0.14 - f) < 1e-12, String(f)); // seen failing: height slider computed with RANGE.build
    assert.equal(rootScale, 1, String(f)); // seen failing: rootScale computed as reshape.overall
  }
});
test('neckRatio is read from character-bases.json and used in matching', () => {
  const withNeck = BASES.filter((b) => b.joints.neckRatio > 0);
  assert.ok(withNeck.length >= 10, String(withNeck.length)); // seen failing: flipped assertion
  // Two copies of one base that differ only in neckRatio: the closer neck wins.
  const b = base('cool-man');
  const a1 = { ...b, id: 'neck-short', joints: { ...b.joints, neckRatio: 0.03 } };
  const a2 = { ...b, id: 'neck-long', joints: { ...b.joints, neckRatio: 0.09 } };
  // Without the neck term the two tie and 'neck-long' wins on id order, so 'neck-short' proves the term counts.
  const r = pickClosestModel(meas({ ...b.joints, neckRatio: 0.032 }, b.heightM), { bases: [a1, a2] });
  assert.equal(r.baseId, 'neck-short'); // seen failing: OPTIONAL_KEYS loop removed in pickClosestModel (gave neck-long)
  assert.ok(r.scoreBreakdown[1].terms.neckRatio > 0); // seen failing: OPTIONAL_KEYS loop removed in pickClosestModel
  // Missing on the measurement side: the term is skipped.
  const r2 = pickClosestModel(meas({ ...b.joints, neckRatio: null }, b.heightM), { bases: [a1, a2] });
  assert.ok(r2.scoreBreakdown.every((x) => !('neckRatio' in x.terms))); // seen failing: neck term charged MISSING_COST when measurement lacks it
});

test('proposedLimbAxes.neckLength is a number when measurable', () => {
  const b = base('cool-man');
  const r = pickClosestModel(meas({ ...b.joints, neckRatio: b.joints.neckRatio * 1.2 }, b.heightM), { bases: [b] });
  assert.equal(typeof r.proposedLimbAxes.neckLength, 'number'); // seen failing: neckLength set back to null in proposeLimbAxes
  assert.ok(Math.abs(r.proposedLimbAxes.neckLength - 1.2) < 1e-9); // seen failing: neckLength computed from armRatio
  const m = measure(cutOut(figureImage()).outline, { realHeightM: 1.75 });
  assert.ok(m.joints.neckRatio > 0); // seen failing: neckRatioOf returned null always
  const r2 = pickClosestModel(m, { bases: TABLE });
  assert.ok(Number.isFinite(r2.proposedLimbAxes.neckLength)); // seen failing: flipped assertion
});
