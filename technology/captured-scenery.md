# Captured scenery: Gaussian splats and photo scans in the browser

Checked 10 Oct 2026. This goes deeper on roadmap item 19 ([roadmap/ranked.md](../roadmap/ranked.md)). Background is in [rendering-and-lighting.md](rendering-and-lighting.md), which covers Spark's need for three.js r180+, three.js r186's `GaussianSplat` object and Chronosplat 4D playback. The PlayCanvas 2.19 splat figures are in [roadmap/review-notes.md](../roadmap/review-notes.md), not in rendering-and-lighting (pointer corrected 13 Dec 2026). Engine comparisons are in [comparisons/unity-and-others.md](../comparisons/unity-and-others.md).

Two ways to turn real places into game content:

- **Gaussian splatting.** A scene is stored as millions of small, soft, see-through colored blobs ("splats"), worked out from many photos. It looks photo-real but is not a normal 3D model.
- **Photogrammetry.** Software works out a normal triangle mesh (the surface shape) plus a texture (the painted picture on it) from many photos. The result works like any other game model.

## Short answer: what is practical today

- **Splats as backdrops and set dressing: yes.** Spark on WebGL 2 (the 3D drawing system every current browser has) is maintained, MIT-licensed and draws splats and meshes in one scene. Good for scenery the player looks at but does not touch or relight.
- **Splats as interactive game objects: not really.** They do not cast or receive normal shadows, do not react to game lights, and have no collision shape. You still need a simple invisible mesh for physics.
- **Photo-scanned meshes as props: yes, and this is the safer path.** They work with lights, shadows, physics and the existing glTF pipeline. CC0 libraries (Poly Haven, Smithsonian) already give ready scans.
- **Phones:** possible with small, compressed splat files, but there are no published phone numbers I could confirm with a device and date. Needs a local test.

## Browser splat libraries

