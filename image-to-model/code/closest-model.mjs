// Pick the closest existing character base and parts for a measured outline.
// MIT, SmokinGames Dev. Plain JS, no imports, browser-portable.
// Rule: procedural only. No machine-learning models, weights or inference anywhere.
//
// Bases are matched on their "joints" ratios from ../data/character-bases.json (not the
// T-posed "silhouette" numbers). The output feeds startFromBase(url) with baseUrl, part
// placement plus autoWeight with parts, and sgApplyAppearance(root, entry, appearance)
// (public/lib/sg-character.js:481) with the slider values in appearance. Bases keep
// their own skeleton, so applyHumanoidRig and autoWeight refuse to reshape them; limb
// lengths are therefore only a proposal (proposedLimbAxes) for new slider axes.

// The 21 joints of CANON in tools/character-rig.cjs:18-24, in that order.
export const CANON = Object.freeze([
  'hips', 'spine', 'chest', 'neck', 'head',
  'shoulder.L', 'upperArm.L', 'foreArm.L', 'hand.L',
  'shoulder.R', 'upperArm.R', 'foreArm.R', 'hand.R',
  'upLeg.L', 'leg.L', 'foot.L', 'toe.L',
  'upLeg.R', 'leg.R', 'foot.R', 'toe.R',
]);

// Limb chains as runs of CANON joints, keyed like recipe.reshape.limbs.
export const CHAINS = Object.freeze({
  spine: ['hips', 'spine', 'chest'],
  neck: ['neck', 'head'],
  'arm.L': ['upperArm.L', 'foreArm.L', 'hand.L'],
  'arm.R': ['upperArm.R', 'foreArm.R', 'hand.R'],
  'leg.L': ['upLeg.L', 'leg.L', 'foot.L'],
  'leg.R': ['upLeg.R', 'leg.R', 'foot.R'],
});

export const REGION_RANGE = [0.7, 1.3];
export const OVERALL_RANGE = [0.25, 4];
// The joints ratios matched on (field names of character-bases.json "joints").
export const MATCH_KEYS = Object.freeze(['headRatio', 'shoulderWidthRatio', 'hipWidthRatio', 'legRatio', 'armRatio']);
// neckRatio (joints.neckRatio, neck joint to head joint over height) is matched too, but
// only when both the measurement and the base have it (measure.mjs may leave it null).
export const OPTIONAL_KEYS = Object.freeze(['neckRatio']);
// Weights of the squared differences. A base whose value is missing or not positive
// (dnc44-male and dnc44-female have a negative headRatio, flagged in their warnings)
// pays MISSING_COST times the weight for that term instead.
export const WEIGHTS = Object.freeze({ height: 4, headRatio: 8, shoulderWidthRatio: 8, hipWidthRatio: 8, legRatio: 6, armRatio: 4, neckRatio: 4, sex: 0.05, older: 0.05 });
export const MISSING_COST = 0.01;

// sgApplyAppearance sliders (public/lib/sg-character.js:47): 0.5 untouched, 0..1 tuned.
export const SLIDERS = Object.freeze(['height', 'build', 'shoulders', 'muscle', 'headSize']);
// RANGE in public/lib/sg-character.js:52-58: the full push of each slider at 0 or 1, away
// from 0.5. So a slider s scales by factor = 1 + (s - 0.5) * 2 * range. Height is a root
// scale (buildWarp skips it, sg-character.js:173), so it is linear in stature too.
// No-maximum rule (owner, Oct 2026): appearance values are never clamped. A value outside
// TUNED_RANGE (0..1, the range the engine was tuned for) comes back with a plain-word
// warning instead. The only hard limit is maths: a factor must stay above 0, so a slider
// or factor that would give a factor <= 0 is rejected with a RangeError.
export const RANGE = Object.freeze({ height: 0.14, build: 0.22, shoulders: 0.18, muscle: 0.20, headSize: 0.12 });
export const TUNED_RANGE = Object.freeze([0, 1]);
export const TUNED_WARNING = 'outside the tuned range: joints may poke through the skin';
export function sliderFactor(s, range) {
  const f = 1 + (s - 0.5) * 2 * range;
  if (!(f > 0)) throw new RangeError(`slider ${s} gives factor ${f}; a factor must stay above 0`);
  return f;
}
export function factorToSlider(factor, range) {
  if (!(factor > 0)) throw new RangeError(`factor ${factor} is not above 0`);
  return 0.5 + (factor - 1) / (2 * range);
}
// Proposed limb-length factors are clamped like recipe limbScale.
export const LIMB_AXIS_RANGE = Object.freeze([0.7, 1.3]);

const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));
const cmpId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const pos = (v) => Number.isFinite(v) && v > 0;
// Part side and pos as in the parts manifest: "L"/"R"/null and "front"/"back"/null.
export const normSide = (s) => (s === 'L' || s === 'R' ? s : null);
export const normPos = (p) => (p === 'front' || p === 'back' ? p : null);

