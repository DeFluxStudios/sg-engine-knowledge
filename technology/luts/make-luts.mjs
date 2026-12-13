// make-luts.mjs - writes six 32x32x32 color grading lookup tables (.cube files).
// License: CC0 1.0, SmokinGames Dev. https://creativecommons.org/publicdomain/zero/1.0/
// Plain Node ES module, no dependencies, deterministic. Run: node technology/luts/make-luts.mjs
//
// All looks work on display (sRGB-encoded) values in 0..1, because the engine runs
// LUTPass after OutputPass. "luma" below is the Rec.709 weighted sum on those values
// (an approximation of brightness, good enough for gentle looks).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SIZE = 32;
export const DECIMALS = 6;
const clamp = (v) => Math.min(1, Math.max(0, v));
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const smooth = (x) => x * x * (3 - 2 * x); // smoothstep 0..1, an S-shaped curve
const smoothRange = (a, b, x) => smooth(clamp((x - a) / (b - a)));
const mixToGray = (r, g, b, amount) => { // amount 0 = keep color, 1 = full gray
  const l = luma(r, g, b);
  return [r + (l - r) * amount, g + (l - g) * amount, b + (l - b) * amount];
};
// Soft clamp: identity in [0.1, 0.9], rolls off smoothly towards 0 and 1 outside it.
const softClip = (v) => v > 0.9 ? 0.9 + 0.1 * Math.tanh((v - 0.9) / 0.1)
  : v < 0.1 ? 0.1 - 0.1 * Math.tanh((0.1 - v) / 0.1) : v;

export const LOOKS = {
  // out = in, exactly.
  neutral: (r, g, b) => [r, g, b],
  // About +400K warmer white balance: red' = r^0.96, green' = g^0.99, blue' = b^1.05.
  // Powers keep 0 at 0 and 1 at 1 and only bend the middle.
  warm: (r, g, b) => [r ** 0.96, g ** 0.99, b ** 1.05],
  // The mirror image: red' = r^1.05, green' = g^1.0, blue' = b^0.96.
  cool: (r, g, b) => [r ** 1.05, g, b ** 0.96],
  // Faded film: c = x + 0.25*(smoothstep(x) - x) (soft S-curve), then
  // out = 0.06 + 0.88*c (blacks raised to 0.06, whites lowered to 0.94),
  // then 15% desaturation, then warm highlights: h = smoothstep(0.5..1, luma),
  // red += 0.02*h, blue -= 0.02*h.
  'faded-film': (r, g, b) => {
    const tone = (x) => 0.06 + 0.88 * (x + 0.25 * (smooth(x) - x));
    let [R, G, B] = mixToGray(tone(r), tone(g), tone(b), 0.15);
    const h = smoothRange(0.5, 1, luma(R, G, B));
    return [R + 0.02 * h, G, B - 0.02 * h];
  },
  // Vivid: gentle contrast c = x + 0.2*(smoothstep(x) - x), then saturation x1.25
  // around luma (out = l + 1.25*(c - l)), then softClip so strong colors roll off
  // instead of hard clipping.
  vivid: (r, g, b) => {
    const tone = (x) => x + 0.2 * (smooth(x) - x);
    const [R, G, B] = [tone(r), tone(g), tone(b)];
    const l = luma(R, G, B);
    return [R, G, B].map((c) => softClip(l + 1.25 * (c - l)));
  },
  // Night: 40% desaturation, darker midtones with x^1.35 (0 and 1 unchanged, so
  // bright lights still read), then a blue tint: red*0.90, green*0.97, blue*1.05+0.02.
  night: (r, g, b) => {
    const [R, G, B] = mixToGray(r, g, b, 0.4).map((x) => x ** 1.35);
    return [R * 0.9, G * 0.97, B * 1.05 + 0.02];
  },
};

// .cube text. Row order: red changes fastest, then green, then blue (Adobe/Resolve
// order; three.js LUTCubeLoader copies rows in file order into a 3D texture whose
// x axis is red, so it expects this order).
export function cubeText(name, fn) {
  const lines = [`TITLE "SmokinGames ${name}"`, `LUT_3D_SIZE ${SIZE}`, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
  const n = SIZE - 1;
  for (let bi = 0; bi < SIZE; bi++) for (let gi = 0; gi < SIZE; gi++) for (let ri = 0; ri < SIZE; ri++) {
    const out = fn(ri / n, gi / n, bi / n).map(clamp);
    lines.push(out.map((v) => v.toFixed(DECIMALS)).join(' '));
  }
  return lines.join('\n') + '\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = dirname(fileURLToPath(import.meta.url));
  for (const [name, fn] of Object.entries(LOOKS)) {
    writeFileSync(join(dir, `${name}.cube`), cubeText(name, fn));
    console.log(`wrote ${name}.cube`);
  }
}
