// Turn a cut-out outline into measurements and a category suggestion.
// MIT, SmokinGames Dev. Plain JS, no imports, browser-portable.
// Rule: procedural only. No machine-learning models, weights or inference anywhere.
//
// Limb count method: the outline is filled onto a grid (longest side GRID cells),
// thinned to a one-cell-wide skeleton (Zhang-Suen thinning, a fixed published
// rule), and each skeleton end is walked back to the nearest junction. Branches
// shorter than 8% of the height are pruned as noise (rulebook section 3.2).
// The number of branch ends left is the limb/protrusion count. Thinning is used
// rather than convexity defects because it also counts limbs that touch each
// other at the ends and gives each limb a length.

export const GRID = 160;

export function polygonArea(poly) {
  let s = 0;
  for (let i = 0, n = poly.length; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; }
  return Math.abs(s) / 2;
}
export function polygonPerimeter(poly) {
  let s = 0;
  for (let i = 0, n = poly.length; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  return s;
}
// Andrew's monotone chain.
export function convexHull(points) {
  const p = points.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// Even-odd scanline fill at cell centers. Returns { grid, gw, gh, s, ox, oy }:
// outline point (x, y) maps to cell ((x - ox) * s, (y - oy) * s).
export function rasterize(poly, maxCells = GRID) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const s = (maxCells - 2) / Math.max(x1 - x0, y1 - y0, 1e-9);
  const ox = x0 - 1 / s, oy = y0 - 1 / s;
  const gw = Math.ceil((x1 - x0) * s) + 3, gh = Math.ceil((y1 - y0) * s) + 3;
  const grid = new Uint8Array(gw * gh);
  const P = poly.map(([x, y]) => [(x - ox) * s, (y - oy) * s]);
  const xs = [];
  for (let gy = 0; gy < gh; gy++) {
    const cy = gy + 0.5; xs.length = 0;
    for (let i = 0, n = P.length; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n];
      if ((a[1] <= cy) !== (b[1] <= cy)) xs.push(a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const from = Math.max(0, Math.ceil(xs[k] - 0.5)), to = Math.min(gw - 1, Math.floor(xs[k + 1] - 0.5));
      for (let gx = from; gx <= to; gx++) grid[gy * gw + gx] = 1;
    }
  }
  return { grid, gw, gh, s, ox, oy };
}

// Mirror IoU about vertical axis x = a (in cell units, a may be a half integer).
function mirrorIoU(grid, gw, gh, a) {
  let inter = 0, uni = 0;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const v = grid[y * gw + x];
    const mx = Math.round(2 * a - x - 1); // cell x spans [x, x+1]; mirror of center x+0.5 is 2a-x-0.5
    const m = mx >= 0 && mx < gw ? grid[y * gw + mx] : 0;
    if (v && m) inter++; if (v || m) uni++;
  }
  return uni ? inter / uni : 0;
}

// Zhang-Suen thinning (1984). Returns a new grid.
export function thin(grid, gw, gh) {
  const g = grid.slice();
  const at = (x, y) => (x >= 0 && y >= 0 && x < gw && y < gh ? g[y * gw + x] : 0);
  let changed = true;
  const del = [];
  while (changed) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      del.length = 0;
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        if (!g[y * gw + x]) continue;
        const p = [at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1)];
        const B = p.reduce((a, b) => a + b, 0);
        if (B < 2 || B > 6) continue;
        let A = 0; for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) A++;
        if (A !== 1) continue;
        if (pass === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue;
        del.push(y * gw + x);
      }
      for (const i of del) g[i] = 0;
      if (del.length) changed = true;
    }
  }
  return g;
}

const N8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

// Branches of a skeleton: walk from each end to the first junction (or the other end).
export function skeletonBranches(sk, gw, gh, minLen) {
  const at = (x, y) => (x >= 0 && y >= 0 && x < gw && y < gh ? sk[y * gw + x] : 0);
  // crossing number: empty-to-filled changes walking once round the 8 neighbors.
  // 1 = end of a line, 2 = middle of a line (also on staircase steps), 3+ = junction.
  const RING = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const cross = (x, y) => { let c = 0; for (let k = 0; k < 8; k++) if (!at(x + RING[k][0], y + RING[k][1]) && at(x + RING[(k + 1) % 8][0], y + RING[(k + 1) % 8][1])) c++; return c; };
  const ends = [];
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (sk[y * gw + x] && cross(x, y) === 1) ends.push([x, y]);
  const branches = [];
  for (const [ex, ey] of ends) {
    const seen = new Set([ey * gw + ex]);
    let x = ex, y = ey, len = 0, joint = null;
    for (;;) {
      const nxt = N8.map(([dx, dy]) => [x + dx, y + dy, Math.hypot(dx, dy)]).filter(([a, b]) => at(a, b) && !seen.has(b * gw + a));
      if (!nxt.length) break;
      nxt.sort((p, q) => p[2] - q[2]);
      const [nx, ny, st] = nxt[0];
      len += st; x = nx; y = ny; seen.add(y * gw + x);
      if (cross(x, y) >= 3) { joint = [x, y]; break; }
    }
    branches.push({ end: [ex + 0.5, ey + 0.5], joint: joint ? [joint[0] + 0.5, joint[1] + 0.5] : [x + 0.5, y + 0.5], length: len, free: !joint });
  }
  // a free branch (no junction) is the whole skeleton line: keep it whatever its length
  return branches.filter((b) => b.free || b.length >= minLen);
}

