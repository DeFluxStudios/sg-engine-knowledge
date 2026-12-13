// Synthetic fixtures for the tests. MIT, SmokinGames Dev.
import { mulberry32 } from '../recipe.mjs';

// Paint shapes on a plain background with seeded noise. shapes: functions (x,y)->bool.
export function paint(w, h, inside, { bg = [235, 235, 230], fg = [150, 60, 40], noise = 4, seed = 7 } = {}) {
  const rnd = mulberry32(seed), d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = 4 * (y * w + x), c = inside(x + 0.5, y + 0.5) ? fg : bg;
    for (let k = 0; k < 3; k++) d[i + k] = c[k] + Math.round((rnd() * 2 - 1) * noise);
    d[i + 3] = 255;
  }
  return { width: w, height: h, data: d };
}
const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
function capsule(ax, ay, bx, by, r) {
  return (x, y) => {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy) <= r;
  };
}
// A standing figure in an A-pose, about 200 px tall, centerd at x = 80.
export function figureShape(scaleLeg = 1) {
  const parts = [
    ell(80, 30, 13, 16),                 // head
    capsule(80, 44, 80, 50, 6),          // neck
    ell(80, 85, 24, 38),                 // torso
    capsule(62, 58, 36, 120, 6),         // left arm
    capsule(98, 58, 124, 120, 6),        // right arm
    capsule(70, 115, 66, 115 + 95 * scaleLeg, 8),  // left leg
    capsule(90, 115, 94, 115 + 95 * scaleLeg, 8),  // right leg
  ];
  return (x, y) => parts.some((f) => f(x, y));
}
export function figureImage(opts) { return paint(160, 240, figureShape(), opts); }
export const ellipseShape = (cx, cy, rx, ry) => ell(cx, cy, rx, ry);

// ---- synthetic geometry ----
function merge(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.positions.length; ni += g.indices.length; }
  const positions = new Float32Array(nv), indices = new Uint32Array(ni), colors = new Float32Array(nv);
  let ov = 0, oi = 0;
  for (const g of list) {
    positions.set(g.positions, ov); if (g.colors) colors.set(g.colors, ov);
    for (let i = 0; i < g.indices.length; i++) indices[oi + i] = g.indices[i] + ov / 3;
    ov += g.positions.length; oi += g.indices.length;
  }
  return { positions, indices, colors };
}
export function boxGeometry(sx = 1, sy = 2, sz = 0.6) {
  const p = [], idx = [];
  const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
  const s = [sx / 2, sy / 2, sz / 2];
  for (const [ax, sg] of faces) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3, base = p.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0]; q[ax] = sg * s[ax]; q[u] = a * s[u]; q[v] = b * s[v]; p.push(...q); }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { positions: new Float32Array(p), indices: new Uint32Array(idx) };
}
// Extruded star-shaped outline (a figure-like slab), constant depth.
export function slabGeometry(depth = 0.3, n = 48) {
  const ring = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; const r = 1 + 0.35 * Math.sin(5 * a); ring.push([r * Math.cos(a) * 0.8, r * Math.sin(a) * 1.4]); }
  const p = [0, 0, depth / 2, 0, 0, -depth / 2], idx = [];
  for (const [x, y] of ring) p.push(x, y, depth / 2, x, y, -depth / 2);
  for (let i = 0; i < n; i++) {
    const a = 2 + 2 * i, b = 2 + 2 * ((i + 1) % n);
    idx.push(0, a, b, 1, b + 1, a + 1, a, a + 1, b + 1, a, b + 1, b);
  }
  return { positions: new Float32Array(p), indices: new Uint32Array(idx) };
}
export function latheGeometry(seg = 32) {
  const prof = [[0.01, 0], [0.4, 0.05], [0.5, 0.3], [0.3, 0.6], [0.25, 0.9], [0.45, 1.2], [0.01, 1.3]];
  const p = [], idx = [];
  for (const [r, y] of prof) for (let k = 0; k < seg; k++) { const a = (k / seg) * 2 * Math.PI; p.push(r * Math.cos(a), y, r * Math.sin(a)); }
  for (let j = 0; j + 1 < prof.length; j++) for (let k = 0; k < seg; k++) {
    const a = j * seg + k, b = j * seg + ((k + 1) % seg), c = a + seg, d = b + seg;
    idx.push(a, c, b, b, c, d);
  }
  return { positions: new Float32Array(p), indices: new Uint32Array(idx) };
}
// Lumpy ellipsoid with seeded low-frequency bumps and varied color.
export function blobGeometry({ cx = 0, cy = 0, cz = 0, rx = 1, ry = 1, rz = 1, bump = 0.15, seed = 3, rows = 24, cols = 32 } = {}) {
  const rnd = mulberry32(seed);
  const ph = Array.from({ length: 6 }, () => rnd() * 6.283), fr = Array.from({ length: 6 }, () => 1 + Math.floor(rnd() * 4));
  const p = [], col = [], idx = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j < cols; j++) {
    const th = (i / rows) * Math.PI, phi = (j / cols) * 2 * Math.PI;
    let f = 1; for (let k = 0; k < 3; k++) f += bump / 3 * Math.sin(fr[k] * th + ph[k]) * Math.cos(fr[k + 3] * phi + ph[k + 3]);
    f += bump * 0.2 * (rnd() - 0.5);
    const x = Math.sin(th) * Math.cos(phi), y = Math.cos(th), z = Math.sin(th) * Math.sin(phi);
    p.push(cx + rx * f * x, cy + ry * f * y, cz + rz * f * z);
    col.push(0.5 + 0.3 * x, 0.4 + 0.2 * f * y, 0.3 + 0.1 * rnd());
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = i * cols + j, b = i * cols + ((j + 1) % cols), c = a + cols, d = b + cols;
    idx.push(a, c, b, b, c, d);
  }
  return { positions: new Float32Array(p), indices: new Uint32Array(idx), colors: new Float32Array(col) };
}
export function creatureGeometry() {
  return merge([
    blobGeometry({ cy: 1.1, rx: 0.25, ry: 0.35, rz: 0.18, seed: 1 }),
    blobGeometry({ cy: 1.6, rx: 0.12, ry: 0.14, rz: 0.13, seed: 2 }),
    blobGeometry({ cx: -0.4, cy: 1.15, rx: 0.3, ry: 0.07, rz: 0.07, seed: 4 }),
    blobGeometry({ cx: 0.42, cy: 1.1, rx: 0.3, ry: 0.07, rz: 0.08, seed: 5 }),
    blobGeometry({ cx: -0.12, cy: 0.45, rx: 0.09, ry: 0.42, rz: 0.1, seed: 6 }),
    blobGeometry({ cx: 0.13, cy: 0.42, rx: 0.09, ry: 0.4, rz: 0.1, seed: 7 }),
  ]);
}
export function flatColors(nVerts, rgb = [0.6, 0.3, 0.2]) { const c = new Float32Array(nVerts * 3); for (let i = 0; i < nVerts; i++) c.set(rgb, 3 * i); return c; }
export function variedColors(nVerts, seed = 9) { const r = mulberry32(seed), c = new Float32Array(nVerts * 3); for (let i = 0; i < c.length; i++) c[i] = r(); return c; }

