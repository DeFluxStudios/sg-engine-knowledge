// Cut the subject out of a photo with a plain or near-plain background.
// MIT, SmokinGames Dev. Plain JS, no imports, browser-portable.
// Rule: procedural only. No machine-learning models, weights or inference anywhere.
//
// Steps: background color = per-channel median of a border band; each pixel is
// background if its CIE Lab distance (delta E 1976) to that color is within the
// tolerance; keep the largest connected foreground region; fill its holes; trace
// the outer boundary (Moore-neighbor tracing); simplify (Ramer-Douglas-Peucker).

import { DEFAULTS } from './recipe.mjs';

// sRGB byte -> linear light, as a lookup table.
const LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }

export function rgbToLab(r, g, b) {
  const R = LIN[r], G = LIN[g], B = LIN[b];
  // D65 white
  const x = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047;
  const y = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  const z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function median(arr) {
  const a = Array.from(arr).sort((p, q) => p - q);
  const n = a.length; if (!n) return 0;
  return n % 2 ? a[(n - 1) >> 1] : Math.round((a[n / 2 - 1] + a[n / 2]) / 2);
}

const N8 = [[-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1]]; // clockwise on screen (y down), from west

// Largest connected component of mask (Uint8Array 0/1). Returns new mask.
export function largestComponent(mask, w, h, connectivity = 8) {
  const label = new Int32Array(w * h);
  const stack = new Int32Array(w * h);
  const nb = connectivity === 8 ? N8 : [[-1, 0], [0, -1], [1, 0], [0, 1]];
  let best = 0, bestSize = 0, cur = 0;
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || label[i]) continue;
    cur++; let sp = 0, size = 0; stack[sp++] = i; label[i] = cur;
    while (sp) {
      const p = stack[--sp]; size++;
      const px = p % w, py = (p / w) | 0;
      for (const [dx, dy] of nb) {
        const x = px + dx, y = py + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const q = y * w + x;
        if (mask[q] && !label[q]) { label[q] = cur; stack[sp++] = q; }
      }
    }
    if (size > bestSize) { bestSize = size; best = cur; }
  }
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = best && label[i] === best ? 1 : 0;
  return out;
}

// Fill holes: background pixels not reachable from the image edge become foreground.
// Background is walked with the opposite connectivity to the foreground.
export function fillHoles(mask, w, h, connectivity = 8) {
  const out = mask.slice();
  const seen = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  const nb = connectivity === 8 ? [[-1, 0], [0, -1], [1, 0], [0, 1]] : N8;
  let sp = 0;
  const push = (i) => { if (!mask[i] && !seen[i]) { seen[i] = 1; stack[sp++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (sp) {
    const p = stack[--sp]; const px = p % w, py = (p / w) | 0;
    for (const [dx, dy] of nb) {
      const x = px + dx, y = py + dy;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      push(y * w + x);
    }
  }
  for (let i = 0; i < w * h; i++) if (!mask[i] && !seen[i]) out[i] = 1;
  return out;
}

// Moore-neighbor tracing of the outer boundary of a single 8-connected region.
// Returns pixel-center points [[x+0.5, y+0.5], ...].
export function traceBoundary(mask, w, h) {
  let start = -1;
  for (let i = 0; i < w * h; i++) if (mask[i]) { start = i; break; }
  if (start < 0) return [];
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;
  const sx = start % w, sy = (start / w) | 0;
  const pts = [[sx + 0.5, sy + 0.5]];
  let cx = sx, cy = sy, bdir = 0; // backtrack is the west neighbor (raster scan guarantees background)
  let firstMove = -1;
  const limit = 4 * w * h + 8;
  for (let step = 0; step < limit; step++) {
    let found = -1;
    for (let k = 1; k <= 8; k++) {
      const d = (bdir + k) % 8;
      if (at(cx + N8[d][0], cy + N8[d][1])) { found = d; break; }
    }
    if (found < 0) return pts; // single isolated pixel
    // stop when the very first move from the start pixel is about to repeat
    if (cx === sx && cy === sy) { if (firstMove === found) break; if (firstMove < 0) firstMove = found; }
    const prev = (found + 7) % 8; // last background neighbor checked
    const bx = cx + N8[prev][0], by = cy + N8[prev][1];
    cx += N8[found][0]; cy += N8[found][1];
    const ddx = bx - cx, ddy = by - cy; // backtrack seen from the new current pixel
    bdir = N8.findIndex(([x, y]) => x === ddx && y === ddy);
    pts.push([cx + 0.5, cy + 0.5]);
  }
  if (pts.length > 1) { const a = pts[0], b = pts[pts.length - 1]; if (a[0] === b[0] && a[1] === b[1]) pts.pop(); }
  return pts;
}

function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  const x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1];
  return Math.sqrt(x * x + y * y);
}
function rdpOpen(pts, tol) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    let md = -1, mi = -1;
    for (let k = i + 1; k < j; k++) { const d = segDist(pts[k], pts[i], pts[j]); if (d > md) { md = d; mi = k; } }
    if (md > tol) { keep[mi] = 1; stack.push([i, mi], [mi, j]); }
  }
  return pts.filter((_, k) => keep[k]);
}
// Ramer-Douglas-Peucker on a closed polygon: split at the point farthest from the first.
export function simplifyClosed(pts, tol) {
  if (pts.length < 4 || tol <= 0) return pts.map((p) => [p[0], p[1]]);
  let far = 0, fd = -1;
  for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]); if (d > fd) { fd = d; far = k; } }
  const a = rdpOpen(pts.slice(0, far + 1), tol);
  const b = rdpOpen(pts.slice(far).concat([pts[0]]), tol);
  return a.concat(b.slice(1, -1)).map((p) => [p[0], p[1]]);
}

