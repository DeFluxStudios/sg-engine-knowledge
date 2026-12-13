// Compares the draft mulberry32 with the one in SmokinGames sg-character.js.
import fs from 'node:fs';
import { mulberry32 as draft } from '../code/recipe.mjs';
if (!process.env.SG_DIR) throw new Error('Set SG_DIR to the SmokinGames repository root');
const src = fs.readFileSync(process.env.SG_DIR + '/public/lib/sg-character.js', 'utf8');
const m = src.match(/function mulberry32\(a\) \{[\s\S]*?\n    \}\n/);
const real = new Function(m[0] + '; return mulberry32;')();
let all = true;
for (const seed of [1, 42, 123456]) {
  const a = draft(seed), b = real(seed); let same = true; const first = [];
  for (let i = 0; i < 20; i++) { const x = a(), y = b(); if (x !== y) same = false; if (i < 2) first.push(y); }
  all = all && same;
  console.log('seed', seed, same ? 'equal' : 'DIFFERENT', 'first', first.join(', '));
}
console.log(all ? 'ALL EQUAL' : 'MISMATCH'); process.exit(all ? 0 : 1);
