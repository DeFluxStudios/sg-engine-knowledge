# Foliage lighting in three.js r186: bright/blue undersides, flat crowns, and the game fixes

Research note. Code: [`foliage-lighting-code/`](foliage-lighting-code/README.md) (MIT, SmokinGames Dev). All three.js references are to the npm package `three@0.186.1`, unpacked and read directly (paths relative to the package root). The SmokinGames engine code is not visible from this repo, so anything about the engine is marked **needs local check**.

Terms used once:
- **Normal**: the direction a surface faces; lighting is mostly "how much does the normal point at the light".
- **Leaf card**: a flat rectangle textured with leaves, the see-through part cut away with `alphaTest`.
- **Back face**: a triangle seen from behind. `side: DoubleSide` draws both sides.
- **IBL / environment light**: lighting taken from a picture of the surroundings (an env map, often the sky). It gives **diffuse** light (soft, from the half of the sky the normal faces) and **specular** light (a blurry mirror image in the reflected direction).
- **HemisphereLight**: a cheap sky light: one color from above, another from below.
- **Fresnel**: every surface turns more mirror-like at grazing angles.
- **Shader chunk**: a named piece of GPU code that three.js pastes in at `#include <name>`.

## 1. What r186 actually does with double-sided leaves

| Step | Where |
|---|---|
| `MeshStandardMaterial` uses the physical shader | `src/renderers/webgl/WebGLPrograms.js:36`; shader has `#define STANDARD` (`src/renderers/shaders/ShaderLib/meshphysical.glsl.js:63`) |
| `side === DoubleSide` → `doubleSided`, `BackSide` → `flipSided` | `src/renderers/webgl/WebGLPrograms.js:373-374` |
| They become `#define DOUBLE_SIDED` / `#define FLIP_SIDED` | `src/renderers/webgl/WebGLProgram.js:586-587` (vertex), `:752-753` (fragment) |
| `BackSide` flips the normal in the vertex shader | `src/renderers/shaders/ShaderChunk/defaultnormal_vertex.glsl.js:48-52`; since r185 it also flips `vBitangent` in `normal_vertex.glsl.js:11-15` (corrected 13 Dec 2026 to match [three-r184-to-r186.md](three-r184-to-r186.md)) |
| Per-pixel side test | `normal_fragment_begin.glsl.js:2` `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;` |
| `DoubleSide` back faces get the **flipped** normal | `normal_fragment_begin.glsl.js:12-18` (`normal *= faceDirection;`); tangent frame for normal maps flipped at `:42-47` |
| Flat shading: normal from screen derivatives, not flipped | `normal_fragment_begin.glsl.js:4-8` |
| The lighting uses that normal | `lights_fragment_begin.glsl.js:17` `vec3 geometryNormal = normal;` |

So **r186 already gives back faces a correct, flipped normal**. There is no bug to fix in the usual sense (see also [three-r184-to-r186.md](three-r184-to-r186.md), which notes the r185 move of the `FLIP_SIDED` tangent flip into `normal_vertex` and the `DOUBLE_SIDED` change). The problem is that a "correct" normal for a solid sheet is the wrong model for a thin, light-transmitting leaf.

## 2. Why undersides go bright or blue

Take a leaf card lying roughly flat, seen from below. Its back-face normal points **down** (section 1).

1. **No sun.** Direct light is `saturate(dot(N, L)) * color` (`lights_physical_pars_fragment.glsl.js:489-491`, used at `:546`). With the sun above and N pointing down, this is 0. A real leaf would pass light through; three's standard model has no transmission for direct lights. So the green, sun-lit part of the color vanishes.
2. **What is left is sky light from the wrong half.** Diffuse ambient is sampled *for that downward normal*:
   - HemisphereLight: `mix(groundColor, skyColor, 0.5*dot(N,up)+0.5)` (`lights_pars_begin.glsl.js:222-229`, called at `lights_fragment_begin.glsl.js:239`).
   - Environment map: `getIBLIrradiance(geometryNormal)` reads the env map in the normal's direction (`envmap_physical_pars_fragment.glsl.js:4-12`, called at `lights_fragment_maps.glsl.js:17`).
   - Light probes: `lights_fragment_begin.glsl.js:230`.
   Many sky env maps (procedural skies, HDRIs without a dark ground, `RoomEnvironment`) are bright or blue **below** the horizon too. Then the downward normal collects blue light and nothing else: the underside is lit only by blue sky.
3. **Blue mirror sheen.** Specular from the env map reflects the view direction about the normal (`envmap_physical_pars_fragment.glsl.js:22-33`, called at `lights_fragment_maps.glsl.js:33`), and the Fresnel/energy lookup uses `dot(N, V)` (`lights_fragment_begin.glsl.js:59-61`). Leaf cards are often seen nearly edge-on, where Fresnel is strongest, so each card picks up a bright mirror image of the sky. Grass fields seen at a low angle turn into a white-blue sheet. Low `roughness` makes it worse.
4. **Stripes and popping.** Because front and back of a card get opposite normals, two overlapping cards facing different ways get completely different light (one lit, one "underside"), which reads as noise.

Why crowns look **flat**: each card has one plane normal (or random-ish normals from the modeler), so the crown as a whole has no "round" shading: no lit side and shadow side, no darker inside. With `flatShading` the normal comes from screen derivatives (`normal_fragment_begin.glsl.js:6-8`), which removes even vertex-normal smoothing. Without self-occlusion (no AO inside the crown), interior cards are as bright as outer ones.

