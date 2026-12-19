# Photoreal ground materials at low cost

Written 10 Oct 2026. How current games and browser engines make the ground look like real dirt, rock and grass without a big graphics bill, and which tricks give the most look for the least work on a mid-range laptop. This note is about the *surface paint* of the ground. The shape of the ground (heightmaps, land to the horizon, digging) is in [terrain-and-deformation.md](terrain-and-deformation.md); the renderer, lights and shadows are in [rendering-and-lighting.md](rendering-and-lighting.md); what CC0 and other licenses mean is in [../procedural/asset-licenses.md](../procedural/asset-licenses.md). This note links to those and does not repeat them.

## Terms used below (one sentence each)

- **PBR texture set**: a group of pictures for one material (color, a "normal map" that fakes small bumps in the lighting, roughness, and often a height picture), made for physically based rendering, the lighting model three.js `MeshStandardMaterial` uses.
- **Texture fetch / sample**: one read of one picture by the graphics card (GPU) for one pixel; the count of these per pixel is the main cost of everything below.
- **Tiling**: repeating one small picture across a big area; it is cheap but the repeat shows as a grid from a distance.
- **Splatting**: mixing several ground pictures (grass, dirt, rock) using a "weight map" that says how much of each goes where.
- **Shader**: the small program the GPU runs for every pixel; **TSL** is three.js's newer way of writing shaders in JavaScript.
- **Mipmaps**: smaller pre-shrunk copies of a picture the GPU uses far away so it does not shimmer.

## Where SmokinGames is today

Checked against smokingames commit 481b2a2 (10 Oct 2026). Engine file: `public/lib/sg-terrain-manager.js`.

