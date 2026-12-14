# SmokinGames model-making tools today

> **Out of date (13 Dec 2026):** the engine now has photo intake with a chroma-key or GrabCut cut-out, photo slots, texture from photos and mask helpers, and the Forge files listed here were renamed in engine v203 (for example `tissue-forge-manager.js` is now `public/creators/character/character-creator.js`). See [engine-today.md](../technology/animated-objects/engine-today.md) and [forges-today.md](../forges/forges-today.md).

An inventory of every tool in SmokinGames that makes or reshapes a 3D model, as the code stands at smokingames commit `d076410` (engine v111, 10 Oct 2026). Every `file:line` is at that commit. The working tree has uncommitted edits to `tissue-forge-manager.js` and `forge-ui.js`, so line numbers can move by a few lines.

## The short answer

- **No tool turns a picture or a sketch into a model.** A search of `public/lib`, `public/forge`, `src/services` and `tools` for image-to-3D, depth maps, photo or sketch input found nothing. Most of the hits were inside three.js itself.
- **There is no extruder, virtual 3D print, layer, path sweep, lathe or tube tool.** The only extrude is "Draw Shape". You draw an outline, and `THREE.ExtrudeGeometry` turns it into a flat slab with a fixed depth (`tissue-forge-manager.js:5945-5988`). Searching for "print", "layer" and "tube" only found comments and the word "footprint".
- Everything else either reshapes a mesh that already exists (sculpt, Slice, Assemble), rigs it, or rebuilds a downloaded model offline (Flora, characters, parts, LOD, KTX2).

## 1. Character Forge (browser)

Files: `public/forge/tissue-forge-manager.js` (11,054 lines), `public/forge/forge-rig.js` (fitting maths), `public/forge/forge-ui.js`, and the page `src/views/developer/forge.html`.

### 1.1 Starts

| Start | Code | What it makes |
|---|---|---|
| Clay ball | `createClay` :448 (icosahedron, radius 0.8, detail 5, about 10k vertices, clay-colored standard material); `startFromClay` :8325; `_dropStartingClay` :6834 | One sphere you can sculpt |
| From a base | `startFromBase(url)` :8316 | Loads one of the registered character bases |
| Build from parts | `startBuildFromParts` :8304 | Empty workbench with the parts catalog open |
| Animal rig | `startAnimalRig` :8336, `rigAsAnimal` :1044, `_loadFoxRig` :1096 | Fits the four-legged Fox skeleton |
| Import | `startImport` :8346, `_adoptImportedRig` :6547 | Your own GLB. A rig that comes with it is kept as is |
| Made by code | `generateHumanoidBaseMesh(H)` :5330 (a table of thickness per bone, built around the skeleton), plus older versions `_low` :4711 and `_V7` :4832 | A blocky humanoid body made from numbers |

Quality: rough. The clay ball and the made-by-code body are blockouts, not finished characters.

### 1.2 Sculpt brushes

The brush buttons are at :9251-9311: Clay Ball, Draw Shape, Stamp shape, Pull, Push, Inflate, Smooth, Grab, Slice, and Select or turn view. The brush settings start at :54. Symmetry is on by default (:58).

- `applyBrush(hitPoint, hitNormal, mesh, hit)` :8010 moves the vertices inside the brush radius. Smooth averages each vertex with its neighbors (:8082). Pull, push and inflate move vertices along the surface direction (:8110-8114). On a skinned mesh it works in the bind pose (the comment at :8016 explains why).
- `sculpt(e)` :7925 handles a stroke. Grab is at :7933.
- `addClayBall` :5854 adds another sphere. `stampFace` :5886 places a ready-made face body (`createFaceBody`).
- Size and strength: `setBrushSize` :9826, `setBrushStrength` :9835, and the mouse wheel `onBrushWheel` :9813.
- Quality: fine for broad shapes. Every stroke goes through all the vertices, there is no remeshing, and detail is capped at the vertex count you start with.

### 1.3 Draw Shape (the only extrude)

`startSilhouette` :506, `addSilhouettePoint` :575, `generateFromSilhouette` :5945. It needs at least 5 points. It casts a ray from the first point to find how deep the clay is, turns the drawn screen points into a `THREE.Shape` at that depth, and extrudes it with `{steps: 8, depth: 1.0, bevelThickness 0.2, bevelSize 0.1, bevelSegments 6}` (:5979-5988). Then it centers the slab and sinks it by 0.4 of its depth. The result is a flat cookie with bevelled edges and the same thickness everywhere. There is no path, no taper and no revolve.

### 1.4 Slice

