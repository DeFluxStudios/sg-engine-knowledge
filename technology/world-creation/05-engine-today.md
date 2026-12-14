# What smokingames has today (read 2 Nov 2026)

Read from the code on branch `revert/server-authority-arc` at e0b704b. No tests were run. Paths are in the smokingames workspace; `TM` means `public/lib/sg-terrain-manager.js` (7,462 lines).

## Terrain
- **Old single heightmap:** `_buildHeightmap` TM:6112-6176. One PlaneGeometry shaped by value-noise fBm (width, depth, maxHeight, roughness, seed, octaves), detail clamped to 2..128 segments (TM:6118), CANNON.Heightfield physics (TM:6153-6168), one flat color or one texture.
- **Biome regions (main system):** `_buildBiomeRegion` TM:5403. A rectangle or freehand polygon (polygon uses its bounding box), one heightfield per region, segments clamped 8..192 (TM:5435). Heights from world-space fBm (TM:5455-5463) so neighbors meet without seams; the mountain biome only gets sharper peaks by `pow(n, 1.4)` (TM:5465); edges fade to 0; per-region scale and height (TM:5410-5411); heights read from a world package when one exists (TM:5444-5448).
- **Noise:** only `_valueNoise` and `_fBm` (TM:386-417). No simplex, ridged, warp or erosion on the ground. Simplex, fbm and ridge exist only in GLSL for planets (`public/lib/sg-planet.js:33-79`).
- **Presets:** 17 biomes (TM:1146-1515); custom biomes override only what they change (`_resolveBiome` TM:1125-1142, `_registerCustomBiomes` TM:5865).
- **Ground look:** one texture per region, plus height vertex color (snowAbove / lavaBelow), a steep texture from 35 degrees with a 10-degree blend (`_steepSettings` TM:2491-2497), a contact map where rocks meet the ground (TM:2499-2510, `_buildContactMap` TM:4354), ground patches and wetness (TM:2511-2722).
- **Collision:** CANNON heightfields per region (`_initPhysics` TM:5782); `sgTerrainHeightAt` / `sgTerrainHeightAtOrNull` (TM:6880, TM:6890), ice layer (TM:6869-6876).
- **Not there:** sculpt brushes and stamps (grep finds nothing), erosion, terraces or cliff geometry, overhangs (marching cubes is only Step 3 of the World Creator plan), chunked or streamed terrain ("Do not build zone streaming yet", `docs/design/2026-09-24-world-scale-and-persistence.md:11-17`), terrain detail levels. Texture painting is "design, nothing built" (`docs/design/2026-10-05-terrain-painting.md`); grep for `splat` and `region.paint` in TM gives 0 matches.

## Biomes and scatter (the strongest part)
- `_scatterProps` TM:4782: seeded random (`_seededRng` TM:439), density per square meter with a `minCount` floor (TM:4808-4813), a region's `props` replaces the preset table (TM:4793-4796), minY/maxY and scale ranges (e.g. TM:1154), saved as `region.placedProps`, kinds whose model failed are skipped and not saved (TM:4815-4830).
- `_scatterRocks` TM:4533 uses our scatter helpers copied in at TM:447-755: `poissonDisc` (TM:655), `clumpKeep` (TM:696), `crowded` (TM:705), `sitRotation` (TM:728), `sinkOffset` (TM:739). Source: `procedural/scatter-code/` in this repo.
- Instancing and foliage chunks (TM:3451-3500), near and far tree tiers with hysteresis (TM:3121-3300), rock tiers (TM:4287); draw distance, shadow distance and alpha are settings (TM:3304-3383); ground snap off, upright, tilt (TM:5106-5135); delete or move one prop (`sg:deleteProp`, `sg:moveProp`, TM:29-30); farmables (TM:7174-7376); Flora kinds from a manifest with credits (TM:2840-2870).
- Measured: `tools/biome-baseline.json`, 120 x 120 m forest at seed 4242: 16 meshes, 2,288 placedProps, 11,448 pine instances at 150 triangles.
- **Not there:** slope, facing or noise-mask rules per row (rocks have their own extras); no And/Or When rules; no density painting; no scatter onto meshes other than the region heightfield.

## Roads
`_buildRoadMesh` TM:5702-5778, sent by `sg:generateRoad` (`src/views/developer/studio.html:26742`). A polyline, width 4 m default, three flat colors (dirt, stone, grass), one quad per segment with height sampled only at segment ends plus 0.05 m; `eraseProps` on by default, optional `limitToTerrain`.
**Not there:** curves, subdividing along the ground (long segments float over dips or sink into bumps), flattening the ground, texture or UVs, edge blend, crossings, bridges, networks.