// ---- synthetic parts manifest, shaped like the real one (../data/parts-manifest-shape.md):
// a flat array, side "L" / "R" / null, pos "front" / "back" / null.
export function partsManifest() {
  const p = (id, slot, side, base, refHeight, kind = 'limb', pos = null) => ({ id, file: id + '.glb', v: 2, source: 'base', base, baseLabel: base, slot, side, pos, kind, tris: 100, bytes: 1000, refHeight, mount: kind === 'body' ? null : { point: [0, 0, 0], normal: [0, 1, 0], up: [0, 0, 1] }, footprint: kind === 'body' ? null : 0.1, loops: 1, openEdges: 0, donorOpen: 0, donorOpenEdges: 0, credit: { title: id, author: 'test', license: 'CC0', url: '' } });
  return [
    p('fuse-woman-torso', 'torso', null, 'fuse-woman', 1.68, 'body'), p('cool-man-torso', 'torso', null, 'cool-man', 1.8, 'body'),
    p('cool-man-arm-L', 'arm', 'L', 'cool-man', 1.8), p('cool-man-arm-R', 'arm', 'R', 'cool-man', 1.8),
    p('fuse-woman-arm-L', 'arm', 'L', 'fuse-woman', 1.68), p('fuse-woman-arm-R', 'arm', 'R', 'fuse-woman', 1.68), p('fuse-woman-odd-arm-R', 'arm', 'R', 'fuse-woman', 1.68),
    p('head-b', 'head', null, 'worker-girl', 1.64, 'head'), p('head-a', 'head', null, 'worker-girl', 1.64, 'head'),
  ];
}
// A four-legged donor: front and back legs on each side.
export function foxLegs() {
  const leg = (side, pos) => ({ id: `fox-leg-${pos}-${side}`, file: `fox-leg-${pos}-${side}.glb`, v: 2, source: 'fox', base: 'fox', baseLabel: 'Fox', slot: 'leg', side, pos, kind: 'limb', refHeight: 0.7982, mount: { point: [0, 0, 0], normal: [0, 1, 0], up: [0, 0, 1] } });
  return [leg('L', 'front'), leg('R', 'front'), leg('L', 'back'), leg('R', 'back')];
}
