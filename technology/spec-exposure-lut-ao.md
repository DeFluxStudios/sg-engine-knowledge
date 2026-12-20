# Spec: exposure and LUT grading, half-resolution AO, physical sky with haze

Checked 10 Oct 2026, against three.js **0.182.0** with the WebGL renderer (`WebGLRenderer`) and three's own `EffectComposer`. Background and costs are in [photoreal-lighting-web.md](photoreal-lighting-web.md) (sections 1, 3, 7, 8) and [rendering-and-lighting.md](rendering-and-lighting.md); this note is the build sheet.

**How the sources were checked.** Every line reference below of the form `three@0.182.0 path:NN` points into the real npm package, downloaded with `npm pack` and read file by file (not a search copy). Packages: `three@0.182.0`, `n8ao@2.0.1`, `postprocessing@6.39.5`, `@takram/three-atmosphere@0.19.1` (registry pages: [three](https://registry.npmjs.org/three), [n8ao](https://registry.npmjs.org/n8ao), [postprocessing](https://registry.npmjs.org/postprocessing), [@takram/three-atmosphere](https://registry.npmjs.org/@takram/three-atmosphere)). A Node script then imported every module and built every pass that can be built without a graphics card; results are in "What was run" at the end.

**SmokinGames code is not in this repo.** Anything said about it (file names, the current Look chain) is marked **needs local check**.

**Words used below.**
- **Pass**: one step in the post-processing chain; it reads the last picture and writes a new one. **Composer** (`EffectComposer`): the object that runs the passes in order.
- **Linear / sRGB**: linear values are proportional to real light; sRGB is the curved encoding screens expect. Lighting maths must happen in linear; LUTs are usually made for sRGB.
- **Tone mapping**: squeezing very bright (HDR, high dynamic range) light values into the 0-1 range a screen can show. **Exposure**: a multiplier on light before tone mapping, like a camera's exposure dial.
- **LUT (3D lookup table)**: a small cube of colors; every input color is replaced by the color stored at its position. Colorists export them as `.cube` or `.3dl` files.
- **Uniform**: a value passed from JavaScript into a shader each frame; this is what a Studio slider would change.
- **AO (ambient occlusion)**: darkening in creases and contact points where less sky light reaches. **GTAO** ("ground truth" AO) and **N8AO** are two screen-space versions (they only see what is on screen).
- **Half resolution**: computing an effect at half width and half height (a quarter of the pixels), then scaling it up.
- **Aerial perspective / haze**: distant things fading towards the sky color because air scatters light.
- **ECEF**: "Earth-centered, Earth-fixed" coordinates in meters, which the takram atmosphere uses internally.

---

## Target chain (three's EffectComposer)

```
RenderPass (or N8AOPass, which replaces it)
  -> AO (GTAOPass, if not N8AO)
  -> OutputPass      (exposure + tone mapping + linear->sRGB, once)
  -> LUTPass         (grade, in sRGB display space)
  -> [optional FXAA/SMAA]
```

Order matters: AO must darken linear light before tone mapping; the LUT runs after `OutputPass`, which is where three's own LUT demo puts it ([webgl_postprocessing_3dlut source](https://github.com/mrdoob/three.js/blob/r182/examples/webgl_postprocessing_3dlut.html)). The demo file is not in the npm package, so that ordering was checked only on GitHub.

Current SmokinGames Look chain (`sg-scene-manager.js`, which passes exist and in what order, whether `OutputPass` is used): **needs local check**.

---

## (a) Exposure, tone mapping and LUT color grading

### Files, versions, licenses
| Part | File (inside `three@0.182.0`) | License |
|---|---|---|
| Exposure and tone mapping | `examples/jsm/postprocessing/OutputPass.js` + `examples/jsm/shaders/OutputShader.js` | MIT (`package.json:90`, `LICENSE`) |
| LUT pass | `examples/jsm/postprocessing/LUTPass.js` | MIT |
| LUT loaders | `examples/jsm/loaders/LUTCubeLoader.js`, `LUT3dlLoader.js`, `LUTImageLoader.js` | MIT |

LUT files themselves carry their own licenses; check each one before shipping.

### What the source says
- `OutputPass` takes no arguments (`OutputPass.js:38`). Each frame it copies `renderer.toneMappingExposure` into its `toneMappingExposure` uniform (`OutputPass.js:93`) and rebuilds its shader only when `renderer.outputColorSpace` or `renderer.toneMapping` changes (`OutputPass.js:97-99`). So the Studio drives the **renderer** properties, not the pass. Three applies tone mapping only when drawing to the screen, not into a render target (`src/renderers/webgl/WebGLPrograms.js:166-172`), which is why `RenderPass` output stays linear. Its uniforms are only `tDiffuse` and `toneMappingExposure` (checked by the test script).
- Tone curves available in the shader: Linear, Reinhard, Cineon, ACESFilmic, AgX, Neutral, Custom (`OutputShader.js:63-87`). Constants: `ACESFilmicToneMapping = 4`, `AgXToneMapping = 6`, `NeutralToneMapping = 7` (`src/constants.js:446,464,474`).
- `LUTPass` extends `ShaderPass`; constructor `new LUTPass({ lut, intensity })` (`LUTPass.js:77`), with `lut` a `Data3DTexture` and `intensity` defaulting to 1 (`LUTPass.js:95`). Setting `.lut` also sets the `lutSize` uniform from the texture width (`LUTPass.js:99-110`). The shader does `mix(original, graded, intensity)` (`LUTPass.js:51`), so `intensity` is a clean 0-1 "grade strength" slider.
- `LUTCubeLoader` returns `{ title, size, domainMin, domainMax, texture3D }` (`LUTCubeLoader.js:65,104`); texture is linear-filtered and edge-clamped (`LUTCubeLoader.js:166-174`). It has `setType()` (`LUTCubeLoader.js:52`), default `UnsignedByteType` (value 1009, seen in the test).
- `LUT3dlLoader` returns `{ size, texture3D }` (`LUT3dlLoader.js:105`), also with `setType()` (`LUT3dlLoader.js:53`).
- `LUTImageLoader` reads a LUT laid out as a PNG strip (`LUTImageLoader.js:22,108`); useful because PNGs compress well and need no text parsing.
- `LUTPass` samples a `sampler3D` (`LUTPass.js:32`), which needs WebGL 2. SmokinGames is WebGL 2 already (per the rendering note).

### Setup code
```js
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { LUTPass } from 'three/addons/postprocessing/LUTPass.js';
import { LUTCubeLoader } from 'three/addons/loaders/LUTCubeLoader.js';

renderer.outputColorSpace = THREE.SRGBColorSpace;   // default already
renderer.toneMapping = THREE.AgXToneMapping;        // or NeutralToneMapping
renderer.toneMappingExposure = 1.0;

const composer = new EffectComposer(renderer);      // HalfFloat buffers (EffectComposer.js:69)
composer.addPass(new RenderPass(scene, camera));
// ...AO pass goes here (section b)...
composer.addPass(new OutputPass());

const lutPass = new LUTPass({ intensity: 1.0 });
lutPass.enabled = false;                             // off until a LUT is chosen
composer.addPass(lutPass);

const { texture3D } = await new LUTCubeLoader().loadAsync('/luts/warm-film.cube');
lutPass.lut = texture3D;
lutPass.enabled = true;
```
Important: when the composer is used, tone mapping must happen only in `OutputPass`; `RenderPass` writes linear values (see above), so no extra flags are needed. Do not add a second tone-map or sRGB step (for example N8AO's own gamma step, see (b)).

### Studio controls
| Control | Drives | Default | Range |
|---|---|---|---|
| Exposure | `renderer.toneMappingExposure` | 1.0 | 0.1-4 (show in stops: `2 ** stops`) |
| Tone curve | `renderer.toneMapping` | AgX (needs local check: current SmokinGames default) | AgX / Neutral / ACESFilmic |
| Grade | `lutPass.lut` (choose file) | none (pass disabled) | list of bundled LUTs |
| Grade strength | `lutPass.intensity` | 1.0 | 0-1 |

### Phone fallback
LUTs are almost free (one 3D texture read per pixel). Keep them on phones. Use 32-cube LUTs or smaller (a 33x33x33 byte LUT is about 144 KB in memory). If the device has no WebGL 2 the pass cannot run; disable it.

### Picture test
1. **Identity check**: load an identity LUT (each entry equals its own position; the test script builds a 2-step one). Render a frame with `lutPass.enabled` true and false and read both with `renderer.readRenderTargetPixels` or a canvas screenshot. Pass if the largest per-channel difference is 1/255 or less.
2. **Strength check**: with a strong LUT, the pixel at `intensity = 0.5` must sit halfway between the `0` and `1` pixels (within 2/255).
3. **Exposure check**: render a gray card at exposure 1 and 2 with `NoToneMapping`; the linear value must double. With AgX, the image must stay monotonic (brighter, no clipped hue shift on a skin-tone patch).
4. **Single-tone-map check**: a mid-gray 0.18 linear patch should land near sRGB 118/255 with `NoToneMapping`. A much brighter or washed-out value means sRGB was applied twice.

---

## (b) Half-resolution ambient occlusion

Two options. **Recommendation: N8AO** for SmokinGames, because half resolution with an edge-aware upscale and quality presets are built in. `GTAOPass` is the zero-dependency fallback.

### Option 1: N8AO
- Package `n8ao@2.0.1`. **License mismatch inside the package**: `package.json` says ISC, the `LICENSE` file is CC0 1.0 Universal. Both are permissive; record both.
- Exports `N8AOPass`, `N8AOPostPass`, `DepthType` (test script). `N8AOPass` extends three's `Pass` (`n8ao src/N8AOPass.js:38`) and is for three's `EffectComposer`; `N8AOPostPass` (`src/N8AOPostPass.js:31`) is for pmndrs `postprocessing`.
- **`postprocessing` must be installed even when using three's composer.** The built file imports both `three/examples/jsm/postprocessing/Pass.js` and `postprocessing` at the top (`dist/N8AO.js:2-3`), and `package.json` lists `postprocessing >=6.30.0` and `three >=0.137` as peer dependencies (not marked optional). It is only imported, not run, but the bundler needs it.
- `N8AOPass` **replaces `RenderPass`** (README lines 39-45): it renders the scene itself, with depth.
- Constructor `new N8AOPass(scene, camera, width = 512, height = 512)` (`src/N8AOPass.js:51`). Settings live on `pass.configuration` (`src/N8AOPass.js:82-105`), defaults: `aoSamples 16`, `aoRadius 5.0`, `denoiseSamples 8`, `denoiseRadius 12`, `distanceFalloff 1.0`, `intensity 5`, `color (0,0,0)`, `gammaCorrection true`, `screenSpaceRadius false`, `halfRes false`, `depthAwareUpsampling true`, `accumulate false`, `neuralDenoise false`.
- `gammaCorrection` must be set to `false` when `OutputPass` follows (README line 56), or colors are converted twice.
- Presets via `setQualityMode("Performance" | "Low" | "Medium" | "High" | "Ultra")` (README lines 186-200; "Performance" is labeled for mobile). Neural modes force full resolution (README line 129), so do not use them with `halfRes`.
- Half resolution costs about 1 ms fixed for the depth-aware upscale; turning that upscale off "looks horrible" (README line 181).
- Debug views via `setDisplayMode("Combined" | "AO" | "No AO" | "Split" | "Split AO")` (README lines 229-241).

```js
import { N8AOPass } from 'n8ao';            // npm i n8ao@2.0.1 postprocessing@6.39.5

const w = renderer.domElement.width, h = renderer.domElement.height; // device pixels
const ao = new N8AOPass(scene, camera, w, h);
ao.configuration.gammaCorrection = false;   // OutputPass does sRGB
ao.configuration.halfRes = true;
ao.configuration.aoRadius = 2.0;            // world units: set to SmokinGames scale (needs local check)
ao.configuration.distanceFalloff = 1.0;
ao.configuration.intensity = 3.0;
ao.setQualityMode('Medium');

composer.addPass(ao);                       // instead of RenderPass
composer.addPass(new OutputPass());
composer.addPass(lutPass);
```
README advice on radius: "one or two magnitudes less than scene scale" (README line 106). If SmokinGames units are meters and the typical view is ~50 m, start at 1-2.

### Option 2: three's GTAOPass (no extra package)
- File `three@0.182.0 examples/jsm/postprocessing/GTAOPass.js`, MIT.
- Constructor `new GTAOPass(scene, camera, width = 512, height = 512, parameters, aoParameters, pdParameters)` (`GTAOPass.js:56`). It runs **after** `RenderPass` and re-renders the scene for depth and normals itself unless given `parameters.depthTexture` / `normalTexture` (`GTAOPass.js:308-323`).
- Fields: `output` (default 0 = `Default`, `GTAOPass.js:104`), `blendIntensity` 1.0 (`:114`), `OUTPUT = { Off:-1, Default:0, Diffuse:1, Depth:2, Normal:3, AO:4, Denoise:5 }` (`:717-725`).
- AO settings through `updateGtaoMaterial({...})` (`:374`): `radius`, `distanceExponent`, `thickness`, `distanceFallOff`, `scale`, `samples`, `screenSpaceRadius`. Shader defaults `radius 0.25, distanceExponent 1, thickness 1, distanceFallOff 1, scale 1` (`shaders/GTAOShader.js:48-52`). `samples` is a shader define, so changing it recompiles: do not bind it to a live slider.
- Denoise settings through `updatePdMaterial({...})` (`:428`): `lumaPhi`, `depthPhi`, `normalPhi`, `radius`, `radiusExponent`, `rings`, `samples`. Defaults `lumaPhi 5, depthPhi 5, normalPhi 5, radius 4` (`shaders/PoissonDenoiseShader.js:40-43`), `rings 2, radiusExponent 2, samples 16` (`GTAOPass.js:122-138`).
- **There is no half-resolution switch.** `setSize(width, height)` sizes all its internal targets to whatever it is given (`GTAOPass.js:247-254`), and the composer calls it with full size. Half resolution is done by halving inside `setSize`. The final blend (`:571-577`) samples the smaller AO texture with plain bilinear filtering (not depth-aware), so expect thin light or dark halos at object edges; N8AO avoids this.

```js
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

class HalfResGTAOPass extends GTAOPass {
  setSize(w, h) { super.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); }
}
const w = renderer.domElement.width, h = renderer.domElement.height;
const gtao = new HalfResGTAOPass(scene, camera, w >> 1, h >> 1, undefined,
  { radius: 0.5, distanceExponent: 1, thickness: 1, distanceFallOff: 1, scale: 1, samples: 16 },
  { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
composer.addPass(new RenderPass(scene, camera));
composer.addPass(gtao);
composer.addPass(new OutputPass());
composer.addPass(lutPass);
```
The denoise values above follow three's GTAO demo ([webgl_postprocessing_gtao](https://github.com/mrdoob/three.js/blob/r182/examples/webgl_postprocessing_gtao.html), checked on GitHub, not in the npm package).

### Studio controls
| Control | N8AO | GTAOPass | Default (start) |
|---|---|---|---|
| AO on/off | `pass.enabled` (N8AO: swap back to RenderPass, or `setDisplayMode('No AO')`) | `gtao.enabled` | on (desktop) |
| Radius | `configuration.aoRadius` | `updateGtaoMaterial({ radius })` | N8AO 2.0 / GTAO 0.5 (scene scale: needs local check) |
| Strength | `configuration.intensity` | `blendIntensity` | 3.0 / 1.0 |
| Fade with distance | `configuration.distanceFalloff` | `updateGtaoMaterial({ distanceFallOff })` | 1.0 / 1.0 |
| Quality | `setQualityMode(...)` | `samples` (recompile) | Medium / 16 |
| Half res | `configuration.halfRes` | subclass above | true |
| Debug view | `setDisplayMode('AO')` | `output = GTAOPass.OUTPUT.AO` | Combined / Default |

### Phone fallback
N8AO: `halfRes = true`, `setQualityMode('Performance')` (8 AO samples, 4 denoise samples), and if the frame budget is still exceeded, disable. GTAOPass: half resolution, `samples: 8`, denoise `samples: 8`, or disable. Decide by measured frame time, not by user agent. On by default for phones: **no**, until measured on the target phone list (needs local check).

### Picture test
1. **AO-only view**: `setDisplayMode('AO')` / `output = GTAOPass.OUTPUT.AO`. Place a 1 m cube on a flat plane. Pass if the plane pixel touching the cube base is clearly darker (value under 0.7) and a plane pixel 3 radii away is above 0.95.
2. **Open flat ground stays white**: a camera looking at an empty plane must read above 0.95 everywhere (catches self-occlusion from too small thickness or depth precision).
3. **Halo check (half-res)**: crop along the cube's silhouette against the sky; the sky pixels next to the edge must not differ from far sky by more than 2/255.
4. **Stability**: move the camera slowly for 60 frames and record the AO-only image; the mean frame-to-frame difference on static geometry should be under 1/255.
5. **Cost**: measure GPU time with and without the pass (`EXT_disjoint_timer_query_webgl2` where available, or N8AO's `lastTime`) at 1080p desktop and on a phone. Record both numbers in the roadmap item 14 card.

---

## (c) Physical sky with haze: @takram/three-atmosphere

### Package, versions, license
- `@takram/three-atmosphere@0.19.1`, **MIT** (`package.json`). Depends on `@takram/three-geospatial 0.9.1`, `astronomy-engine`, `tiny-invariant`, `url-join`, `react-merge-refs` (package.json `dependencies`).
- Peer dependencies: `three >=0.170.0` and `postprocessing >=6.36.7` (React ones are optional). `postprocessing@6.39.5` (license **Zlib**) declares `three >=0.168.0 <0.187.0`, so 0.182.0 is inside both ranges.
- README limitation: GLSL only for the WebGL path; WebGPU has a separate TSL entry (`@takram/three-atmosphere/webgpu`).

### Does it work with three's EffectComposer? Partly.
- **The sky itself: yes.** `SkyMaterial` extends `AtmosphereMaterialBase`, which extends three's `RawShaderMaterial` (`src/AtmosphereMaterialBase.ts:98`; confirmed in the test). It is drawn as a full-screen plane inside the scene, so three's `RenderPass` draws it like any mesh. `SunDirectionalLight` and `SkyLightProbe` are ordinary three lights.
- **The haze (aerial perspective): no.** `AerialPerspectiveEffect` extends pmndrs `Effect` (`src/AerialPerspectiveEffect.ts:1,171`; the test confirms `instanceof Effect`). It only runs inside a pmndrs `EffectPass` in a pmndrs `EffectComposer`. Three's `EffectComposer` cannot host it.

So there are two paths.

**Path A (keep three's EffectComposer): takram sky + sun/sky lights + three fog for haze.** No pmndrs composer. Haze is approximated by three's `FogExp2` whose color is updated from the sun color and sky light. Trade-off: haze does not change color with view direction (no blue-to-orange towards the sun) and has no correct physical density; it is cheaper and keeps AO and LUT code above unchanged.

**Path B (true aerial perspective): switch the Look chain to pmndrs `postprocessing`.** That library has its own equivalents (`ToneMappingEffect`, `LUT3DEffect`, and `N8AOPostPass` for AO), so (a) and (b) would be rebuilt on it. Trade-off: correct haze, one effect pass merges several effects (cheaper), but it is a rewrite of the chain and every existing three pass must be swapped or wrapped. Recommend Path A now and Path B only together with the WebGPU port decision (roadmap item 20), since takram's WebGPU build replaces both anyway.

### Setup code, Path A (three's EffectComposer)
Based on the README "Vanilla Three.js" example (README lines 168-240), cut down to the parts that do not need pmndrs.
```js
import * as THREE from 'three';
import {
  SkyMaterial, SkyLightProbe, SunDirectionalLight,
  PrecomputedTexturesLoader, DEFAULT_PRECOMPUTED_TEXTURES_URL,
  getSunDirectionECEF
} from '@takram/three-atmosphere';
import { Ellipsoid, Geodetic, radians } from '@takram/three-geospatial';

// 1. Place the world origin on Earth (ECEF, meters). The library is fixed to ECEF.
const origin = new Geodetic(radians(-0.12), radians(51.5), 0).toECEF(); // longitude, latitude, height
const worldToECEF = new THREE.Matrix4();
Ellipsoid.WGS84.getNorthUpEastFrame(origin, worldToECEF);   // README line 504

// 2. Sky (a 2x2 plane; the material ignores projection).
const skyMaterial = new SkyMaterial();
skyMaterial.worldToECEFMatrix.copy(worldToECEF);           // AtmosphereMaterialBase.ts:265
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMaterial);
sky.frustumCulled = false;
scene.add(sky);

// 3. Lights driven by the atmosphere.
const sunLight = new SunDirectionalLight();
const skyLight = new SkyLightProbe();
scene.add(sunLight, sunLight.target, skyLight);
sunLight.worldToECEFMatrix.copy(worldToECEF);   // types/SunDirectionalLight.d.ts:20
skyLight.worldToECEFMatrix.copy(worldToECEF);   // types/SkyLightProbe.d.ts:18

// 4. Precomputed tables: load the shipped files instead of computing them on device.
const textures = await new PrecomputedTexturesLoader()
  .setType(renderer)
  .loadAsync(DEFAULT_PRECOMPUTED_TEXTURES_URL);            // self-host the /assets/*.bin files
Object.assign(skyMaterial, textures);
sunLight.transmittanceTexture = textures.transmittanceTexture;
skyLight.irradianceTexture = textures.irradianceTexture;

// 5. Haze approximation.
scene.fog = new THREE.FogExp2(0xb8c6d8, 0.00015);           // density per meter

// 6. Each frame (or when the time-of-day slider moves).
const sunDir = new THREE.Vector3();
function updateSky(date) {
  getSunDirectionECEF(date, sunDir);
  skyMaterial.sunDirection.copy(sunDir);
  sunLight.sunDirection.copy(sunDir);
  skyLight.sunDirection.copy(sunDir);
  sunLight.update();
  skyLight.update();
  scene.fog.color.copy(sunLight.color).lerp(new THREE.Color(0xb8c6d8), 0.6); // tint, tune by eye
}
```
Credit for both setup code blocks in this section (Path A below and Path B further down): adapted from the "Vanilla Three.js" example and the post-processing example in the README of `@takram/three-atmosphere` (part of the takram three-geospatial project), which is under the MIT license (`package.json`; the project's [LICENSE](https://raw.githubusercontent.com/takram-design-engineering/three-geospatial/main/LICENSE) reads "Copyright (c) 2024 Shota Matsuda", checked 19 Dec 2026 from a stored web copy of that LICENSE file). The MIT license allows this use as long as both the copyright notice and the permission notice below are kept. Changes: cut down to the parts that do not need pmndrs, haze replaced with three's fog, comments added.

MIT License notice for the adapted code, as the license requires:

> Copyright (c) 2024 Shota Matsuda
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Notes on this code:
- `PrecomputedTexturesLoader`, `setType(renderer)` and `DEFAULT_PRECOMPUTED_TEXTURES_URL` are from README lines 368-395; `DEFAULT_PRECOMPUTED_TEXTURES_URL` points at GitHub media (`src/constants.ts:5`). Ship the `.bin` files from the package's `assets/` folder on SmokinGames' own server instead.
- `Geodetic(longitude, latitude, height)` with `toECEF()` is from `@takram/three-geospatial@0.9.1` (`types/Geodetic.d.ts:18,30`); `radians` and `Ellipsoid.WGS84.getNorthUpEastFrame` were confirmed as functions by the test script. `Ellipsoid.WGS84.getNorthUpEastFrame` is quoted from the atmosphere README.
- `loadAsync` is the standard three `Loader` method; `PrecomputedTexturesLoader` was confirmed to exist as an export, but its `loadAsync` return shape was not run (needs a GPU).
- The sky outputs physical light values, large compared with SmokinGames' current lights. The README asks for a float buffer (README line 198); three's composer already uses half-float targets (`EffectComposer.js:69`). Exposure will need retuning (section a); the starting value is unknown and must be set by the picture test.
- `SKY_RENDER_ORDER = 100` (`src/constants.ts:23`): the sky plane is drawn late; check it does not cover transparent objects (needs local check with SmokinGames water and particles).

### Setup code, Path B (pmndrs postprocessing, real haze)
From README lines 196-210 (credit and MIT notice under Path A above):
```js
import { EffectComposer, RenderPass, EffectPass, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { AerialPerspectiveEffect } from '@takram/three-atmosphere';

const aerialPerspective = new AerialPerspectiveEffect(camera);
Object.assign(aerialPerspective, textures);
aerialPerspective.worldToECEFMatrix.copy(worldToECEF);     // AerialPerspectiveEffect.ts:583
const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new EffectPass(camera, aerialPerspective,
  new ToneMappingEffect({ mode: ToneMappingMode.AGX })));
// per frame: aerialPerspective.sunDirection.copy(sunDir);
```
Options and defaults (`src/AerialPerspectiveEffect.ts:151-168`): `sunLight false`, `skyLight false`, `transmittance true`, `inscatter true`, `albedoScale 1`, `sky false`, `sun true`, `moon true`, `ground true`, `correctAltitude true`. With `SunDirectionalLight` + `SkyLightProbe` in the scene, keep `sunLight` and `skyLight` false (README line 272). Set `renderer.toneMapping = NoToneMapping` on this path, since tone mapping moves into `ToneMappingEffect`.

### Studio controls
| Control | Drives | Default |
|---|---|---|
| Time of day / date | `getSunDirectionECEF(date, v)` then copy to `sunDirection` on sky, lights (and effect) | local noon |
| Place on Earth | `worldToECEFMatrix` via `getNorthUpEastFrame` | SmokinGames default site (needs local check) |
| Show sun disc | `skyMaterial.sun` | true (`SkyMaterial.ts:46`) |
| Show moon | `skyMaterial.moon`, `moonAngularRadius` | true, 0.0045 (`SkyMaterial.ts:47-48`) |
| Ground color below horizon | `skyMaterial.groundAlbedo` | black (`SkyMaterial.ts:51`) |
| Haze density (Path A) | `scene.fog.density` | 0.00015 /m (start; tune) |
| Haze strength (Path B) | `aerialPerspective.inscatter`, `transmittance`, `albedoScale` | true, true, 1 |
| Exposure | `renderer.toneMappingExposure` (section a) | to be set by test |

### Phone fallback
- Never run `PrecomputedTexturesGenerator` on phones; load the precomputed `.bin` files (it needs float render targets and takes several frames). Even on desktop, loading is simpler.
- Freeze the sky when the sun does not move: render it once into the existing small environment cube map (`sg-sky-manager.js:1807-1880`, needs local check) and update only when time of day changes.
- Path A haze (`FogExp2`) is nearly free. Path B adds one full-screen effect; on phones turn `inscatter` off or drop to Path A.
- If WebGL 2 float textures are missing (`EXT_color_buffer_float`), keep the current SmokinGames sky.

### Picture test
1. **Horizon vs zenith**: at noon, sample the sky straight up and 2 degrees above the horizon. Zenith must be bluer (B/R ratio higher) and darker than the horizon.
2. **Sunset**: set the sun 2 degrees above the horizon; the sky pixel next to the sun must have R > G > B, and the sun-facing directional light color (`sunLight.color`) must be warmer (lower B/R) than at noon.
3. **Night**: sun 18 degrees below the horizon; mean sky brightness must be under 1 % of noon.
4. **Haze with distance**: place identical gray boxes at 100 m, 1 km and 5 km. The difference between each box and the sky behind it must shrink with distance (contrast at 5 km under half the contrast at 100 m).
5. **Cost**: GPU time with the takram sky versus the current SmokinGames sky, desktop and phone.

---

## What was run (10 Oct 2026)

1. `npm pack three@0.182.0 n8ao @takram/three-atmosphere postprocessing` resolved to three 0.182.0, n8ao 2.0.1, @takram/three-atmosphere 0.19.1, postprocessing 6.39.5; all extracted and read (scratch folder, not in this repo).
2. `npm i three@0.182.0 n8ao@2.0.1 postprocessing@6.39.5 @takram/three-atmosphere@0.19.1` in a scratch folder (no `node_modules` in this repo), Node script results:
   - `three.REVISION` = 182.
   - `RenderPass`, `OutputPass` built; `OutputPass` uniforms = `tDiffuse, toneMappingExposure`.
   - `LUTCubeLoader.parse` on a 2x2x2 identity `.cube` text: size 2, `Data3DTexture`, type 1009 (UnsignedByteType).
   - `new LUTPass({ lut, intensity: 0.7 })`: `lutSize` 2, `intensity` 0.7. `LUT3dlLoader` and `LUTImageLoader` built.
   - `new GTAOPass(scene, camera, 960, 540, undefined, { radius: 0.5, samples: 8 }, { radius: 8 })` built: `output` 0, `blendIntensity` 1, radius uniform 0.5, `SAMPLES` define 8, `OUTPUT` map as quoted above.
   - `n8ao` exports `DepthType, N8AOPass, N8AOPostPass`; `new N8AOPass(scene, camera, 960, 540)` built, defaults `aoRadius 5, intensity 5, halfRes false`.
   - `@takram/three-geospatial` exports `Geodetic`, `radians` and `Ellipsoid.WGS84.getNorthUpEastFrame` as functions.
   - `@takram/three-atmosphere` exports `SkyMaterial, AerialPerspectiveEffect, PrecomputedTexturesGenerator, PrecomputedTexturesLoader, SunDirectionalLight, SkyLightProbe, getSunDirectionECEF` (functions) and `DEFAULT_PRECOMPUTED_TEXTURES_URL` (string). `new SkyMaterial()` builds and is a `RawShaderMaterial`; `new AerialPerspectiveEffect(camera)` builds and is a pmndrs `Effect`.
3. Not run (needs a graphics card): `composer.render()`, shader compilation, LUT loading over the network, takram texture loading, every picture test.

## Needs local check (SmokinGames)
- Three.js version actually pinned (0.182.0 per the rendering note).
- Current Look chain in `sg-scene-manager.js`: pass order, whether `OutputPass` is used, current tone curve and exposure default.
- Whether any existing pass already applies sRGB or tone mapping (double conversion risk).
- Scene unit scale (meters?) to set AO radius.
- Phone target list and frame budget for turning AO on.
- Current sky in `sg-sky-manager.js:1807-1880` and how its environment cube map would be fed by the takram sky.
- Whether `postprocessing` is already a dependency (required by N8AO's import even with three's composer).
- Interaction of the takram sky plane (render order 100) with water and particles.
