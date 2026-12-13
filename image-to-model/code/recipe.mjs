// Image recipe format, its checker, and the seeded random generator.
// MIT, SmokinGames Dev. Plain JS, no imports, browser-portable.
// Rule: procedural only. No machine-learning models, weights or inference anywhere.
//
// A recipe holds only numbers, ids and the hash of the source picture, so the
// server can check it the way sanitizeRecipe (FloraForgeService.js:341) does:
// fixed fields, unknown fields dropped, numbers clamped, bad ids replaced by defaults.

export const RECIPE_VERSION = 1;

// Open-ended ids (category names, base ids, part ids, slots): letters, digits, . _ -
export const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
export const HASH_PATTERN = /^[0-9a-f]{64}$/; // sha256 as 64 lower-case hex
export const VIEWS = ['front', 'side', 'back', 'top', 'three-quarter'];
// Part side and position, as in the parts manifest (../data/parts-manifest-shape.md):
// side is "L", "R" or null; pos is "front", "back" or null (four-legged donors).
export const SIDES = ['L', 'R'];
export const POSITIONS = ['front', 'back'];
export const REGIONS = ['head', 'torso', 'arms', 'legs'];
export const LIMB_CHAINS = ['spine', 'neck', 'arm.L', 'arm.R', 'leg.L', 'leg.R'];
export const MAX_PARTS = 32;

// [min, max, integer?]
export const RANGES = {
  seed: [0, 4294967295, true],
  realHeightM: [0.05, 50, false],
  bgTolerance: [1, 100, false],     // color distance (Lab units) still counted as background
  minAreaPx: [1, 1000000, true],    // smallest foreground region accepted
  simplifyPx: [0, 20, false],       // outline simplification tolerance in pixels
  connectivity: [4, 8, true],       // 4 or 8 (snapped)
  borderPx: [1, 32, true],          // border band width used to estimate the background
  overallScale: [0.25, 4, false],
  regionScale: [0.7, 1.3, false],
  limbScale: [0.7, 1.3, false],
  symmetryScore: [0, 1, false],
  axisX: [0, 100000, false],
};

export const DEFAULTS = Object.freeze({
  version: RECIPE_VERSION,
  sourceHash: null,
  seed: 1,
  view: 'front',
  realHeightM: 1.7,
  category: 'blob',
  categorySuggested: 'blob',
  cutout: Object.freeze({ bgTolerance: 12, minAreaPx: 64, simplifyPx: 1.5, connectivity: 8, borderPx: 2, fillHoles: true }),
  symmetry: Object.freeze({ mirror: false, axisX: 0, score: 0 }),
  baseId: null,
  parts: Object.freeze([]),
  reshape: Object.freeze({
    overall: 1,
    regions: Object.freeze({ head: 1, torso: 1, arms: 1, legs: 1 }),
    limbs: Object.freeze({ spine: 1, neck: 1, 'arm.L': 1, 'arm.R': 1, 'leg.L': 1, 'leg.R': 1 }),
  }),
});

function num(v, key, def) {
  const [lo, hi, isInt] = RANGES[key];
  let n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
  if (!Number.isFinite(n)) return def;
  if (isInt) n = Math.round(n);
  return Math.min(hi, Math.max(lo, n));
}
function id(v, def) { return typeof v === 'string' && ID_PATTERN.test(v) ? v : def; }
function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }

// Normalize a part side or pos to the manifest values, or null for anything else.
export function normSide(v) { return SIDES.includes(v) ? v : null; }
export function normPos(v) { return POSITIONS.includes(v) ? v : null; }
const ord = (v) => (v === null ? '' : v);
export function comparePartKeys(a, b) {
  for (const k of ['slot', 'side', 'pos']) { const x = ord(a[k]), y = ord(b[k]); if (x !== y) return x < y ? -1 : 1; }
  return 0;
}

// Returns a new recipe with exactly the DEFAULTS fields. Never throws.
// draft: the server's own record for this build, like sanitizeRecipe(input, draft)
// (FloraForgeService.js:350 takes id, src and credit from the draft). sourceHash and
// baseId come only from draft; the client's copies are ignored even when valid.
// Errors are raised by the server route before this runs, not here.
export function sanitizeImageRecipe(input, draft) {
  const src = obj(input), dr = obj(draft);
  const D = DEFAULTS;
  const c = obj(src.cutout), s = obj(src.symmetry), r = obj(src.reshape);
  const rr = obj(r.regions), rl = obj(r.limbs);
  const conn = num(c.connectivity, 'connectivity', D.cutout.connectivity) >= 6 ? 8 : 4;

  const parts = [];
  const seen = new Set();
  for (const p of Array.isArray(src.parts) ? src.parts : []) {
    if (parts.length >= MAX_PARTS) break;
    const q = obj(p);
    const pid = id(q.id, null), slot = id(q.slot, null);
    const side = normSide(q.side), pos = normPos(q.pos);
    if (!pid || !slot) continue;
    const key = slot + '|' + side + '|' + pos;
    if (seen.has(key)) continue; // one part per slot, side and pos
    seen.add(key);
    parts.push({ id: pid, slot, side, pos });
  }
  parts.sort(comparePartKeys);

  const regions = {};
  for (const k of REGIONS) regions[k] = num(rr[k], 'regionScale', 1);
  const limbs = {};
  for (const k of LIMB_CHAINS) limbs[k] = num(rl[k], 'limbScale', 1);

  return {
    version: RECIPE_VERSION,
    sourceHash: typeof dr.sourceHash === 'string' && HASH_PATTERN.test(dr.sourceHash) ? dr.sourceHash : null,
    seed: num(src.seed, 'seed', D.seed),
    view: VIEWS.includes(src.view) ? src.view : D.view,
    realHeightM: num(src.realHeightM, 'realHeightM', D.realHeightM),
    category: id(src.category, D.category),
    categorySuggested: id(src.categorySuggested, D.categorySuggested),
    cutout: {
      bgTolerance: num(c.bgTolerance, 'bgTolerance', D.cutout.bgTolerance),
      minAreaPx: num(c.minAreaPx, 'minAreaPx', D.cutout.minAreaPx),
      simplifyPx: num(c.simplifyPx, 'simplifyPx', D.cutout.simplifyPx),
      connectivity: conn,
      borderPx: num(c.borderPx, 'borderPx', D.cutout.borderPx),
      fillHoles: typeof c.fillHoles === 'boolean' ? c.fillHoles : D.cutout.fillHoles,
    },
    symmetry: {
      mirror: typeof s.mirror === 'boolean' ? s.mirror : D.symmetry.mirror,
      axisX: num(s.axisX, 'axisX', D.symmetry.axisX),
      score: num(s.score, 'symmetryScore', D.symmetry.score),
    },
    baseId: id(dr.baseId, null),
    parts,
    reshape: { overall: num(r.overall, 'overallScale', 1), regions, limbs },
  };
}

// mulberry32: the same algorithm as mulberry32 in public/lib/sg-character.js:95,
// written here from the public published algorithm (that file is not visible here),
// so the same seed gives the same numbers. The owner must confirm they match locally.
// Returns floats in [0, 1).
export function mulberry32(a) {
  let s = a >>> 0;
  return function next() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