// Shoelace signed area with the coordinates as given (image space, y down).
export function signedArea(poly) {
  let s = 0;
  for (let i = 0, n = poly.length; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; }
  return s / 2;
}

// image: { width, height, data: Uint8ClampedArray RGBA }
// opts: the recipe's cutout block (bgTolerance, minAreaPx, simplifyPx, connectivity, borderPx, fillHoles)
export function cutOut(image, opts = {}) {
  const o = { ...DEFAULTS.cutout, ...opts };
  const w = image.width, h = image.height, d = image.data;
  const n = w * h;
  const band = Math.max(1, Math.min(o.borderPx, Math.floor(Math.min(w, h) / 4) || 1));
  const isBorder = (x, y) => x < band || y < band || x >= w - band || y >= h - band;

  // 1. background color from the border band (median per channel)
  const rs = [], gs = [], bs = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!isBorder(x, y)) continue;
    const i = 4 * (y * w + x);
    if (d[i + 3] < 128) continue;
    rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]);
  }
  const background = { r: median(rs), g: median(gs), b: median(bs) };
  const bgLab = rgbToLab(background.r, background.g, background.b);

  // 2. classify by Lab distance
  const dist = new Float32Array(n);
  let mask = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const i = 4 * p;
    if (d[i + 3] < 128) { dist[p] = 0; continue; }
    const L = rgbToLab(d[i], d[i + 1], d[i + 2]);
    const e = Math.hypot(L[0] - bgLab[0], L[1] - bgLab[1], L[2] - bgLab[2]);
    dist[p] = e;
    mask[p] = e > o.bgTolerance ? 1 : 0;
  }

  // border spread: 90th percentile distance of border pixels from the background color
  const bd = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isBorder(x, y)) bd.push(dist[y * w + x]);
  bd.sort((a, b) => a - b);
  const borderSpread = bd.length ? bd[Math.floor(0.9 * (bd.length - 1))] : Infinity;

  // 3. largest component, 4. holes
  mask = largestComponent(mask, w, h, o.connectivity);
  if (o.fillHoles) mask = fillHoles(mask, w, h, o.connectivity);
  let areaPx = 0, x0 = w, y0 = h, x1 = -1, y1 = -1, touch = 0, edgeCount = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const onEdge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
    if (onEdge) edgeCount++;
    if (!mask[y * w + x]) continue;
    areaPx++; if (onEdge) touch++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const reasons = [];
  if (areaPx < o.minAreaPx) {
    reasons.push('foreground smaller than minAreaPx');
    return { mask: new Uint8Array(n), outline: [], bbox: null, areaPx: 0, background, borderSpread, confidence: 0, lowConfidence: true, reasons };
  }

  // 5. trace and simplify. Moore tracing follows 8-connectivity; with 4-connectivity
  // the kept region is 4-connected, which is also 8-connected, so it is safe.
  let outline = simplifyClosed(traceBoundary(mask, w, h), o.simplifyPx);
  if (signedArea(outline) < 0) outline.reverse(); // consistent winding: positive shoelace area in image coords

  // confidence: plain border, subject not cut by the frame, not the whole picture
  let confidence = Math.max(0, Math.min(1, 1 - borderSpread / (2 * o.bgTolerance)));
  if (borderSpread > o.bgTolerance) reasons.push('background is not plain near the border');
  const touchFrac = touch / edgeCount;
  if (touchFrac > 0.05) { confidence *= 0.5; reasons.push('subject touches the picture edge'); }
  if (areaPx > 0.9 * n) { confidence *= 0.5; reasons.push('foreground covers almost the whole picture'); }
  return {
    mask, outline, bbox: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, areaPx, background, borderSpread,
    confidence, lowConfidence: confidence < 0.5, reasons,
  };
}