| Library | Latest version (npm, 10 Oct 2026) | License | State |
|---|---|---|---|
| Spark (`@sparkjsdev/spark`) | 2.3.1 (now 2.4.0, peer three >=0.180, 13 Dec 2026) | MIT | Active, made by World Labs. Plugs into three.js, "fuse splat and mesh-based objects", "render multiple splat objects together with correct sorting", targets "98%+ WebGL2 support" and "renders fast even on low-powered mobile devices" (project's own claim, no device named) ([README](https://raw.githubusercontent.com/sparkjsdev/spark/main/README.md), [npm](https://registry.npmjs.org/@sparkjsdev/spark/latest)) |
| PlayCanvas engine + SuperSplat editor | `playcanvas` 2.23.2 (now 2.24.4, 13 Dec 2026) | MIT | Active. SuperSplat is a free browser editor for cleaning and cropping splats ([superspl.at/editor](https://superspl.at/editor), [npm](https://registry.npmjs.org/playcanvas/latest)). Separate engine, so not a drop-in for a three.js game |
| mkkellogg GaussianSplats3D (`@mkkellogg/gaussian-splats-3d`) | 0.4.7 | MIT | **No longer developed.** The author says so and points to Spark ([README](https://raw.githubusercontent.com/mkkellogg/GaussianSplats3D/main/README.md), [npm](https://registry.npmjs.org/@mkkellogg/gaussian-splats-3d/latest)) |
| Babylon.js (`@babylonjs/core`) | 9.30.0 (now 9.39.0, 13 Dec 2026) | Apache-2.0 | Has splat support; separate engine ([npm](https://registry.npmjs.org/@babylonjs/core/latest)) |
| three.js r186 `GaussianSplat` | r186 | MIT | First built-in version, see [rendering-and-lighting.md](rendering-and-lighting.md) |

## File sizes and compression

- **PLY** is the raw output of splat training. Large; for editing only, not for shipping.
- **SPZ** (Niantic, MIT): files are "typically around 10x smaller than the corresponding .ply files". Version 4 uses ZSTD (a fast general compressor) on separate streams ([SPZ README](https://raw.githubusercontent.com/nianticlabs/spz/main/README.md)). Spark reads it.
- **SOG** (PlayCanvas, "Spatially Ordered Gaussians"): stores the data in WebP images with lossy rounding, "typically yielding files ~15–20× smaller than an equivalent PLY" ([SOG spec](https://developer.playcanvas.com/user-manual/gaussian-splatting/formats/sog/)). "Streamed SOG" splits a big scene into levels of detail (LOD: coarse copies for far away) that load in chunks.
- **SplatTransform** (`@playcanvas/splat-transform` 3.10.1, now 3.13.1 as of 13 Dec 2026, MIT) converts between PLY, SPZ, SOG, SPLAT, KSPLAT and more, and can build LOD sets ([README](https://raw.githubusercontent.com/playcanvas/splat-transform/main/README.md)). It is a command-line tool, so it fits an upload pipeline.

Rule of thumb from those ratios: ship SPZ or SOG, never PLY. Exact megabytes per scene depend on splat count; I found no neutral published table with a device and date, so measure locally.

## Sorting cost

Splats are see-through, so they must be drawn back to front every time the camera moves. That sort is the main cost.

- The old mkkellogg viewer sorts on the CPU (using WebAssembly, compiled fast code) and lists known problems: "Artifacts are visible when you move or rotate too fast (due to CPU-based splat sort)" and very large scenes can crash ([README](https://raw.githubusercontent.com/mkkellogg/GaussianSplats3D/main/README.md)).
- Spark sorts all splat objects together so several splats overlap correctly ([README](https://raw.githubusercontent.com/sparkjsdev/spark/main/README.md)).
- Practical effect: fast camera turns on weak phones can show brief flicker; keep splat counts low and use LOD.

## Mixing with normal meshes and lighting

- Spark draws splats and three.js meshes in the same scene with correct depth (which is in front) ([README](https://raw.githubusercontent.com/sparkjsdev/spark/main/README.md)).
- Lighting is "baked in": the colors come from the photos, so game lights, day/night cycles and shadow maps do not change them. A sunny captured street stays sunny at night. This is a property of standard splats, not of one library.
- No collision: pair each splat with a hidden simple mesh (box, floor plane, or a rough photogrammetry mesh of the same place).

## Phone performance

No published phone frame-rate numbers with a named device and date were confirmed for this note. Spark's "fast even on low-powered mobile devices" is the project's own unmeasured claim. **Partly (checked at smokingames 481b2a2):** still unmeasured. The code has no splat renderer at all (no Spark, no `GaussianSplat` use in `public/lib/sg-*.js`), so there is nothing to time yet; a phone test needs Spark added first.

## Photogrammetry: photos to game-ready meshes

| Tool | License | Notes |
|---|---|---|
| Meshroom (AliceVision) | MPL-2.0 (a "file-level" open license: changes to its own files must be shared, your other code need not be) ([license file](https://raw.githubusercontent.com/alicevision/Meshroom/develop/LICENSE-MPL2.md), [alicevision.org](https://alicevision.org/)) | Free, full photos-to-textured-mesh app. Needs an NVIDIA graphics card for the dense step |
| COLMAP | BSD (permissive), though its dependencies have their own licenses ([license file](https://raw.githubusercontent.com/colmap/colmap/main/LICENSE)) | Works out camera positions. Also the usual first step for training splats |
| OpenMVS | AGPL-3.0 (strong copyleft: if you run a changed copy as a web service you must share its source) ([license file](https://raw.githubusercontent.com/cdcseacave/openMVS/develop/LICENSE)) | Builds dense meshes from COLMAP output. Fine as an offline tool; do not build it into a hosted service without accepting AGPL |
| RealityScan (Epic, formerly RealityCapture) | Free for individuals and companies under US$1 million revenue in the past 12 months, students and schools; above that US$1,250 per seat per year ([license page](https://www.realityscan.com/en-US/license)) | Closed source, fast, high quality |

Turning a raw scan into a game prop (all doable in free [Blender](https://www.blender.org/)):

1. **Cut out** the object: delete ground and background triangles.
2. **Decimate** (reduce triangles): scans come out with millions; a prop wants thousands.
3. **Bake** the detail from the dense mesh into a normal map (a texture that fakes small bumps) on the light mesh.
4. **Remove baked light** if you can (de-lighting), so game lights look right.
5. **Make a collision shape** (box or simple hull).
6. **Export glTF** with compressed textures.

Cutting a whole captured scene into props works the same way: split by object, fill holes where objects touched, and give each its own origin point. Splats can also be cropped into pieces in SuperSplat, but pieces have no clean back side or collision.

## Free scan libraries

| Library | License | Notes |
|---|---|---|
| Poly Haven models | CC0 (no rights reserved; use for anything, no credit required) ([license](https://polyhaven.com/license), [models](https://polyhaven.com/models)) | Game-ready, already cleaned. Best first source |
| Smithsonian Open Access 3D | CC0 only on items marked CC0; others need permission. Over 2,000 models at launch in 2020, OBJ and glTF ([CG Channel, Mar 2020](https://www.cgchannel.com/2020/03/get-2000-free-3d-models-from-the-smithsonian-collection/)); official site [3d.si.edu](https://3d.si.edu/collections/openaccesshighlights) (search copy only, site blocked here) | Museum scans, often very dense; need decimating |
| Sketchfab CC0 and CC BY scans | Per model; CC BY needs credit. In 2020 the CC0 option launched for cultural institutions ([BlenderNation](https://www.blendernation.com/2020/02/25/sketchfab-launches-public-domain-dedication-for-3d-cultural-heritage/), [Sketchfab licenses](https://sketchfab.com/licenses)) | Check each model's license on its page |
| Scan The World (MyMiniFactory) | Free to download ([Google Arts & Culture](https://artsandculture.google.com/partner/scan-the-world)); license is set per object and was not confirmed (search copy only) | Made for 3D printing: no color textures on many items |

## SmokinGames

Checked against smokingames commit 481b2a2 (10 Oct 2026).

- three.js version: **Wrong (the old note).** `package.json:43` still says `"three": "^0.182.0"` and `node_modules/three/package.json` is 0.182.0, but that is not what games get. The engine serves its own copy: `/cdn` maps to `public/lib` (`gameserver.js:513`), `EngineReleaseService.js:42` points `three` at `/cdn/three/`, and `public/lib/three/build/three.core.js:6` says `REVISION = '184'`; the frozen copy `public/lib/vendor/three-fba800cdc621/build/three.core.js:6` is also r184. So the engine runs r184: Spark (needs r180+) fits with no upgrade; three.js's own `GaussianSplat` (r186) would need an upgrade.
- Upload of SPZ/SOG: **Wrong (not accepted).** The asset upload allows only `.glb .gltf .bin`, images, audio and `.json` (`src/routes/developerGameRoutes.js:116-121`) and rejects anything else (`:141-142`). Size limit is 50 MB per file (`:138`). A `.spz`/`.sog` extension would have to be added.
- glTF import for scanned props: **Partly.** Texture compression is there: `src/services/GlbOptimizer.js:1-15` shrinks textures on upload, and the engine loads KTX2 textures (`public/lib/sg-scene-manager.js:11`, `:1260`). Collision is not made from the mesh shape: physics uses boxes or spheres from the model's size (`public/lib/sg-physics-manager.js:99`, `:288-290`), which is fine for most props but not for a hollow scan.
- Phone frame rate with Spark: **Partly.** Not measurable yet, because no splat renderer is in the engine (see Phone performance above).
- Credits for CC BY scans: **Confirmed, a place exists.** `src/services/CreditsService.js:4` and `:63` build CC BY 4.0 rows, served at `/credits` (`src/routes/viewRoutes.js:55-58`). Scan assets would need their license recorded so they show up there.

## What this means for us

Cheapest now is photo-scanned props: they already go through the glTF upload, the texture shrinker, KTX2 and the credits page, so a Poly Haven CC0 scan can go in today with only the Blender clean-up steps above (add a box collider by hand). Next cheapest is splats as backdrops with Spark: the served three.js is r184, so no upgrade is needed, but it needs three small things built: allow `.spz`/`.sog` uploads, a Studio option to place a splat, and a phone test. Splats as interactive objects and three.js's built-in r186 splats are the most expensive, and can wait.