`_sliceConfig` :7384 (axis `x`, `y`, `z` or the camera direction; scope `all`, default `{axis:'y', scope:'all'}`), `sliceConfigSet` :7388, `_faceSlice` :7407. The cutting plane is a gizmo you drag (`createSliceGhost` :7492, `updateSliceGhost` :7514, `sliceAimAt` :7573). `sliceMesh(mesh, worldPlane, opts)` :7683 cuts the mesh, keeps skin weights, finds the open edge loops (:7825) and caps them. `createSlicedPart` :7895 turns each piece into a part with a mount point.

### 1.5 Assemble from parts

- The catalog is built offline by `tools/cut-parts.js` (see 3.2) and placed with `startPlacePart` :2686 and `_startPartDrag` :1604.
- Snapping and sockets: `bodySockets` and `partContact` (`forge-rig.js:729`, `:796`). Sinking a part into the body by its footprint is at :1794-1852. `mirrorPart` :1958.
- `_assembleParts` :2117 collects the placed meshes. The seam blend ("collar"), which smooths weights across the join, is at :2392-2494. `_skinPartTo` :3273 and `_mountOnForgeRig` :3303 attach a part to the skeleton. `_joinPrerigged` :4263 joins a part that already has bones.
- `rigWholeBody` :8605 rigs a body made only of catalog parts from the parts' own bone chains. Anything else falls back to the whole-body fit.

### 1.6 Skeleton fit

- `applyHumanoidRig` :952. It samples 40,000 points on the surface (`sampleSurface`, `forge-rig.js:129`) and then:
  - uses the skeleton the body was made from, if the Forge made it (:973), or
  - runs `fitHumanoid(points)` (`forge-rig.js:163`), with `templateHumanoid` (:446) as the fallback.
- `detailBones` (:865) and `orientBones` (:924) finish the fit.
- Other fits: one part with `fitPart` (`forge-rig.js:632`) and `_rigSelectedPart` :1200, four-legged animals with `fitQuadruped` (`forge-rig.js:1063`), and older fallbacks (`_applyLegacyHumanoidRig` :4472, `refineHumanoidRig` :5244, `generateAgnosticSkeleton` :5687).
- Draw a spine: `startSpine` :608 and `generateSpine` :5809. Rays cast from a drawn screen line give a chain of joints inside the body.

### 1.7 Auto weights and weight painting

- `autoWeight(options)` :10132 joins any placed parts first. `_autoWeight` :10200 resets to the bind pose and weights each vertex to nearby bones by distance along each bone's direction. It refuses to run on an imported rig, whose weights are kept.
- `paintWeights(hit)` :6438 paints weights by hand, with mirroring (`_mirrorBoneIndex` :6525).

### 1.8 Animation

- `generateAnimations` :10755 makes simple clips from presets: 2 s at 20 fps, built from each preset's axis, speed, amplitude and wavelength. Their quality is very low.
- The real motion is the shared clip library. `_loadSharedClips` :6570, `_loadClipLibrary` :6624, `playClip` :6678. `_exportAnimations` :10736.
- Export: `exportGLB` :9025.

### 1.9 How a recipe could drive the Forge

Every step above is a method on the `forge` object, and the buttons call it directly (`onclick="forge.setBrush(...)"`). A recipe runner could open the page headless (as the `tools/forge-*-test.js` gates already do) and call, in order: `startFromClay` or `startFromBase(url)`, then placed parts, then `sliceConfigSet` and `sliceMesh`, then `rigWholeBody` or `applyHumanoidRig`, then `autoWeight`, then `exportGLB`. These steps repeat exactly for the same input. The parts that do not:

- **Sculpt strokes** depend on mouse rays and the camera. A recipe would call `applyBrush(point, normal, mesh)` with stored world points instead.
- **Draw Shape** takes screen coordinates and needs a fixed camera.
- **Auto weights** run in the background (non-blocking), so the runner must wait for them to finish.

## 2. Flora Forge build pipeline (server and offline)

