import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { sanitizeImageRecipe, DEFAULTS, RANGES, mulberry32, normSide } from '../recipe.mjs';

// Independent second implementation from the published constants, written differently
// (BigInt arithmetic instead of Math.imul) to cross-check mulberry32.
function refMulberry(seed) {
  const M = 0xFFFFFFFFn; let s = BigInt(seed >>> 0);
  const mul = (a, b) => (a * b) & M;
  return () => {
    s = (s + 0x6D2B79F5n) & M;
    let t = s;
    t = mul(t ^ (t >> 15n), t | 1n);
    t = (t ^ ((t + mul(t ^ (t >> 7n), t | 61n)) & M)) & M;
    return Number((t ^ (t >> 14n)) & M) / 4294967296;
  };
}

// First three outputs times 2^32. Seed 1 gives 0.6270739405881613 first, the value
// commonly published for mulberry32(1); the rest were produced by refMulberry above.
const FIXED_1 = [2693262067, 11749833, 2265367787];
const FIXED_12345 = [4207900869, 1317490944, 2079646450];

test('mulberry32 matches an independent implementation and fixed values', () => {
  for (const seed of [0, 1, 12345, 4294967295]) {
    const a = mulberry32(seed), b = refMulberry(seed);
    for (let i = 0; i < 50; i++) assert.equal(a(), b()); // seen failing: changed 0x6D2B79F5 to 0x6D2B79F4 in recipe.mjs
  }
  const r1 = mulberry32(1);
  assert.deepEqual([r1(), r1(), r1()].map((x) => Math.round(x * 4294967296)), FIXED_1); // seen failing: flipped assertion
  const r2 = mulberry32(12345);
  assert.deepEqual([r2(), r2(), r2()].map((x) => Math.round(x * 4294967296)), FIXED_12345); // seen failing: flipped assertion
});

test('sanitize fills defaults and drops unknown fields', () => {
  const r = sanitizeImageRecipe({ evil: 1, __proto__x: 2 });
  assert.deepEqual(Object.keys(r).sort(), Object.keys(DEFAULTS).sort()); // seen failing: flipped assertion
  assert.equal(r.seed, DEFAULTS.seed); // seen failing: flipped assertion
  assert.equal(r.sourceHash, null); // seen failing: flipped assertion
  assert.equal(sanitizeImageRecipe(null).view, 'front'); // seen failing: flipped assertion
});

test('sanitize clamps numbers, rounds integers, validates ids and hash', () => {
  // Changed: sourceHash and baseId now come from the server draft (second argument).
  const hash = 'a'.repeat(64);
  const r = sanitizeImageRecipe({
    seed: 3.7, realHeightM: 999, view: 'side', category: 'humanoid',
    cutout: { bgTolerance: -5, connectivity: 5, minAreaPx: 'x' },
    parts: [{ id: 'arm-a.L', slot: 'arm', side: 'L' }, { id: 'arm-b.L', slot: 'arm', side: 'L' }, { id: '', slot: 'x' }, { id: 'h', slot: 'head', side: 'Q' }],
    reshape: { regions: { legs: 5, extra: 2 }, limbs: { 'arm.L': 0.1 } },
  }, { sourceHash: hash, baseId: 'bad id!' });
  assert.equal(r.sourceHash, hash); // seen failing: flipped assertion (changed: hash passed in the draft)
  assert.equal(sanitizeImageRecipe({}, { sourceHash: 'A'.repeat(64) }).sourceHash, null); // seen failing: flipped assertion (changed: hash passed in the draft)
  assert.equal(r.seed, 4); // seen failing: removed Math.round in num()
  assert.equal(r.realHeightM, RANGES.realHeightM[1]); // seen failing: flipped assertion
  assert.equal(r.view, 'side'); // seen failing: flipped assertion
  assert.equal(r.category, 'humanoid'); // seen failing: flipped assertion
  assert.equal(r.cutout.bgTolerance, RANGES.bgTolerance[0]); // seen failing: flipped assertion
  assert.equal(r.cutout.connectivity, 4); // seen failing: flipped assertion
  assert.equal(r.cutout.minAreaPx, DEFAULTS.cutout.minAreaPx); // seen failing: flipped assertion
  assert.equal(r.baseId, null); // seen failing: flipped assertion (changed: bad id passed in the draft)
  assert.deepEqual(r.parts, [{ id: 'arm-a.L', slot: 'arm', side: 'L', pos: null }, { id: 'h', slot: 'head', side: null, pos: null }]); // seen failing: flipped assertion (changed: parts carry pos, and an unknown side becomes null, not '')
  assert.equal(r.reshape.regions.legs, RANGES.regionScale[1]); // seen failing: flipped assertion
  assert.equal('extra' in r.reshape.regions, false); // seen failing: flipped assertion
  assert.equal(r.reshape.limbs['arm.L'], RANGES.limbScale[0]); // seen failing: flipped assertion
});

