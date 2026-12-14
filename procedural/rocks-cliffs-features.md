# Rocks, cliffs and land features: methods, libraries and a plan for a "Rock and cliff maker"

Research notes, checked 10 Oct 2026. This goes deeper than section 2.4 of [models-without-ai.md](models-without-ai.md) (procedural/models-without-ai.md:37-40), which names the icosphere-plus-noise rock and erosion in one paragraph each, and builds on section 3 of [terrain-and-deformation.md](../technology/terrain-and-deformation.md) (technology/terrain-and-deformation.md:99-108), where the erosion sources Mei 2007, Jákó 2011 and SebLague Hydraulic-Erosion were already checked. The proposal in section 7 uses the same format as the tree maker in [tree-generation.md](tree-generation.md) (procedural/tree-generation.md:79-104).

Words used below, explained once:
- **Mesh**: a 3D shape made of corner points (vertices) joined into triangles. **Triangle count** is how heavy it is to draw.
- **Noise / fBm**: smooth random-looking numbers. fBm ("fractional Brownian motion") stacks the same noise at several sizes, big lumps plus small bumps.
- **Seed**: the number that starts the random choices. Same seed, same rock.
- **SDF** (signed distance field): a formula that says, for any point in space, how far it is from the surface (negative inside). Shapes can be added, cut and blended with simple maths. **Marching cubes** turns an SDF or voxel grid into a mesh.
- **Voronoi**: split space into cells, one around each random point. Cell edges look like cracks or broken faces.
- **Heightmap**: a grid of heights, one per point; good for land, but it cannot make an overhang (rock hanging over empty space).
- **LOD** (level of detail): lighter copies of a model shown when it is far away.
- **UV unwrapping**: flattening the mesh surface onto a 2D picture so a texture can be painted or baked onto it.
- **WASM** (WebAssembly): fast compiled code that runs in the browser.
- **License**: MIT and Apache-2.0 both allow use in a commercial game; MIT asks you to keep the copyright notice, Apache-2.0 also asks you to keep its NOTICE file and state changes.

## 1. Rocks and boulders

