# Brief for the cloud agent: our code you cannot see

> **Paths note (13 Dec 2026):** SmokinGames paths here are as of commit d076410 (engine v111). Engine v203 renamed them: `public/forge/tissue-forge-manager.js` is now `public/creators/character/character-creator.js`, `public/forge/forge-rig.js` is now `public/creators/character/character-rig.js`, and `public/flora-forge/flora-forge.js` is now `public/creators/flora/flora-creator.js`. See [forges-today.md](../forges/forges-today.md). Counts below are the d076410 snapshot; [code/README.md](code/README.md) records 20 character bases at commit 546bb56.

All SmokinGames citations are at commit d076410 (read with `git show HEAD:<file>`). TFM = `public/forge/tissue-forge-manager.js`. mmobuilder (no git, checked 10 Oct 2026) adds nothing the pipeline needs. Build on these functions. Do not write a parallel system.

## Shaping tools (browser, Forge, class methods on TFM)

| Tool | Function | What it does and takes |
|---|---|---|
| Clay | `createClay(force)` TFM:443 | `THREE.IcosahedronGeometry(0.8, 5)` (about 10k vertices), `MeshStandardMaterial`. No remeshing. |
| Sculpt | `sculpt(e)` TFM:7801 | Raycasts the mouse into `this.creatureGroup.children`. Uses `this.brush.type` (`grab`, `smooth`, `move`, `stamp`, `clay`, `slice`, `silhouette`; TFM:6892-6956, :7949) and moves vertices around `hit.point` along `hit.face.normal`. |
| Extruder (Draw Shape) | `generateFromSilhouette()` TFM:5821 | Reads `this.silhouettePath` (at least 5 screen points), raycasts the first point onto `this.clayMesh` for placement, builds a `THREE.Shape`, extrudes with a fixed `depth = 1.0` (TFM:5854) and `steps: 8`. The result is a slab of constant depth. |
| Slice | `sliceMesh(mesh, worldPlane, opts)` TFM:7559 (also :7771) | Cuts a mesh by a world plane. |
| Assemble | `_assembleParts()` TFM:2112, `_assembledParts()` TFM:8516 | Collects every non-helper mesh under `this.creatureGroup`. Parts placed on a body carry `userData.sgMount`. |
| Start from base | `async startFromBase(url)` TFM:8190 | Loads one of the 17 bases from the character manifest (20 by commit 546bb56). |
| Rig apply | `applyHumanoidRig()` TFM:947 | Puts the 21-joint skeleton on the current body. |
| Auto weights | `async autoWeight(options)` TFM:10005 | Joins placed parts first (`_joinPlacedParts`), each with its own chain at the joint it was placed on. `options.meshes` weights only the given meshes. Geodesic-style weighting is at TFM:6824 and :10252. |
| Export | `async exportGLB()` TFM:8898 | three.js GLTFExporter. The key order is not promised to be stable, so byte-for-byte hash tests must run headless. |

## Skeleton fit (`public/forge/forge-rig.js`, ES module)

- `fitHumanoid(points)` :163. `points` are surface samples: a flat `Float32Array` [x,y,z,...] or `[[x,y,z]]`, at least 500. Returns `{ joints: { canon: [x,y,z] }, pose, H, reason: null }`, or `{ joints: null, reason }` when the body is not a standing humanoid.
- `fitQuadruped(points)` :1063 returns the same shape, with animal joints.

## Joint map (`tools/character-rig.cjs`)

21 joints in `CANON` :18-24 (no `root`, because mixamo rigs root at Hips):
`hips, spine, chest, neck, head, shoulder.L, upperArm.L, foreArm.L, hand.L, shoulder.R, upperArm.R, foreArm.R, hand.R, upLeg.L, leg.L, foot.L, toe.L, upLeg.R, leg.R, foot.R, toe.R`.

Sides are written `.L`/`.R`, not `_L`/`_R`. `resolveRig(jointNames, usage)` :127 maps any naming style to these joints by bone kind (`KINDS`, where order matters) plus side, and a real limb bone beats a twist bone (`TWIST_RE`). Retarget (`public/lib/sg-scene-manager.js:722`) copies rotations and the rest hip height only. It does no IK foot fixing.

## Character manifest (`public/sg-assets/characters/manifest.json`)

An array of 17 bases at d076410 (20 by commit 546bb56, see [code/README.md](code/README.md)). Each entry: `{ file, id, label, family, sex, older, heightM, srcHeightM, srcMinY, geomHeight, geomMinY, scaleToMeters, tris, verts, joints: { <canon>: "<bone name in file>" } }`. The bases are centimeter-scale (`scaleToMeters` is about 0.006), and import does not rescale.

## Parts manifest (`public/sg-assets/parts/manifest.json`)

Parts are a flat array, not grouped by slot; each entry carries its own `slot` (see [data/parts-manifest-shape.md](data/parts-manifest-shape.md)). Each entry: `{ id, file, v, source, base, baseLabel, slot, side, pos, kind, tris, bytes, refHeight, mount: { point, normal, up }, footprint, loops, openEdges, donorOpen, donorOpenEdges, credit: { title, author, licence, url } }` (the real files spell the key `licence`). `kind` is `limb`, or `body` for the torso, and so on. Chains come already rigged, and only the connecting bone is abstracted. The parent rules are `CANON_PARENT` in `tools/cut-parts.js:83`.

