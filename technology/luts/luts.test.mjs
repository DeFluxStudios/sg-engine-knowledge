// Checks for the .cube files. Run from repo root: node --test 'technology/luts/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const NAMES = ['neutral', 'warm', 'cool', 'faded-film', 'vivid', 'night'];
const N = 32;

// Same regular expressions as three.js r186 LUTCubeLoader.parse.
function parse(text) {
  const size = Number(/LUT_3D_SIZE +(\d+)/.exec(text)[1]);
  const rows = [];
  const re = /^([\d.e+-]+) +([\d.e+-]+) +([\d.e+-]+) *$/gm;
  let m;
  while ((m = re.exec(text)) !== null) rows.push([Number(m[1]), Number(m[2]), Number(m[3])]);
  return { size, rows };
}
const luts = Object.fromEntries(NAMES.map((n) => [n, parse(readFileSync(join(dir, `${n}.cube`), 'utf8'))]));
const at = (lut, r, g, b) => lut.rows[r + g * N + b * N * N]; // red fastest
const sat = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);

for (const name of NAMES) {
  test(`${name}: parses like LUTCubeLoader, size 32, 32768 rows in [0,1]`, () => {
    const { size, rows } = luts[name];
    assert.equal(size, 32);
    assert.equal(rows.length, 32768);
    for (const row of rows) for (const v of row) assert.ok(Number.isFinite(v) && v >= 0 && v <= 1);
  });
  test(`${name}: gray axis is monotonic per channel`, () => {
    for (let i = 1; i < N; i++) for (let c = 0; c < 3; c++)
      assert.ok(at(luts[name], i, i, i)[c] >= at(luts[name], i - 1, i - 1, i - 1)[c]);
  });
}

test('neutral is an exact identity at printed precision', () => {
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++)
    assert.deepEqual(at(luts.neutral, r, g, b), [r, g, b].map((i) => Number((i / 31).toFixed(6))));
});
test('warm makes mid gray warmer (r > b)', () => { const p = at(luts.warm, 15, 15, 15); assert.ok(p[0] > p[2]); });
test('cool makes mid gray cooler (b > r)', () => { const p = at(luts.cool, 15, 15, 15); assert.ok(p[2] > p[0]); });
test('night is darker in mean luminance than neutral', () => {
  const mean = (l) => l.rows.reduce((s, [r, g, b]) => s + 0.2126 * r + 0.7152 * g + 0.0722 * b, 0) / l.rows.length;
  assert.ok(mean(luts.night) < mean(luts.neutral));
});
test('vivid raises saturation of a test color', () => {
  assert.ok(sat(at(luts.vivid, 20, 12, 8)) > sat(at(luts.neutral, 20, 12, 8)));
});
test('faded film black point > 0.04', () => { for (const v of at(luts['faded-film'], 0, 0, 0)) assert.ok(v > 0.04); });
