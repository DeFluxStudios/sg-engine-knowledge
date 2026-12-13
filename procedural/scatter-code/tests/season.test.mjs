import test from 'node:test';
import assert from 'node:assert/strict';
import { seasonTint } from '../season.mjs';

const table = { // Jan, Apr, Jul, Oct (README table)
  deciduous: [[0.85, 0.82, 0.75], [0.95, 1.12, 0.85], [1, 1, 1], [1.25, 0.85, 0.55]],
  evergreen: [[0.92, 0.95, 0.92], [0.98, 1.02, 0.98], [1, 1, 1], [0.97, 0.98, 0.96]],
};
const close = (a, b, e = 1e-6) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= e, `${a} vs ${b}`));

test('fixed is always 1s', () => {
  for (let t = -1; t <= 2; t += 0.01) assert.deepEqual(seasonTint(t, 'fixed'), [1, 1, 1]);
});

test('values at documented dates match table', () => {
  for (const [kind, rows] of Object.entries(table))
    rows.forEach((row, i) => close(seasonTint(i * 0.25, kind), row));
});

test('continuous across 0/1 wrap and everywhere', () => {
  for (const kind of ['deciduous', 'evergreen']) {
    close(seasonTint(0, kind), seasonTint(1, kind));
    close(seasonTint(1 - 1e-9, kind), seasonTint(0, kind), 1e-6);
    for (let t = 0; t < 1; t += 0.001) close(seasonTint(t, kind), seasonTint(t + 0.001, kind), 0.01);
  }
});

test('strength 0 gives 1s', () => {
  for (let t = 0; t < 1; t += 0.05) close(seasonTint(t, 'deciduous', { strength: 0 }), [1, 1, 1], 0);
});

test('southern hemisphere shifts by half a year', () => {
  close(seasonTint(0.25, 'deciduous', { southern: true }), table.deciduous[3]);
  close(seasonTint(0.5, 'deciduous', { southern: true }), table.deciduous[0]);
});

test('all values finite and within [0, 2]', () => {
  for (const kind of ['deciduous', 'evergreen', 'fixed', 'unknown'])
    for (let t = -2; t <= 2; t += 0.003)
      for (const v of seasonTint(t, kind, { strength: 1 })) assert.ok(Number.isFinite(v) && v >= 0 && v <= 2);
});