## Builders (Node, run at build or Publish)

- LOD: `tools/build-character-lods.js:86` uses meshoptimizer `MeshoptSimplifier.simplify(indices, positions, 3, target, 0.05, flags)`, which returns `[indices, error]`. Characters get side-car tiers at 15 and 30 m (`public/lib/sg-character.js:871`). Placed models get tiers at load, by screen size (`_buildModelTiers`).
- KTX2: `ktx2One(glbPath, { indexFile, libRoot })` in `tools/build-texture-ktx2.js:233` writes one side-car per library model, plus an index.
- Trees: `sanitizeRecipe(input, draft)` in `src/services/FloraForgeService.js:341`. The server checks the fields and ranges, and clamps to defaults. `buildRecipe(recipe, { srcDir, outDir, io })` in `tools/flora-build-core.mjs:903` writes only the GLBs, and the caller merges the manifest and credits. Copy this pattern for image recipes.
- Seeded random: `mulberry32(a)` in `public/lib/sg-character.js:95`.
- Shipped but unused: the `surfaceNet.js` mesher.

## Inputs that can go into a recipe today

Base id, part ids by slot with their mount, silhouette path, slice planes, Flora recipe fields, and seed. Brush strokes are not recorded. An image recipe must hold only numbers, ids and the hash of the source picture, and the server must check it the way `sanitizeRecipe` does.

## Engine rules

- Browser three.js r186 on WebGL. Builders run in Node.
- Games are server-authoritative: nothing the client builds is trusted without a server check.
- Published games pin to frozen engine releases (`packages/game-server/releases/vNN`). Never edit a release. New work lands in the live engine.
- No compatibility code and no fallbacks for old formats.
- The UI uses words, not icons or emojis. A control gets a label only, with no help paragraphs. Editors are open-ended, never a dropdown of a few fixed cases.
- Every feature is a Studio choice with a default.
- While something loads, show nothing (an invisible stand-in), never a placeholder shape.
- No purchases. Licenses must allow commercial use: no NC licenses, and no GPL code linked in.


## Owner rules that override everything here

- **Procedural, never AI.** AI 3D tools are studied only to learn their stages and decisions. Every stage is re-implemented with classical, deterministic, seeded code. No machine-learning models or weights, no inference, no LLM or token-based generation, no AI fallback option, at build time or at run time.
- **No low-quality shape building.** Results must not look like primitive blocks, slabs or tubes. A one-photo boxy prop, a constant-depth slab or flat color fill is a failure, not a default. Prefer reshaping a close existing library model over building from primitives.
- **No placeholder shapes on screen** (invisible stand-ins only).
- **Plug into our functions** (listed above); never a parallel system.

## Next task for the cloud agent

```text
Read sg-engine-knowledge/image-to-model/decision-rulebook.md, evaluation-against-our-tools.md and brief-for-cloud.md. Write code drafts in sg-engine-knowledge/image-to-model/code/ that plug into the SmokinGames functions named in the brief. Do not build a parallel system.

Scope, in this order (build order B1, B8, B2, B3 from the evaluation):
1. recipe.mjs: the image recipe format and sanitizeImageRecipe(input), modeled on sanitizeRecipe (FloraForgeService.js:341): fixed fields, clamped ranges, defaults, unknown fields dropped. Seed it with a copy of mulberry32 (sg-character.js:95).
2. cutout.mjs: a simple cut-out of a photo with a flat or near-flat background, giving an outline polygon in pixel units. Plain JS, with no OpenCV dependency in this first draft.
3. measure.mjs: turn the outline into measurements (height, width, aspect, symmetry, limb count from the outline) and a suggested category. Return the category as a value the user confirms, not a fixed dropdown.
4. outline-to-shape.mjs: turn the outline plus a measured depth into a three.js r186 BufferGeometry, for extrude (depth from the measurement, never the fixed 1.0 of generateFromSilhouette TFM:5854) and lathe (THREE.LatheGeometry). The output must feed the existing exportGLB, the LOD builder and ktx2One unchanged.
5. For people: a function that takes the measurements and picks the closest of the 17 character manifest bases and the part ids by slot. It returns { baseId, parts: [{ id, slot, side }] } for startFromBase and autoWeight. No new skeleton: use the 21 CANON joints with .L/.R names.

Rules: Node ES modules, no network, no AI models, MIT/BSD/CC0 code only. Each file gets a node:test file under code/tests/, with small fixtures generated inside the test. Show every assertion failing once (break the code, run, restore) and say so in a comment. Determinism: the same recipe gives the same geometry arrays (test with a hash of the Float32Array, in Node only). No UI code and no help text. Write code/README.md listing each function, which SmokinGames function it feeds (file:line from the brief), and what the owner must check locally. Do not touch the SmokinGames or mmobuilder repos.
```