// Accept the whole character-bases.json object or its "bases" array.
function baseList(b) { return Array.isArray(b) ? b : b && Array.isArray(b.bases) ? b.bases : []; }

// Returns { baseId, baseUrl, parts, reshape, appearance, warnings, rootScale (always 1), proposedLimbAxes,
// scoreBreakdown } or { baseId: null, reason } when no base can match.
// opts: bases (character-bases.json), partsManifest (flat array), category,
//       realHeightM, prefer: { sex, older }, slots
export function pickClosestModel(measurements, opts = {}) {
  const m = measurements || {};
  const category = String(opts.category || 'humanoid');
  const none = (reason) => ({ baseId: null, baseUrl: null, parts: [], reshape: null, appearance: null, warnings: [], rootScale: null, proposedLimbAxes: null, scoreBreakdown: [], reason });
  // Every base is a standing humanoid; a four-legged result is built from parts or a creature.
  if (category === 'quadruped') return none('no matching base: every character base is humanoid (none is four-legged)');
  const meas = m.joints || {};
  if (!MATCH_KEYS.some((k) => pos(meas[k]))) return none('no matching base: the measurement has no body ratios');
  const bases = baseList(opts.bases).filter((e) => e && typeof e.id === 'string' && e.joints);
  if (!bases.length) return none('no matching base: no bases given');

  const H = opts.realHeightM > 0 ? opts.realHeightM : (m.meters && m.meters.height) || 1.7;
  const prefer = opts.prefer || {};
  const W = WEIGHTS;
  const scored = bases.map((e) => {
    const terms = {};
    if (pos(e.heightM)) terms.height = W.height * Math.log(H / e.heightM) ** 2;
    for (const k of MATCH_KEYS) {
      if (!pos(meas[k])) continue;
      terms[k] = pos(e.joints[k]) ? W[k] * (meas[k] - e.joints[k]) ** 2 : W[k] * MISSING_COST;
    }
    for (const k of OPTIONAL_KEYS) if (pos(meas[k]) && pos(e.joints[k])) terms[k] = W[k] * (meas[k] - e.joints[k]) ** 2;
    if (prefer.sex != null && e.sex != null && prefer.sex !== e.sex) terms.sex = W.sex;
    if (prefer.older != null && e.older != null && !!prefer.older !== !!e.older) terms.older = W.older;
    const total = Object.values(terms).reduce((a, b) => a + b, 0);
    return { id: e.id, total, terms, entry: e };
  }).sort((a, b) => a.total - b.total || cmpId(a.id, b.id));

  const base = scored[0].entry;
  const reshape = makeReshape(meas, base.joints, H, base.heightM);
  return {
    baseId: base.id,
    // startFromBase takes a URL built like the start list does (TFM:8210-8211 at 546bb56).
    baseUrl: typeof base.file === 'string' ? '/sg-assets/characters/' + base.file : null,
    kind: 'humanoid',
    parts: pickParts(Array.isArray(opts.partsManifest) ? opts.partsManifest : [], base, opts.slots),
    reshape,
    ...toAppearance(makeReshape(meas, base.joints, H, base.heightM, { unlimited: true })),
    proposedLimbAxes: proposeLimbAxes(meas, base.joints),
    scoreBreakdown: scored.map(({ id, total, terms }) => ({ id, total, terms })),
  };
}

function partScore(p, base) {
  let s = p.base === base.id ? 0 : 1;
  if (pos(p.refHeight) && pos(base.heightM)) s += Math.abs(Math.log(p.refHeight / base.heightM));
  return s;
}

// For each slot: the center part (side null) with the best score, and for sided parts
// the donor whose set scores best, keeping one part per distinct (side, pos) of that
// donor. So a four-legged donor keeps all four legs (front/back, L/R).
export function pickParts(entries, base, slots) {
  const bySlot = new Map();
  for (const e of entries) {
    if (!e || typeof e.id !== 'string' || typeof e.slot !== 'string') continue;
    if (!bySlot.has(e.slot)) bySlot.set(e.slot, []);
    bySlot.get(e.slot).push(e);
  }
  const want = Array.isArray(slots) ? slots : [...bySlot.keys()].sort();
  const out = [];
  for (const slot of want) {
    const list = (bySlot.get(slot) || []).slice().sort((a, b) => partScore(a, base) - partScore(b, base) || cmpId(a.id, b.id));
    const center = list.filter((e) => normSide(e.side) === null);
    if (center.length) out.push({ id: center[0].id, slot, side: null, pos: normPos(center[0].pos) });
    const sided = list.filter((e) => normSide(e.side) !== null);
    if (!sided.length) continue;
    // group by donor; within a donor keep the best part for each (side, pos)
    const donors = new Map();
    for (const e of sided) {
      const d = String(e.base ?? ''), key = normSide(e.side) + '|' + normPos(e.pos);
      if (!donors.has(d)) donors.set(d, new Map());
      if (!donors.get(d).has(key)) donors.get(d).set(key, e); // list is sorted, first is best
    }
    let best = null;
    for (const [d, keys] of donors) {
      const set = [...keys.values()];
      const hasL = set.some((e) => normSide(e.side) === 'L'), hasR = set.some((e) => normSide(e.side) === 'R');
      const sc = set.reduce((a, e) => a + partScore(e, base), 0) / set.length + (hasL && hasR ? 0 : 10);
      if (!best || sc < best.sc - 1e-12 || (Math.abs(sc - best.sc) <= 1e-12 && cmpId(d, best.d) < 0)) best = { d, sc, set };
    }
    for (const e of best.set) out.push({ id: e.id, slot, side: normSide(e.side), pos: normPos(e.pos) });
  }
  const o = (v) => (v === null ? '' : v);
  return out.sort((a, b) => cmpId(a.slot, b.slot) || cmpId(o(a.side), o(b.side)) || cmpId(o(a.pos), o(b.pos)));
}

