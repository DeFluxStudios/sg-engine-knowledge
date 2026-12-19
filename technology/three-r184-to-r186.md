# three.js r184 → r186: what changes for a WebGL engine that patches shaders

Research note. Scope: every change between three.js r184 (npm `three@0.184.0`) and r186 (`three@0.186.0`, latest patch `0.186.1`) that can touch an engine using `WebGLRenderer`, `onBeforeCompile` shader patches, `EffectComposer` passes (RenderPass, UnrealBloomPass, ShaderPass, OutputPass, SMAAPass, GTAOPass, LUTPass), CSM (cascaded shadow maps), InstancedMesh, Sprite, KTX2Loader, DRACOLoader, GLTFLoader, SkinnedMesh retargeting (`SkeletonUtils.retargetClip`), Water and Sky.

**Update (13 Dec 2026):** three.js has moved on. The newest npm release is now `three@0.187.0` (r187, out around 30 Oct 2026), and r187 fixes the CSM bug described in section 4, so the better upgrade target is r187, not 0.186.1 [checked 13 Dec 2026: https://registry.npmjs.org/three/latest]. See section 11 for what r187 changes.

The SmokinGames engine code is not visible from this repo. Every statement about the engine is phrased as "if the engine does X, it must Y" and anything specific is marked **needs local check**.

Terms used once:
- **Shader chunk**: a named piece of GLSL (the GPU shader language) that three.js pastes into its built-in shaders wherever it sees `#include <name>`. They live in `src/renderers/shaders/ShaderChunk/`.
- **onBeforeCompile**: a material hook that receives the shader source before it is compiled, so code can string-replace `#include <name>` lines or specific lines.
- **Program cache key**: the string three.js builds to decide whether two materials can share one compiled shader program.
- **Define**: a `#define NAME` line that switches parts of a shader on or off.
- **Uniform / varying**: a shader input set from JavaScript / a value passed from the vertex to the fragment shader.

## Sources and method

- Migration guide, read from the wiki's raw git copy: https://raw.githubusercontent.com/wiki/mrdoob/three.js/Migration-Guide.md (sections "184 → 185" and "185 → 186"). Human page: https://github.com/mrdoob/three.js/wiki/Migration-Guide
- Release notes: https://github.com/mrdoob/three.js/releases/tag/r185 and https://github.com/mrdoob/three.js/releases/tag/r186 . github.com was blocked from this machine, so the release pages themselves were **not read**; nothing below depends on them. All facts come from the migration guide and from the package diff.
- Ground truth: the published npm tarballs `three@0.184.0`, `0.185.0`, `0.186.0`, `0.186.1` (registry list: https://registry.npmjs.org/three), unpacked side by side and compared with `diff -ru`. File references below are paths inside the package, e.g. `three@0.186.0/src/...:line`. No downloaded code was run. `0.186.1` is byte-identical to `0.186.0` for every path checked.
- three.js is MIT-licensed (`three@0.186.0/LICENSE`, "The MIT License, Copyright © 2010-2026 three.js authors").

## Summary table (ranked by risk)

| Risk | Area | Version | What happens |
|---|---|---|---|
| Breaks build (shader compile error) | CSM + iridescence | r186 (fixed in r187) | `CSMShader.lights_fragment_begin` still writes `material.iridescenceF0`, a field removed from `PhysicalMaterial` in r186 → shader fails to compile for any material with iridescence once CSM is active. |
| Breaks build (JS TypeError at render) | Custom `ShaderMaterial` with `lights: true` | r186 | Renderer now sets `uniforms.sunLights`, `sunLightShadows`, `sunShadowMatrix`, `sunShadowCascade`. Hand-written uniform lists without these crash. Uniforms merged from `UniformsLib.lights` are fine. |
| Breaks build (shader compile error) | onBeforeCompile patches that call `computeMultiscattering(...)`, `computeMultiscatteringIridescence(...)`, `BRDF_GGX_Multiscatter(...)` or read `material.iridescenceF0`, `iridescenceFresnelDielectric/Metallic` | r186 | Functions changed signature or were removed; struct fields renamed. |
| Breaks visuals silently | CSM + `MeshStandardMaterial`/`MeshPhysicalMaterial` | r186 (fixed in r187) | CSM's replacement `lights_fragment_begin` never sets the new `material.dfg` and `material.multiScatteringCompensation`, which r186 direct and indirect lighting now read → wrong (likely black or missing) specular highlights. |
| Breaks visuals silently | onBeforeCompile replaces whole `#include <lights_fragment_begin>` / `lights_physical_pars_fragment` with a copy taken from r184 | r186 | Same missing-field problem as CSM; plus diffuse is now reduced by Fresnel (energy conservation), so lit materials look slightly different. |
| Breaks visuals silently | Sky | r186 | `up` uniform removed (always +Y); clouds, sun disc and `cloudSpeed` default rewritten. |
| Breaks visuals silently | Normal maps on back faces / mirrored objects | r185 | `FLIP_SIDED` tangent flip moved from `defaultnormal_vertex` to `normal_vertex` (now flips `vBitangent`); `DOUBLE_SIDED` branch now also runs for `flatShading`. |
| Breaks visuals silently | GLTFLoader | r186 | `KHR_texture_transform` with rotation now sets `texture.matrix` directly and `matrixAutoUpdate = false`; per-instance attributes (`EXT_mesh_gpu_instancing`) now get a cloned geometry. |
| Breaks visuals silently (rare) | Object3D world matrix | r185 | `updateWorldMatrix()` honors `matrixWorldNeedsUpdate`; code that sets `matrixAutoUpdate = false` and writes `.matrix` must set `matrixWorldNeedsUpdate = true`. |
| Behavior change, no error | DRACOLoader, KTX2Loader | r185 | Default decoder/transcoder paths now resolve next to the loader file via `import.meta.url`; `setDecoderPath`/`setTranscoderPath` still work. `draco_encoder.js` removed from `libs/draco`. |
| Warning only | `inverseTransformDirection()` (GLSL) | r185 | Kept as a `#define` alias, marked deprecated. |
| Warning only | `DRACOLoader.setDecoderConfig()` | r185 | `console.warn`, removal planned r194. |
| Warning only | GLTFLoader skinned mesh without skin attributes | r186 | `console.warn` and falls back to plain `Mesh`. |
| Warning / API | `Object3D.dispose()` added; `Source` renamed `TextureSource` | r186 | Custom subclasses with `dispose()` should call `super.dispose()`. `Source` still exported as alias. |
| None (internal) | UnrealBloomPass, GTAOPass render targets | r186 | Internal targets drop the depth buffer; bloom blur uses fewer, merged texture taps. Public API unchanged. |

**Chunk count:** no shader chunk was added, removed or renamed (the file list and `ShaderChunk.js` are identical in r184 and r186). 11 chunks changed in r185, 11 in r186; 17 distinct chunks overall, plus one ShaderLib file each release.

## Upgrade checklist

Bump to `three@0.186.1` (now better: `three@0.187.0`, see section 11; on r187 step (2) is not needed), then: (1) search the engine for `ShaderMaterial` / `RawShaderMaterial` with `lights: true` and make sure their uniforms come from `UniformsUtils.merge([ UniformsLib.lights, ... ])` or add the four `sun*` uniforms; (2) if CSM from `examples/jsm/csm` is used, patch or wrap `CSMShader.lights_fragment_begin` (see the CSM section) before release, and test one standard and one iridescent material under CSM; (3) grep onBeforeCompile code for `inverseTransformDirection`, `computeMultiscattering`, `BRDF_GGX_Multiscatter`, `iridescenceF0`, `iridescenceFresnelDielectric`, `transformedTangent`, `FLIP_SIDED`, `FLAT_SHADED` and any full-chunk copies of `lights_*`, `normal_*`, `defaultnormal_vertex`, `shadowmap_*` taken from older three.js, and re-copy them from r186; (4) if Sky is used, remove any write to `sky.material.uniforms.up` and re-tune cloud settings; (5) re-check glTF assets that use texture rotation or GPU instancing; (6) check DRACO/KTX2 decoder paths still resolve in the production bundle; (7) look at the console for the new warnings listed below. Each item is **needs local check** against the SmokinGames workspace.

---

## 1. Shader chunks (affects onBeforeCompile)

General rule: a patch that only does `shader.fragmentShader.replace('#include <x>', '#include <x>\n' + extra)` keeps working, because every `#include` name still exists. Patches break when they (a) replace a chunk with a copied older body, (b) match a specific line that changed, or (c) call functions or struct fields that changed.

### r185 changes

| Chunk (`three@0.185.0/src/renderers/shaders/ShaderChunk/…`) | Before (r184) → after (r185) | If the engine patches it… |
|---|---|---|
| `common.glsl.js:67-81` | `vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix )` → `#define inverseTransformDirection transformDirectionByInverseViewMatrix // @deprecated r185`, plus new `transformNormalByInverseViewMatrix( normal, viewMatrix )` and `transformDirectionByInverseViewMatrix( dir, viewMatrix )` | Old calls still compile (macro alias). Switch to the new names; a line-match on `vec3 inverseTransformDirection(` no longer finds anything. Migration guide: "`inverseTransformDirection()` has been deprecated … see #33351". |
| `envmap_fragment`, `envmap_vertex`, `envmap_physical_pars_fragment`, `lights_fragment_begin` (`probeWorldNormal`), `lights_pars_begin`, `shadowmap_vertex` (`shadowWorldNormal`), `transmission_fragment` | e.g. `vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );` → `vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );`; reflection vector now uses `transformDirectionByInverseViewMatrix` | A `.replace()` that searches for the old `inverseTransformDirection(...)` line silently does nothing. Re-target to the new text. |
| `defaultnormal_vertex.glsl.js` | removed `#ifdef FLIP_SIDED transformedTangent = - transformedTangent; #endif` (was `three@0.184.0/…/defaultnormal_vertex.glsl.js` ~line 53) | Patches that rely on `transformedTangent` being pre-flipped for `BackSide` materials get the opposite sign. |
| `normal_vertex.glsl.js:11` | added `#ifdef FLIP_SIDED vBitangent = - vBitangent; #endif` | The flip now happens on the bitangent varying. |
| `normal_fragment_begin.glsl.js:42,63` | `#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )` → `#ifdef DOUBLE_SIDED` | Line-matches on the old `#if` fail; flat-shaded double-sided materials now flip normals on back faces. |
| ShaderLib `distance.glsl.js` | `void main () {` → `void main() {` | Patches that replace `'void main () {'` in the distance (point-light shadow) shader stop matching. |

### r186 changes

| Chunk (`three@0.186.0/src/renderers/shaders/ShaderChunk/…`) | Before (r185) → after (r186) | If the engine patches it… |
|---|---|---|
| `lights_physical_pars_fragment.glsl.js:17,35` | `PhysicalMaterial` struct: added `vec2 dfg; vec3 multiScatteringCompensation;` (+ `float retroreflectivity` under `USE_RETROREFLECTION`); removed `iridescenceF0`, `iridescenceFresnelDielectric`, `iridescenceFresnelMetallic`; added `iridescenceF0Dielectric`, `iridescenceF0Metallic` | Any patch that reads/writes the removed fields → compile error. |
| same file | `computeMultiscattering( normal, viewDir, specularColor, specularF90, roughness, inout single, inout multi )` → `computeMultiscattering( vec2 fab, specularColor, specularF90, inout single, inout multi )`; `computeMultiscatteringIridescence` likewise takes `fab` instead of normal/viewDir/roughness | Custom calls must pass `material.dfg`. |
| same file | `vec3 BRDF_GGX_Multiscatter(...)` **removed**. `RE_Direct_Physical` now: `reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;` (line 529) and diffuse is multiplied by `( 1.0 - F )`; indirect diffuse multiplied by `( 1.0 - singleScattering - multiScattering )` | Calls to `BRDF_GGX_Multiscatter` → compile error. Patches that match the old `RE_Direct_Physical` lines fail silently. Lit PBR materials look slightly different (less diffuse at grazing angles). |
| `lights_fragment_begin.glsl.js:61` | new block under `#ifdef STANDARD`: `material.dfg = texture2D( dfgLUT, … ).rg;` and `material.multiScatteringCompensation = …`; iridescence now writes `material.iridescenceF0Dielectric/Metallic`; new `NUM_SUN_LIGHTS` loop calling `getSunLightInfo` / `getSunShadow` | **Any replacement of this chunk with an older copy leaves `dfg` and `multiScatteringCompensation` unset** (undefined values in GLSL) → wrong specular. Re-copy from r186. |
| `lights_fragment_maps.glsl.js` | `radiance += getIBLRadiance(...)` → `vec3 iblRadiance = getIBLRadiance(...); … radiance += iblRadiance;` (and the anisotropy variant) | Line-matches on `radiance += getIBLRadiance` fail. |
| `envmap_physical_pars_fragment.glsl.js` | added `getIBLRetroRadiance`, `getIBLAnisotropyRetroRadiance` under `USE_RETROREFLECTION` | Additive only. |
| `lights_physical_fragment.glsl.js` | added `material.retroreflectivity = retroreflectivity;` under `USE_RETROREFLECTION` | Additive only. |
| `lights_pars_begin.glsl.js` | added `struct SunLight`, `uniform SunLight sunLights[ NUM_SUN_LIGHTS ]`, `getSunLightInfo()` | Additive; a full-chunk replacement from r185 drops sun-light support (only matters if the new `SunLight` is used). |
| `shadowmap_pars_fragment.glsl.js` | added `SUN_LIGHT_CASCADES 2`, `sunShadowMap[]`, `sunShadowMatrix[]`, `sunShadowCascade[]`, varyings `vSunShadowWorldPosition`, `vSunShadowWorldNormal`, struct `SunLightShadow`, `getSunShadow()` | Additive. Name clash risk if the engine declares its own `vSunShadowWorldPosition` etc. (**needs local check**). |
| `shadowmap_pars_vertex.glsl.js`, `shadowmap_vertex.glsl.js` | first line `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 \|\| NUM_POINT_LIGHT_SHADOWS > 0 ) ) …` → adds `\|\| NUM_SUN_LIGHT_SHADOWS > 0`; writes the two sun varyings | Line-matches on the old `#if` fail. |
| `shadowmask_pars_fragment.glsl.js` | added sun-shadow loop (used by `ShadowMaterial`) | Additive. |
| `defaultnormal_vertex.glsl.js` | comments only ("non-uniform scaling in the instance matrix is supported") | None. |
| ShaderLib `meshphysical.glsl.js` | added `uniform float retroreflectivity;` under `USE_RETROREFLECTION` | Additive. |

New defines/placeholders the program builder now fills (`three@0.186.0/src/renderers/webgl/WebGLProgram.js`): `NUM_SUN_LIGHTS`, `NUM_SUN_LIGHT_SHADOWS`, `#define USE_RETROREFLECTION` (when `material.retroreflectivity > 0`). An engine writing its own GLSL with the name `NUM_SUN_LIGHTS` would collide (**needs local check**).

## 2. WebGLRenderer, WebGLProgram, WebGLPrograms (program cache, defines)

- **Light uniforms (r186, breaks at runtime).** `three@0.186.0/src/renderers/WebGLRenderer.js:2277-2289` sets `uniforms.sunLights.value`, `uniforms.sunLightShadows.value`, `uniforms.sunShadowMatrix.value`, `uniforms.sunShadowCascade.value`, and `markUniformsLightsNeedsUpdate` (~line 2842) sets `.needsUpdate` on the first two, for every material with `lights: true`. Before: these did not exist. If the engine creates a `ShaderMaterial` with `lights: true` and a hand-picked uniform list, it must add those four uniforms, ideally by merging `UniformsLib.lights` (`three@0.186.0/src/renderers/shaders/UniformsLib.js:125`). Built-in materials, Water and Water2 (they merge `UniformsLib['lights']`, `examples/jsm/objects/Water.js:96`) are fine.
- **Program cache key (r185, r186).** r185 adds `hasPositionAttribute` (`WebGLPrograms.js:332`, layer bit 23) and makes `HAS_BUMPMAP` false when `material.wireframe` is true (`WebGLPrograms.js:132`). r186 adds `numSunLights`, `numSunLightShadows` to the key (`:476`) and `retroreflection` (layer bit 24). Effect: possibly a few more distinct programs; no change for `customProgramCacheKey()` usage. If the engine's `onBeforeCompile` output depends on something not in the key, it must still provide `customProgramCacheKey()` as before.
- **Custom shader stage cache (r185).** Internal `WebGLShaderCache.getVertexShaderID/getFragmentShaderID` renamed to `getVertexShaderStage/getFragmentShaderStage` and `update( material, vs, fs )`. Only matters if the engine reaches into `renderer` internals (**needs local check**).
- **Attribute 0 binding (r185).** `WebGLProgram.js:853`: `else if ( parameters.morphTargets === true )` → `else if ( parameters.hasPositionAttribute === true )` binds `position` to attribute 0. No action.
- **Error text (r185).** Unresolved includes now throw `'THREE.WebGLProgram: Can not resolve #include <x>'`; context errors are prefixed `THREE.WebGLRenderer:`. Only matters for code that string-matches error messages.
- **Mirror detection (r185).** Front-face winding uses `matrixWorld.determinantAffine()` instead of `determinant()` (`WebGLRenderer.js:1200`). Same result for normal affine matrices.
- **Frustum culling (r186).** `_frustum.intersectsSprite(object)` / `intersectsObject(object)` → `object.intersectsFrustum( _frustum )` (`WebGLRenderer.js:1892,1914`). If the engine has custom `Object3D` subclasses rendered as Mesh/Sprite and overrides culling, it can now override `intersectsFrustum()`.
- **`info.reset()` (r185)** moved earlier in `render()` (before the scene/compile step). Only affects code reading `renderer.info` mid-frame.
- **r186 internal:** `setNodesHandler()` hooks for node materials, clipping state set in `compile()`, cached readable-format checks in `readRenderTargetPixels`. No action for a non-node engine.

## 3. Post-processing (EffectComposer)

| Pass | Changed? | Detail |
|---|---|---|
| EffectComposer, RenderPass, ShaderPass, OutputPass, SMAAPass, LUTPass | No | Files identical r184 → r186. |
| UnrealBloomPass | r186, internal | Internal targets now `{ type: HalfFloatType, depthBuffer: false }` (`examples/jsm/postprocessing/UnrealBloomPass.js:105-118`). Blur material: define `KERNEL_RADIUS` → `KERNEL_PAIRS`; uniform `gaussianCoefficients[]` → `centerWeight`, `gaussianOffsets[]`, `gaussianWeights[]` (`:409`). Only engine code that reaches into `bloomPass.separableBlurMaterials[i].uniforms.gaussianCoefficients` or the define must change. Output should look the same (two neighboring taps merged into one filtered fetch). |
| GTAOPass | r186, internal | `gtaoRenderTarget` gets `depthBuffer: false` (`GTAOPass.js:143`). The migration-guide deprecation of `distanceExponent`/`distanceFallOff` is for `GTAONode` (WebGPU), **not** `GTAOPass`. |
| `WebGLRenderer.setEffects()` (r185) | message text only | Warning now reads `'WebGLRenderer: OutputPass is not needed in setEffects()…'`. Only relevant if the engine uses `setEffects` instead of EffectComposer. |

## 4. CSM (cascaded shadow maps, `examples/jsm/csm/`)

> Fixed in r187 (see the end of this section and section 11).

- `CSM.js`, `CSMShader.js`, `CSMHelper.js`: unchanged between r184 and r186.
- `CSMFrustum.js` (r185): new `zFar` field and `reversedDepth` option; cascade split uses `alpha = ( breaks[i] * far - near ) / ( far - near )`. With a normal depth buffer (`zNear=-1, zFar=1`) behavior is unchanged. `CSMShadowNode.js` changes are WebGPU-only.
- **The real risk is that CSM did not change while the chunks it replaces did.** `CSM._injectInclude()` overwrites the global `ShaderChunk.lights_fragment_begin` and `ShaderChunk.lights_pars_begin` with its own copies (`three@0.186.0/examples/jsm/csm/CSM.js:417-418`). In r186:
  - `CSMShader.js:38` still contains `material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );` but the struct field no longer exists → **compile error for iridescent materials**.
  - CSM's copy never sets `material.dfg` or `material.multiScatteringCompensation`, which r186's `RE_Direct_Physical` and `RE_IndirectSpecular_Physical` read (`lights_physical_pars_fragment.glsl.js:529,557`) → **standard/physical materials get undefined values; specular likely wrong or black, without any error**.
  - CSM's copy also lacks the `NUM_SUN_LIGHTS` loop (irrelevant unless the new `SunLight` addon is used).
  - Required change if the engine uses WebGL CSM: after CSM injects its chunk, insert the r186 `#ifdef STANDARD … material.dfg … multiScatteringCompensation … #endif` block and the new iridescence lines into `ShaderChunk.lights_fragment_begin` (or keep a patched local copy of `CSMShader.js`). Then test visually. This was found by reading the files, not from the release notes. **Fixed upstream in r187:** in r187 `CSMShader.js` writes `iridescenceF0Dielectric` and `iridescenceF0Metallic` and sets `material.dfg` and `multiScatteringCompensation`, so no patch is needed on r187 [checked 13 Dec 2026: https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/jsm/csm/CSMShader.js]. On r186 the patch above is still required. **needs local check** (whether the engine uses CSM.js or its own cascade code).

## 5. Objects

- **InstancedMesh** (`src/objects/InstancedMesh.js`): r185 removed `previousInstanceMatrix` (was only for WebGPU velocity). If the engine reads or sets `mesh.previousInstanceMatrix`, it must keep its own copy. r186: `dispose()` now calls `super.dispose()` (`:398`) instead of only dispatching `'dispose'`; the `'dispose'` event still fires.
- **Sprite** (`src/objects/Sprite.js:129`, r186): new `intersectsFrustum( frustum )`; renderer culls through it. No action.
- **SkinnedMesh** (`src/objects/SkinnedMesh.js`): unchanged.
- **Object3D (r186)**: new `Object3D.dispose()` (`src/core/Object3D.js:1665`). Migration guide: "If you have custom 3D object types in your project with `dispose()` methods, make sure to call `super.dispose();`."
- **Object3D (r185)**: "`Object3D.updateWorldMatrix()` now honors the `Object3D.matrixWorldNeedsUpdate` flag … you must set `Object3D.matrixWorldNeedsUpdate` to `true`" (migration guide). This matters for bone/retarget code that writes `bone.matrix` directly with `matrixAutoUpdate = false`, and then calls `updateWorldMatrix()`. **needs local check**.

## 6. Loaders

- **KTX2Loader** (r185, `examples/jsm/loaders/KTX2Loader.js:106`): default transcoder location is now `new URL( '../libs/basis/basis_transcoder.wasm', import.meta.url )` when `transcoderPath === ''`. A set `setTranscoderPath()` still wins. On desktop Linux (not Android) ETC1, ETC2 and ASTC are now treated as unsupported (`etc1Supported = false`, `:270`) — previously only on Firefox — so Linux machines may pick a different (e.g. BC) transcode target. KTX2 files with `VK_FORMAT_R16G16B16A16_UNORM` now set `texture.normalized = true`. Bundlers must copy `libs/basis/*` next to the loader if the engine relies on the default (**needs local check**).
- **DRACOLoader** (r185): `decoderPath` (string) → `decoderPaths = { js, wasm, dep_js }`; `setDecoderPath()` now also accepts `{ js, wasm }`. New export `DRACO_GLTF_CONFIG`. `setDecoderConfig()` is deprecated: `console.warn( 'THREE.DRACOLoader: setDecoderConfig to has been deprecated and will be removed in r194.' )` (`DRACOLoader.js:132`). Passing an object path and forcing the JS decoder throws `'WebAssembly is required when using a custom decoder paths.'`. Engine code that reads `loader.decoderPath` directly must switch to `decoderPaths`. `libs/draco/draco_encoder.js` and `libs/draco/gltf/draco_encoder.js` were removed from the package (only matters for exporting).
- **libs/basis, libs/draco**: only README and the removed encoder changed; decoder binaries identical.
- **GLTFLoader** (r186):
  - `KHR_texture_transform` with `rotation`: loader now writes `texture.matrix` per the glTF order (T·R·S) and sets `texture.matrixAutoUpdate = false` (`GLTFLoader.js:2079`). If the engine later edits `texture.offset/repeat/rotation` on such textures, it must call `texture.updateMatrix()` itself or set `matrixAutoUpdate = true` (which brings back the old, wrong order). Rotated texture transforms may look different (correct now).
  - `EXT_mesh_gpu_instancing` custom attributes: each instanced mesh now gets a shallow-cloned `BufferGeometry` and new `InstancedBufferAttribute` (`:1809`). Code that assumed the instanced mesh shares geometry with others must not.
  - Strip/fan conversion moved before mesh creation and, per the migration guide, `toTrianglesDrawMode()` now edits the geometry in place.
  - Meshes flagged as skinned but missing `skinIndex`/`skinWeight` become plain `Mesh` with `console.warn( 'THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.' )` (`:3916`). Retargeting code that expects a `SkinnedMesh` there must handle `Mesh`.
  - Docs mention a separately registered `KHR_gaussian_splatting` plugin; no action.

## 7. Water, Water2, Sky

- **Water.js, Water2.js**: unchanged.
- **Sky.js** (r186, `examples/jsm/objects/Sky.js`): uniform `up` removed (migration guide: "The `up` uniform of `Sky` and `SkyMesh` has been removed. The component always assume +Y up now."). Shader uses `vSunDirection.y` / `direction.y` (`:150`). Setting `sky.material.uniforms.up.value` now throws (undefined). `cloudSpeed` default `0.0001` → `0.00002` (`:86`). Cloud noise, cloud lighting, horizon fade (`0.1 + 0.2*e` → `0.03 + 0.06*e`) and sun disc (`smoothstep` → `clamp(... * 50000.0)` plus a capped disc color) were rewritten, so skies and clouds look different and the old look cannot be restored by parameters. If the engine patches the Sky fragment shader by string, those lines are gone.

## 8. SkeletonUtils.retargetClip

`examples/jsm/utils/SkeletonUtils.js` and `src/objects/SkinnedMesh.js` are identical r184 → r186. Indirect risks only: the r185 `updateWorldMatrix()` flag change (section 5) and the r186 GLTFLoader skinned-mesh fallback (section 6).

## 9. Deprecations and console warnings (r184 → r186)

| Name | Version | What you see | Replace with |
|---|---|---|---|
| GLSL `inverseTransformDirection()` | r185 | no runtime warning; comment `@deprecated r185` in `common.glsl.js:67` | `transformNormalByInverseViewMatrix` / `transformDirectionByInverseViewMatrix` |
| `DRACOLoader.setDecoderConfig()` | r185 | `console.warn`, removal r194 | nothing (WASM always) |
| `Matrix3.translate/scale/rotate` | r185 | deprecation per migration guide (#33757) | see the linked PR; not checked here |
| `SVGLoader.createShapes()`, `LWOLoader` | r185 | deprecated (migration guide) | `shapePaths.toShapes()` for SVGLoader; no replacement named for LWOLoader |
| `Source` | r186 | renamed `TextureSource`; `Source` still exported (`src/Three.Core.js:40`) | `TextureSource` |
| GLTFLoader missing skin attributes | r186 | `console.warn` | fix asset |
| WebGPU-only items (GTAONode params, `PCFSoftShadowMap` in WebGPU, `LightProbeGrid` rename, TSL renames) | r185/r186 | — | not relevant to a WebGLRenderer engine |

## 10. Safe / no change for the listed classes

Identical files between `three@0.184.0` and `three@0.186.1`: `EffectComposer.js`, `RenderPass.js`, `ShaderPass.js`, `OutputPass.js`, `SMAAPass.js`, `LUTPass.js`, `CSM.js`, `CSMShader.js`, `CSMHelper.js`, `SkinnedMesh.js`, `SkeletonUtils.js`, `Water.js`, `Water2.js`, all of `libs/basis/` and `libs/draco/` decoders. Changes only internal (no API change): `UnrealBloomPass` (unless its blur uniforms are touched), `GTAOPass`, `Sprite`. Not covered here: the r187 changes (PMREM rewrite, removal of `CubeUVReflectionMapping`, viewport/scissor pixel-ratio change) — read the "186 → 187" section of the migration guide before going further (a short summary is now in section 11).

## 11. r186 → r187 (short)

This section was added on 13 Dec 2026 from the migration guide's "186 → 187" section [checked 13 Dec 2026: https://raw.githubusercontent.com/wiki/mrdoob/three.js/Migration-Guide.md]. The package diff was not redone for r187.

- **CSM fixed.** The r186 CSM bug in section 4 is fixed in r187's `CSMShader.js`, so checklist step (2) is not needed [checked 13 Dec 2026: https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/jsm/csm/CSMShader.js].
- **PMREM** (the prefiltered environment maps used for image-based lighting) now uses cube render targets, and `CubeUVReflectionMapping` was removed. Code that checks for or sets that mapping must change.
- **`setViewport()` and `setScissor()`** no longer scale by the pixel ratio when a render target is bound. Code that draws into render targets with a viewport or scissor should be re-checked.
- **Iridescence thickness** uniforms and fields were renamed. Shader patches that touch iridescence should be re-copied from r187.
- **Looking ahead:** the guide already has a "187 → 188" section that removes `iblIrradiance`. That breaks the foliage translucency patch; see [foliage-lighting.md](foliage-lighting.md). r188 was not on npm on 13 Dec 2026.
