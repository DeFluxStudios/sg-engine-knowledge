# GTAO that sees through leaves (three.js r186)

> Checked against three.js r186 (three@0.186.1). The npm registry now lists 0.187.0 as the latest release [checked 13 Dec 2026: https://registry.npmjs.org/three]; r187 is not yet checked. These patches throw when an `#include` anchor moves and rely on `GTAOPass` internals, so run the tests against 0.187.0 before upgrading. The pinned version below is unchanged.

License: MIT, SmokinGames Dev

## The problem in plain words

GTAO ("ground-truth ambient occlusion") darkens creases and contact areas. It works from two screen-sized pictures made before the main frame: one holds the **depth** of every pixel (how far away it is), and one holds the **normal** (which way the surface faces). three.js's `GTAOPass` makes both by drawing the whole scene once with a single stand-in material, a `MeshNormalMaterial`.

Leaf cards, grass blades and billboard impostors are flat rectangles. Their outline comes from a texture's transparency plus `alphaTest` (a threshold: pixels whose alpha falls below it are thrown away, or "discarded"). The stand-in material ignores all of that, so in the depth/normal pictures every leaf is a **solid rectangle**. GTAO then darkens the ground and trunk behind the empty corners of each card. Grass patches end up visibly darker.

Source facts, all from the npm package `three@0.186.1` (the newest 0.186.x on registry.npmjs.org on 2026-10-10; 0.187.0 has since come out and is not yet checked):

| What | Where |
|---|---|
| Stand-in material is created | `examples/jsm/postprocessing/GTAOPass.js:161-162` (`new MeshNormalMaterial()`, `NoBlending`) |
| Normal/depth pre-pass call | `GTAOPass.js:502-506` (`_overrideVisibility`, `_renderOverride(renderer, this.normalMaterial, this.normalRenderTarget, 0x7777ff, 1.0)`, `_restoreVisibility`) |
| Override is applied | `GTAOPass.js:621-647`; `this.scene.overrideMaterial = overrideMaterial` at :641 |
| Points/lines are hidden in that pass | `GTAOPass.js:651-681` |
| Supply your own depth/normal textures instead | `setGBuffer(depthTexture, normalTexture)`, `GTAOPass.js:304-341` |
| Renderer swaps the material wholesale, copies **nothing** (no alphaTest, map, side) | `src/renderers/WebGLRenderer.js:2128-2152`, key lines 2139-2141: `if ( material.allowOverride === true && overrideMaterial !== null ) material = overrideMaterial;` |
| Per-material opt-out flag `allowOverride` (default `true`) | `src/materials/Material.js:439`, copied at :1189 |
| Layer test: when building the draw list and again in the draw loop | `WebGLRenderer.js:1864` and `:2145` (`object.layers.test( camera.layers )`) |
| MeshNormalMaterial fragment shader has **no** map / alphaMap / alphaTest chunks | `src/renderers/shaders/ShaderLib/meshnormal.glsl.js:50-90` |
| …but its uniforms do include `map`, `alphaMap`, `alphaTest` (from `UniformsLib.common`) | `src/renderers/shaders/ShaderLib.js:189-198`, `src/renderers/shaders/UniformsLib.js:9-22` |
| …and the renderer fills them for it | `src/renderers/webgl/WebGLMaterials.js:103-105` → `refreshUniformsCommon` (map :154-158, alphaMap :162-166, alphaTest :229-231) |
| `USE_MAP`/`USE_ALPHAMAP`/`USE_ALPHATEST` defines come from any material's fields | `src/renderers/webgl/WebGLPrograms.js:127,169,171,216,266-267` |
| Instancing, skinning, morphs are decided by the **object/geometry**, not the material | `WebGLPrograms.js:124` (`isInstancedMesh`), :330 (`isSkinnedMesh`), :334 (morph attributes) |
| `onBeforeCompile` / `customProgramCacheKey` | `Material.js:533,544-546`; called at `WebGLRenderer.js:2248`; key used at `WebGLPrograms.js:386,436` |
| `alphaTest` setter bumps material version when crossing 0 | `Material.js:489-503` |
| `object.onBeforeRender` / `material.onBeforeRender` still run in the override pass | `WebGLRenderer.js:2158,2163` |

Important consequence: **just copying `alphaTest` onto a MeshNormalMaterial does nothing in r186**, because its shader never reads it. The fix below adds the three missing shader chunks with `onBeforeCompile`. That is cheap: uniforms, defines and the UV varyings (`uv_pars_vertex`, `meshnormal.glsl.js:12,22`) already exist.

## Option A: cut-out normal pass (recommended)

File: `foliage-gtao.js`.

How it works:
1. `CutoutNormalCache` makes one `MeshNormalMaterial` per source leaf material (kept in a `WeakMap`, so it is freed with the source). It copies `alphaTest`, `alphaMap`, `map` (alpha may come from the color texture's alpha channel), `side` (double-sided leaves otherwise lose their back faces; GTAO's own stand-in is front-side only), `flatShading`, displacement, clipping planes and `alphaToCoverage`. Its `onBeforeCompile` inserts `map_pars/alphamap_pars/alphatest_pars` and `map/alphamap/alphatest` right after `clipping_planes_fragment`.
2. The clone has `allowOverride = false`. So while GTAOPass still sets `scene.overrideMaterial` as usual, the renderer leaves our clone in place (WebGLRenderer.js:2139). Every non-leaf mesh still uses GTAO's normal stand-in. No change to GTAOPass's own code.
3. `FoliageAwareGTAOPass extends GTAOPass` and overrides **one** method, `_renderOverride`. When it is called with `this.normalMaterial` it swaps materials on visible meshes with a cut-out material, calls the original, then puts the original materials back (also on error). Other calls pass straight through.
4. Material arrays (multi-material meshes) are handled with a reused per-mesh array; the `saved` list is reused. After the first frame there are no new materials or arrays. `traverse` itself still runs each frame (cost grows with object count; see "measure").
5. Instanced and skinned meshes and morph targets keep working because three decides those from the object, not the material.

Wind / sway: if foliage bends in the vertex shader via `onBeforeCompile`, a plain clone does **not** bend. The depth then sits at the un-bent position and the AO "swims" against the leaves. Pass `keepVertexHook: true`: the clone runs the source material's `onBeforeCompile` first (on the normal shader!) and folds its `customProgramCacheKey` into its own. This only works if the hook patches chunks that the normal shader also has (`begin_vertex`, `project_vertex` and so on). It breaks if the hook edits lighting or fragment code that MeshNormalMaterial lacks. Uniforms the hook adds (such as `uTime`) must be shared objects so both programs see the same value. Needs local check against SmokinGames' wind shader.

Plug-in code (instead of `new GTAOPass(...)`):

```js
import { FoliageAwareGTAOPass } from './foliage-gtao.js';

const gtao = new FoliageAwareGTAOPass( scene, camera, width, height,
  undefined, undefined, undefined,           // same 5th–7th args as GTAOPass
  { cutout: true, keepVertexHook: false, excludeLayer: null } );
composer.addPass( gtao );
// toggles at run time:
gtao.cutout = false;          // back to stock behavior
```

Leaf materials must have `alphaTest > 0` and either `alphaMap` or `map` (`isCutout` in the file). Materials using only `alphaHash` or plain `transparent` are left as they are.

## Option B: leave foliage out of the pass (camera layer)

Put foliage on one layer (for example `FOLIAGE = 5`: `mesh.layers.enable(5)` and, if it should only be on that layer, `mesh.layers.set(5)` plus `camera.layers.enable(5)` for the main view). Then:

```js
const gtao = new FoliageAwareGTAOPass( scene, camera, w, h, undefined, undefined, undefined,
  { cutout: false, excludeLayer: 5 } );
```

or, with the stock pass and no subclass, the same few lines by hand:

```js
const mask = camera.layers.mask;
camera.layers.disable( 5 );
gtao.render( renderer, writeBuffer, readBuffer );
camera.layers.mask = mask;
```

The hand version hides the layer for the whole GTAO pass. That pass only draws the scene in its normal pre-pass, and it blends AO over the color image that the earlier RenderPass already made, so leaves still appear in the picture. The subclass version limits the change to `_renderOverride`. An object is drawn only if it shares a layer with the camera (WebGLRenderer.js:2145). So an object that is *also* on layer 0 is still drawn; use `layers.set(5)`.

Caveats: excluded objects get **no AO on themselves** and are **missing from depth**. AO near them is worked out from whatever is behind (ground under a bush gets ground-only AO, so no contact shadow from the bush). The final blend may also darken leaf pixels using the occlusion of the surface behind them. Cheapest option; looks right for thin grass; wrong for dense hedges.

You can combine them: cut-out for near foliage, a layer for far impostors.

## Sky dome and transparent objects (water)

- The stock pass draws **every** mesh with the stand-in, transparent ones too (`renderObjects` only checks `allowOverride` and layers). Water therefore writes solid depth, and the seabed loses its AO, or the surface gets AO. Put water on the excluded layer (simplest).
- A sky dome (big sphere) writes depth at its radius. If that is inside the AO clip range, its inside can pick up AO near the horizon. Put it on the excluded layer too, or use `scene.background`, which is not a mesh. Needs local check: how the SmokinGames sky is built.
- Points and lines are already hidden by GTAOPass (`GTAOPass.js:651-681`).

## What to measure in the engine (needs local check)

1. A grass patch on flat ground, with AO on and AO off, same camera. Compare the mean brightness of the ground between blades. With option A it should be about the same; with stock GTAO it is darker.
2. Leaf-card tree in front of a wall: with stock GTAO, rectangular dark halos appear; with A they follow the leaf outline.
3. Frame time (GPU and CPU) with stock vs A vs B, in a dense foliage view. A costs the per-frame scene traverse plus texture reads and `discard` in the pre-pass (discard can disable early depth test on some GPUs). B is cheaper than stock.
4. With wind: check that AO does not lag behind swaying leaves (`keepVertexHook`).
5. Shader count: one extra program per distinct (source hook × instancing/skinning) combination. Watch for hitches on first sight of a new foliage type; `renderer.compile` can warm them up.

## Caveats per three version

- Relies on internals: `GTAOPass#_renderOverride(renderer, overrideMaterial, renderTarget, clearColor, clearAlpha)`, `this.normalMaterial`, `this.scene`, `this.camera`. Underscore names are not public API. Re-run the tests and re-read `GTAOPass.js` on every upgrade. Checked here: r186.1. The caller reports the same structure on r184 (GTAOPass.js:161).
- `Material.allowOverride` is recent. If it is missing in an older three (check `Material.js`), the renderer swaps every mesh to `scene.overrideMaterial` and option A silently does nothing. Then override `render` and set `scene.overrideMaterial = null` around the pass instead.
- If a future MeshNormalMaterial gains alpha chunks itself, the `onBeforeCompile` injection would add them twice (compile error). The tests check that the fragment text still matches what the code expects.
- WebGPURenderer / TSL `GTAONode` is a different system; none of this applies there.
- `setGBuffer` route: if the engine already renders its own depth+normal buffer that respects alpha, hand it to `gtao.setGBuffer(depth, normal)`. GTAO then skips its pre-pass entirely (`_renderGBuffer = false`, GTAOPass.js:310), and this module is not needed.

## Files

- `foliage-gtao.js`: the module (imports `three` and `three/addons/...`, like the engine does).
- `test/foliage-gtao.test.mjs`: `node:test` tests (no GPU). They cover: material mapping, the shader injection text, chaining the wind hook, caching, arrays, InstancedMesh/SkinnedMesh, restore, reuse on the second frame, the layer mask restored even on error, the subclass constructing with real r186 imports, and a fake-renderer run of the normal pass.
- `test/three-loader.mjs`: maps `three` to a package folder named in `THREE_DIR`, so the repo needs no `node_modules`, no `package.json` and no lock file.

Run (three extracted from `npm pack three@0.186.1` somewhere outside the repo):

```sh
cd technology/gtao-foliage-code
THREE_DIR=/path/to/extracted/three/package node --import ./test/three-loader.mjs --test test/foliage-gtao.test.mjs
```

Result on Node v22.22.0 with three 0.186.1:

```
1..8
# tests 8
# suites 0
# pass 8
# fail 0
# canceled 0
# skipped 0
# todo 0
```

Not tested (needs a GPU, so it needs a local check): that the injected shader compiles and really discards, and the visual result.
