// Builds character-bases.json: every base in the SmokinGames character manifest
// with its real manifest fields and its body proportions.
// Run from the repo root:  node image-to-model/data/build-character-bases.mjs
// Reads the SmokinGames files by absolute path and changes nothing there.
//
// Two sets of proportions per base, both divided by the skinned height H:
//  - "silhouette": the front outline of the skinned mesh at rest, drawn into a
//    mask and passed through the SAME cutout helpers and measure() a photo goes
//    through, so these numbers compare one to one with measure() on a photo.
//  - "joints": from the 21 CANON joints (tools/character-rig.cjs:18-24), named
//    per base in the manifest `joints` map (resolved by resolveRig at build time).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { largestComponent, fillHoles, traceBoundary, simplifyClosed } from '../code/cutout.mjs';
import { measure } from '../code/measure.mjs';

const SG = process.env.SG_DIR;   // the SmokinGames repository root
if (!SG) throw new Error('Set SG_DIR to the SmokinGames repository root');
const CHAR_DIR = SG + '/public/sg-assets/characters';
const req = createRequire(SG + '/package.json');
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { CANON, runtimeJointName } = req(SG + '/tools/character-rig.cjs');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const MASK_H = 1000; // outline perimeter well above 1000 px, so straightness is reliable

// column-major 4x4
function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function xf(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const r4 = (x) => Math.round(x * 10000) / 10000;

async function base(entry) {
  const doc = await io.read(path.join(CHAR_DIR, entry.file));
  const root = doc.getRoot();
  // joint world positions, looked up by the runtime name the manifest stores
  const byName = new Map();
  for (const n of root.listNodes()) byName.set(runtimeJointName(n.getName()), n);
  const J = {};
  for (const c of CANON) {
    const n = byName.get(entry.joints && entry.joints[c]);
    if (n) { const m = n.getWorldMatrix(); J[c] = [m[12], m[13], m[14]]; }
  }
  const missing = CANON.filter((c) => !J[c]);
  if (missing.length) throw new Error('joints not found: ' + missing.join(', '));

  // skinned rest positions: sum of w * jointWorld * inverseBind * v (glTF skinning)
  const verts = [], tris = [];
  for (const node of root.listNodes()) {
    const mesh = node.getMesh(), skin = node.getSkin();
    if (!mesh) continue;
    let mats = null;
    if (skin) {
      const ibm = skin.getInverseBindMatrices().getArray();
      mats = skin.listJoints().map((j, i) => mul(j.getWorldMatrix(), Array.from(ibm.slice(i * 16, i * 16 + 16))));
    }
    const nodeM = node.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'); if (!P) continue;
      const JA = p.getAttribute('JOINTS_0'), WA = p.getAttribute('WEIGHTS_0');
      const off = verts.length, v = [], ww = [], jj = [];
      for (let i = 0; i < P.getCount(); i++) {
        const q = P.getElement(i, v);
        if (mats && JA && WA) {
          JA.getElement(i, jj); WA.getElement(i, ww);
          const o = [0, 0, 0]; let tw = 0;
          for (let k = 0; k < 4; k++) {
            if (!(ww[k] > 0)) continue;
            const t = xf(mats[jj[k]], q[0], q[1], q[2]);
            o[0] += ww[k] * t[0]; o[1] += ww[k] * t[1]; o[2] += ww[k] * t[2]; tw += ww[k];
          }
          verts.push(tw > 0 ? [o[0] / tw, o[1] / tw, o[2] / tw] : xf(nodeM, q[0], q[1], q[2]));
        } else verts.push(xf(nodeM, q[0], q[1], q[2]));
      }
      const I = p.getIndices();
      if (I) for (let i = 0; i + 2 < I.getCount(); i += 3) tris.push([off + I.getScalar(i), off + I.getScalar(i + 1), off + I.getScalar(i + 2)]);
      else for (let i = off; i + 2 < verts.length; i += 3) tris.push([i, i + 1, i + 2]);
    }
  }

  // body frame: up from hips to head, side from the right upper arm to the left
  const up = norm(sub(J.head, J.hips));
  let side = sub(J['upperArm.L'], J['upperArm.R']);
  side = norm(sub(side, up.map((u) => u * dot(side, up))));
  let minU = Infinity, maxU = -Infinity, minS = Infinity, maxS = -Infinity;
  const SU = verts.map((p) => {
    const s = dot(p, side), u = dot(p, up);
    if (u < minU) minU = u; if (u > maxU) maxU = u; if (s < minS) minS = s; if (s > maxS) maxS = s;
    return [s, u];
  });
  const H = maxU - minU;
  const U = (c) => dot(J[c], up) - minU, S = (c) => dot(J[c], side);
  const d = (a, b) => len(sub(J[a], J[b]));
  const chain = (...cs) => cs.slice(1).reduce((t, c, i) => t + d(cs[i], c), 0);

  // front silhouette mask, image y pointing down
  const sc = MASK_H / H, pad = 4;
  const w = Math.ceil((maxS - minS) * sc) + 2 * pad, h = MASK_H + 2 * pad;
  const mask = new Uint8Array(w * h);
  const px = SU.map(([s, u]) => [(s - minS) * sc + pad, (maxU - u) * sc + pad]);
  for (const [a, b, c] of tris) {
    const A = px[a], B = px[b], C = px[c];
    const area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (area === 0) continue;
    const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
    const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5, Y = y + 0.5;
      const e0 = ((B[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (B[1] - A[1])) / area;
      const e1 = ((C[0] - B[0]) * (Y - B[1]) - (X - B[0]) * (C[1] - B[1])) / area;
      const e2 = ((A[0] - C[0]) * (Y - C[1]) - (X - C[0]) * (A[1] - C[1])) / area;
      if (e0 >= 0 && e1 >= 0 && e2 >= 0) mask[y * w + x] = 1;
    }
  }
  let m2 = largestComponent(mask, w, h, 8);
  m2 = fillHoles(m2, w, h, 8);
  const outline = simplifyClosed(traceBoundary(m2, w, h), 1.5);
  const ms = measure(outline);
  const b = ms.body;
  const hipMidU = (U('upLeg.L') + U('upLeg.R')) / 2;
  const warnings = [];
  if (U('head') > H) warnings.push('head joint sits above the top of the mesh: joint numbers for this base are suspect');
  if (!(entry.restPose && entry.restPose.ok)) warnings.push('runtime does not relax the arms (restPose.ok false): silhouette is the authored pose');
  else warnings.push('silhouette is the authored pose; the runtime lowers the arms, so silhouette shoulder and arm numbers do not match an arms-down photo');

  return {
    id: entry.id, file: entry.file, label: entry.label, family: entry.family, sex: entry.sex,
    older: entry.older === true, heightM: entry.heightM, restPoseOk: !!(entry.restPose && entry.restPose.ok),
    // our skinned height against the browser-measured natural height (tools/bake-characters.js)
    warnings,
    heightCheck: { skinnedH: r4(H), browserH: entry.srcHeightM, ratio: r4(H / entry.srcHeightM) },
    silhouette: {
      aspect: r4(ms.aspect), headRatio: r4(b.headRatio), shoulderRatio: r4(b.shoulderRatio), hipRatio: r4(b.hipRatio),
      legRatio: r4(b.legRatio), armRatio: r4(b.armRatio), branches: ms.branches, convexity: r4(ms.convexity),
      symmetryIou: r4(ms.symmetry.iou), maskPx: [w, h],
    },
    joints: {
      headRatio: r4((H - (U('neck') + U('head')) / 2) / H),
      shoulderWidthRatio: r4(Math.abs(S('upperArm.L') - S('upperArm.R')) / H),
      hipWidthRatio: r4(Math.abs(S('upLeg.L') - S('upLeg.R')) / H),
      legRatio: r4(hipMidU / H),
      legChainRatio: r4((chain('upLeg.L', 'leg.L', 'foot.L') + chain('upLeg.R', 'leg.R', 'foot.R')) / 2 / H),
      armRatio: r4((chain('upperArm.L', 'foreArm.L', 'hand.L') + chain('upperArm.R', 'foreArm.R', 'hand.R')) / 2 / H),
      torsoRatio: r4(chain('hips', 'spine', 'chest', 'neck') / H),
      neckRatio: r4(chain('neck', 'head') / H),
    },
  };
}

const manifest = JSON.parse(fs.readFileSync(CHAR_DIR + '/manifest.json', 'utf8'));
const bases = [];
for (const e of manifest) {
  try { bases.push(await base(e)); console.log('ok', e.id); }
  catch (err) {
    bases.push({ id: e.id, file: e.file, label: e.label, family: e.family, sex: e.sex, older: e.older === true, heightM: e.heightM, error: String(err.message || err) });
    console.log('FAILED', e.id, err.message);
  }
}
const out = {
  source: 'smokingames public/sg-assets/characters/manifest.json, generated by build-character-bases.mjs',
  definitions: {
    H: 'skinned rest height along hips-to-head, lowest to highest vertex',
    silhouette: 'measure() from image-to-model/code/measure.mjs run on the traced front outline of the skinned rest mesh; the same definitions as for a photo',
    'joints.headRatio': 'top of head down to mid-neck (mean of the neck and head joints), over H',
    'joints.shoulderWidthRatio': 'side distance between the upperArm.L and upperArm.R joints, over H (joint centers, narrower than the outline)',
    'joints.hipWidthRatio': 'side distance between the upLeg.L and upLeg.R joints, over H',
    'joints.legRatio': 'height of the hip joints (mean upLeg) above the lowest vertex, over H',
    'joints.legChainRatio': 'upLeg to leg to foot bone lengths, mean of both sides, over H',
    'joints.armRatio': 'upperArm to foreArm to hand bone lengths, mean of both sides, over H (to the hand joint, not the fingertip)',
    'joints.torsoRatio': 'hips to spine to chest to neck bone lengths, over H',
    'joints.neckRatio': 'neck joint to head joint bone length, over H',
  },
  bases,
};
const here = path.dirname(fileURLToPath(import.meta.url));
fs.writeFileSync(path.join(here, 'character-bases.json'), JSON.stringify(out, null, 2) + '\n');
console.log(bases.length, 'bases written');
