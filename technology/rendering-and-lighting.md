# Rendering and lighting: what a browser engine can use in 2026

Written 8 Oct 2026. It covers the drawing technology open to a three.js engine, where SmokinGames stands, and which upgrades pay off first.

## 1. SmokinGames today (measured in code)

| Area | What the engine does | Where |
|---|---|---|
| Renderer | `THREE.WebGLRenderer` (WebGL 2). The engine serves its own three.js copy, which is r184; only the npm copy in `node_modules` is 0.182 (corrected 13 Dec 2026, see [captured-scenery.md](captured-scenery.md) section on the three.js version) | `public/lib/sg-scene-manager.js:91`, `public/lib/three/build/three.core.js:6`, `node_modules/three/package.json` |
| Shadows | PCF soft shadow maps. The Studio offers Off, Single or Cascaded, and Cascaded is the default (three.js CSM addon: 3 cascades, 200 m, 2048 px maps) | `sg-scene-manager.js:95-96`, `sg-scene-manager.js:811-819`, `sg-sky-manager.js:1907-1985` |
| Environment light | The sky is drawn into a small cube map, which is filtered with PMREM and used as the scene's environment map | `sg-sky-manager.js:1807-1880` |
| Look (post effects) | Lazy EffectComposer chain: render, bloom (UnrealBloomPass), vignette, output, SMAA (order corrected 13 Dec 2026 to match [photoreal-lighting-web.md](photoreal-lighting-web.md) section 3 and its local checks, which read the chain in code). Tone mapping options are none, linear, Reinhard, ACES, AgX and Neutral. Runs in play mode only | `sg-scene-manager.js:112-241` |
| Textures | KTX2/Basis side-car files, picked per model from `/sg-assets/ktx2-index.json`. Studio default is Compressed | `sg-scene-manager.js:1170-1247` |
| LOD | Character side-car tiers. Placed models get simplified tiers built at load and swapped by screen size | `sg-scene-manager.js:1308`, `sg-scene-manager.js:1986-1988` |
| Custom shaders | 16 lines with `ShaderMaterial` in 6 files and 21 lines with `onBeforeCompile` in 4 files at commit 2d9c5a4 (counted with grep over `public/lib/sg-*.js`; the tree distance pictures and land to the horizon added in v104 brought the new ones) | various |

Missing today: global illumination (light bouncing off surfaces), ambient occlusion, temporal anti-aliasing or upscaling, GPU-side culling, compute shaders, and Gaussian splats.

**The main trap:** three.js's new `WebGPURenderer` supports neither `ShaderMaterial` nor `onBeforeCompile`, on either of its backends ([utsubo migration checklist](https://www.utsubo.com/blog/webgpu-threejs-migration-guide)). Those 37 matching lines (some are comments or restore code) have to be rewritten before anything else in sections 3 to 5 that needs WebGPU can ship. The CSM addon also patches `onBeforeCompile` (`sg-sky-manager.js:2020-2023`), so the shadows have to move too.

## 2. WebGPU: where browsers are

WebGPU is the new browser graphics interface. Beyond drawing, it can run "compute shaders", which are general programs on the graphics card.