// Run of filled cells in row y that contains column x; width in cells (0 if empty).
function runAt(grid, gw, y, x) {
  if (!grid[y * gw + x]) return 0;
  let a = x, b = x;
  while (a > 0 && grid[y * gw + a - 1]) a--;
  while (b < gw - 1 && grid[y * gw + b + 1]) b++;
  return b - a + 1;
}

// outline: [[x, y], ...] in pixels (image coords, y down).
// opts.realHeightM: if given, meter values are added.
export function measure(outline, opts = {}) {
  if (!Array.isArray(outline) || outline.length < 3) throw new Error('outline needs at least 3 points');
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of outline) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const heightPx = y1 - y0, widthPx = x1 - x0;
  const area = polygonArea(outline);
  const hullArea = polygonArea(convexHull(outline));
  const convexity = hullArea > 0 ? area / hullArea : 0;
  const perimeter = polygonPerimeter(outline);

  const { grid, gw, gh, s, ox, oy } = rasterize(outline, opts.grid || GRID);
  const toPx = (cx, cy) => [cx / s + ox, cy / s + oy];

  // centroid and rows
  let cnt = 0, sx = 0, sy = 0, top = gh, bot = -1;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (grid[y * gw + x]) { cnt++; sx += x + 0.5; sy += y + 0.5; if (y < top) top = y; if (y > bot) bot = y; }
  const cxCell = sx / cnt, cyCell = sy / cnt;
  const Hc = bot - top + 1;

  // symmetry: axes cx +/- 10% of width, half-cell steps (rulebook D8)
  const wCells = widthPx * s;
  let best = { iou: -1, a: cxCell };
  for (let a = Math.round(2 * (cxCell - 0.1 * wCells)) / 2; a <= cxCell + 0.1 * wCells; a += 0.5) {
    const iou = mirrorIoU(grid, gw, gh, a);
    if (iou > best.iou + 1e-12) best = { iou, a };
  }
  const axisCell = best.a;
  // profile match: left vs right half-width per row about the axis
  let pmin = 0, pmax = 0;
  for (let y = 0; y < gh; y++) {
    let l = -1, r = -1;
    for (let x = 0; x < gw; x++) if (grid[y * gw + x]) { if (l < 0) l = x; r = x + 1; }
    if (l < 0) continue;
    const L = Math.max(0, axisCell - l), R = Math.max(0, r - axisCell);
    pmin += Math.min(L, R); pmax += Math.max(L, R);
  }
  const profileMatch = pmax ? pmin / pmax : 0;

  // straightness: resample at 1/400 of the perimeter; a sample is "straight" when the
  // outline over a window of 5% of the perimeter centerd on it stays within 1.5% of
  // the window length from the chord (rulebook: share of outline in straight runs > 5%)
  const N = 400, step = perimeter / N, samples = [];
  {
    let seg = 0, t = 0; const n = outline.length;
    for (let k = 0; k < N; k++) {
      let want = k * step;
      while (seg < n) {
        const a = outline[seg], b = outline[(seg + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (want - t <= L || seg === n - 1) { const f = L ? Math.min(1, (want - t) / L) : 0; samples.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]); break; }
        t += L; seg++;
      }
    }
  }
  const half = Math.round(N * 0.025);
  let straightCount = 0;
  for (let k = 0; k < samples.length; k++) {
    const a = samples[(k - half + N) % N], b = samples[(k + half) % N];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let md = 0;
    for (let j = -half; j <= half; j++) {
      const p = samples[(k + j + N) % N];
      const d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L : Infinity;
      if (d > md) md = d;
    }
    if (L > 0 && md <= 0.015 * L) straightCount++;
  }
  const straightness = straightCount / N;
  // Below about 1000 px of perimeter a 5% arc of a curve is within pixel noise of a
  // straight line, so curves read as straight. The flag tells the caller.
  const straightnessReliable = perimeter >= 1000;

  // skeleton and limbs
  const sk = thin(grid, gw, gh);
  const br = skeletonBranches(sk, gw, gh, 0.08 * Hc);
  const limbs = br.map((b) => {
    const [ex, ey] = toPx(b.end[0], b.end[1]), [jx, jy] = toPx(b.joint[0], b.joint[1]);
    const dx = ex - jx, dy = ey - jy;
    return { end: [ex, ey], joint: [jx, jy], lengthPx: b.length / s, angleDeg: Math.atan2(-dy, dx) * 180 / Math.PI };
  }).sort((p, q) => p.end[1] - q.end[1] || p.end[0] - q.end[0]);
  const [cxPx, cyPx] = toPx(cxCell, cyCell);
  const endsBelowCentroid = limbs.filter((l) => l.end[1] > cyPx).length;
  const endsUpperHalf = limbs.filter((l) => l.end[1] < y0 + heightPx / 2).length;
  const horizontalLong = limbs.filter((l) => (Math.abs(l.angleDeg) < 30 || Math.abs(l.angleDeg) > 150) && l.lengthPx > 0.25 * widthPx).length;

  // body landmarks along the axis column (useful for upright bodies)
  const ax = Math.max(0, Math.min(gw - 1, Math.floor(axisCell)));
  let neckRow = top, minRun = Infinity;
  for (let y = top + Math.round(0.05 * Hc); y <= top + Math.round(0.35 * Hc); y++) {
    const r = runAt(grid, gw, y, ax); if (r > 0 && r < minRun) { minRun = r; neckRow = y; }
  }
  let crotchRow = bot;
  for (let y = bot; y >= top; y--) if (grid[y * gw + ax]) { crotchRow = y; break; }
  const shoulderRow = Math.min(bot, neckRow + Math.round(0.06 * Hc));
  const hipRow = Math.max(top, crotchRow - Math.round(0.03 * Hc));
  const H = Hc;
  const body = {
    headRatio: (neckRow - top) / H,
    shoulderRatio: runAt(grid, gw, shoulderRow, ax) / H,
    hipRatio: runAt(grid, gw, hipRow, ax) / H,
    legRatio: (bot - crotchRow) / H,
    neckY: toPx(0, neckRow)[1], crotchY: toPx(0, crotchRow + 1)[1],
  };
  const armEnds = limbs.filter((l) => l.end[1] > body.neckY && l.end[1] < body.crotchY + 0.1 * heightPx && l.joint[1] < body.crotchY);
  body.armRatio = armEnds.length ? armEnds.reduce((a, l) => a + l.lengthPx, 0) / armEnds.length / heightPx : 0;
  const head = { top: y0, bottom: body.neckY, heightPx: body.neckY - y0, widthPx: minRun === Infinity ? 0 : minRun / s, centerX: toPx(axisCell, 0)[0] };

  // Joint-style ratios in the definitions of ../data/character-bases.json "joints"
  // (see its "definitions"), approximated from the outline. See JOINT_APPROX.
  const A = JOINT_APPROX;
  const joints = {
    headRatio: body.headRatio,
    shoulderWidthRatio: A.shoulderFactor * body.shoulderRatio,
    hipWidthRatio: A.hipFactor * body.hipRatio,
    legRatio: body.legRatio > 0 ? Math.min(1, body.legRatio + A.legOffset) : 0,
    armRatio: body.armRatio,
  };
  joints.trunkRatio = Math.max(0, 1 - joints.headRatio - joints.legRatio);
  joints.neckRatio = neckRatioOf(grid, gw, ax, neckRow, minRun, H, bot);

  const out = {
    heightPx, widthPx, aspect: widthPx > 0 ? heightPx / widthPx : 0, area, hullArea, convexity, perimeter, straightness, straightnessReliable,
    centroid: [cxPx, cyPx],
    symmetry: { axisX: toPx(axisCell, 0)[0], iou: best.iou, profileMatch },
    branches: limbs.length, limbs, endsBelowCentroid, endsUpperHalf, horizontalLong,
    head, body, joints,
  };
  if (opts.realHeightM > 0 && heightPx > 0) {
    const m = opts.realHeightM / heightPx;
    out.meters = { perPx: m, height: opts.realHeightM, width: widthPx * m, area: area * m * m, head: head.heightPx * m };
  }
  return out;
}

