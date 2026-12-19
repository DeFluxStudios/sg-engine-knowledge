# Photoreal lighting on the web: what to do on WebGL 2 now, what waits for WebGPU

Checked 10 Oct 2026. This note goes deeper than [rendering-and-lighting.md](rendering-and-lighting.md), which already covers Gaussian splats (Spark), SSGINode and TRAANode, speedball-gi DDGI, three-rc radiance cascades and the limits of the WebGL 2 fallback. Those are not repeated here. Roadmap links: item 14 (AO and TAA in the Look chain), item 20 (WebGPU renderer port) and item 41 (lightmaps and probes) in [roadmap/ranked.md](../roadmap/ranked.md).

The build sheet for exposure, color LUT and AO, with the full package detail (N8AO license, half-resolution upscale cost, takram facts), is [spec-exposure-lut-ao.md](spec-exposure-lut-ao.md); that page is the one kept up to date for those details.

**Words used below.**
- **WebGL 2**: the older browser graphics interface that SmokinGames uses today. **WebGPU**: the newer one; three.js reaches it through `WebGPURenderer`.
- **Post effect / pass**: a picture filter run on the finished frame. **Composer**: the chain of passes.
- **Frame cost**: how many milliseconds (ms) of graphics-card time an effect adds per frame. At 60 frames per second the whole frame has 16.7 ms.
- **Screen-space**: an effect that only knows what is on screen right now (color and depth). It is cheap but cannot see things off screen or behind other things.
- **LUT (lookup table)**: a small precomputed texture the shader reads instead of doing heavy maths each frame.
- **Ray marching**: stepping along a ray in small steps and adding up light or fog at each step.

