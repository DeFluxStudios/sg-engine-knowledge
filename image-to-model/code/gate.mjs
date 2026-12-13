// Quality gate: fail low-quality shape building (slab, box, single lathe, flat color).
// MIT, SmokinGames Dev. Plain JS, no imports, browser-portable.
// Rule: procedural only. No machine-learning models, weights or inference anywhere.
//
// Input: { positions: Float32Array xyz, indices?: Uint16/Uint32Array,
//          colors?: Float32Array or Uint8Array (3 or 4 per vertex), colorSize?: 3|4,
//          texture?: { width, height, data RGBA } }
// Output: { pass, failures: [{ rule, value, threshold }], stats }

export const THRESHOLDS = Object.freeze({
  slab: 0.9,        // share of area that is walls along an axis plus caps on its two end planes
  box: 0.9,         // share of area in <= 6 mutually orthogonal normal clusters
  lathe: 0.02,      // relative radius spread per height bin (lower = surface of revolution)
  flatColor: 0.02, // largest per-channel standard deviation of color, 0..1
  minColors: 3,    // fewer unique 8-bit colors than this = flat
});

// Symmetric 3x3 eigen-decomposition (Jacobi). Returns { values, vectors } sorted descending.
export function eigenSym3(m) {
  const a = [[m[0], m[1], m[2]], [m[3], m[4], m[5]], [m[6], m[7], m[8]]];
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 50; it++) {
    let p = 0, q = 1;
    if (Math.abs(a[0][2]) > Math.abs(a[p][q])) { p = 0; q = 2; }
    if (Math.abs(a[1][2]) > Math.abs(a[p][q])) { p = 1; q = 2; }
    if (Math.abs(a[p][q]) < 1e-15) break;
    const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
    const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
    const c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
    for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
    for (let k = 0; k < 3; k++) { const x = v[k][p], y = v[k][q]; v[k][p] = c * x - s * y; v[k][q] = s * x + c * y; }
  }
  const idx = [0, 1, 2].sort((i, j) => a[j][j] - a[i][i]);
  return { values: idx.map((i) => a[i][i]), vectors: idx.map((i) => [v[0][i], v[1][i], v[2][i]]) };
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function triangles(g) {
  const P = g.positions, n = P.length / 3;
  const I = g.indices || Uint32Array.from({ length: n - (n % 3) }, (_, i) => i);
  const tris = [];
  for (let t = 0; t + 2 < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]];
    const v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
    const len = Math.hypot(nx, ny, nz);
    if (len === 0) continue;
    tris.push({ area: len / 2, n: [nx / len, ny / len, nz / len], c: [(P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3] });
  }
  return tris;
}

// PCA of the vertices: center and axes (largest spread first).
export function pca(positions) {
  const n = positions.length / 3; const c = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[k] += positions[3 * i + k] / n;
  const m = new Float64Array(9);
  for (let i = 0; i < n; i++) {
    const d = [positions[3 * i] - c[0], positions[3 * i + 1] - c[1], positions[3 * i + 2] - c[2]];
    for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) m[3 * r + s] += d[r] * d[s] / n;
  }
  const e = eigenSym3(m);
  return { center: c, axes: e.vectors, values: e.values };
}

// Slab / extrusion: for some axis, the surface is walls parallel to it plus caps on two planes.
function slabScore(tris, axes, positions, total) {
  let best = 0;
  const cand = axes.concat([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  for (const ax of cand) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < positions.length; i += 3) { const d = positions[i] * ax[0] + positions[i + 1] * ax[1] + positions[i + 2] * ax[2]; if (d < lo) lo = d; if (d > hi) hi = d; }
    const tol = 0.01 * (hi - lo) + 1e-9;
    let a = 0;
    for (const t of tris) {
      const nd = Math.abs(dot(t.n, ax));
      if (nd < 0.03) a += t.area; // wall
      else if (nd > 0.999) { const d = dot(t.c, ax); if (d - lo < tol || hi - d < tol) a += t.area; } // cap on an end plane
    }
    best = Math.max(best, a / total);
  }
  return best;
}

// Box: area in at most 6 normal clusters (10 degrees) that are pairwise parallel or orthogonal.
function boxScore(tris, total) {
  const clusters = [];
  const sorted = tris.slice().sort((p, q) => q.area - p.area);
  for (const t of sorted) {
    const c = clusters.find((k) => dot(k.n, t.n) > 0.985);
    if (c) c.area += t.area; else clusters.push({ n: t.n, area: t.area });
  }
  clusters.sort((p, q) => q.area - p.area);
  const top = clusters.slice(0, 6);
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
    const d = Math.abs(dot(top[i].n, top[j].n));
    if (d > 0.1 && d < 0.95) return 0;
  }
  return top.reduce((s, k) => s + k.area, 0) / total;
}