const NO_LIMIT = [-Infinity, Infinity];
const ratio = (meas, baseJ, k, R = REGION_RANGE) => (pos(baseJ && baseJ[k]) && pos(meas[k]) ? clamp(meas[k] / baseJ[k], R) : 1);

// Factors in the shape of recipe.reshape. Without a usable value a factor stays 1.
// opts.unlimited: skip REGION_RANGE / OVERALL_RANGE (used for the appearance values, which
// follow the no-maximum rule; the recipe-shaped reshape keeps its ranges).
export function makeReshape(meas, baseJ, H, baseH, opts = {}) {
  const RR = opts.unlimited ? NO_LIMIT : REGION_RANGE, OR = opts.unlimited ? NO_LIMIT : OVERALL_RANGE;
  const overall = clamp(pos(baseH) ? H / baseH : 1, OR);
  const regions = { head: ratio(meas, baseJ, 'headRatio', RR), torso: ratio(meas, baseJ, 'hipWidthRatio', RR), arms: ratio(meas, baseJ, 'armRatio', RR), legs: ratio(meas, baseJ, 'legRatio', RR) };
  const limbs = { spine: 1, neck: 1, 'arm.L': regions.arms, 'arm.R': regions.arms, 'leg.L': regions.legs, 'leg.R': regions.legs };
  return { overall, regions, shoulders: ratio(meas, baseJ, 'shoulderWidthRatio', RR), limbs, chains: CHAINS };
}

// Map reshape factors to sgApplyAppearance sliders (README answers 6 and second round 1-3):
// overall -> height, regions.head -> headSize, regions.torso -> build, shoulder ratio ->
// shoulders. muscle cannot be seen in an outline and stays 0.5 (untouched). Values are
// exact, not clamped; warnings lists each one outside TUNED_RANGE. Height alone carries
// stature, so rootScale is kept only for the interface and is always 1.
export function toAppearance(reshape) {
  const appearance = {
    height: factorToSlider(reshape.overall, RANGE.height),
    build: factorToSlider(reshape.regions.torso, RANGE.build),
    shoulders: factorToSlider(reshape.shoulders, RANGE.shoulders),
    muscle: 0.5,
    headSize: factorToSlider(reshape.regions.head, RANGE.headSize),
  };
  const warnings = [];
  for (const k of SLIDERS) {
    const v = appearance[k];
    if (v < TUNED_RANGE[0] || v > TUNED_RANGE[1]) warnings.push({ slider: k, value: v, warning: TUNED_WARNING });
  }
  return { appearance, warnings, rootScale: 1 };
}

// PROPOSAL ONLY: limb-length axes sgApplyAppearance does not have yet. The owner would add
// them to buildWarp (sg-character.js:168) from the same anchors and extend the joint-inside-
// mesh gate (sg-character.js:49-51). Each value is measured ratio / base ratio, clamped.
// trunkRatio = 1 - headRatio - legRatio on both sides (the file's torsoRatio is a bone
// length sum, which an outline cannot see). neckLength = measured / base neckRatio, or
// null when either side lacks it (measure.mjs leaves neckRatio null when unreliable).
export function proposeLimbAxes(meas, baseJ) {
  const bj = baseJ || {};
  const bt = pos(bj.headRatio) && pos(bj.legRatio) ? 1 - bj.headRatio - bj.legRatio : NaN;
  const f = (a, b) => (pos(a) && pos(b) ? clamp(a / b, LIMB_AXIS_RANGE) : 1);
  return {
    status: 'proposal: needs new slider axes in buildWarp, added by the owner',
    armLength: f(meas.armRatio, bj.armRatio),
    legLength: f(meas.legRatio, bj.legRatio),
    torsoLength: f(meas.trunkRatio, bt),
    neckLength: pos(meas.neckRatio) && pos(bj.neckRatio) ? clamp(meas.neckRatio / bj.neckRatio, LIMB_AXIS_RANGE) : null,
  };
}