- On by default in Chrome and Edge, and in Safari 26 on macOS, iOS and visionOS. Firefox has it on Windows since 141, on Apple Silicon Macs with macOS 26+ since 145, and on all macOS versions on Apple Silicon since 147. Chrome on Linux ships it on Intel Gen12+ graphics since 144 and on NVIDIA under Wayland since 147, so Linux is now only partly covered. Firefox on Linux is still Nightly only ("Mozilla expects to ship on Linux in 2026"); Firefox on Android is behind a flag and off by default (as of Dec 2026, from the gpuweb status page, last edited 2 Oct 2026, read from a stored copy of 13 Nov 2026) [checked 13 Dec 2026: https://github.com/gpuweb/gpuweb/wiki/Implementation-Status]. The older Dec 2025 sources were [webgpu.com](https://www.webgpu.com/news/webgpu-hits-critical-mass-all-major-browsers/) and [Wikipedia](https://en.wikipedia.org/wiki/WebGPU).
- What it means for us: most players can now run WebGPU. A fallback is still needed for older phones, Linux Firefox, Android Firefox, many Linux Chrome machines, and software-GPU test runs.

## 3. three.js WebGPURenderer and TSL

- **WebGPURenderer** uses WebGPU when it can and **falls back to WebGL 2 automatically**. `forceWebGL` makes it use WebGL 2 even when WebGPU is there ([three.js manual](https://threejs.org/manual/#en/webgpurenderer), [docs](https://threejs.org/docs/pages/WebGPURenderer.html)).
- **TSL (Three Shading Language)** lets you write shaders as JavaScript node graphs. They are translated into GLSL or WGSL (the two browsers' shader languages) at run time, so one shader works on both backends ([RAVE SPACE](https://ravespace.io/blog/webgpu-in-three-js)).
- **Compute** runs through `instancedArray` and `renderer.compute()`. The `*Async` versions have been deprecated since r181. On the WebGL 2 fallback, basic compute still runs, emulated with transform feedback (a WebGL 2 trick that writes shader results back into buffers), but workgroup shared memory, storage textures and indirect draws do not ([utsubo](https://www.utsubo.com/blog/webgpu-threejs-migration-guide)). So every compute feature that uses those needs another path or must be marked "WebGPU only", and simple compute still has to be tested on both backends.
- Built-in post effects in TSL include **SSGINode** (screen-space bounced light) and **TRAANode** (temporal anti-aliasing) ([SSGINode docs](https://threejs.org/docs/pages/SSGINode.html)).

**What it would take for SmokinGames:**
1. Move the 37 custom shader lines (water, sky, weather, crowds and others) to TSL.
2. Rebuild the Look chain as a TSL post-processing graph.
3. Replace CSM with a node-based version.
4. Ship as a Studio option, Renderer: Classic / New, defaulting to Classic until the gates pass on both backends.

Published games are pinned to engine releases, so old games keep the WebGL renderer automatically.

## 4. Upgrades by technique

| Technique | What it gives a game maker | State on the web (2026) | Needs WebGPU? |
|---|---|---|---|
| **Compute shaders** | GPU particles in the millions, GPU crowd animation, water and terrain simulation, culling | Works in three.js TSL; on the WebGL 2 fallback only simple compute runs, emulated ([utsubo](https://www.utsubo.com/blog/webgpu-threejs-migration-guide)) | Yes for the full feature set |
| **GPU-driven rendering / indirect draw** | The GPU decides what to draw, which means far fewer CPU draw calls for big worlds | three.js already has indirect draws through `geometry.setIndirect()`, filled by compute, on the WebGPU backend only ([utsubo](https://www.utsubo.com/blog/webgpu-threejs-migration-guide)). Earlier tracking: [issue #28389](https://github.com/mrdoob/three.js/issues/28389) (could not be opened) | Yes |
| **Meshlets / virtual geometry** (Nanite-like: a mesh split into small clusters whose detail changes on the fly) | Film-quality models with no hand-made LOD | Experimental only: [Scthe/nanite-webgpu](https://github.com/Scthe/nanite-webgpu) (meshlet LOD, software rasteriser, impostors, culling), [AIFanatic/three-nanite](https://github.com/AIFanatic/three-nanite), [SamG-Coder/ThreeNaniteTest](https://github.com/SamG-Coder/ThreeNaniteTest), [rhodium.js forum thread](https://discourse.threejs.org/t/three-js-webgpu-virtual-geometry-system/89924), [Render-Tech-Lab](https://github.com/pasquelin/Render-Tech-Lab) | Yes |
| **Gaussian splatting** (a scene stored as millions of soft colored blobs, captured from photos) | Photo-real captured places and props | Production-ready: [Spark](https://github.com/sparkjsdev/spark) (MIT, World Labs) runs on WebGL 2, mixes splats with meshes and sorts them correctly, streams LOD, reads PLY/SPZ/SPLAT/KSPLAT/SOG, and needs three.js r180+ ([radiancefields.com](https://radiancefields.com/platforms/spark)). three.js r186 (Sep 2026) also added its own first `GaussianSplat` object ([radiancefields.com](https://radiancefields.com/three.js-ships-its-native-gaussian-splat-renderer-and-splat-raycasting-in-r186)). 4D (moving) splats are early: browser players such as Chronosplat (GPLv3, built on Spark) play them as frame-by-frame sequences ([radiancefields.com](https://radiancefields.com/chronosplat-plays-4d-gaussian-splat-sequences-from-static-files-in-the-browser)) | No |
| **SSGI** (bounced light worked out from what is on screen) | Colored bounce light and contact shading | three.js SSGINode, best with TRAA, with ghosting artifacts ([docs](https://threejs.org/docs/pages/SSGINode.html), [demo](https://ssgi-webgpu-demo.vercel.app/)) | Node renderer |
| **DDGI probes** (a grid of light probes updated over time) | Bounce light that also covers off-screen objects | One young package: [speedball-gi](https://www.npmjs.com/package/speedball-gi) (MIT, three.js WebGPU, first published July 2026, version 0.8.0 on 23 Sep 2026), which traces a BVH into probe grids and says it leaks light in places. Needs ray tracing or a BVH (a tree that speeds up ray tests). Its npm description says "with WebGL2 fallback" (0.8.0, MIT, unchanged since 23 Sep; the 8 Oct note missed it), but it requires three r185 or r186 (peer range `>=0.185.0 <0.187.0`), so it needs a three.js upgrade first [checked 13 Dec 2026: https://registry.npmjs.org/speedball-gi/latest]; how well that fallback works has not been tested | Probably not strictly, since it claims a WebGL 2 fallback; untested, and only after a move to r185 or r186 |
| **Radiance cascades** (layered probes, noise-free) | Clean indirect light | Experimental: [three-rc](https://github.com/CodyJasonBennett/three-rc) (three.js 0.181 + three-mesh-bvh, runs on WebGL, no license), [radiance-cascades-wgsl](https://github.com/nff747/radiance-cascades-wgsl) (WebGPU). Research continues, for example Split Radiance Cascades by Freeman and Sannikov, July 2026 ([arXiv 2607.20384](https://arxiv.org/abs/2607.20384)) | No on WebGL (three-rc); yes for the WebGPU versions |
| **ReSTIR** (reusing light samples between pixels and frames) | Many shadowed lights at once | Research only. No ReSTIR web demo found in a quick search; the nearest is the WebGPU path tracer [Nanite-Path-Tracing](https://github.com/miguelmyers8/Nanite-Path-Tracing) (three.js r185, TSL compute), which does not use ReSTIR. Not for shipping | Yes |
| **Virtual shadow maps** (one huge shadow texture, only the visible pages filled) | Sharp shadows at every distance | No working web version found. A three.js forum developer tried them and dropped them because WebGPU has no multi-draw, so each shadow tile needs its own pass ([forum](https://discourse.threejs.org/t/cascaded-shadow-maps-csm-on-webgpu/84235)). Cascaded maps stay the web norm. **We already have cascaded** | Yes |
| **TAA / upscaling** (blend frames over time; draw at lower resolution and sharpen) | Smoother edges, plus more frames per second on weak GPUs | TRAANode in three.js. Upscaling exists only as lab work | Node renderer |
| **Impostors** (a picture of a model shown far away) | Cheap far trees and buildings | Proven technique. **Built for trees in v104**: every tree past the Tree detail distance draws as a 16-view picture (`public/lib/sg-terrain-manager.js:854-952`, switch at `:1470-1471`) | No |
| **Occlusion culling** (skip what is hidden behind walls) | Faster towns and interiors | Hi-Z culling by compute in experiments, for example [Scthe/nanite-webgpu](https://github.com/Scthe/nanite-webgpu) (frustum and occlusion culling) and [ThreeNaniteTest](https://github.com/SamG-Coder/ThreeNaniteTest). On WebGL, only coarse hand-made zones | Yes for GPU culling |
| **KTX2 / Basis** | Smaller texture memory | **Already done** (`sg-scene-manager.js:1170`) | No |

## 5. Ranked upgrades (value against effort)

| Rank | Upgrade | Value | Effort | Why this place |
|---|---|---|---|---|
| 1 | **Gaussian splats via Spark** as a placeable Studio object | High: photo-real scenery with no new renderer | Low to medium (needs three.js r180+, which the served r184 already is). Add a Splat object, library files and a picture gate | Works on WebGL 2 today |
| 2 | **Ambient occlusion (GTAO) and TAA added to the Look** | Medium-high: a large step up in grounded look | Low on WebGL (the classic addons have AO passes) | Fits the current composer |
| 3 | **WebGPURenderer and TSL port** behind a Studio option | Very high, because it unlocks rows 4-7 | High: 37 shader lines, the post chain, CSM, and every gate run twice (both backends) | The gateway item, so start it early |
| 4 | **Compute particles and crowds** | High for battles and weather | Medium after row 3 | Big, visible jump in scale |
| 5 | **SSGI with TRAA** | Medium-high | Low after row 3 (built-in nodes) | Default off on phones |
| 6 | **GPU culling and indirect draw** | High for MMO-size worlds | Medium-high | Indirect draw exists on the WebGPU backend only |
| 7 | **Probe or radiance-cascade GI** | High for interiors | High, still research | Watch three-rc, and test speedball-gi's WebGL 2 fallback (noted 13 Dec 2026; needs three r185 or r186), which may make this possible before row 3 |
| 8 | **Meshlet virtual geometry** | Medium (our assets are game-weight already, and LOD exists) | Very high, experimental | Track only |
| 9 | Virtual shadow maps, ReSTIR | Low for us now | Very high | Skip |

## 6. Open questions for the owner

- Should the renderer choice ship as a Studio option, Classic default with New offered, and switch the default only after a full gate cycle?
- Should splats become a library asset type? If so, they need size limits and entries on the planned credits page.

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Shader count grew.** 16 `ShaderMaterial` lines in 6 files (unchanged) and 21 `onBeforeCompile` lines in 4 files (was 12 in 3); `sg-horizon-land.js` is the new file and `sg-terrain-manager.js` grew with the tree pictures. The total to port is now 37 lines, not 28.
- **Tree impostors are built** (v104), not in progress.
- Checked and unchanged: `sg-scene-manager.js:91`, `:95-96`, `:112-241`, `:811-819`, `:1170-1247`, `:1308`, `:1986-1988`; `sg-sky-manager.js:1807-1880`, `:1907-1985`, `:2020-2023`; three.js 0.182.0 in `node_modules` (the copy the engine actually serves is r184, see [captured-scenery.md](captured-scenery.md)).
