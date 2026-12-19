# Foliage lighting patches (three.js r186)

> Checked against three.js r186 (three@0.186.1). The npm registry now lists 0.187.0 as the latest release [checked 13 Dec 2026: https://registry.npmjs.org/three]; r187 is not yet checked. These patches throw when an `#include` anchor moves, so run the tests against 0.187.0 before upgrading. The pinned version below is unchanged.

> **Warning (13 Dec 2026): the translucency patch breaks on three.js r188.** The patch scales `iblIrradiance`, and the migration guide's "187 → 188" section says `iblIrradiance` is removed and `RE_IndirectSpecular()` loses its `irradiance` parameter. r188 was not on npm on 13 Dec 2026. Details are in [`../foliage-lighting.md`](../foliage-lighting.md) [checked 13 Dec 2026: https://raw.githubusercontent.com/wiki/mrdoob/three.js/Migration-Guide.md].

License: MIT, SmokinGames Dev

Small add-ons for `MeshStandardMaterial` / `MeshPhysicalMaterial` that make leaf cards, grass and tree impostors look less flat and stop their undersides going bright or blue. Why that happens, with three.js file:line references, is in [`../foliage-lighting.md`](../foliage-lighting.md).

Terms: a **leaf card** is a flat rectangle with a leaf texture whose see-through parts are cut away. A **back face** is the side of a triangle you see from behind. An **onBeforeCompile patch** is a function that edits three.js's shader text (the GPU program) before it is compiled. A **uniform** is a shader value you can change from JavaScript at any time without recompiling.

## Files

- `foliage-lighting.js`: everything (one ES module, only imports `three`).
- `test/foliage-lighting.test.mjs`: tests with `node:test`.
- `test/three-loader.mjs`: points the import `three` at an unpacked three package named in `THREE_DIR`, so the repo needs no `node_modules`, `package.json` or lock file. Same approach as `../gtao-foliage-code/test/three-loader.mjs`.

## What is in it

All material patches **chain**: they call any `onBeforeCompile` the material already had (for example a wind shader), then add their own code, and they append to `customProgramCacheKey` (the string three uses to decide whether two materials can share one compiled program). Each insert is placed next to an exact `#include <...>` line that was checked against `three@0.186.1`; if that line is missing the patch **throws** instead of silently doing nothing. Uniforms live in `material.userData.foliageUniforms.<patch>` for live tuning.

Op counts below are **estimates** (rough GPU arithmetic per pixel per light, not measured).

| Function | What it does | Uniforms (default) | Cost (estimate) | What it looks like |
|---|---|---|---|---|
| `backFaceNormalFix(mat, {mode, backSpecular})` | r186 already flips the normal on back faces of `DoubleSide` materials. `mode:'front'` undoes that flip so both sides use the authored normal (needed with bent/spherical normals). `mode:'flip'` keeps r186 behavior. Both damp specular on back faces. | `uBackSpecular` (0.3) | ~6 ops, no texture reads | Undersides lose the blue/white mirror sheen; with `'front'` both sides of a card shade the same. |
| `translucency(mat, {strength, color, power, distortion, backIndirect})` | Per direct light (sun, point, spot; already shadowed by three): diffuse transmission `max(0, -N·L)` plus a view-dependent glow `pow(max(0, V·-normalize(L+N·distortion)), power)`, times albedo. Back faces also get their sky/ambient light scaled by `backIndirect`. | `uTransStrength` (0.6), `uTransColor` (1, 1, 0.55), `uTransPower` (4), `uTransDistortion` (0.2), `uBackIndirect` (0.6) | ~20 ops per light + 6 once | Leaves glow yellow-green when the sun is behind them; undersides darker and warmer instead of blue. |
| `wrapLighting(mat, {wrap})` | "Wrap" diffuse: `max(0,(N·L+w)/(1+w))` instead of `max(0,N·L)`; added as the difference over three's own term. | `uWrap` (0.5; 0.3 in `foliageMaterial`) | ~6 ops per light | Softer light-to-shadow edge, less black on the dark side of a crown. Adds light, so lower the sun or ambient a bit. |
| `bendNormalsTowardCenter(geo, center, amount)` | CPU, at build time. Blends each vertex normal toward "out from the crown center". `center` defaults to the bounding-box center. | none | zero at run time | The whole crown shades like one soft ball instead of hundreds of flat cards facing random ways. |
| `bakeHeightAO(geo, {minY, maxY, minAO, power})` | CPU, at build time. Writes `minAO + (1-minAO)·t^power` (t = height from 0 at `minY` to 1 at `maxY`) into the `color` attribute (multiplies an existing one). Set `material.vertexColors = true`. | none | one multiply already in three's shader (`color_fragment`) | Inside/bottom of the crown and grass roots darker; tops brighter. Note: vertex color darkens **all** light (sun too), not just ambient. |
| `foliageMaterial(mat, opts)` | Shortcut: `backFaceNormalFix` + `translucency` + `wrapLighting(0.3)`. | as above | sum | |

`translucency` and `wrapLighting` share one wrapper around three's `RE_Direct_Physical` (inserted once even when both are used), so their order does not matter.

## How to apply

```js
import * as THREE from 'three';
import { foliageMaterial, backFaceNormalFix, translucency, wrapLighting, bendNormalsTowardCenter, bakeHeightAO } from './foliage-lighting.js';

// Tree crown made of leaf cards (one merged geometry per tree type, built once):
bendNormalsTowardCenter( leafGeo, crownCenter /* or null */, 0.7 );
bakeHeightAO( leafGeo, { minAO: 0.45 } );
const leafMat = new THREE.MeshStandardMaterial( { map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8, vertexColors: true } );
foliageMaterial( leafMat ); // 'front' back faces + translucency + wrap 0.3

// Grass: per-blade height AO, normals pointing mostly up, keep r186's flip so blade backs get transmission.
bendNormalsTowardCenter( bladeGeo, new THREE.Vector3( 0, -2, 0 ), 0.5 ); // center far below = "up-ish" normals
bakeHeightAO( bladeGeo, { minAO: 0.35, power: 0.7 } );
const grassMat = new THREE.MeshStandardMaterial( { map, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true, roughness: 0.9 } );
backFaceNormalFix( grassMat, { mode: 'front' } ); translucency( grassMat, { strength: 0.4 } ); wrapLighting( grassMat, { wrap: 0.5 } );

// Impostors (camera-facing pictures of trees): front side only, the normals usually come from a baked normal texture;
// use wrapLighting + translucency (view glow only matters at sunset) and skip backFaceNormalFix.
```

Which `mode`: use `'front'` whenever normals were bent (spherical normals), otherwise half the crown has normals pointing *into* the tree on back faces and goes dark. Use `'flip'` only for single, unbent leaves where the back really is the other side.

Recommended defaults for SmokinGames' sunny outdoor scenes (starting points, **needs local check**): spherical normals 0.6-0.8 for crowns, height AO `minAO` 0.4-0.5, `foliageMaterial` defaults, `roughness` 0.7-0.9 on leaves (lower roughness brings the blue sheen back).

Phone note: all patches add only arithmetic, no texture reads or extra passes. Translucency is per light, so with many point lights restrict it (or only use the sun). The geometry helpers cost nothing at run time. The extra program variants (one per distinct patch set) mean extra compile time at load; reuse the same option set across materials so they share one program.

## What to check in the engine (needs local check)

1. Look up from under a tree with the sky env map on: undersides should be dark green, not blue or white.
2. Sun behind a tree, camera facing it: edges and thin leaves should glow yellow-green; inside shadow they must not glow (the shadow is already applied, check it).
3. Orbit a tree: the crown should shade like one soft volume; no single cards popping bright when they turn.
4. Grass at grazing view angles: no white/blue sheet over the field.
5. Wind shader still bends (chaining works) and the GLSL compiles on WebGL2 desktop and one phone. The tests check the shader *text*, not that the GPU compiles it.
6. If the engine uses CSM or its own lights chunk, the anchors above must still be present (the patch throws otherwise).

## Tests

Install three only in a scratch folder, never in the repo:

```
mkdir -p /tmp/foliage && cd /tmp/foliage && npm pack three@0.186.1 && mkdir pkg && tar xzf three-0.186.1.tgz -C pkg
cd technology/foliage-lighting-code
THREE_DIR=/tmp/foliage/pkg/package node --import ./test/three-loader.mjs --test test/foliage-lighting.test.mjs
```

Result on 2026-10-10 (Node, three 0.186.1):

```
# tests 11
# suites 0
# pass 11
# fail 0
# canceled 0
# skipped 0
# todo 0
```

What the tests cover: every anchor exists exactly once in r186's `ShaderLib.physical` source; a missing anchor throws; each patch, run on a fake shader object built from the real `ShaderLib.physical` sources and uniforms, produces the expected lines in the right order and still contains every `#include` it hooks; wrap + translucency share one wrapper in either order; a pre-existing `onBeforeCompile` and its cache key are kept; cache keys differ between patch sets and match for identical ones; uniforms are shared objects; spherical normals stay unit length, are unchanged at amount 0, radial at 1, deterministic and finite in the "opposite normal" case; height AO stays in range, rises with height, multiplies an existing RGBA color and is deterministic.