// Lathe: radius from a PCA axis depends only on height along it.
function latheScore(positions, center, axes) {
  let best = Infinity;
  const n = positions.length / 3;
  for (const ax of axes) {
    const hs = new Float64Array(n), rs = new Float64Array(n);
    let lo = Infinity, hi = -Infinity, rsum = 0;
    for (let i = 0; i < n; i++) {
      const d = [positions[3 * i] - center[0], positions[3 * i + 1] - center[1], positions[3 * i + 2] - center[2]];
      const h = dot(d, ax); const r = Math.hypot(d[0] - h * ax[0], d[1] - h * ax[1], d[2] - h * ax[2]);
      hs[i] = h; rs[i] = r; rsum += r; if (h < lo) lo = h; if (h > hi) hi = h;
    }
    const B = 64, s1 = new Float64Array(B), s2 = new Float64Array(B), cnt = new Float64Array(B);
    for (let i = 0; i < n; i++) { const b = Math.min(B - 1, Math.floor((hs[i] - lo) / (hi - lo + 1e-12) * B)); s1[b] += rs[i]; s2[b] += rs[i] * rs[i]; cnt[b]++; }
    let v = 0;
    for (let b = 0; b < B; b++) if (cnt[b]) v += s2[b] - s1[b] * s1[b] / cnt[b];
    const meanR = rsum / n;
    best = Math.min(best, meanR > 0 ? Math.sqrt(Math.max(0, v / n)) / meanR : 0);
  }
  return best;
}

function colorStats(g) {
  const out = { std: 0, unique: 0, source: 'none' };
  let data, stride, scale;
  if (g.colors && g.colors.length) {
    stride = g.colorSize || (g.colors.length === g.positions.length / 3 * 4 ? 4 : 3);
    data = g.colors; let mx = 0; for (let i = 0; i < data.length; i++) if (data[i] > mx) mx = data[i];
    scale = mx > 1.0001 ? 1 / 255 : 1; out.source = 'colors';
  } else if (g.texture && g.texture.data) { data = g.texture.data; stride = 4; scale = 1 / 255; out.source = 'texture'; }
  else return out;
  const n = Math.floor(data.length / stride);
  const s1 = [0, 0, 0], s2 = [0, 0, 0], set = new Set();
  for (let i = 0; i < n; i++) {
    let key = 0;
    for (let k = 0; k < 3; k++) { const v = data[i * stride + k] * scale; s1[k] += v; s2[k] += v * v; key = key * 256 + Math.round(Math.min(1, Math.max(0, v)) * 255); }
    if (set.size < 1000) set.add(key);
  }
  out.std = Math.max(...[0, 1, 2].map((k) => Math.sqrt(Math.max(0, s2[k] / n - (s1[k] / n) ** 2))));
  out.unique = set.size;
  return out;
}

export function qualityGate(result, thresholds = THRESHOLDS) {
  const T = { ...THRESHOLDS, ...thresholds };
  const g = result || {};
  const failures = [];
  if (!g.positions || g.positions.length < 9) return { pass: false, failures: [{ rule: 'empty', value: 0, threshold: 3 }], stats: {} };
  const tris = triangles(g);
  const total = tris.reduce((s, t) => s + t.area, 0) || 1;
  const { center, axes } = pca(g.positions);
  const stats = {
    slab: slabScore(tris, axes, g.positions, total),
    box: boxScore(tris, total),
    lathe: latheScore(g.positions, center, axes),
    color: colorStats(g),
  };
  if (stats.slab >= T.slab) failures.push({ rule: 'slab', value: stats.slab, threshold: T.slab });
  if (stats.box >= T.box) failures.push({ rule: 'box', value: stats.box, threshold: T.box });
  if (stats.lathe <= T.lathe) failures.push({ rule: 'lathe', value: stats.lathe, threshold: T.lathe });
  if (stats.color.source === 'none') failures.push({ rule: 'flat-color', value: 0, threshold: T.flatColor });
  else if (stats.color.std < T.flatColor || stats.color.unique < T.minColors) failures.push({ rule: 'flat-color', value: stats.color.std, threshold: T.flatColor });
  return { pass: failures.length === 0, failures, stats };
}