## Rivers and water
`public/lib/sg-water-manager.js`: three looks (:1-20); ocean or polygon/rectangle bodies (:267-290, :541, :581); level, `flowSpeed` (:623-626), `keepLandDry` (:343). In TM: `_carveWaterBeds` (TM:838-870) only digs, never raises (TM:865); ocean and bed patches under unpainted land (`_buildOceanPatch` TM:928, `_buildBedPatches` TM:977); shore fade by distance from land (TM:906-925); `sgWaterSurfaceAt` TM:7127.
**Not there:** rivers as a path, downhill path finding, surface flow direction, waterfalls. The World Creator plan's Step 5 covers downhill rivers on planets only.

## Level layout, edge and packaging
- World boundary polygon `sc.boundary` (studio.html:9179); player clamp `sgClampToBoundary` TM:6945-6972; editor line TM:6976; fence or strip in play `_buildEdgeLook` TM:7006-7085; `sgWorldBoundary`, `sgRegionAt` TM:6813; horizon regions TM:6903.
- Primitive blocks (floor, box, ramp, cylinder, sphere, wedge): `_buildBlock` TM:6031.
- Drawing regions: `sg:startBiomeDraw` (studio.html:24807), `sg:generateBiome` (studio.html:25630), ghost preview (TM:5316).
- World package: `public/lib/sg-world-bake.js:1-20` writes heights as raw Float32 files, props, collision and entities as JSON, and a checksummed manifest with buildId; the server refuses a mismatched package. `sgExportZone` TM:6302; test `tools/world-bake-test.js`.
- Measured scale (world-scale doc :41-66): 128 zones, 7,680 NPCs, 2.83 ms per tick with one player, 165.7 ms start, 31 MB.
- FoxCraft 2.0 levels are script-built (`foxcraft2-world1-build.js` through `foxcraft2-worlds67-click-build.js`).
- **Not there:** layout rules, rooms or graphs; prefab or stamp kits; general splines; a Level Creator page; zones all load at once.

## Planets and the World Creator
`sg-planet.js` holds GLSL noise, the v2 biome shader, atmosphere and the baker; tests `planet-test.js`, `studio-planet-place-test.js`. None of the plan's Steps 1-12 is built. The plan says Gravity Field was uncommitted (plan :24), but it is now committed: `window.sgGravityAt` is at `public/lib/sg-scene-manager.js:2493` and ships in the v151 snapshot (`public/lib/releases/v151/sg-scene-manager.js`), so the plan's Step 10 blocker is gone.

## Side by side

| Feature | Unreal | Unity | Godot (Terrain3D) | Roblox | Generators | Ours |
|---|---|---|---|---|---|---|
| One-click generate with biomes and seed | PCG graph | Add-ons | No | Yes | Graph | Yes (draw region, pick biome) |
| Hand sculpt brushes | Yes | Yes | Yes | Yes | Yes | No |
| Stamps | Yes | Terrain Tools | No [K] | No [K] | Yes | No |
| Erosion | Brush | Terrain Tools | No [K] | No | Best in class | No |
| Texture painting | Layers | Layers | 32 textures | Materials | Masks | No (one texture plus slope and height) |
| Rule layers by height and slope | Material | No | No [K] | No | Selectors | Slope and height only |
| Road that shapes the ground | Splines | Splines plus skirt | No [K] | No | No | Flat quads, no shaping |
| River that shapes the ground | Water plugin | No | No | No | Flow maps | Water beds dig only |
| Scatter by rules | PCG Biome | Details, add-ons | Painted | No | Scatter nodes | Strong: Poisson, clumps, height |
| Overhangs and caves | No | No | Holes | Voxel, yes | No | No (planned marching cubes) |
| Streaming and detail levels | World Partition | Neighbor tiles | Yes | Yes | n/a | No streaming; scenery rings past the edge only (`sg-horizon-land.js`, v104, see [land to the horizon](../horizon-land-plan.md)) |
| Pieces on a grid | No [K] | No | GridMap | No | n/a | Blocks only |
| Recipe kept in the engine | PCG yes | Add-ons | No | Seed | No (export) | Seed per region, world package |

Ranked gaps: 1 texture painting, 2 sculpt brushes and stamps, 3 erosion, 4 roads that shape the ground, 5 downhill rivers, 6 scatter rules for slope, facing and noise with And/Or, 7 terrain chunks and detail levels, 8 overhangs, 9 level layout from pieces.

No GPL items are in this area. One license still to check: the mesh simplifier, before World Creator Step 8.