| Method | How it works | Example code (license) | Triangle count |
|---|---|---|---|
| **Noise-displaced icosphere** | Start with a ball made of even triangles (icosphere), push each point in or out by fBm noise. Squash it on one axis for flat stones | three.js `IcosahedronGeometry(radius, detail)` ([source](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/geometries/IcosahedronGeometry.js), MIT); noise from [simplex-noise](https://registry.npmjs.org/simplex-noise/latest) 4.0.3 (MIT) | Each of the 20 faces is cut into (detail+1)² triangles ([PolyhedronGeometry source, `subdivideFace`](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/geometries/PolyhedronGeometry.js)), so 20 × (detail+1)²: detail 7 = 1,280; detail 15 = 5,120; detail 31 = 20,480 (my arithmetic) |
| **Scraped sphere** (gl-rock) | Pick random disks in space and flatten every point under them onto the disk; then add a little noise. Gives the "round here, flat there" look of real rock, and disks (not whole planes) allow dents | [Erkaman/gl-rock](https://raw.githubusercontent.com/Erkaman/gl-rock/master/README.md) ([MIT](https://raw.githubusercontent.com/Erkaman/gl-rock/master/LICENSE)); the base sphere is 20 stacks × 20 slices ([example/rock.js:36](https://raw.githubusercontent.com/Erkaman/gl-rock/master/example/rock.js)) | No published count. Estimate: 20 × 20 × 2 = 800, minus about 40 squashed triangles at the poles, so about 760 |
| **Plane cuts (hard faces)** | Cut a convex lump with random planes and keep one side: gives sharp, freshly broken faces like quarried stone | three.js `ConvexObjectBreaker` with `cutByPlane` and `subdivideByImpact` ([source](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/misc/ConvexObjectBreaker.js), MIT). It needs a convex input with flat-shaded normals | Each cut adds one flat face (a few triangles) and removes the rest of that side, so counts stay low (hundreds) |
| **Voronoi fracture** | Scatter points inside a rock, make each Voronoi cell a piece. Use it to split one boulder into a pile of believable chunks or scree | `ConvexObjectBreaker.subdivideByImpact` above is the simple version (repeated plane cuts, not true Voronoi). True mesh booleans: [three-bvh-csg](https://registry.npmjs.org/three-bvh-csg/latest) 0.0.18 (MIT) or [manifold-3d](https://registry.npmjs.org/manifold-3d/latest) 3.5.4 (WASM, Apache-2.0), versions as of 10 Oct 2026; the latest are now 0.0.19 and 4.0.0 (manifold-3d 4.0.0 of 9 Dec 2026 is a new major version, so check its API before porting), licenses unchanged [checked 14 Dec 2026: https://registry.npmjs.org/three-bvh-csg/latest, https://registry.npmjs.org/manifold-3d/latest] | Per piece roughly the input triangles inside that cell plus the new cut faces |
| **SDF rock** | Write the rock as a formula: a squashed sphere, minus a few boxes (flat faces), plus fBm, plus Voronoi cracks; then mesh with marching cubes. Can make holes and arches the other methods cannot | three.js [MarchingCubes example](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/objects/MarchingCubes.js) (MIT, already cited at technology/terrain-and-deformation.md:34); [isosurface](https://registry.npmjs.org/isosurface/latest) 1.0.0 (MIT) has marching cubes and surface nets | No published count. Estimate for a rock filling a 32³ grid (radius about 14 cells): surface about 4π × 14² ≈ 2,460 cells, about 2 triangles each, so about 5,000 triangles. Too many and too uneven for a game asset until simplified (section 5) |

Best first pick: **noise-displaced icosphere at detail 15 (5,120 triangles), with 3 to 8 scrape disks from gl-rock's idea**, because it is short, fast, always a closed shape, and the same code makes pebbles, boulders and flat slabs. Add SDF later for arches.

## 2. Cliffs and overhangs

- **Heightmap cliffs**: steep slopes made by a terrace or "step" function on the height (round heights down to layers, then smooth a little). Cheap, but faces stretch the texture and nothing overhangs. three.js now ships a `TerrainGenerator` example that bakes a seeded mountain mesh with domain-warped noise and thermal erosion, and shades grass, rock and snow by height and slope ([docs](https://threejs.org/docs/pages/TerrainGenerator.html), MIT as part of three.js). A 128 × 128 grid is 2 × 127² = 32,258 triangles (my arithmetic).
- **Cliff-face mesh pieces (kit)**: build a tall strip of rock as its own mesh: a bent grid (for example 32 × 64 points, 2 × 31 × 63 = 3,906 triangles, my arithmetic) pushed outwards by noise, with stronger push in horizontal bands so it looks layered. Place a few pieces along a terrain edge and let them overlap into the ground to hide seams. This is how most games do cliffs; the Blender "Desert Cliff Generator" sells exactly such pieces, including an "overhang" type ([ArtStation](https://www.artstation.com/a/54500846), search copy only: the page refuses scripted downloads).
- **Overhangs, arches and caves**: need a 3D field (SDF or voxels) and marching cubes or surface nets, as already set out at technology/terrain-and-deformation.md:34-35. One browser example: [Bitheral/webgl-procedural-environment](https://github.com/Bitheral/webgl-procedural-environment), marching cubes in three.js (search copy only; license not checked). For a maker tool, the simple route is: SDF of a cliff slab, minus a sphere or capsule near the base for the overhang, then mesh it.

## 3. Erosion, deeper than the terrain note

The three sources already checked (technology/terrain-and-deformation.md:105-107) cover the ideas. Code you can actually read or reuse:

| Code | What | License | Fit |
|---|---|---|---|
| [SebLague/Hydraulic-Erosion](https://raw.githubusercontent.com/SebLague/Hydraulic-Erosion/master/README.md) | Raindrop particles carve a heightmap (Unity C#; its README shows 70k drops). Its two listed sources are Hans Beyer's thesis and the ranmantaru blog | [MIT](https://raw.githubusercontent.com/SebLague/Hydraulic-Erosion/master/LICENSE) | Port to a Web Worker (a background thread in the browser) on the CPU; about 100 lines |
| [LanLou123/Webgl-Erosion](https://raw.githubusercontent.com/LanLou123/Webgl-Erosion/master/README.md) | GPU grid erosion in WebGL (the Mei 2007 "pipe" model), with brushes to add water or height and permanent water sources | [MIT](https://raw.githubusercontent.com/LanLou123/Webgl-Erosion/master/LICENSE) | Best JavaScript reference for the GPU version, including rivers and lakes |
| [dandrino/terrain-erosion-3-ways](https://raw.githubusercontent.com/dandrino/terrain-erosion-3-ways/master/README.md) | Compares three ways: plain simulation, river networks, and a learned model (Python) | [MIT](https://raw.githubusercontent.com/dandrino/terrain-erosion-3-ways/master/LICENSE.txt) | Explains the trade-offs well; the river-network method is useful for section 4 |
| [weigert/SimpleHydrology](https://raw.githubusercontent.com/weigert/SimpleHydrology/master/README.md) | Particle erosion that also remembers where water flowed, so it forms streams and pools ([blog](https://nickmcd.me/2020/04/15/procedural-hydrology/)) | No license file found at the repo root on master or main: treat as all rights reserved, read only | Idea to copy, not code |
| three.js `TerrainGenerator` | Thermal erosion (slopes relax to a "talus" angle, the steepest angle loose rock rests at) | MIT | Smallest working thermal step in JavaScript |

**For single rocks** erosion is mostly faked: soften the noise on the top (rain), sharpen it at the base (wear), and darken cracks. A real simulation is only worth it for land and cliffs.

**GPU or CPU?** CPU in a Worker is simpler and identical on every device; 512 × 512 with about 100k drops takes seconds (technology/terrain-and-deformation.md:105). GPU (WebGL2 ping-pong textures, or WebGPU compute) is needed for live brushes or 2048-size maps.

## 4. Rivers, lakes and strata

- **River carving**: trace a path downhill from a source (follow the steepest drop, with a little noise), then lower the ground along it with a smooth cross-section shape, wider and deeper further down. The river-network approach in dandrino's write-up and the "flow memory" of SimpleHydrology both produce this from simulation; the trace-and-carve route is cheaper and easier to control.
- **Lakes**: after carving, fill every pit up to the height of its lowest rim ("depression filling"); the filled area is the lake and its flat water height. LanLou123's GPU version shows pools forming naturally.
- **Rock strata (layers)**: give every height a layer from a 1D list of bands (soft, hard, soft...), each with a color and a hardness. Hard bands erode less, which makes ledges and steps on cliffs; the same band lookup colors the rock. Add a gentle tilt and a little noise so bands are not perfectly flat. No ready-made JavaScript library was found for this; it is a few lines inside the erosion step.

## 5. Making them game-ready: LODs and textures

**LODs (lighter copies):**
- [meshoptimizer](https://registry.npmjs.org/meshoptimizer/latest) 1.3.0 (MIT, published 25 Sep 2026) has a WASM `MeshoptSimplifier.simplify(indices, positions, stride, targetIndexCount, targetError, flags)` ([JS README](https://raw.githubusercontent.com/zeux/meshoptimizer/master/js/README.md)). It needs welded vertices (no duplicate corners), may stop early rather than wreck the shape, and returns the error it reached. The `Prune` flag drops tiny loose bits, which helps with marching-cubes output.
- three.js `SimplifyModifier` is now itself built on meshoptimizer and uses normals and UVs in its error measure ([source, lines 12 and 59-89](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/modifiers/SimplifyModifier.js), MIT). Note `modify()` is now `await`ed (line 17).
- Suggested tiers for a 5,120-triangle boulder (estimate): lod0 5,120; lod1 about 1,280 (25%); lod2 about 320 (about 6%). Rocks have no thin parts, so they simplify very well. Skip a flat billboard picture for rocks under about 1.5 m; a 300-triangle lod2 is cheap enough.

**Textures:**
- **No UVs: triplanar mapping.** Project a rock texture from the three main directions and blend by surface angle. It needs no unwrap and never stretches, which suits displaced and SDF meshes. Cost: three texture reads instead of one. three.js has it built in for its newer node materials as `triplanarTexture` ([source, line 65](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/nodes/utils/TriplanarTextures.js), MIT).
- **Baked texture: unwrap with xatlas.** [xatlas](https://raw.githubusercontent.com/repalash/xatlas.js/master/README.md) is a small C++ library that makes unique UVs (an independent fork of the atlas tool used by The Witness), [MIT](https://raw.githubusercontent.com/jpcy/xatlas/master/LICENSE). Browser builds: [xatlasjs](https://registry.npmjs.org/xatlasjs/latest) 0.2.0 (WASM, MIT, can run in a Worker) and [xatlas-three](https://registry.npmjs.org/xatlas-three/latest) 0.2.1 (MIT) for three.js meshes. Then render the triplanar color, a cavity (crack-darkening) and moss-on-top mask into that image once, and ship one color plus one normal map per rock. Unwrap **lod0 first, then simplify with UVs kept**, so all tiers share one texture.
- **Moss, snow, wetness**: mix by "how much the surface points up" (normal's up part), as the TerrainGenerator material does for grass, rock and snow.

## 6. Published games and tools (for scale)

Procedural rock kits are a common art-tool product, not usually done live in games: the Blender cliff generator above, and the node tools listed at procedural/models-without-ai.md:51-56. That supports doing it as a **bake in the maker**, not at play time.

## 7. Minimum controls for a non-expert: "Rock and cliff maker"

Six sliders and a seed, everything else in a preset:

| Control | What the user sees | What it drives |
|---|---|---|
| Size | "Pebble ... Boulder ... Cliff" | overall scale; above "Boulder" switches from icosphere to cliff-strip mesh |
| Shape | "Round ... Flat slab ... Tall spire" | squash and stretch on each axis |
| Roughness | "Smooth ... Jagged" | fBm strength and number of noise layers |
| Broken faces | "None ... Many" | number of scrape disks or plane cuts (0 to 8) |
| Weathering | "Fresh ... Worn" | smoothing on top, crack darkening, thermal-erosion passes on cliffs |
| Layers and moss | "Plain ... Banded ... Mossy" | strata band strength and moss-on-top amount |
| Seed | number plus a "dice" button | the random start; same seed, same rock |

One dropdown for the rock type preset (granite, sandstone, basalt, limestone, river stone) sets colors, band spacing and default slider positions. An "Overhang" checkbox in a "More" panel switches cliffs to the SDF route.

**Output**: one GLB with nodes named `LOD0`, `LOD1`, `LOD2`, a color map and a normal map (or a triplanar material with no UVs), plus the recipe (preset, six values, seed) saved next to it so it can be rebuilt, exactly as in procedural/tree-generation.md:96-104.

**Effort**: low for rocks (icosphere, noise, scrapes, meshoptimizer, triplanar); medium for cliffs with strata; medium to high for overhangs and xatlas baking.

## 8. SmokinGames fit

Checked against the SmokinGames code at commit 481b2a2 (10 Oct 2026, engine v109).

1. **Rock recipe kind in Flora Forge: Partly.** The recipe step is still at public/flora-forge/flora-forge.js:168-179 and has no "kind" field at all: it sends height, tiers, leaf cutoff, tint and parts. The server keeps only those fields (src/services/FloraForgeService.js:337-367) and a part's role must be `leaf` or `bark` (src/services/FloraForgeService.js:364). A rock would work today as a model with no leaf parts, but a real "Rock" kind with the six sliders is new code on both sides.
2. **Several LOD tiers from one model: Confirmed. Distance picture skipped under 1.5 m: Confirmed.** The recipe takes up to 3 tiers, each with its own triangle count (50 to 60,000) and texture size (src/services/FloraForgeService.js:343-348). The distance picture is only checked for models 1.5 m or taller (src/services/FloraForgeService.js:527-528). The game side also builds tiers for placed models at load with meshoptimizer (public/lib/sg-scene-manager.js:1401-1405).
3. **Dependencies and three.js version: Partly.** meshoptimizer is a dependency (package.json:57, installed 1.2.0 at node_modules/meshoptimizer/package.json:3, one minor version behind the 1.3.0 named above; the served copy is public/lib/meshopt_simplifier.module.js). simplex-noise, three-bvh-csg and xatlas are **not** dependencies (only three-mesh-bvh is installed). three.js: package.json:43 asks for ^0.182.0 and node_modules/three/package.json:3 is 0.182.0, but the copy the engine actually serves is r184 (public/lib/three/build/three.core.js:6 and public/lib/vendor/three-fba800cdc621/build/three.core.js:6, both `REVISION = '184'`). Either is recent enough for the meshoptimizer-based SimplifyModifier, but the engine already calls MeshoptSimplifier directly, so it does not need it.
4. **Terrain manager takes a baked eroded heightmap and strata bands: Wrong.** public/lib/sg-terrain-manager.js:3-6 describes procedural multi-octave value noise; heights are computed in code into a Float32Array (public/lib/sg-terrain-manager.js:259-269, 324-341) and there is no input for a supplied height grid. Materials are one flat color per region (public/lib/sg-terrain-manager.js:281, 360). A baked heightmap and color bands would need a new config field and vertex colors or a texture.
5. **Triplanar materials: Wrong for the game.** The game draws with `WebGLRenderer` (public/lib/sg-scene-manager.js:91) and standard materials; `triplanarTexture` exists only in the node-material builds (public/lib/three/build/three.tsl.js, three.webgpu.js) that the engine does not use, and no sg- engine file mentions triplanar. Rocks need either a small custom shader patch or baked UV textures.

**What this means for us.** The cheapest item is the rock itself: an icosphere with noise and a few scrape disks needs only three.js, which is already served (r184), and its LOD tiers come free from the meshoptimizer step the Forge and the scene manager already run, with the under-1.5 m rule already skipping the distance picture. Next cheapest is a "Rock" recipe kind in Flora Forge, a modest change since tiers and checks are reused. Noise needs either a small copied simplex function or adding simplex-noise. More costly: triplanar shading (a shader patch, since the game is not on node materials), strata colors and baked eroded heightmaps (the terrain has no input for them), and anything needing booleans or xatlas (new dependencies). Overhangs with SDF and marching cubes stay last.