| Piece | Code | What it does |
|---|---|---|
| Recipe check | `src/services/FloraForgeService.js:341` `sanitizeRecipe` | Accepts up to 3 tiers. Each tier has triangles 50-60,000 (default 6,000) and texture 256, 512, 1024 or 2048. Height is 0.5-60 m (default 8). Also: alpha cut-out per material (0.05-0.95), PBR neutralising, bark or leaf role per material (up to 16), `leafTint` (#rrggbb), `pick` (one tree out of a pack), `barkFloor` (0-0.9), `dropMorphs`, `specGlossToMetalRough` |
| Queue | `enqueueBuild` :384 and `pump` :398 | Run the build one at a time in a child process (`tools/flora-build-worker.mjs`). The time limit is 180 s (:67) |
| Sources | Upload a zip (`createUploadDraft` :252, `validateSource` :177) or fetch from Sketchfab (`sketchfabSearch` :291, `sketchfabFetch` :302) | Brings in the source model. The Sketchfab fetch checks the license |
| Checks | `runChecks` :501 | Measures the built tiers |
| Build | `tools/flora-build-core.mjs:903` `buildRecipe(recipe, {srcDir,outDir,io})` | For each group and tier: scale to the height, apply the material fixes (`neutralizePbr` :472, `tintLeaves` :499, `applyAlphaMasks` :528), cut triangles with `reduceTo(targetTris, barkFloor)` :594 (meshoptimizer, plus `dropWholeCards` :765, which removes whole leaf cards rather than thinning them), resize textures, write the GLB. Manifest and credits are written by `mergeManifest` :1114 and `mergeCredits` :1085 |
| Far pictures | `tools/flora-impostor-core.mjs:153` `bakeImpostors` | 16 views (`VIEWS` :46), 256 px cells (`CELL` :47), drawn in a headless browser (`tools/impostor-bake.html`). The result is one camera-facing quad |
| Leaf color fix | `tools/flora-leaf-fill.mjs` `fillClear()` | Fills the clear texels with the nearest leaf color so far-away trees do not go dark |

Quality: production. Flora is shipped this way. It only reduces and fixes models that already exist. It never makes new shapes.

How a recipe drives it: it already is recipe-driven. The JSON recipe goes through `sanitizeRecipe` into `buildRecipe`. With the same source and recipe the output should be the same. The reduction is meshoptimizer, which repeats exactly, and the card drop shuffles with a fixed-seed generator (`seed = 0x9e3779b9`, :799-800), so the same recipe gives the same cards.

## 3. Character pipeline (offline)

### 3.1 `tools/build-characters.mjs`

Turns downloaded humanoid bases into registered bases.

- Scales each base by height, feet at Y=0.
- No Draco (it would round off the bone indices).
- `repairMirror` :85, `computeAnchors` :188, `recalculateInverses` :334.
- The rig is resolved at build time with `tools/character-rig.cjs` (`resolveRig` :127, `measureLaterality` :163, `stripJointName` :69) into the canonical 21-joint rig, the joint map, saved in `manifest.json`.
- Refuses a base whose credit is missing (:511).

### 3.2 `tools/cut-parts.js`

The parts library has two cutters (the third, the Forge plane cut, is in 1.4):

- **Skinned donors** (`cutSkinned` :501): each triangle goes to the body region whose bones carry most of its weight.
- **Kenney models built from named meshes** (`cutNamed` :719): each named mesh becomes one part.

Open edges are found with `boundaryLoops` :190 and capped with `capLoop` :282. The mount point comes from `pickMount` :475, and each part is written with `writePart` :416 (format sgPart v2). Pictures come next from `tools/render-part-pictures.js`. Options: `--inventory` and `--only=`.

### 3.3 Animation and retargeting

- `tools/build-anims.mjs` packs the Quaternius Universal Animation Library (CC0, 46 clips) into `public/sg-assets/characters/anims.glb`, renamed to idle, walk, run and the rest.
- At load time `public/lib/sg-scene-manager.js:722` `_sgRetargetSharedAnims` retargets the clips onto each base's canonical rig. It retargets rotations only (:618) and corrects the hip height (:595, :663).

### 3.4 LOD and KTX2

- **Character LODs:** `tools/build-character-lods.js:63` `buildSideCar`. Tiers at :49: half (ratio 0.50, edges locked) and quarter (0.25). It writes only new index buffers (`lods/<id>.lods.json` and `.bin`). Vertices and weights are unchanged.
- **Placed models:** LOD tiers are made at load time by screen size (engine v90).
- **Textures:** `tools/build-texture-ktx2.js` `ktx2One` :233 writes compressed KTX2 side-cars, after deciding on alpha with `alphaDecision` :94 and `bakeAlpha` :138.

All of these are deterministic command-line tools with fixed settings, so a recipe just names the input and runs them.

## 4. What this means for image-to-model

- **Missing:** nothing reads an image to make geometry. The nearest thing is Draw Shape, a hand-drawn outline made into a flat slab. A traced outline of a picture could be fed into `generateFromSilhouette`, but the result would still be a slab with one fixed depth.
- **Reusable after a model exists:** Slice into parts, `rigWholeBody` or `applyHumanoidRig`, `autoWeight`, clip retargeting, the LOD side-cars, KTX2, and the Flora reduction and impostors. A future image-to-model step only has to produce a clean GLB at real-world scale. Everything after that is already in place.
- **Gaps to build for recipe-made shapes:**
  - a sweep, lathe or tube primitive (three.js has `LatheGeometry`, `TubeGeometry` and `ExtrudeGeometry` with `extrudePath`, and none of them are used)
  - a way to run sculpt strokes from data with no camera
  - the same fixed-seed approach the Flora card drop already uses, for any new step that shuffles