Three.js versions mentioned: latest npm release was 0.186.1 (24 Sep 2026, MIT) when written; it is now 0.187.0 (r187, MIT) [checked 13 Dec 2026: https://registry.npmjs.org/three/latest]. Partly (smokingames HEAD 481b2a2): `package.json:43` says three ^0.182.0, but the engine serves r184 from `public/lib/three` (`public/lib/three/build/three.core.js:6`, REVISION '184').

## 1. Physically based sky and aerial perspective (Bruneton, Hillaire)

**What it is.** A sky computed from how sunlight scatters in air, plus "aerial perspective": far objects take on the sky's color and fade, the way real mountains turn blue. This is the single strongest cue for big outdoor scale.
- **Bruneton** (2008, updated 2017): precomputes several large LUTs once, then reading them is cheap ([Bruneton's page](https://ebruneton.github.io/precomputed_atmospheric_scattering/)).
- **Hillaire** (2020): uses small LUTs rebuilt every frame, so time of day and planet settings can change live.

**Frame cost (published).** Hillaire's paper: sky plus aerial perspective 0.14 ms on screen, 0.31 ms total including LUT rebuilds, at 1280x720 on an NVIDIA GTX 1080; Bruneton 0.22 ms for the same view but updating all its LUTs costs 250 ms, so it must be done once or spread over frames. The paper says the method also runs on an iPhone 6s with smaller LUTs and fewer samples, but gives no phone millisecond number ([Hillaire 2020, Computer Graphics Forum, section 7](https://diglib7.eg.org/bitstream/handle/10.1111/cgf14050/v39i4pp013-022.pdf)).

**three.js implementations.**
- **@takram/three-atmosphere** 0.19.1 (MIT, May 2026), a Bruneton implementation for three.js r170 or later, working through the pmndrs `postprocessing` library. Aerial perspective is a post effect (`AerialPerspectiveEffect`). Its simplest mode wants unlit materials, with lighting applied in the effect. A separate WebGPU/TSL guide exists ([README](https://raw.githubusercontent.com/takram-design-engineering/three-geospatial/main/packages/atmosphere/README.md), [WebGPU guide](https://raw.githubusercontent.com/takram-design-engineering/three-geospatial/main/packages/atmosphere/WEBGPU.md), [npm](https://registry.npmjs.org/@takram/three-atmosphere)). Note: its npm `peerDependencies` list React and React Three Fiber, but the README also shows plain three.js use.
- **@takram/three-clouds** 0.7.6 (MIT), volumetric clouds that sit on the same atmosphere. GLSL only for now; WebGPU "planned" ([README](https://raw.githubusercontent.com/takram-design-engineering/three-geospatial/main/packages/clouds/README.md)).
- **three.js `Sky` / `SkyMesh`**: the built-in sky is the older Preetham analytic model, not Bruneton or Hillaire. It looks fine at noon but has no aerial perspective and no multiple scattering ([Sky.js source, r186](https://raw.githubusercontent.com/mrdoob/three.js/r186/examples/jsm/objects/Sky.js)).
- No maintained Hillaire port for three.js was found in this pass.

**What breaks on phones.** Precomputing Bruneton's tables needs float render targets. Takram's own cloud numbers show the cost of the full sky-plus-clouds stack: iPhone 13 at 36-53 fps on the Low preset with temporal upscaling at 780x1326 ([clouds README](https://raw.githubusercontent.com/takram-design-engineering/three-geospatial/main/packages/clouds/README.md)). The sky alone is much cheaper; no phone timing for it alone was found.

**SmokinGames.** The sky is a custom shader drawn into a small cube map for environment light (Confirmed, `public/lib/sg-sky-manager.js:1807-1812`, smokingames HEAD 481b2a2). The sky has two domes: a keyframed color dome and a Realistic one that is Preetham (`sg-sky-manager.js:1434-1437`). There is no aerial perspective; distance haze is only three.js `Fog`/`FogExp2` (`public/lib/sg-scene-manager.js:929`, `:1087-1089`). Confirmed that the Look chain is three.js's own `EffectComposer` (`sg-scene-manager.js:140-144`, `:203`), so takram (built on pmndrs `postprocessing`) would mean a second composer or a switch.

**WebGL 2 or wait?** Now. Fully works on WebGL 2.

## 2. Volumetric fog and god rays

**What it is.** Light that you can see in the air: shafts of sun through trees or windows ("god rays") and fog that is lit and shadowed, not just a flat color fade.

**three.js implementations.**
- **three-good-godrays** 0.12.1 (zlib license, Aug 2026). Ray marches through the shadow map of one light. Works with pmndrs `postprocessing`. Its peer range was three.js 0.125 to 0.182 only; version 0.12.2 now declares `three >= 0.125.0 < 0.188.0`, which covers the engine's served r184. The npm metadata has no license field, so zlib rests on its LICENSE file only [checked 13 Dec 2026: https://registry.npmjs.org/three-good-godrays/latest]. With `PCFShadowMap` it copies the shadow map every frame (small extra cost); `PCFSoftShadowMap` or `BasicShadowMap` read directly ([README](https://raw.githubusercontent.com/Ameobea/three-good-godrays/main/README.md), [LICENSE](https://raw.githubusercontent.com/Ameobea/three-good-godrays/main/LICENSE), [npm](https://registry.npmjs.org/three-good-godrays)). No published frame cost.
- **three.js `GodraysNode`** (TSL, in r184 and later, WebGPU renderer) with bilateral blur and depth-aware blend ([example](https://threejs.org/examples/#webgpu_postprocessing_godrays), [source r186](https://raw.githubusercontent.com/mrdoob/three.js/r186/examples/jsm/tsl/display/GodraysNode.js)).
- **three.js volumetric lighting examples** (WebGPU, TSL): `webgpu_volume_lighting`, `_rectarea`, `_traa`, and height fog `webgpu_fog_height` ([examples list](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/files.json), [volume lighting demo](https://threejs.org/examples/#webgpu_volume_lighting)).
- The WebGL `webgl_postprocessing_godrays` example is the old screen-space radial blur: cheap, but rays vanish when the sun is off screen ([demo](https://threejs.org/examples/#webgl_postprocessing_godrays)).

**Frame cost.** No published three.js numbers found. Cost grows with march steps times pixels, so run at half or quarter resolution and blur.

**What breaks on phones.** Ray marching per pixel is fill-rate heavy (fill rate = how many pixels per second a GPU can shade, the main weak spot of phone GPUs). It depends on a good shadow map, which SmokinGames already has (cascaded). Expect to drop to quarter resolution or the cheap radial-blur version on phones.

**WebGL 2 or wait?** Shadow-map god rays: now (three-good-godrays, after testing on the current three.js version). Full froxel fog (fog stored in a 3D grid tied to the camera, the method big engines use) wants compute: WebGPU later.

## 3. SSAO / GTAO (ambient occlusion)

**What it is.** Darkening in creases, corners and where objects meet the ground. SSAO is the classic version; GTAO ("ground truth" AO) is a more accurate, physically based version from Activision.

**Frame cost (published).** GTAO: 0.5 ms on a PS4 at 1080p with a half-resolution AO buffer ([Jimenez et al. 2016](https://www.iryoku.com/downloads/Practical-Realtime-Strategies-for-Accurate-Indirect-Occlusion.pdf)). N8AO README: half-resolution mode is "generally 2x-4x" faster, depth-aware upscaling adds "around 1 ms" fixed cost; it gives no device-specific totals ([N8AO README](https://raw.githubusercontent.com/N8python/n8ao/master/README.md)).

**three.js implementations.**
- **N8AO** 2.0.1 (npm says ISC, README says CC0; Aug 2026), works with three.js r137+ and either composer. Presets from "Performance" (labeled for mobile and low-end laptops) to "Ultra"; has `halfRes`, and `lastTime` reports the pass time in ms each frame, handy for on-device testing ([README](https://raw.githubusercontent.com/N8python/n8ao/master/README.md), [npm](https://registry.npmjs.org/n8ao)).
- **three.js `GTAOPass`** for WebGL `EffectComposer` ([demo](https://threejs.org/examples/#webgl_postprocessing_gtao)), plus older `SSAOPass` and `SAOPass`.
- **three.js `GTAONode` / `SSAONode`** (TSL) with `resolutionScale` and TRAA ([demo](https://threejs.org/examples/#webgpu_postprocessing_ao), [source r186](https://raw.githubusercontent.com/mrdoob/three.js/r186/examples/jsm/tsl/display/GTAONode.js)).

**What breaks on phones.** Needs a depth (and ideally normal) buffer, which means an extra render or MRT (writing several outputs at once). Transparent objects get rendered twice in N8AO's transparency mode. Noise and shimmer at low sample counts; on phones use half resolution plus the Performance preset. No phone ms figure was found (search copy only for the "none found" result).

**SmokinGames.** Roadmap item 14. The Look chain has no AO today (Confirmed, `public/lib/sg-scene-manager.js:114-117`, `:140-144`, smokingames HEAD 481b2a2: passes are Render, UnrealBloom, Vignette, Output, SMAA; no AO pass). N8AO or `GTAOPass` drop into the existing composer.

**WebGL 2 or wait?** Now. Biggest "grounding" gain per millisecond.

## 4. Screen-space reflections (SSR)

**What it is.** Reflections of what is on screen in shiny floors, wet roads and water. Anything off screen is missing, so reflections fade out at screen edges.

**Frame cost.** No three.js number published. Outside the web: Deck13's The Surge set a worst-case budget under 2 ms (search copy only, [slides](https://www.slideshare.net/slideshow/screen-space-reflections-in-the-surge/63239467)). Compare GTAO's 0.5 ms console figure in section 3: SSR is usually budgeted at several times the cost of AO.

**three.js implementations.**
- **three.js `SSRPass`** (WebGL `EffectComposer`), works best on flat mirror-like surfaces ([demo](https://threejs.org/examples/#webgl_postprocessing_ssr)).
- **three.js `SSRNode`** (TSL, since at least r180), with a denoised variant `webgpu_postprocessing_ssr_denoise` ([demo](https://threejs.org/examples/#webgpu_postprocessing_ssr), [source r186](https://raw.githubusercontent.com/mrdoob/three.js/r186/examples/jsm/tsl/display/SSRNode.js)).
- **realism-effects** 1.1.2 (MIT) had SSR/SSGI for pmndrs postprocessing, but its last release is May 2023 and it has not been updated for three.js changes since: treat as unmaintained ([npm](https://registry.npmjs.org/realism-effects)).

**What breaks on phones.** Needs normals and roughness in extra buffers, many texture reads per pixel, and temporal denoising; ghosting and edge holes are obvious. Not recommended on phones.

**SmokinGames.** Water already has its own reflection approach (see [ocean-and-water.md](ocean-and-water.md)). Confirmed (smokingames HEAD 481b2a2): low tier is a flat shader with no render-to-texture; medium and high use three's vendored planar-reflection `Water` (high at 2x resolution) with a custom tint and fresnel cap (`public/lib/sg-water-manager.js:3-9`, `:23`, `:148-184`). SSR mainly helps wet streets and polished floors.

**WebGL 2 or wait?** Desktop-only option now; good version (denoised) later on the node renderer.

## 5. Contact shadows

**What it is.** Small, sharp shadows right where an object touches the ground, which normal shadow maps blur away.

**three.js implementations.** The `webgl_shadow_contact` and `webgpu_shadow_contact` examples render the scene from below into a texture and blur it: a fake ground shadow under one area, very cheap if updated rarely ([WebGL demo](https://threejs.org/examples/#webgl_shadow_contact), [WebGPU demo](https://threejs.org/examples/#webgpu_shadow_contact)). PCSS soft shadows (blur grows with distance from the caster) are in `webgl_shadowmap_pcss` ([demo](https://threejs.org/examples/#webgl_shadowmap_pcss)). No three.js screen-space contact shadow pass (marching a short ray toward the sun in the depth buffer) was found in the r186 examples list.

**Frame cost.** No published numbers. The example's cost is one extra render of the casters plus two blur passes.

**What breaks on phones.** The extra render doubles draw calls for the casters; fine if updated only when things move. AO (section 3) already covers much of the same look.

**WebGL 2 or wait?** Now, for props and characters on flat ground.

## 6. Light probes and baked lightmaps

**What it is.** Light probes store the light arriving at points in space so moving objects pick up the color of their surroundings. Lightmaps are textures with lighting (including bounce light) baked ahead of time onto static objects. Both are how phone games look "photoreal" cheaply.

**three.js implementations.**
- **`LightProbeGridWebGL`** (new in r186; not in r185): a grid ("volume") of light probes for the WebGL renderer, with a helper and Sponza demos ([source r186](https://raw.githubusercontent.com/mrdoob/three.js/r186/examples/jsm/lighting/LightProbeGridWebGL.js), [demo](https://threejs.org/examples/#webgl_lightprobes), [Sponza demo](https://threejs.org/examples/#webgl_lightprobes_sponza)). WebGPU twins exist ([demo](https://threejs.org/examples/#webgpu_lightprobes)).
- **Progressive lightmapper** (`webgl_shadowmap_progressive`, `webgpu_shadowmap_progressive`): bakes soft shadows into a lightmap over many frames inside the browser ([demo](https://threejs.org/examples/#webgl_shadowmap_progressive)). Lightmaps from Blender load through glTF and are shown in `webgpu_materials_lightmap` ([demo](https://threejs.org/examples/#webgpu_materials_lightmap)).
- Dynamic bounce light (DDGI, radiance cascades): see [rendering-and-lighting.md](rendering-and-lighting.md); not repeated.

**Frame cost.** Runtime cost is close to zero (one texture read or a few probe reads per pixel). The cost is bake time, memory, and a second UV set on every static mesh. No published ms figures.

**What breaks on phones.** Memory: lightmaps for a large world can be hundreds of megabytes unless compressed (KTX2). Baked light is wrong when time of day changes, which matters if SmokinGames has a day cycle (Confirmed, smokingames HEAD 481b2a2: day length in minutes, default 10, `public/lib/sg-sky-manager.js:2152-2154`; pause/resume at `:2560-2561`. So lightmaps would need to be limited to interiors or paused-cycle scenes). Probe grids leak light through thin walls.

**WebGL 2 or wait?** Now. Probe grid is the cheapest real bounce light on WebGL 2. Roadmap item 41.

## 7. Color grading LUTs

**What it is.** A 3D color table that remaps every color at the end of the frame, to give a "film look" designed in Photoshop, DaVinci Resolve or similar.

**three.js implementations.** `LUTPass` for WebGL `EffectComposer`, reading `.cube` and `.3dl` files ([demo](https://threejs.org/examples/#webgl_postprocessing_3dlut)); a TSL version for WebGPU ([demo](https://threejs.org/examples/#webgpu_postprocessing_3dlut)); `LUT3DEffect` in pmndrs postprocessing 6.39.5 (Zlib, supports three 0.168 to 0.186; version 6.39.6 now accepts three below 0.188) [checked 13 Dec 2026: https://registry.npmjs.org/postprocessing/latest] ([source](https://raw.githubusercontent.com/pmndrs/postprocessing/main/src/effects/LUT3DEffect.js), [npm](https://registry.npmjs.org/postprocessing)).

**Frame cost.** One texture read per pixel; can be merged into the final output pass. No published number, but it is among the cheapest effects there are.

**What breaks on phones.** Almost nothing. Must be applied after tone mapping, in the right color space, or colors shift.

**WebGL 2 or wait?** Now.

## 8. Exposure (and auto exposure)

**What it is.** Exposure sets overall brightness, like a camera. Auto exposure (eye adaptation) slowly brightens in a dark cave and darkens in the sun. Without it, physically based light values look wrong when moving between interiors and outdoors.

**three.js implementations.** Fixed exposure: `renderer.toneMappingExposure` with tone mapping such as AgX or Neutral ([demo](https://threejs.org/examples/#webgl_tonemapping)). No three.js core auto-exposure example was found in the r186 examples list. pmndrs postprocessing's `ToneMappingEffect` has a `REINHARD2_ADAPTIVE` mode that adapts to scene brightness ([ToneMappingMode source](https://raw.githubusercontent.com/pmndrs/postprocessing/main/src/enums/ToneMappingMode.js)). A homemade version: shrink the frame to 1 pixel (average brightness) and ease exposure toward a target each frame.

**Frame cost.** Small: a chain of downsampling passes. No published numbers.

**What breaks on phones.** Reading the average back to the CPU stalls the GPU; keep it on the GPU. Float render targets are needed for HDR brightness.

**SmokinGames.** Tone mapping already offers AgX and Neutral (Confirmed, `public/lib/sg-scene-manager.js:123`, smokingames HEAD 481b2a2: none, linear, Reinhard, ACES, AgX, Neutral). Exposure: Partly. There is a manual Brightness (Studio > Scene > Lighting, `scene.lighting.brightness`, clamped to 5) that multiplies `toneMappingExposure` (`sg-scene-manager.js:156-181`). There is no auto exposure and no color LUT.

**WebGL 2 or wait?** Now.

## Summary table

| Effect | Best web option today | License | three.js | Published cost | Phones | WebGL 2 now? |
|---|---|---|---|---|---|---|
| Physical sky + aerial perspective | @takram/three-atmosphere | MIT | r170+ | 0.31 ms, GTX 1080, 720p (paper) | OK with small LUTs | Yes |
| God rays / volumetric fog | three-good-godrays; GodraysNode | zlib; MIT | up to 0.187 (0.12.2); r184+ | none | Quarter-res only | Shadow god rays yes; froxel fog later |
| AO | N8AO; GTAOPass; GTAONode | ISC/CC0; MIT | r137+; current | GTAO 0.5 ms PS4 1080p (paper) | Half-res, low preset | Yes |
| SSR | SSRPass; SSRNode | MIT | current | none for three.js; under 2 ms worst-case budget in The Surge (search copy only) | Skip | Desktop only |
| Contact shadows | example technique; PCSS | MIT | current | none | OK if updated rarely | Yes |
| Probes + lightmaps | LightProbeGridWebGL; progressive lightmapper | MIT | r186 for the grid | near zero at run time | Memory, day cycle | Yes |
| LUT grading | LUTPass; LUT3DEffect | MIT; Zlib | current | none (trivial) | Fine | Yes |
| Exposure | toneMappingExposure; REINHARD2_ADAPTIVE | MIT; Zlib | current | none (small) | Avoid CPU readback | Yes |

## Ranked list: cheapest big wins first

1. **Exposure plus a tuned tone-mapping curve** (S). Near-free, fixes "washed out / too dark" before anything else is judged.
2. **Color grading LUT** (S). One texture read; artists get a film look.
3. **AO with N8AO or GTAO at half resolution** (S, roadmap 14). About 0.5 ms class on console-grade hardware; strongest grounding effect.
4. **Physically based sky with aerial perspective** (M). About 0.3 ms on a 2016 desktop GPU; transforms outdoor scale and time of day.
5. **Light probe grid (LightProbeGridWebGL)** (M, roadmap 41). Near-zero run cost once baked; needs a three.js upgrade to r186.
6. **Contact shadows for characters and props** (S-M). Cheap, removes "floating" objects.
7. **Shadow-map god rays at reduced resolution** (M). Big mood gain; three-good-godrays 0.12.2 now supports three below 0.188 (13 Dec 2026), so check phone cost first.
8. **Baked lightmaps for static towns and interiors** (L). Best quality per ms, but costly in tooling, UVs and memory; clashes with a day cycle.
9. **Screen-space reflections, desktop only** (M). Likely 1-2 ms or more; worth it for wet streets and floors on strong GPUs.
10. **Froxel volumetric fog and denoised SSR on the WebGPU renderer** (L, after roadmap 20). Best looking, but needs compute and the WebGPU port.

## Local checks (SmokinGames, smokingames HEAD 481b2a2)

- three.js version: Partly. npm `^0.182.0` (`package.json:43`); served r184 (`public/lib/three/build/three.core.js:6`).
- Sky model: Confirmed custom sky, Realistic mode is Preetham (`public/lib/sg-sky-manager.js:1434-1437`); cube-map environment light at `:1807-1812`. No aerial perspective; haze is plain fog (`public/lib/sg-scene-manager.js:929`, `:1087-1089`).
- Look chain: three.js `EffectComposer` with Render, UnrealBloom, Vignette, Output, SMAA (`sg-scene-manager.js:114-117`, `:140-144`, `:203-236`). No AO, no LUT. Exposure: manual Brightness only (`:156-181`), no auto exposure.
- Day/night cycle: Confirmed (`sg-sky-manager.js:2152-2154`, default 10 minutes).
- Water reflections: planar `Water` reflection on medium/high, none on low (`public/lib/sg-water-manager.js:3-9`, `:148-184`).
- Shadows: Partly. Renderer boots with `PCFSoftShadowMap` (`sg-scene-manager.js:96`), but the sky's shadow option then sets `PCFShadowMap` (soft) or `BasicShadowMap` (`sg-sky-manager.js:1961-1963`); default is Cascaded via three.js CSM (`sg-sky-manager.js:1905-1912`, `:1946-1947`).
- takram atmosphere needs pmndrs `postprocessing`: Confirmed as a conflict, since our chain is three's `EffectComposer` (`sg-scene-manager.js:140-144`).

## What this means for us

The cheapest wins are inside the composer we already have. Add an AO pass (three's `GTAOPass`, or N8AO) as a Look option with a phone-off default. Add a color LUT pass (three's `LUTPass`) as a Look option. Switch fog to height-tinted exp2 fog colored from the sky each frame, which gives most of the aerial perspective look without takram. Give the Brightness control an optional auto exposure. Leave takram, baked lightmaps (the day cycle fights them) and SSR (planar water already covers the main reflection case) for later.
