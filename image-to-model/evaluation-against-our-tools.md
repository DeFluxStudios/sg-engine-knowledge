# Image to model: the research checked against our own tools

Status: evaluation, 10 Oct 2026 (the research notes it checks carry 11 Oct 2026 dates). I checked the research in this folder against the code. **Out of date (13 Dec 2026):** this evaluation reads the code at commit d076410 (engine v111); since then the Forge files it cites were renamed in engine v203 (for example `tissue-forge-manager.js` is now `public/creators/character/character-creator.js`), and the engine gained photo intake, cut-out and mask tools, so its "Missing" rows for P0 and P1 no longer hold. See [forges-today.md](../forges/forges-today.md) and [engine-today.md](../technology/animated-objects/engine-today.md).

- SmokinGames citations are at commit **d076410** (HEAD). I read them with `git show d076410:<file>`, because `public/forge/tissue-forge-manager.js` has uncommitted edits.
- mmobuilder has no git, so its citations are dated 10 Oct 2026. They come from [mmobuilder-tools-today.md](mmobuilder-tools-today.md).
- I read source only. I ran no tools or gates and fetched no outside pages.

**Line-number correction to [smokingames-tools-today.md](smokingames-tools-today.md).** That inventory says it cites d076410. For `tissue-forge-manager.js`, its line numbers actually match the edited working copy. At HEAD the numbers are different:

| Function | Inventory says | Actually at HEAD |
|---|---|---|
| `createClay` | 448 | 443 |
| `applyHumanoidRig` | 952 | 947 |
| `generateFromSilhouette` | 5945 | 5821 |
| `paintWeights` | 6438 | 6314 |
| `sliceMesh` | 7683 | 7559 |
| `createSlicedPart` | 7895 | 7771 |
| `applyBrush` | 8010 | 7886 |
| `startBuildFromParts` | 8304 | 8178 |
| `startFromBase` | 8316 | 8190 |
| `startAnimalRig` | 8336 | 8210 |
| `startImport` | 8346 | 8220 |
| `rigWholeBody` | 8605 | 8479 |
| `exportGLB` | 8958 | 8898 |
| `autoWeight` | 10132 | 10005 |
| `generateHumanoidBaseMesh` | 5330 | 5206 |

This note uses the HEAD numbers. The file has 10,927 lines at HEAD.

---

## 1. Is the research sound?

**Overall: yes, mostly.** The method is honest:

- It lists every guess an AI tool makes (D1 to D24).
- It replaces each guess with a measurement, a rule, a template or a question.
- It tags every inferred area as inferred.
- It admits its limits (decision-rulebook.md section 6).

It has four weak spots: determinism across browsers, gates that reward simple shapes, the risk of building from basic shapes, and wrong guesses about our code (section 5 of this note).

### 1.1 License claims

I checked these against what I already know of each project's license. I did not re-fetch the pages.