- Ground material: **Confirmed** `MeshStandardMaterial`, one per heightmap biome region (`sg-terrain-manager.js:2924-2935`). Renderer is `WebGLRenderer` (`public/lib/sg-scene-manager.js:91`).
- Textures: **Partly**. The ground has one color picture only (`map`), repeated by `textureRepeat` (`sg-terrain-manager.js:60-72`, presets such as `forest_ground.jpg` at `:435`, `rock_01.jpg` at `:447`). No normal, roughness or height pictures. (Note 13 Dec 2026: this was read on 10 Oct. Later notes say the ground presets were replaced by Texture Creator sets with five maps on 17 Nov, see [05-engine-today.md](texture-creation/05-engine-today.md), and [engine-v194-findings.md](engine-v194-findings.md) mentions an own-work sand height picture. Whether the ground material now uses the normal and height maps has not been re-checked.) Vertex colors are added only when a preset has `snowAbove` or `lavaBelow` (`:2898-2928`).
- Splatting: **Wrong**. There is no splat weight map and no ground `onBeforeCompile` patch. The only blend is per-vertex color by height fraction: rock to snow above `snowAbove`, flat lava below `lavaBelow` (`:2908-2918`). Slope plays no part. (Correction 13 Dec 2026: this was true on 10 Oct. By 2 Nov a steep texture starts from 35 degrees with a 10-degree blend, see [world-creation/05-engine-today.md](world-creation/05-engine-today.md), Ground look line.) The `onBeforeCompile` patches in the file are for wind sway (`:822`) and tree impostors (`:994`), not ground.
- three.js version: **Partly**. `node_modules/three/package.json` still says 0.182.0, but the vendored copy the engine serves is r184 (`public/lib/three/build/three.core.js:6` `REVISION = '184'`, same in `public/lib/vendor/three-fba800cdc621/build/three.core.js:6`; the release test compares these at `tools/engine-release-test.js:239`). The served build also ships `three.webgpu.js` and `three.tsl.js`, but the engine does not use them. The newest three.js on npm is 0.187.0 (r187) [checked 13 Dec 2026: https://registry.npmjs.org/three/latest].

## 1. The techniques, one by one

### 1.1 Height-based blending (sand fills the cracks between stones)
Plain splatting fades one picture into another, which looks like a smudge. Height-based blending stores a height picture with each material and, at a border, lets whichever material is "higher" at that pixel win, so sand settles between stones and the stone tops stay clean. Source: Andrey Mishkinis, "Advanced Terrain Texture Splatting", Gamasutra 2013, mirrored at [gamedev.net](https://www.gamedev.net/tutorials/_/technical/graphics-programming-and-theory/advanced-terrain-texture-splatting-r3287/) (search copy only: the mirror returned 403 to our fetcher on 10 Oct 2026; the description of the method above comes from search results). The [Wikipedia texture splatting article](https://en.wikipedia.org/wiki/Texture_splatting) cites the same piece (search copy only).
- **Cost**: no extra fetch if the height sits in the alpha channel of the color picture; a handful of maths operations per layer. No published timing found; estimate: under 10 extra arithmetic ops per pixel for 4 layers.

### 1.2 Triplanar mapping (no stretching on cliffs)
A heightmap terrain's texture is normally projected straight down, so steep slopes look stretched. Triplanar mapping projects the picture from all three axes and blends them by which way the surface faces; GPU Gems 3 chapter 1 says a blend range of roughly 10 to 20 degrees works well ([NVIDIA GPU Gems 3, ch. 1](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu)).
- **three.js**: `triplanarTextures()` ships in the TSL node system (WebGPU renderer path), MIT license ([source](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/nodes/utils/TriplanarTextures.js), [license](https://raw.githubusercontent.com/mrdoob/three.js/dev/LICENSE)); current three.js is now 0.187.0 (was 0.186.1, published 24 Sep 2026, when written) [checked 13 Dec 2026: https://registry.npmjs.org/three/latest]. For the older `WebGLRenderer` you would patch it in yourself.
- **Cost**: 3x the fetches of the material it wraps. No published timing found. Cheap trick (estimate): use it only on the rock layer, or only where slope is steep, so flat ground stays at 1x.

### 1.3 Detail textures and macro variation
Two scales at once: a small detail picture repeated many times for close-up grain, and a big "macro" picture (or noise) stretched over hundreds of meters that varies color and brightness so the eye cannot find the repeat. This is the same idea as the random-offset fixes in 1.4 but cheaper. No primary paper; it is common practice. Estimate: +1 fetch per pixel, a few ops.

### 1.4 Hiding tiling: stochastic and hex tiling
- **Heitz and Neyret 2018** cut the plane into overlapping patches, each read at a random offset, and blend them with a "histogram-preserving" blend so the result keeps the contrast of the original. Their headline: "no more than 4 texture fetches"; one example used 3 fetches per pixel, 197 KB of memory and **0.11 ms at 1920x1080 on a GeForce GTX 980** (a 2014 desktop card) ([paper, HAL, CC BY 4.0](https://hal.science/hal-01824773/document)). It needs a pre-processing step that makes two extra lookup pictures. A later simplification by Deliot and Heitz is listed on [Heitz's page](https://eheitzresearch.wordpress.com/738-2/).
- **Mikkelsen 2022 (hex tiling)** drops the pre-processing and samples the original picture in 3 hexagon tiles, with a new blend rule; he recommends it especially for normal maps ([JCGT paper](https://jcgt.org/published/0011/03/05/paper.pdf)). Reference HLSL code is MIT licensed ([LICENSE](https://raw.githubusercontent.com/mmikk/hextile-demo/main/LICENSE), [hextiling.h](https://raw.githubusercontent.com/mmikk/hextile-demo/main/hextile-demo/hextiling.h)), and it reads 3 samples per picture.
- **Inigo Quilez, "texture repetition"** gives each tile a random offset and orientation, then blends neighboring samples near tile borders to hide seams and mipmap lines, at the cost of more than one fetch per pixel ([iquilezles.org](https://iquilezles.org/articles/texturerepetition/), search copy only: the site returned "page not found" to our fetcher on 10 Oct 2026).
- **three.js ready-made**: `three-hex-tiling` 0.1.5, MIT, published 18 Feb 2025, peer `three >=0.151` ([npm](https://registry.npmjs.org/three-hex-tiling)); the author says it was adapted from a Shadertoy by Fabrice Neyret and works by adding a `hexTiling` option to `MeshStandardMaterial` ([three.js forum post](https://discourse.threejs.org/t/three-hex-tiling-infinite-non-repeating-seamless-texture-tiling-for-three-js/58251)). Tested range 0.151 to 0.168 per its documentation (search copy only), so on three.js 0.182+ it needs testing. It has a `lookupSkipThreshold` option that skips reads with tiny weights. No published timing.
- Avoid for a shipped game without checking: the LYGIA shader library's `untile` is under the Prosperity Public License, which limits commercial use ([license](https://raw.githubusercontent.com/patriciogonzalezvivo/lygia/main/LICENSE.md)).

### 1.5 Parallax occlusion mapping (fake depth)
Steps through a height picture along the view direction so bumps appear to hide each other. [LearnOpenGL's parallax chapter](https://learnopengl.com/Advanced-Lighting/Parallax-Mapping) walks through it; its example uses 10 depth layers, so roughly 10 or more extra fetches per pixel. Most expensive item here, and it looks wrong on silhouettes. Use only close up, fade out by distance, or skip.

### 1.6 Wetness and puddles
Wet ground is darker and shinier; Sébastien Lagarde explains that games often just darken color and lower roughness by fixed factors, and that porosity matters ([Lagarde, "Physically based wet surfaces", 2013](https://seblagarde.wordpress.com/2013/04/14/water-drop-3b-physically-based-wet-surfaces/)). Puddles: where a wetness value is high and the height picture is low, set roughness near 0 and flatten the normal. Estimate: 0 extra fetches (reuses height), under 10 ops.

### 1.7 Snow by slope
Mix in a snow material where the surface faces up (normal's up part above a threshold) and above a height or snow-amount value; height blending (1.1) makes it settle in cracks first. Same normal-based weighting as triplanar in [GPU Gems 3 ch. 1](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu). Estimate: +1 material's fetches only where snow shows, a few ops.

## 2. Free CC0 texture sources (licenses checked 10 Oct 2026)

| Source | License | Credit needed? | Note |
|---|---|---|---|
| [Poly Haven](https://polyhaven.com/license) | CC0 | No (appreciated) | Textures, HDRIs, models; site Terms of Service cover the website only |
| [ambientCG](https://docs.ambientcg.com/license/) | CC0 1.0 | No (appreciated) | Covers downloads and preview renders; you may include raw files in a game |
| [ShareTextures](https://www.sharetextures.com/p/license) | "Custom CC0" with extra rules | Read the rules | Not plain CC0; read the extra terms before bulk use |
| [TextureCan](https://texturecan.com/terms/) | CC0 1.0 | No | Terms page warns some items may show third-party copyrighted things; user must check |
| [cc0-textures.com](https://cc0-textures.com/) | Aggregator of other sites | - | Mirrors other vendors; download from the original site so the license trail is clean |

License meanings are in [../procedural/asset-licenses.md](../procedural/asset-licenses.md). Ground sets usually ship 1K to 8K; 1K or 2K is plenty for a tiled ground layer.

## 3. Ranked by look gained per GPU cost (mid-range laptop)

No source publishes laptop timings for these in three.js; the only measured number found is Heitz and Neyret's 0.11 ms on a GTX 980 above. The ranking uses fetch counts as an estimate.

| Rank | Technique | Extra fetches per pixel (estimate) | Look gained |
|---|---|---|---|
| 1 | Macro variation + detail texture (1.3) | +1 | Large: kills the far grid |
| 2 | Height-based blending (1.1) | 0 if height in alpha | Large: natural borders |
| 3 | Snow by slope / wetness (1.6, 1.7) | 0 to +1 | Medium, adds weather |
| 4 | Hex tiling on normal + color (1.4) | 3x per wrapped picture | Large close-to-mid; try `three-hex-tiling` |
| 5 | Triplanar on rock only (1.2) | 3x on rock layer only | Large on cliffs, nothing on flat land |
| 6 | Parallax occlusion (1.5) | about +10 or more | Small at game camera distance; skip |

Budget tip (estimate): 4 splat layers x (color, normal, roughness) = 12 fetches already; turning on hex tiling everywhere makes that 36. Pack roughness and height into spare channels and apply hex tiling to the color and normal of the nearest layers first.

## 4. Answers from the local check (commit 481b2a2)
- Ground material, textures, `onBeforeCompile` splatting: **Partly** - `MeshStandardMaterial` with one tiled color picture, no splatting patch (`public/lib/sg-terrain-manager.js:2924-2935`, `:60-72`).
- three.js version and renderer: **Partly** - served copy is r184 (`public/lib/three/build/three.core.js:6`), npm copy 0.182.0; renderer is `WebGLRenderer` (`public/lib/sg-scene-manager.js:91`). So TSL `triplanarTextures` is **not** usable without moving to the WebGPU renderer; triplanar would be an `onBeforeCompile` patch.
- `three-hex-tiling` on r184: **Not tested** - it is not installed in the project (no reference in the engine), and its documented range ends at 0.168, so it would need a trial.
- Frame time on the target laptop: **Not measured** - no ground-material timing exists in the repo; this still needs a before/after run.

## What this means for us
The ground today is one tiled color picture per biome plus a height-based snow color, so the cheapest wins are the ones that add one picture read and a few lines to an `onBeforeCompile` patch on the existing `MeshStandardMaterial`. Cheapest first: (1) macro variation - a big low-detail picture or noise over the region to break the visible repeat of the single `map`; (2) snow by slope - the snow color already exists by height, so adding the surface's facing makes it settle on flat tops only, at no extra reads; (3) wetness, which is a roughness and color change with no new pictures. Height-based blending needs splat layers and height pictures we do not have yet, so it comes after a basic 2-4 layer splat. Hex tiling and triplanar cost 3x reads and, on our `WebGLRenderer`, mean hand patching (TSL triplanar is WebGPU-only); parallax stays skipped.
