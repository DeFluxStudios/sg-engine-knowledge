# 04 Our engine today

Read-only look at smokingames on 2 Nov 2026. The person-quality work (c12a484, d96b1ca) is only on branch `fix/person-quality`; the main tree (`revert/server-authority-arc`, e0b704b) has an older `public/lib/sg-person-maker.js` (976 lines against 1526 on the branch) without the cloth push-out. Line numbers are from `git show fix/person-quality:<file>` unless marked "main".

## What exists
**Skinning (Person maker, `public/lib/sg-person-maker.js`)**
- Dual quaternion skinning is the default, linear the other choice: header :35, recipe field `skinning: ['dq','linear']` :71, default `'dq'` :75.
- Studio control "Joint bending", labels "Keep joint volume" / "Simple": `public/creators/creature/person-mode.js:103` (main).
- `pose(m, rot, method)` :1376 (main :883): CPU code, up to 4 bones per vertex, sign flip against the first bone, sum, normalize, translation `t = 2*d*conj(r)` (main :893-905). No scale support.
- Four weights per vertex, renormalized to 1 with leftover on the largest (main :829-839).

**Weights**
- `heatWeights` :952 (main :646): heat diffusion weights (Baran and Popovic 2007), conjugate gradient up to 5000 iterations per bone segment, weights under 1e-4 dropped; each piece only sees its own bones (main :73-75).
- `heatBind` (main :733) for any opened mesh; blob body seeds from the nearest template vertex (main :76-81).
- Worn items take the weights of the skin under them: `wearBlobWeights` (main :768); c12a484 extends this to cloth.

**Hand-tuned joint fixes**
- Hip-to-thigh share :1121-1130: torso below the hips takes up to 0.25 times smoothstep of the upper-leg weight. A weight bridge, not a helper bone.
- Rest turn kept for hips, spine, chest, neck, head and shoulders (`REST_KEEP`, `restRotations` :1430-1445). Before this, idle clips bent the trunk 14 degrees at the hips and 21 at the neck and skin folded through cloth. GLBs exported before 2 Nov need re-export.
- `relaxCreases` :287 and `Builder.relax` (Taubin smoothing) :278: rest-shape smoothing at sharp edges (jaw, armpit, sole rim). Build time only.
- Three loops at every elbow, knee and knuckle (header :17).
- `clothOutOfSkin` :1333 (notes :1195-1293): build-time push of cloth out of skin, winding-number inside test along +z, nearest surface, walk-out at folds; d96b1ca fallback moves cloth along its skin point's normal only when outside every skin piece (:1292, :1338). Rest pose only.

**Animals (`public/creators/creature/creature-rig.js`, main)**
- `skinWeights` :145-229: distance-to-bone weights with allowed-bone lists per part (:161-172) and a `blend` width. Hand weight painting in sculpt-rig mode (`creature-sculpt-rig.js:541, 661, 742-766`). Runtime is three.js `SkinnedMesh` (:532). No dual quaternion, correctives or volume keeping.

**Tests (on `fix/person-quality`)**
- `tools/person-moves-test.js`: every preset through every frame of every library clip. M1 no cloth point inside skin (winding number, `tools/person-moves-lib.js:100, `clothInside``); M2 mirror check. Poses through `PM.pose` with the recipe's method.
- `tools/person-quality-test.js`: Q1 crease angles under 30 degrees at the 99th percentile (:70); Q4 cloth gap and no cloth inside skin at rest and five poses (:18-20). d96b1ca reports Q4 green; tests not re-run for this note.

## What is missing
1. **The game does not draw what the tests check.** No dual quaternion shader was found in `public/lib`, `public/creators` or `public/js` (grep for "dual quat", `skinning_pars_vertex`, `skinning_vertex`; grep only, no runtime check). Bundled three.js copies are r128 (`public/lib/thirdparty/c85bfe3f_three.module.js`, and `05c8eb07_three.min.js`) and r160 (`54046238_three.module.js`); both skin linearly only. So "Keep joint volume" very likely affects only `PM.pose`; the Studio preview, exported GLBs and games bend with linear skinning. This is the most likely cause of "tests green, clothing clips in game". [inference, needs a runtime check: step 1 of 05]
2. No pose-driven corrective shapes (search cut short; not confirmed).
3. No twist or helper bones: the skeleton is the fixed 21-joint biped (`character-rig.js` CANON). The 0.25 hip share is the only stand-in.
4. No runtime volume keeping or push-out; every cloth fix is build-time, rest pose.
5. No Studio tools beyond "Joint bending"; no per-joint weight controls for the person body.
6. Animals get only distance-and-blend weights.

## Against the tools in 02
| Feature | Maya/Blender/Unreal/Daz | Ours |
|---|---|---|
| Dual quaternion option | yes | yes in CPU posing, not in the renderer |
| Per-vertex method blend | Maya, Houdini, PMX | no |
| Twist bones | Unreal, games | no |
| Helper bones by rule | games, MetaHuman | no |
| Pose-driven correctives | all | no |
| Clothing gets body fixes | Daz (projection) | weights only |
| Smoothing after skinning | Maya, Blender, Houdini | build-time only |