## 3. The standard game fixes

### 3.1 Back-face normal handling
- **Looks like**: either both sides shade the same (no "underside"), or the back face uses the flipped normal but with transmission added (3.2).
- **Sources**: Crysis renders foliage double-sided, front side with the vertex normal, back side with the flipped normal plus a wrapped "back shading" term (GPU Gems 3 ch. 16, https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis, read via a fetched summary of the page). Unreal's "Two Sided Foliage" shading model exists because Default Lit foliage "appears almost black on the underside" with no transmission (https://dev.epicgames.com/documentation/unreal-engine/shading-models-in-unreal-engine, search copy only).
- **In three r186**: `backFaceNormalFix` (`foliage-lighting-code/foliage-lighting.js:93`). `'front'` mode undoes `normal *= faceDirection` right after `#include <normal_fragment_begin>`; both modes damp back-face specular after `#include <lights_fragment_end>`. Cost: ~6 ALU ops (estimate). With bent normals (3.3) you must use `'front'`, or back faces point into the tree.

### 3.2 Translucency (cheap subsurface)
- **Looks like**: leaves glow yellow-green with the sun behind them; undersides darker and warmer.
- **Sources**: Crysis multiplies N·L and E·L ("eye · light") terms by an artist subsurface map (GPU Gems 3 ch. 16, link above). The view-dependent term `pow(saturate(dot(V, -normalize(L + N*distortion))), power)` is from Barré-Brisebois' GDC 2011 talk "Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look" (https://frostbite.com/frostbite/news/approximating-translucency-for-a-fast-cheap-and-convincing-subsurface-scattering-look, search copy only). three.js ships the same formula in `examples/jsm/shaders/SubsurfaceScatteringShader.js:69-72`.
- **In three r186**: `translucency` (`foliage-lighting.js:138`). It wraps `RE_Direct` (the per-light function `#define`d at `lights_physical_pars_fragment.glsl.js:649` and called per light in `lights_fragment_begin.glsl.js:100,148,174,200`), so the shadow already multiplied into `directLight.color` (`:171,197`) also hides the glow. Back-face ambient (`irradiance`, `iblIrradiance`, declared at `lights_fragment_begin.glsl.js:224-226`) is scaled before `lights_fragment_end` uses them (`lights_fragment_end.glsl.js:10,16`). **Warning (13 Dec 2026): this part breaks on r188.** The migration guide's "187 → 188" section says `iblIrradiance` was removed and `RE_IndirectSpecular()` lost its `irradiance` parameter; AmbientLight and HemisphereLight now add specular, AO is multi-bounce and `LightProbe` is deprecated [checked 13 Dec 2026: https://raw.githubusercontent.com/wiki/mrdoob/three.js/Migration-Guide.md]. r188 was not on npm on 13 Dec 2026. The code README in [foliage-lighting-code](foliage-lighting-code/README.md) now carries the same warning. Cost: ~20 ops per light + 6 (estimate).

### 3.3 Spherical (bent) normals
- **Looks like**: the crown shades like one soft ball; less noise.
- **Sources**: SpeedTree's lighting system "modifies vertex normals" of leaves and fronds (https://docs.unity3d.com/speedtree-modeler/manual/lighting-leaves-and-fronds.html, search copy only); artists commonly transfer normals from a sphere or half sphere onto the crown (Polycount, https://polycount.com/discussion/202402/tree-lighting-and-normals-problems-in-ue4, search copy only), with the warning that fully spherical normals can look too smooth, like a gradient.
- **In three r186**: `bendNormalsTowardCenter(geometry, center, amount)` (`foliage-lighting.js:206`), CPU at build time. Run-time cost: none. Keep `amount` below 1 (0.6-0.8) so some per-card variation stays.

### 3.4 Canopy AO by height in vertex color
- **Looks like**: inside and bottom of the crown darker, tops brighter; grass roots darker.
- **Sources**: Crysis stores precomputed AO in vertex color alpha and applies it at the end of shading (GPU Gems 3 ch. 16, link above).
- **In three r186**: `bakeHeightAO` (`foliage-lighting.js:239`) writes into the `color` attribute; three multiplies it into the albedo in `color_vertex.glsl.js:12-14` and `color_fragment.glsl.js:2-4` (when `vertexColors: true`). Difference from Crysis: this darkens direct sun too, not only ambient. Cost: none extra.

### 3.5 Wrap lighting
- **Looks like**: softer terminator (light/shadow edge), less black on the dark side.
- **Source**: `wrap_diffuse = max(0, (dot(L, N) + wrap) / (1 + wrap))`, GPU Gems 1 ch. 16 "Real-Time Approximations to Subsurface Scattering" (https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering).
- **In three r186**: `wrapLighting` (`foliage-lighting.js:178`) adds `(wrapped - saturate(N·L))` × light × Lambert albedo through the same `RE_Direct` wrapper. Cost: ~6 ops per light (estimate). It adds energy, so retune exposure.

## 4. Recommendation

For tree crowns: spherical normals (0.7) + height AO (minAO 0.45) at build time, then `foliageMaterial` (front-normal back faces with back specular 0.3, translucency 0.6, wrap 0.3), `roughness` 0.8. For grass: height AO per blade, mostly-up normals, translucency 0.4, wrap 0.5. Also check that the sky env map has a dark ground half, or lower `envMapIntensity` on foliage: that alone removes much of the blue. All visual results **need local check** in the engine (checklist in the code README).
