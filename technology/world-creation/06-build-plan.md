# Ranked build plan for world creation

Ranked by what a first-time person building a level misses most, then by how much the step unlocks later steps. Every step is procedural, our own code, a Studio control with a default, drag-or-type numbers with no max. "Test" names a check that must be shown failing once before the fix (per the owner's proven-tests rule). Timings are [I] estimates.

Shared groundwork for all steps: each region keeps a **recipe** (ordered steps plus seeds), a **hand-edit layer** (height and paint changes on top) and a **baked result** (the Float32 heights the world package already writes, `sg-world-bake.js:1-20`). Re-running the recipe never wipes hand edits.

## 1. Paint ground textures with a brush
- **User sees:** a Paint tab on a region; pick a ground (grass, dirt, rock, sand, snow) from pictures, paint with the yellow ring cursor from the smart brush work (`technology/smart-brushes/`).
- **Control and default:** Size 4 m, Softness 0.5, Strength 1; up to 8 grounds per region (2 splat textures), blending the top 4 per pixel; triplanar only on steep ground.
- **Matches:** Unity and Unreal paint layers, Terrain3D.
- **Test:** paint a 2 m spot of rock at a known point, save, reload, read the splat weight there: rock above 0.9. Fails today (no `splat` in TM).

## 2. Ground rules by height, slope, facing and noise
- **User sees:** a Ground rules list per region: "When slope above 35 degrees, use Rock". Default set: grass on flat, rock on steep, sand near water, snow up high. Painting (step 1) overrides rules.
- **Control and default:** When/If/Do rows, open-ended (no fixed list of cases).
- **Matches:** World Machine and Gaea selectors, Unreal material layers.
- **Test:** a cone region; weight at the steep side is rock, at the flat top grass. Fails today (one texture plus a fixed steep blend, TM:2491-2497).

## 3. Sculpt brushes and stamps
- **User sees:** Raise, Lower, Smooth, Flatten, Ramp and Stamp buttons with the ring cursor; Stamp places a saved height shape (hill, crater, mesa) that can be moved afterward.
- **Control and default:** Size 6 m, Strength 0.3, Flatten height picked by clicking; stamps are recipe steps, brush strokes go to the hand-edit layer; undo per stroke.
- **Matches:** Unity Paint Terrain, Unreal Sculpt, Roblox, Gaia stamps.
- **Test:** Raise once at the region center: `sgTerrainHeightAt` there grows, the height 20 m away does not; CANNON collider agrees within 1 cm. Fails today (no sculpt code).

## 4. Erosion step
- **User sees:** an Erosion step in the recipe with a before and after toggle.
- **Control and default:** Type Droplets (also Slump; Water flow on the GPU later), Drops 100k, Strength 1 (gentle, after Houdini's too-strong default), Seed; runs in a worker with a progress bar.
- **Matches:** Gaea, World Machine, Houdini.
- **Test:** same seed twice gives identical heights (hash); a cone gains gullies (measured slope variance up) and loses less than 5 percent of its volume. Fails today (no erosion).

## 5. Roads that follow and shape the ground
- **User sees:** click points; the road curves between them, hugs the ground, flattens it, and blends its edges; Route over land button finds a path that avoids steep ground.
- **Control and default:** Width 4 m, Avoid steep 1, Flatten under road on, Edge blend 2 m, Surface picture; a Sidewalk option from the same curve (our own idea; changed 2 Nov because the Unity Splines manual, once opened, shows no sidewalk example).
- **Matches:** Unreal Landscape Splines, Unity Spline Extrude Road.
- **Test:** a road across a 3 m bump: every road vertex within 5 cm of the ground under it, and the ground under the middle within 0.2 m of flat across. Fails today (height sampled only at segment ends, TM:5702-5778).

## 6. Rivers and lakes that run downhill
- **User sees:** Rivers: Auto (from where rain collects) and a Draw river tool; dips fill to lakes automatically; water surface flows downhill.
- **Control and default:** Rivers Auto off, River threshold 2,000 cells, Width scale 1, Depth 1.5 m, Bank softness 3 m; a "Keep this area dry" shape (Unreal Island idea) shown on the map, never a hidden rule.
- **Matches:** Unreal Water, Génevaux 2013, flow accumulation.
- **Test:** on a valley, the drawn river's bed height never rises along its flow, and `sgWaterSurfaceAt` returns water at the river middle. Fails today (no river path; `_carveWaterBeds` only digs polygons).

## 7. Scatter rules with slope, facing, noise and And/Or
- **User sees:** each scatter row gets When rules (slope, height, facing, noise patches, near water, keep away from kind) and a Paint density brush.
- **Control and default:** rules start empty, matching today's look; big items placed before small ones (Houdini levels).
- **Matches:** Unreal PCG Biome, Houdini Heightfield Scatter.
- **Test:** rule "no trees above 30 degrees" on a cone: zero placedProps on cells above 30 degrees; the `biome-baseline.json` layoutHash unchanged when no rules are set. Fails today (only minY/maxY per row).

## 8. One-click Generate with climate sliders
- **User sees:** Generate world: tick biomes, set World size, Blend, Seed; or move Warmth, Wetness, Inland, Flatness and the biomes follow (Minecraft idea). Result is ordinary regions the user can then edit.
- **Control and default:** all biomes ticked except volcanic; size 512 m; Blend 0.5; random seed shown.
- **Matches:** Roblox Generate, Minecraft multi-noise.
- **Test:** the same seed gives the same region layout hash twice; a different seed changes it. Fails today (regions only by hand drawing).

## 9. Terrain chunks and detail levels
- **User sees:** nothing new except bigger worlds staying smooth; a Detail distance setting.
- **Control and default:** chunk 64 m, CDLOD-style blend, skirts on; height texture read in the vertex shader.
- **Matches:** Unreal World Partition, CDLOD, Terrain3D.
- **Test:** a 2 x 2 km world draws under 500k triangles at the center and shows no crack between chunks (edge heights match exactly). Fails today (one mesh per region).

## 10. Level layout from pieces
- **User sees:** a Pieces grid: paint pieces from a kit (Godot GridMap idea), and Fill from examples (wave function collapse) for towns and dungeons; free placement still allowed.
- **Control and default:** cell 4 m, Rotate, Floor up and down; edge rules made by painting example grids, never typed.
- **Matches:** Godot GridMap, Townscaper, Bad North.
- **Test:** fill a 10 x 10 grid from an example: every pair of neighbors is a pair seen in the example. Fails today (no piece grid).

## 11. Overhangs and caves (later)
Marching cubes is World Creator plan Step 3. Keep it after steps 1-9 so heightfield regions stay the default.

## 12. Variant layers (later)
Seasons or before/after versions of one level (Unreal Data Layers): a layer toggle on props and ground rules.

License checks done 2 Nov: every code source in `04-methods.md` now has its exact license; terrainHydrology has none, so Step 6 uses the Génevaux paper only. Legal check: the 3D simplex patent expiry, before any step ships simplex noise. Google Patents lists it as expired (anticipated 8 Jan 2022), which it labels an assumption, not a legal conclusion [checked 13 Dec 2026: https://patents.google.com/patent/US6867776]. The World Creator Step 10 gravity blocker is cleared (`sgGravityAt`, `sg-scene-manager.js:2493`, committed and in v151).