| Claim (file:line) | Verdict |
|---|---|
| Hunyuan3D 2.0/2.1 license: no EU, UK or South Korea, and the ban covers the Output too; separate license above 1M monthly users (ai-tools-evaluated.md:45-48) | Correct. This alone rules it out for a game anyone in the EU or UK can open. |
| TRELLIS is MIT, but its install chain needs NVIDIA nvdiffrast, which is for research or evaluation only (ai-tools-evaluated.md:62, :151) | Correct. nvdiffrast's NVIDIA license is non-commercial. |
| TripoSR is MIT all the way down; TripoSG pulls in `diso`, which is CC BY-NC (ai-tools-evaluated.md:70-71, :151) | TripoSR MIT: correct. The `diso` license is CC BY-NC 4.0, which confirms the claim and tooling-environments.md [checked 13 Dec 2026: https://raw.githubusercontent.com/SarahWeiii/diso/main/LICENSE]. |
| SF3D: Stability community license, under US$1M revenue (ai-tools-evaluated.md:104) | Correct. |
| InstantMesh is Apache-2.0, but the Zero123++ weights it needs are CC BY-NC (ai-tools-evaluated.md:111) | Correct. |
| Meshy free plan: Meshy owns the output and gives it back under CC BY 4.0 (ai-tools-evaluated.md:89) | Plausible. The terms are dated 19 Sep 2026, after my knowledge, so I cannot check it. (13 Dec 2026: the Terms are now dated 4 Dec 2026; 19 Sep is the 3D-printing addendum, see ai-tools-evaluated.md:89.) |
| OpenCV.js is Apache-2.0 (classical-methods.md:31) | Correct for OpenCV 4.5 and later. |
| xatlas, meshoptimizer and three.js are MIT (classical-methods.md:61, :142, :155) | Correct. |
| Monster Mash `src/` is Apache-2.0, but `third_party/` may be stricter (classical-methods.md:58) | Correct, and the warning is right: port the method, do not take the code. |
| Instant Meshes is BSD 3-clause (procedural-characters.md:43) | Correct. |
| CGAL is GPL or LGPL (classical-methods.md:193) | Correct. Keep it out of the engine. |
| MakeHuman/MPFB2: assets CC0, code AGPL/GPL (procedural-characters.md:21-22) | Correct. **Be careful with wording:** the rulebook (B9, category table) says "MPFB2 CC0 base". Only the *assets* are CC0. No MPFB2 code may go into the engine. Take the base mesh and targets as data only. |
| SMPL/STAR are research-only (procedural-characters.md:24) | Correct. |
| Quaternius changed license to QAL v1.0 on 28 Aug 2026 (procedural-characters.md:7) | **Cannot check, and it matters to us.** Our 46 real animation clips are Quaternius, packed by `tools/build-anims.mjs`. Someone must confirm which license covers the copy we downloaded. This is outside this task. |

**Conclusion on licenses.** The research is right that no AI image-to-3D tool can be used cleanly in a commercial browser engine. The classical parts it picks are all MIT, Apache-2.0, BSD or CC0. Two corrections are needed:

- Use the MakeHuman/MPFB2 base as data only, never its code.
- Check the Quaternius license.

### 1.2 The 24 decisions

D1 to D24 (ai-tools-evaluated.md:159-205) cover everything that happens on the way from a photo to a rigged model. Each one appears once in the rulebook table (decision-rulebook.md:55-78). The split into easy, easy-after-template and hard (ai-tools-evaluated.md:207) is fair.

Four decisions are weak or wrong for us:

- **D23 (joint naming) is wrong for us.** It proposes `_L`/`_R` suffixes. Our own joint list uses `.L`/`.R`: `shoulder.L`, `upLeg.R` and so on (`tools/character-rig.cjs:18-24`). Also, our resolver already maps any naming style onto that list: Mixamo `LeftArm`, `thigh_L`, `UpLeg.L` (`character-rig.cjs:84-91`, `resolveRig` :127). So "names must match the Forge biped" is not needed. The real rule is: the rig must resolve all 21 joints.
- **D17 (triangle budget)** has a lower bound: each LOD must be at least 80% of its budget. That forces a simple prop to carry triangles it does not need. Keep the ceiling and drop the floor, except for the rock tiers.
- **D11** requires an A-pose photo with gaps between the limbs. That is a rule for the input, not a rule the pipeline can apply. It is fine, but the "help text says so" wording breaks the owner's no-paragraphs rule. Show it as a label or a picture instead.
- **D2 (category)** is a fixed dropdown of 10 categories. That is acceptable only if adding an 11th category is a data change, never a code change. Otherwise it is the limited-scope interface the owner rules out.

### 1.3 Thresholds it admits are untested

The README (line 22) and decision-rulebook.md:127 say every number is a starting value. The untested numbers are:

- ΔE 12 for the color key
- the 90% border-cluster rule
- symmetry IoU of 0.92 to accept and 0.80 to reject
- the 35° turn and 60% width for cutting parts at necks
- 2 voxels as the thinnest wall, and 6 voxels before a part becomes a tube
- grid sizes of 96³, 128³ and 160³, and the 2 s limit for building the mesh
- blur σ of 8% for delighting, and the clamp of 0.6 to 1.4
- the 75° limit for projecting the photo onto the surface
- fit IoU of 0.80 and 0.85
- silhouette gates of 0.95, 0.85, 0.75 and 0.90
- 85% volume kept near each joint
- texel density between 0.5× and 2× of the median
- all ten category-suggestion rules (decision-rulebook.md:116-125)

Points to note:

- The test set of about 50 silhouettes (B3) does not exist yet. The category rules cannot be trusted until it does.
- Several gates only measure **how closely the result matches the cut-out**, not whether the model is any good. An extruded slab scores IoU 1.0 against its own outline by construction. Section 3 comes back to this.
- Owner rule ("developer option, not hardcoded"): every one of these numbers should be a Studio setting with the stated default, not a constant in the code.

### 1.4 Is the 14-stage pipeline realistic in a browser engine?

The 14 stages are P0 to P13 (decision-rulebook.md:139-152). Most of them are realistic.

| Stage | Realistic in the browser? |
|---|---|
| P0 load, P2 view and scale, P4 category confirm | Trivial. |
| P1 cut-out | Yes, in a worker. A custom OpenCV.js build is several MB of WASM. Load it only on that page. |
| P3 measure and suggest | Yes. Small 2D image work. |
| P5 parts and landmarks | Yes. Click tools on a 2D canvas. |
| P6 shape | Inflate, lathe, extrude and visual hull: yes, in a worker. **Template fit is the costly part:** up to 400 Nelder-Mead steps, each one rendering a silhouette and comparing it. That needs the GPU (WebGL readPixels), not a worker. It is doable, but on a phone it will take seconds, not milliseconds. |
| P7 mesh | Yes. 128³ is about 2M samples, fine in a worker. A surface-nets mesher is already vendored (`public/lib/three/examples/jsm/libs/surfaceNet.js`, 200 lines). |
| P8 LOD | Yes. We already ship the meshoptimizer simplifier (`public/lib/meshopt_simplifier.module.js`). |
| P9 UV | Yes. xatlas has WASM builds. |
| P10 texture | Projection and flat fill: yes. PatchMatch at 1024² in a worker: borderline, seconds. |
| P11 rig and skin | Yes. We already do it in the browser (section 2). |
| P12 gates | Yes, except G7 (pose testing), which is heavy but runs once at publish. |
| P13 bake and save | Yes. Our Publish already copies a fixed version to `data/published`, so "build once, ship the bake" fits how we work today. |

**Not realistic as written: G11, the hash test (P13 and decision-rulebook.md:37-41).**

- It wants a byte-identical GLB on every re-run, so the same build must give the same bytes.
- JavaScript does not promise that `Math.sin`, `Math.cos`, `Math.exp` and similar give identical bits in every browser engine.
- WebGL readback differs from one graphics card to another.
- three.js `GLTFExporter`, which our `exportGLB` uses (`tissue-forge-manager.js:8898`), does not promise a stable key order.

**Fix:** run the hash test in one fixed place, the server or a headless Node runner at Publish, the way the Flora builder already runs in Node (`tools/flora-build-core.mjs:903`). In the browser, only promise that the result looks the same within a set tolerance.

**Also missing from the stage list:** the template data has to be downloaded. A MakeHuman base with hundreds of morph targets is tens of MB. The plan needs a "load template on demand" step and a size budget for it.

---

## 2. Stage by stage: what we already have

Legend: **SG** = SmokinGames has code for it; **MB** = mmobuilder has code for it; **missing** = neither.

### 2.1 The 14 stages

| Stage | SmokinGames today (d076410) | mmobuilder | Verdict |
|---|---|---|---|
| P0 Load images | Nothing loads a photo as input. The Forge imports models only (`startImport` :8220). | None | Missing (small) at d076410; photo intake now exists (`photo-prep-core.js`, see [engine-today.md](../technology/animated-objects/engine-today.md)) |
| P1 Cut-out | None | None | Missing at d076410; a chroma-key or GrabCut cut-out now exists (`photo-prep-core.js`, mask helpers in `photo-shape.js`, see [engine-today.md](../technology/animated-objects/engine-today.md)) |
| P2 View and scale | Height exists only as a parameter of the code-built body, `generateHumanoidBaseMesh(H = 2.0)` :5206. The import code deliberately does not rescale (`_importLoader`, comment above the loader). No view handling. | None | Missing (small) |
| P3 Measure, suggest, symmetry | Symmetry exists only for brushes: `symmetry: true` by default (:57), with the center line from `_bindCenterX` :6391 (used at :6353). Nothing measures a picture. | None | Missing |
| P4 Category confirm | The Forge's start choices already split work by kind: `createClay` :443, `startFromBase` :8190, `startAnimalRig` :8210, `startBuildFromParts` :8178, `startImport` :8220. Flora is a separate maker. | Asset Creator modes (voxel or shape) | Partial: the choice exists, but not as image categories |
| P5 Parts and landmarks | 3D only. Slice with a plane you drag: `sliceMesh` :7559 and `createSlicedPart` :7771. Build-time cutting: `tools/cut-parts.js` (`cutSkinned` :501, `cutNamed` :719, hole capping :190/:282). No 2D part cutting or landmark clicks on a photo. | Old Forge slice (:3133) | Partial (3D cutting is done; the 2D front end is missing) |
| P6 Shape | Extrude: `generateFromSilhouette` :5821 (`ExtrudeGeometry` :5864, fixed depth 1.0 at :5854, bevel :5859). Clay: icosahedron at detail 5, about 10k vertices (:443-445), plus the inflate brush. Template bodies: `startFromBase` :8190 (17 bases) and `generateHumanoidBaseMesh` :5206. Trees: `buildRecipe` (`flora-build-core.mjs:903`). No lathe, mask inflation, visual hull or sweep. | Box and sphere (asset-creator.js:1901-1915), extrude inside the house generator only (:1232-1234), voxels (:40-52) | Partial: template and tree are strong; lathe, inflate, visual hull and sweep are missing |
| P7 Mesh from field | `surfaceNet.js` and `MarchingCubes.js` are vendored with three.js but unused. | Voxel mesher (one mesh per cube) | Partial (code is there but not wired up) |
| P8 Remesh and LOD | Simplifier used three ways: `_buildModelTiers` (`sg-character.js:871`), `build-character-lods.js` (:50 tiers, :86 simplify), Flora `reduceTo` (`flora-build-core.mjs:594`). No remesher (the inventory confirms there is no remeshing). | None | LOD covered; remesh missing |
| P9 UV unwrap | None (no xatlas anywhere) | None | Missing |
| P10 Texture | Compression only: `ktx2One` (`build-texture-ktx2.js:233`). No photo projection, fill, delighting or normal from the photo. | 13 random-noise 64×64 presets (asset-creator.js:252-310). Too weak to reuse. | Missing (compression only) |
| P11 Rig and skin | Strong. `applyHumanoidRig` :947 with `fitHumanoid` (`forge-rig.js:163`) or `templateHumanoid` (:446); `fitQuadruped` (:1063) with `startAnimalRig` :8210; `rigWholeBody` :8479; `autoWeight` :10005, which already uses distance-through-the-body rules (weld comment :6824, finger cone :10252); hand painting `paintWeights` :6314; joint resolver `resolveRig` (`character-rig.cjs:127`); retarget at load (`_sgRetargetSharedAnims`, `sg-scene-manager.js:722`; rest hip height :595). | Old Forge rig (a subset) | **Covered.** Better than the plan assumes. |
| P12 Quality gates | Per-feature test tools (`tools/forge-*-test.js`, ~30 files), the nightly runner and the Flora recipe checks (`FloraForgeService.js:341`). None of the per-model gates G1-G14 exist as such. | None | Partial (the testing habit exists; the gates do not) |
| P13 Bake and save | `exportGLB` :8898 (GLTFExporter, binary), KTX2 copies, Publish to `data/published`, release pinning. No recipe stored in the GLB and no hash check. A seeded random generator already exists: `mulberry32` (`sg-character.js:95`, FNV-1a hash comment :84). | Old Forge export | Mostly covered; recipe and hash missing |

### 2.2 The 10 category templates

| Category | SmokinGames | mmobuilder | Verdict |
|---|---|---|---|
| Humanoid | 17 bases at d076410, 20 by commit 546bb56 (see [code/README.md](code/README.md)) (`startFromBase` :8190) plus the code-built body :5206. Rigging from surface points with `fitHumanoid`. One 21-joint list (`character-rig.cjs:18`). There is no fit from a photo outline to sliders. | None | **Base and rig covered.** Fitting from an image is missing. The research's MPFB2 base is a possible addition, not a requirement. |
| Quadruped | `fitQuadruped` (`forge-rig.js:1063`), `startAnimalRig` :8210, test `tools/forge-quad-fit-test.js`. Per project notes, 24 CC0 animals and pre-cut animal parts already exist. | Voxel mob generator (placeholder) | **Rig covered.** Bases exist without morph sliders. Fitting from an image is missing. |
| Bird / flyer | None found | None | Missing |
| Serpent / fish | None (no tube sweep tool) | None | Missing |
| Tree / plant | Flora Forge: `sanitizeRecipe` (`FloraForgeService.js:341`), `buildRecipe` (`flora-build-core.mjs:903`), far-view pictures (`flora-impostor-core.mjs:153`) | None | **Covered.** Only image to species preset is missing. |
| Rock | **Not in SmokinGames.** The seeded rock maker is research code in `sg-engine-knowledge/procedural/rock-code/rock.mjs`. SmokinGames has only static rock models such as `data/academy/models/smokin/prop_rock-small.glb`. | Voxel rock (placeholder) | Missing (it needs porting) |
| Prop-round (lathe) | None. `LatheGeometry` exists only inside three.js. | None | Missing (small) |
| Prop-flat (extrude) | `generateFromSilhouette` :5821. But it takes a camera-drawn path and has a fixed depth of 1.0. | Extrude inside the house generator | Partial (needs an outline-from-mask input and a depth setting) |
| Prop-boxy (visual hull) | None | Box primitive | Missing |
| Blob / sketch (inflate) | Clay sphere plus the inflate brush; no inflation from an outline | Sphere primitive | Missing (as a mask-driven method) |

**mmobuilder adds nothing the pipeline needs.** Per its inventory:

- Its Forge is an older copy of ours.
- Its materials are random noise.
- Its generators are random placeholders.
- Its Hunyuan bridge cannot run: model loading is commented out at `hunyuan_bridge.py:74`, and every request returns 500 (:41-42).

The only idea worth keeping is the voxel grid (asset-creator.js:510), and only as a way to show the P6 shape grid. Nothing should be brought back from mmobuilder.

---

## 3. Does the plan avoid regressing to low-quality shape building?

The owner's worry is that we fall back to building models out of basic shapes. This is the most important part of this evaluation.

### 3.1 Where our current tools fall into that trap

- **Draw Shape** (`generateFromSilhouette` :5821-5864): any outline becomes a slab with the same 1.0 thickness everywhere and a 0.2 bevel. In the rulebook this is exactly "prop-flat". Applied to anything that is not actually flat, it gives a cardboard cut-out.
- **Clay** (`createClay` :443): a sphere of about 10k vertices with no remeshing. Strokes stretch triangles, and the detail can never go past the starting vertex count.
- **mmobuilder**: box and sphere shapes plus random generators. Pure basic-shape building.

### 3.2 Where the rulebook itself falls into the trap

- **Prop-boxy with one photo:** "extrude to depth = width" (decision-rulebook.md:100). That turns every object into a box.
- **Lathe and extrude for any round or flat object**, with handles and straps added as "kit tubes" (:98, D10 :64). That is shapes plus tubes.
- **Blob/inflate as the default** when no category fits (:101, :125). That gives soft balloon shapes.
- **The gates reward matching the outline, not quality.** G8 (:219) gives extrude and lathe a pass at IoU ≥ 0.95. Those methods match the mask by construction, so the gate passes a cardboard model.
- **Flat color per part** as the fill for hidden areas (D14 :68). This is plain-shape texturing.

### 3.3 What in the rulebook already protects against it

- **Templates for people, animals and trees** (section 3.1). The detail comes from a hand-made base, not from shapes. For us these bases already exist (section 2.2).
- **Edge-loop check** (D18 :87) and **pose gate G7** (:233). Shape-built meshes fail these.
- **Labeled inferred areas** (principle 4, gate G12). It warns when more than 50% is plain fill (D7 :76).
- **Honest limits** (section 6): it admits fine detail is weak.

### 3.4 What is missing and should be added

1. **A depth gate.** For anything other than prop-flat, refuse a constant thickness. Measure how much the depth varies across the shape. If it hardly varies, ask for a side photo.
2. **No one-photo prop-boxy.** With one photo, a boxy prop must use a library model or ask for a second photo. It must not become a box.
3. **Use the library before building from shapes.** The rulebook never considers this, and it is the largest omission. Before building a prop, rock or creature from shapes, search our own model library and pick the closest match:
   - the CC0 library models with KTX2 copies
   - the Flora library
   - the cut parts
   - the animals

   Then fit that model to the outline: scale, then slice and part-swap. That is a template fit, and it reuses the Forge.
4. **Normal detail from the photo** (D16 :85, luminance through a slope filter) should be on by default for every shape-built category, not left as an option.
5. **The owner approves by looking at it.** The gates can only measure. The final check should show the photo and the model side by side from three views, with Accept and Reject buttons. A label only, no text under them.
6. **Remeshing before sculpting.** If clay or inflate output is sculpted further, it needs a remesh (B13, or meshoptimizer plus subdivision). Otherwise the 10k-vertex limit stays.

---

## 4. Corrected build order (our code first)

Effort: S = days, M = 1-3 weeks, L = more than 3 weeks. **"Was"** is the rulebook's own effort.

| New # | Rulebook item | Reuse first | New work | Effort (was) |
|---|---|---|---|---|
| 1 | B1 recipe, seed, GLB writer, hash test | `mulberry32` + FNV-1a (`sg-character.js:84-95`); recipe checking in the style of `sanitizeRecipe` (`FloraForgeService.js:341`); `exportGLB` :8898; a Node runner like the Flora builder (`flora-build-core.mjs:903`) | Store the recipe in `asset.extras`; write keys in sorted order; run the hash test **headless only** | S (S) |
| 2 | B8 tree from image | All of Flora Forge | Map the image to a species preset: height, crown outline, leaf color | S (S); moved earlier, cheapest real win |
| 3 | B2 cut-out (first version) | None | Color key plus a hand-drawn outline in our own code. Leave OpenCV.js GrabCut for later. | S, then M for GrabCut (M) |
| 4 | B3 measurements and symmetry | The brush center-line idea (`_bindCenterX` :6391) | 2D measurements, the 50-silhouette test set, suggestion rules as data | S (S) |
| 5 | B9 humanoid from image | `startFromBase` :8190 (17 bases at d076410; 20 by commit 546bb56), `applyHumanoidRig` :947 / `fitHumanoid`, `autoWeight` :10005, `resolveRig` (`character-rig.cjs:127`), retarget (`sg-scene-manager.js:722`), LOD (`build-character-lods.js`) | Landmark clicks plus height mapped onto the 21 joints, then fit body proportions to the outline (Nelder-Mead on the GPU). MPFB2 morph targets are an optional later step. G6 and G7 gates. | M (L) |
| 6 | B11 quadruped and bird | `fitQuadruped` (`forge-rig.js:1063`), `startAnimalRig` :8210, the existing animals and animal parts | Same image-fit step as row 5. Bird: a new base and skeleton. | Quadruped M, bird L (L) |
| 7 | New: closest library model | KTX2 library index, Flora library, `cut-parts.js` | Search by outline measurements; fit by scale plus slice/part-swap (`sliceMesh` :7559) | M (not in the plan) |
| 8 | B4 prop-flat and prop-round | `generateFromSilhouette` :5821 changed to take the mask outline and a depth setting; three.js `LatheGeometry`; `_buildModelTiers` (`sg-character.js:871`); `ktx2One` | xatlas WASM; photo projection; gates G1-G5, G8, G10-G12 plus the new depth gate | M (M) |
| 9 | B10 skinning without a template | `autoWeight` :10005 (already distance-through-body), `paintWeights` :6314 | Voxel geodesic distance for blob and serpent meshes | S-M (M) |
| 10 | B6 blob/inflate | Vendored `surfaceNet.js`; the inflate brush for touch-up | Mask to distance field to inflation; the thin-part rule | M (M) |
| 11 | B5 rock | `procedural/rock-code/rock.mjs` (knowledge repo) | **Port it into the engine first.** Then fit its settings to the mask. | S-M (S) |
| 12 | B12 fill, delighting, materials | None usable (mmobuilder presets are noise) | PatchMatch in a worker; a material preset library | M (M) |
| 13 | B7 prop-boxy visual hull | `surfaceNet.js` or dual contouring | Carving from 2-3 views | M (M) |
| 14 | B13 server extras | Our game-server containers | Instant Meshes (BSD) as a server binary, or AutoRemesher (MIT, still maintained) as the alternative [checked 13 Dec 2026 from a stored copy of 12 Nov 2026: https://github.com/huxingyi/autoremesher]; optional BBW (MPL-2.0 libigl) | M (M) |

**Why this order.**

- Trees, people and animals already have bases, rigs, LODs and texture compression. Adding a photo input to them gives high-quality output soon, without building anything from shapes.
- The shape-built categories (extrude, lathe, inflate, boxy) come after the library-match step. They are fallbacks, not the main path.
- Total, roughly: the same as the plan for shapes, but people and animals drop from L to M because the rigging already exists.

---

## 5. Where the research is wrong about SmokinGames, or assumed what it could not check

Each item gives the claim, then what the code shows.

1. **Bone names (D23, procedural-characters.md:58).**
   - The research says: use the `_L`/`_R` convention, and names must match the Forge biped.
   - The code: our list uses `.L`/`.R` (`character-rig.cjs:18-24`), and any convention is resolved automatically (`character-rig.cjs:84-91`, :127).
2. **The 21-joint biped "in `public/forge/forge-rig.js`"** (classical-methods.md:97; rulebook :92, B9).
   - The code: `forge-rig.js` *fits* joints (`fitHumanoid` :163, `templateHumanoid` :446). The fixed joint list itself lives in `tools/character-rig.cjs:18`.
3. **"No CC0 rigged quadruped base"** (procedural-characters.md:31), so B11 is L.
   - The code: we already rig animals (`fitQuadruped` `forge-rig.js:1063`, `startAnimalRig` :8210). Per project notes we have 24 CC0 animals and pre-cut animal parts.
   - What is missing is morph sliders, not bases.
4. **The rock maker treated as engine code** (rulebook B5, D4, D17).
   - The code: it exists only in the knowledge repo (`procedural/rock-code/rock.mjs`). It is not in SmokinGames, so it must be ported first.
5. **meshoptimizer and surface nets treated as new work** (P7, P8).
   - The code: both are already served. The simplifier is at `public/lib/meshopt_simplifier.module.js` and in use (`sg-character.js:871`, `build-character-lods.js:86`, `flora-build-core.mjs:684`). `surfaceNet.js` is vendored but unused.
6. **Geodesic skinning as "our own code" still to be written** (D24, B10).
   - The code: `autoWeight` :10005 already uses distance-through-the-body rules (:6824, :10252). Extend it rather than writing new code.
7. **The Draw Shape extruder is not mentioned.**
   - The research did not know we already have prop-flat (`generateFromSilhouette` :5821, fixed depth :5854), or that it is the clearest example of the basic-shape trap.
8. **Determinism.**
   - The research assumes a byte-identical GLB is possible anywhere.
   - The code: our exporter is three.js GLTFExporter (:8898), which does not promise a stable key order, and JavaScript maths can differ between browsers. Only a headless runner can promise it.
9. **The MPFB2 base as the humanoid route** (rulebook B9).
   - The research could not see that we already have 17 rigged bases. MPFB2 is optional.
   - If it is used: assets only, never GPL/AGPL code. The licenses of our existing bases must also pass G13 before they become templates.
10. **Animation retarget** (procedural-characters.md:58: copy rotations, rescale hip height, fix feet with IK).
    - The code: we copy rotations and take the rest-pose hip height (`sg-scene-manager.js:595`, :722).
    - The research could not check this. Foot fixing with IK is not part of the load-time retarget as cited.
11. **Quaternius license change** (procedural-characters.md:7).
    - Not checked against the copy we have. It affects the 46 clips that every rig uses.
12. **Flora Forge** (rulebook B8 "needs local check" of `public/flora-forge/flora-forge.js`).
    - The recipe is checked on the server (`FloraForgeService.js:341`) and built in Node (`flora-build-core.mjs:903`), not in that browser file.
    - The handoff should target the recipe, not the browser page.
13. **Gates G7 and G14 described as if a pose set and idle-clip test exist.**
    - The code: no per-model pose gate exists today. The Forge tests are per feature (`tools/forge-*-test.js`).
14. **Interface wording.** "The help text says so" (D20, D11) and the fixed 10-category dropdown (D2) conflict with the owner's rules:
    - labels only, no paragraphs
    - no limited-scope editors
    - every setting a Studio option with a default
15. **Real-world scale (D4).**
    - The research assumes models arrive in meters.
    - The code: Forge import deliberately does not rescale (`_importLoader` comment), and project notes say the bases are centimeter-scale. Scale has to be set explicitly at P2 and checked at P13.
