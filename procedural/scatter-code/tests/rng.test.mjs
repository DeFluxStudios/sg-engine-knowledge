import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../rng.mjs';

test('same seed same sequence, different seed differs, range 0..1', () => {
  const a = makeRng(7), b = makeRng(7), c = makeRng(8);
  const sa = Array.from({ length: 100 }, a), sb = Array.from({ length: 100 }, b), sc = Array.from({ length: 100 }, c);
  assert.deepEqual(sa, sb);
  assert.notDeepEqual(sa, sc);
  assert.ok(sa.every((v) => v >= 0 && v < 1));
});