// neckRatio approximation (joints.neckRatio = neck joint to head joint bone length / height).
// The head joint is taken at the narrowest row of the neck (neckRow), the neck joint at the
// first row below it where the outline is at least NECK_WIDEN times that narrowest width
// (the shoulder line). An outline has no bones, so this is the visible neck, not the bone.
// Null (not measurable) when there is no narrow neck, no widening within NECK_MAX of the
// height, or the gap is zero: then closest-model skips the neck term.
export const NECK_WIDEN = 2, NECK_MAX = 0.15;
function neckRatioOf(grid, gw, ax, neckRow, minRun, H, bot) {
  if (!Number.isFinite(minRun) || minRun <= 0 || H <= 0) return null;
  const last = Math.min(bot, neckRow + Math.round(NECK_MAX * H));
  for (let y = neckRow + 1; y <= last; y++) {
    if (runAt(grid, gw, y, ax) >= NECK_WIDEN * minRun) return y - neckRow > 0 ? (y - neckRow) / H : null;
  }
  return null;
}

// How the outline stands in for joint positions (an outline has no bones).
// hipFactor and legOffset are the medians, over the bases of ../data/character-bases.json,
// of joints.hipWidthRatio / silhouette.hipRatio (18 bases, 0.472) and
// joints.legRatio - silhouette.legRatio (19 bases, 0.082): hip joints sit near the middle
// of each thigh, and above the crotch. shoulderFactor is a guess (upperArm joints sit
// inside the outline's shoulder width); the silhouettes there are T-posed, so it could not
// be fitted. headRatio and armRatio are taken as measured. trunkRatio = 1 - head - leg.
export const JOINT_APPROX = Object.freeze({ hipFactor: 0.472, legOffset: 0.082, shoulderFactor: 0.75 });