test('sanitize is deterministic and idempotent', () => {
  const input = { seed: 77, parts: [{ id: 'b', slot: 'z', side: 'R' }, { id: 'a', slot: 'a', side: null }, { id: 'c', slot: 'leg', side: 'L', pos: 'front' }], reshape: { overall: 1.2 } };
  const draft = { sourceHash: 'b'.repeat(64), baseId: 'cool-man' };
  const h = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
  assert.equal(h(sanitizeImageRecipe(input, draft)), h(sanitizeImageRecipe(structuredClone(input), structuredClone(draft)))); // seen failing: flipped assertion
  assert.deepEqual(sanitizeImageRecipe(sanitizeImageRecipe(input, draft), draft), sanitizeImageRecipe(input, draft)); // seen failing: flipped assertion
});

test('sourceHash and baseId come from the server draft, never the client', () => {
  const good = 'c'.repeat(64), other = 'd'.repeat(64);
  const r = sanitizeImageRecipe({ sourceHash: other, baseId: 'lovesart-male' }, { sourceHash: good, baseId: 'cool-man' });
  assert.equal(r.sourceHash, good); // seen failing: sourceHash read from src instead of dr in sanitizeImageRecipe
  assert.equal(r.baseId, 'cool-man'); // seen failing: baseId read from src instead of dr in sanitizeImageRecipe
  const clientOnly = sanitizeImageRecipe({ sourceHash: other, baseId: 'cool-man' });
  assert.equal(clientOnly.sourceHash, null); // seen failing: sourceHash read from src instead of dr in sanitizeImageRecipe
  assert.equal(clientOnly.baseId, null); // seen failing: baseId read from src instead of dr in sanitizeImageRecipe
  assert.equal(sanitizeImageRecipe({}, 'not an object').sourceHash, null); // seen failing: flipped assertion
});

test('parts keep pos, so four legs of a four-legged donor survive', () => {
  const legs = [['L', 'front'], ['R', 'front'], ['L', 'back'], ['R', 'back']].map(([side, pos]) => ({ id: `fox-leg-${pos}-${side}`, slot: 'leg', side, pos }));
  const r = sanitizeImageRecipe({ parts: legs.concat([{ id: 'dup', slot: 'leg', side: 'L', pos: 'front' }]) });
  assert.equal(r.parts.length, 4); // seen failing: pos dropped from the part key in sanitizeImageRecipe (gave 2)
  assert.deepEqual(r.parts.map((p) => p.id), ['fox-leg-back-L', 'fox-leg-front-L', 'fox-leg-back-R', 'fox-leg-front-R']); // seen failing: pos dropped from comparePartKeys
  assert.equal(sanitizeImageRecipe({ parts: [{ id: 'x', slot: 'leg', side: 'L', pos: 'middle' }] }).parts[0].pos, null); // seen failing: flipped assertion
});

test('side is normalized to "L", "R" or null', () => {
  assert.equal(normSide('L'), 'L'); // seen failing: flipped assertion
  assert.equal(normSide('R'), 'R'); // seen failing: flipped assertion
  for (const v of [null, undefined, '', '.L', 'left', 'l', 'Q']) assert.equal(normSide(v), null, String(v)); // seen failing: normSide accepted '.L' and 'left' as 'L'
  const r = sanitizeImageRecipe({ parts: [{ id: 'a', slot: 'arm', side: '.L' }, { id: 'b', slot: 'head', side: '' }] });
  assert.deepEqual(r.parts.map((p) => p.side), [null, null]); // seen failing: flipped assertion
});
