# Ground shader patch (three.js r186)

> Checked against three.js r186 (three@0.186.1). The npm registry now lists 0.187.0 as the latest release [checked 13 Dec 2026: https://registry.npmjs.org/three]; r187 is not yet checked. These patches throw when an `#include` anchor moves, so run the tests against 0.187.0 before upgrading. The pinned version below is unchanged.

A small add-on for a `MeshStandardMaterial` (or `MeshPhysicalMaterial`) used on terrain. It rewrites the material's shader text just before three.js compiles it (the `onBeforeCompile` hook: a function three calls with the shader source so you can edit it). It adds three things:

1. **Wetness** (`groundWetness`, 0 to 1): darkens the color and makes the surface shinier (lower roughness, the "how blurry are reflections" value).
2. **Tiling hider** (`groundPatchStrength`): reads the same color texture (`map`) a second time with UVs (texture coordinates) that are scaled down to about 1/10, rotated by an odd angle and shifted, then blends that in. The large, rotated copy breaks up the visible repeat.
3. **Snow by height and slope** (`groundSnowStrength`, `groundSnowAbove`, `groundSnowSlope`): each pixel gets snow when it is high enough *and* flat enough. Snow also cancels the wetness effect.

Files: `ground-patch.js` (the module), `test/ground-patch.test.mjs` (Node tests). License: MIT, SmokinGames Dev.

## Use

```js
import { applyGroundPatch } from './ground-patch.js';
csm?.setupMaterial( groundMaterial );          // CSM first (see below)
const { uniforms, dispose } = applyGroundPatch( groundMaterial, { snowStrength: 1, snowAbove: 40 } );
uniforms.groundWetness.value = 0.6;            // live change, no recompile
```

`uniforms` are made once and the same objects are handed to every compiled version of the shader, so changing `.value` never needs a recompile. `dispose()` puts back the previous `onBeforeCompile` and `customProgramCacheKey` and marks the material for recompile.

## Defaults

| Option | Uniform | Default | Meaning |
|---|---|---|---|
| `wetness` | `groundWetness` | 0 | 0 = dry. 1 = albedo x0.55, roughness capped at 0.15 |
| `patchStrength` | `groundPatchStrength` | 0.35 | how much of the second sample to use |
| `patchScale` | `groundPatchScale` | 0.1 | second sample's UV scale (~1/10 the repeat) |
| `patchAngleDeg` | `groundPatchAngle` (radians) | 37 deg | rotation; an odd angle so the two grids never line up |
| `patchOffset` | `groundPatchOffset` | (0.37, 0.71) | shift so the two copies do not share an origin |
| `snowStrength` | `groundSnowStrength` | 0 (off) | master snow amount |
| `snowAbove` | `groundSnowAbove` | 50 (world units) | snow starts at this world height |
| `snowBlend` | `groundSnowBlend` | 5 | height range over which snow fades in |
| `snowSlope` | `groundSnowSlope` | 0.75 | world normal Y above which snow sticks (1 = flat, 0.75 ~ 41 deg slope); fades in over +0.1 |
| `snowColor` | `groundSnowColor` | 0xf2f5f8 | snow color |

With `wetness 0`, `patchStrength 0` and `snowStrength 0` the output equals the unpatched material: the two `if` branches are skipped (no extra texture read) and the remaining `mix(..., 0)` lines return their first argument unchanged. The varyings (values passed from vertex to pixel stage) are still computed. Note `patchStrength` defaults to 0.35, so the tiling hider is on by default.

Design choices:
- **Second UV from `vMapUv`, not world XZ.** `vMapUv` already includes the material's `map.repeat/offset/rotation` (`mapTransform`), works on any mesh shape, and needs no extra varying. World-XZ UVs would ignore the artist's repeat and stretch on cliffs.
- **Color space.** In r186 `map_fragment` does a plain `texture2D` and only decodes in the shader for video textures (`DECODE_VIDEO_TEXTURE`); normal sRGB textures are decoded by the GPU texture format. The second read copies that exactly.
- **Blend.** `mix(base*sample1, base*sample2, strength)` is written as a ratio against `sampledDiffuseColor` (the first read's local in `map_fragment`) so we do not need the base color separately.
- **World normal.** We convert the view-space `transformedNormal` to world space with `(vec4(n,0) * viewMatrix).xyz` (multiplying from the left applies the inverse rotation, the same trick as three's `transformDirectionByInverseViewMatrix`). This is the geometric normal, so normal-map detail does not affect snow; it includes instancing/batching. We do not reuse `vNormal` (view space) or `worldPosition` (only built under some defines, see below).

## Exact r186 hook points (three@0.186.1 package)

Paths are inside the npm package. Each insert goes directly *after* the listed line.

| Shader | Hooked string | Where it is | What we add |
|---|---|---|---|
| vertex | `#include <common>` | `src/renderers/shaders/ShaderLib/meshphysical.glsl.js:12` | `vGroundWorldPos`, `vGroundWorldNormal` varyings |
| vertex | `#include <worldpos_vertex>` | `meshphysical.glsl.js:50` (after `defaultnormal_vertex` :37 and `begin_vertex` :40) | own world position (batching/instancing/model matrix), world normal |
| fragment | `#include <map_pars_fragment>` | `meshphysical.glsl.js:140` (declares `uniform sampler2D map`, `map_pars_fragment.glsl.js:4`) | varyings + 10 uniforms |
| fragment | `#include <map_fragment>` | `meshphysical.glsl.js:175` | macro sample, snow, wetness darkening |
| fragment | `#include <roughnessmap_fragment>` | `meshphysical.glsl.js:180` | wetness roughness |

Supporting facts read from the package:
- `map_fragment.glsl.js:4` `vec4 sampledDiffuseColor = texture2D( map, vMapUv );`, `:6-10` inline `sRGBTransferEOTF` only under `DECODE_VIDEO_TEXTURE`, `:14` `diffuseColor *= sampledDiffuseColor;`.
- `uv_pars_vertex.glsl.js:9-10` `uniform mat3 mapTransform; varying vec2 vMapUv;` and `uv_vertex.glsl.js:9` `vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;`.
- `roughnessmap_fragment.glsl.js:2` `float roughnessFactor = roughness;`, then `*= texelRoughness.g` (:9). `lights_physical_fragment` reads it later (`meshphysical.glsl.js:189`).
- `worldpos_vertex.glsl.js:2` builds `worldPosition` only `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0`, so we compute our own copy (same steps as :4-18).
- `defaultnormal_vertex.glsl.js:3` declares `transformedNormal` unconditionally and applies batching/instancing (:10-36) before the normal matrix.
- `normal_fragment_begin.glsl.js:12` `vec3 normal = normalize( vNormal );` (view space), not used by this patch.
- `common.glsl.js:67` `#define inverseTransformDirection transformDirectionByInverseViewMatrix // @deprecated r185`; we do not call either.
- `color_fragment` (`meshphysical.glsl.js:176`) runs after our albedo insert, so vertex colors still multiply in after wetness/snow. Needs local check whether that is what the terrain wants.
- `src/materials/Material.js:544-546` default `customProgramCacheKey()` returns `this.onBeforeCompile.toString()`; `src/renderers/webgl/WebGLPrograms.js:386,436` adds it to the program key; `src/renderers/WebGLRenderer.js:2248` calls `material.onBeforeCompile( parameters, _this )`.

If any hooked string is missing (or appears twice) when the shader compiles, the patch throws `applyGroundPatch: "<string>" not found in fragmentShader...` instead of silently doing nothing.

## Chaining with CSM (cascaded shadow maps)

What `examples/jsm/csm/CSM.js` in three@0.186.1 actually does:
- Constructor calls `this._injectInclude()` (`CSM.js:189`), which **replaces the global chunks** `ShaderChunk.lights_fragment_begin` and `ShaderChunk.lights_pars_begin` with CSM's copies (`CSM.js:417-418`). This affects every material, patched or not. Our hooks do not touch those chunks, so there is no clash.
- `setupMaterial( material )` (`CSM.js:427`) sets `USE_CSM`/`CSM_CASCADES`/`CSM_FADE` defines and then **assigns** `material.onBeforeCompile = function ( shader ) {...}` (`CSM.js:443`), which adds `CSM_cascades`, `cameraNear`, `shadowFar` uniforms (:448-450) and stores the shader in `csm.shaders` (:452). It does **not** call any previous `onBeforeCompile`.
- `dispose()` runs `delete material.onBeforeCompile` (`CSM.js:559`), which would also drop our wrapper.

So the order matters:
- **Correct:** `csm.setupMaterial(m)` then `applyGroundPatch(m)`. Our wrapper stores CSM's function as `prev`, calls it first, then patches. Tested with the real CSM class (it constructs in Node without WebGL).
- **Wrong:** `applyGroundPatch(m)` then `csm.setupMaterial(m)`. CSM overwrites our function and the ground effects vanish silently (a test proves this). If the engine must call `setupMaterial` later, call our `dispose()` first and `applyGroundPatch` again afterwards, or wrap `setupMaterial` so it chains.
- After `csm.dispose()`, re-apply the ground patch.
- Separately, CSM's chunk copy is stale in r186 (missing `material.dfg`/`multiScatteringCompensation`, and an iridescence compile error): see `../three-r184-to-r186.md` section 4. That is a CSM problem, not caused by this patch, but it affects the same ground material. Update 13 Dec 2026: this CSM bug is fixed in three.js r187 (`three@0.187.0`), so upgrading to r187 removes it; see `../three-r184-to-r186.md` section 11 [checked 13 Dec 2026: https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/jsm/csm/CSMShader.js].

## Cost (estimate, not measured)

Per pixel, with defaults (wetness on or off, snow off): **+1 texture read** (the macro sample of `map`), about 15-20 extra ALU (arithmetic) operations (cos/sin, 2x2 rotate, divide, mix). Snow on: about +15 ALU, no texture reads. Vertex: about one extra matrix multiply and normalize, plus two `vec3` varyings. Roughly, the macro read is the main cost; on a terrain that already samples 3-6 textures it is in the 10-25% range for that material's texture work. Labeled estimate; profile on target hardware.

**Phones:** the extra texture read uses the same texture, and with 1/10 scale it hits small mip levels, so cache behavior should be good. Precomputing `cos/sin` on the CPU would save two ALU-heavy ops per pixel if profiling shows the fragment shader is the bottleneck. On low-end tiers, set `patchStrength = 0` to skip the read entirely (the branch is uniform, so all pixels skip it together).

## Needs local check (SmokinGames engine)

- Which call site sets up CSM on terrain and in what order relative to this patch.
- Whether terrain already has its own `onBeforeCompile` or `customProgramCacheKey` (both are chained/extended, but the edits must leave the five hooked lines intact).
- World height units for `snowAbove`/`snowBlend`, and whether the terrain is a plain `Mesh`, `InstancedMesh` or `BatchedMesh` (all three are handled in the vertex code, but untested on GPU).
- GLSL compile on a real WebGL2 context: the Node tests check the source text only, not that the GPU driver accepts it.

## Tests

Tests use Node's built-in runner and the `THREE_DIR` loader from `../gtao-foliage-code/test/three-loader.mjs`; no `node_modules` in the repo. They build the shader from the real `ShaderLib.physical` and check: inserted lines exist and sit after their hooks, each hook remains exactly once, uniforms exist with defaults and are reused across compiles, a previous `onBeforeCompile` runs first and its edit survives, real `CSM.setupMaterial` composes (CSM first) and overwrites when called last, the cache key is extended and `dispose` restores it, and a missing hook throws.

```
cd <scratch> && npm pack three@0.186.1 && tar xzf three-0.186.1.tgz
cd technology/ground-shader-code
THREE_DIR=<scratch>/package node --import ../gtao-foliage-code/test/three-loader.mjs --test test/*.test.mjs
```

Result (Node v22.22.0, three@0.186.1):

```
# tests 7
# suites 0
# pass 7
# fail 0
```