// Rulebook section 3.2 as data. Checked top to bottom; first full match is the suggestion.
export const CATEGORY_RULES = [
  ['prop-boxy', [['convexity', '>=', 0.85], ['straightness', '>=', 0.6]]],
  ['prop-round', [['profileMatch', '>=', 0.92], ['convexity', '>=', 0.7], ['branches', '<=', 2]]],
  ['rock', [['convexity', '>=', 0.8], ['straightness', '<', 0.3], ['branches', '<=', 2], ['aspect', '>=', 0.4], ['aspect', '<=', 1.5]]],
  ['humanoid', [['aspect', '>=', 1.4], ['branches', '>=', 4], ['branches', '<=', 6], ['mirrorIoU', '>=', 0.85]]],
  ['quadruped', [['aspect', '>=', 0.4], ['aspect', '<=', 1.0], ['branches', '>=', 5], ['branches', '<=', 7], ['endsBelowCentroid', '>=', 4]]],
  ['bird', [['aspect', '<=', 0.6], ['branches', '>=', 3], ['branches', '<=', 5], ['horizontalLong', '>=', 2]]],
  ['serpent', [['elongation', '>=', 4], ['branches', '<=', 2]]],
  ['tree', [['endsUpperHalf', '>=', 8], ['endsLowerHalf', '<=', 1]]],
  ['prop-flat', [['flat', '==', 1]]],
];

// Returns { suggested, scores, reasons, measured }. The category stays an open string;
// the user confirms or types another. scores = share of each rule's conditions met.
export function suggestCategory(m, opts = {}) {
  const v = {
    convexity: m.convexity, straightness: m.straightness, profileMatch: m.symmetry.profileMatch,
    mirrorIoU: m.symmetry.iou, branches: m.branches, aspect: m.aspect,
    elongation: m.aspect >= 1 ? m.aspect : (m.aspect > 0 ? 1 / m.aspect : Infinity),
    endsBelowCentroid: m.endsBelowCentroid, endsUpperHalf: m.endsUpperHalf,
    endsLowerHalf: m.branches - m.endsUpperHalf, horizontalLong: m.horizontalLong,
    flat: opts.flat || (m.convexity >= 0.9 && opts.thickness === 0) ? 1 : 0,
  };
  const test = (a, op, b) => (op === '>=' ? a >= b : op === '<=' ? a <= b : op === '<' ? a < b : a === b);
  const scores = {}, reasons = [];
  let suggested = null;
  for (const [cat, conds] of CATEGORY_RULES) {
    const met = conds.filter(([k, op, t]) => test(v[k], op, t));
    scores[cat] = met.length / conds.length;
    if (!suggested && met.length === conds.length) {
      suggested = cat;
      reasons.push(cat + ': ' + conds.map(([k, op, t]) => `${k} ${+v[k].toFixed(3)} ${op} ${t}`).join(', '));
    }
  }
  scores.blob = suggested ? 0 : 1;
  if (!suggested) { suggested = 'blob'; reasons.push('no rule matched all its conditions'); }
  return { suggested, scores, reasons, measured: v };
}
