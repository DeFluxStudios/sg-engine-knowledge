# mmobuilder model-making tools today

> **Out of date (13 Dec 2026):** the SmokinGames side of this comparison is at commit d076410; SmokinGames has since gained photo intake, a cut-out and mask helpers, and its Forge files were renamed in engine v203. See [engine-today.md](../technology/animated-objects/engine-today.md) and [forges-today.md](../forges/forges-today.md).

Checked 10 Oct 2026 by reading the code. mmobuilder has no git, so its line numbers are as of 10 Oct 2026. SmokinGames references are at commit d076410. `node_modules/` and `depreciated/` were skipped. Nothing was started for this check: "runs" below means what the code shows, not a live test. mmobuilder also keeps a second copy of these files under `mmobuilder/mmobuilder/public/js/`, plus a `tissue-forge-manager.backup.js`. They were not compared.

## Summary

| Tool | Makes | Runs? | Better in SmokinGames? |
|---|---|---|---|
| Asset Creator: shapes | box, sphere | yes | yes (Studio placement, library) |
| Asset Creator: voxel painting | 1 m cubes, 11 materials | yes | no voxel editor in SmokinGames, but nothing needs one |
| Asset Creator: generators | rock, chest, mob, skyscraper, house, dungeon, castle, planet | yes, random every click | yes for buildings (library models); planet has no counterpart |
| Asset Creator: material presets | 13 painted canvas textures plus metal, glass, neon | yes | yes (PBR library, KTX2) |
| Old Forge: clay, draw shape, stamp, sculpt brushes, slice | blob creatures | yes | yes, SmokinGames Forge is the same code grown to about twice the size |
| Text-to-3D (Hunyuan bridge) | nothing | no, it is an empty shell | n/a, SmokinGames has none |
| Image or sketch to model | none exists | - | - |

## 1. Asset Creator (public/js/asset-creator.js, 2853 lines; page public/asset-creator.html)

Three modes: `voxel`, `pro`, `explore` (asset-creator.js:15).

### Shapes
- `addPrimitive(type)` asset-creator.js:1901-1915. Only `box` (1x1x1) and `sphere` (radius 0.5, 32x32 segments). The material comes from the `pro-material` dropdown. Placed at y=5, then moved with the transform gizmo (move/rotate/scale, `setTransformMode` :1077).
- Quality: plain three.js primitives. No size fields, no cylinder, cone or torus, no merging.

### Extrude
- There is no extrude tool for the user. ExtrudeGeometry shows up only inside `generateDetailedHouse` (:1232-1234), where a random L-shaped floor plan is extruded 3 m high with no bevel.

### Voxel
- Wrapper over `window.UnifiedVoxelManager` (:40-52, created :510-513). Click to place, erase mode removes (:948-980). Ghost cube preview (:646). Explore mode also lets you mine and place in first person (:602-625, :912-930). Cannon physics boxes for the voxels (:1772-1791).
- Materials: grass, dirt, stone, wood, leaves, sand, water, gold, coal, brick, bedrock (:37).
- `generateWorldPipeline` (:1086) builds a seeded voxel terrain with trees and structures (:1157-1180).
- Quality: one mesh per cube, Minecraft-style. Fine as a toy. It does not scale.

### Material presets
- `generateTexture(type)` :252-310 paints 64x64 canvas textures from random noise: grass, dirt, stone, bedrock, wood, leaves, sand, water, gold, coal, brick, concrete, marble.
- `getMaterial(type)` :314 adds special settings: water (see-through 0.7), metal (metalness 0.9), glass (opacity 0.4), neon (glowing magenta) (:317-320).
- Quality: low. Random pixel noise, no normal or roughness maps.
- Lighting presets go through `environmentManager.applyPreset` (:2112). This is scene lighting, not model making.

### Generators (one click, random each time, no controls)
- `generateVoxelRock` :1201 (sphere of stone cubes with some gold), `generateVoxelChest` :1207 (3x2x3 wood with a gold latch), `generateVoxelMob` :1212 (blocky figure).
- `generateModernSkyscraper` :1219 (glass box, pillars, floor slabs), `generateDetailedHouse` :1229 (extruded L plan, two four-sided cone roofs), `generateDungeonRoom` :1239 (floor, pillars, torches with point lights), `generateCastle` :1255 (4 towers, walls, gate arch, keep).
- `generatePlanet` :1265 calls `window.PlanetGenerator` (public/js/planet-generator.js), radius 5, detail 20.
- UI pack generator `generateUIPack` :1546 / `generateUIPackFromForm` :2612 makes HUD widget packs, not 3D models.
- All are exported on `window` at :2824-2841.
- Quality: placeholder level, about what you would block out by hand. You cannot change size, style or seed (except the world seed).

## 2. Old Forge (public/js/tissue-forge-manager.js, 5559 lines)

Stages: sculpt, skeleton, skin, animate (:13, :3355).

### Sculpt stage (making the shape)
Buttons at :3909-3936: Clay Ball, Draw Shape, Stamp Face, Pull, Push, Inflate, Smooth, Grab, Slice, Select/Camera.
- Clay: `addClayBall` :2444. A subdivided sphere (level 5, about 10k vertices) in tan clay, pushed slightly into whatever surface you clicked. Balls stay separate meshes until `bakeStagedBodies` :2620 / `groupStagedBodies` :2715.
- Draw Shape (the "extruder" or "print"): `startSilhouette`..`endSilhouette` :411-480, then `generateFromSilhouette` :2535. You draw a 2D outline on screen, it is placed at the depth of the first clay hit and extruded 1.0 deep with a 0.2 bevel in 6 steps (ExtrudeGeometry, about :2567-2579). The result is a flat slab with rounded edges. It is not a true 3D shape.
- Stamp Face: `stampFace` :2476 / `createFaceBody` :2493.
- Brushes: `applyBrush` :3292. Pull and push along the hit normal, inflate along the vertex direction, with a squared falloff. Smooth is a placeholder: the code says "in a real implementation we would look up neighbors" and only pulls vertices toward the hit point (:3328-3337). Grab `applyGrab` :3244. Brush size and strength :4299-4301.
- Slice: `sliceMesh` :3133 cuts a mesh by a plane into two parts (:3203).
- Quality: works for blobby creatures. The brushes move vertices without rebuilding the mesh, so stretched triangles come out fast. There is no real smoothing, no symmetry seen in this pass, and no remeshing.

### After sculpting (for context)
Automatic rigs: goo rig :622, humanoid :786, smart humanoid from convex hull and limb detection :1121, rigs that guess the body plan :2200-2366. `autoWeight` :4448. Procedural animation :4692-4910. `exportGLB` :3635. Publish to the sculpting library and marketplace :5312-5534.

### SmokinGames version
public/forge/tissue-forge-manager.js (10987 lines at d076410) is the same tool grown further. It has the same functions: `addClayBall` :5787, `generateFromSilhouette` (called :572), `applyBrush` :7943, async `exportGLB` :8958, brush list :54, plain button words :2827, :2877. It also has forge-rig.js, forge-history.js (undo) and forge-ui.js beside it. SmokinGames is the better version. Nothing in the mmobuilder copy needs to come back.

## 3. Text-to-3D server (server/hunyuan_bridge.py, 80 lines)

- A Flask app on port 4256 with `POST /generate` taking `{prompt, seed}` and returning a GLB (:39-66).
- It does not work. `load_model()` is commented out at start-up (:74), so `pipeline` stays None and every request gets a 500 "Model not loaded" (:41-42). The load code itself uses a made-up `custom_pipeline="hunyuan3d-2"` that the file calls "hypothetical" (:24-31). The inference lines are commented out (:50-59), so even with a model loaded it would only send back a leftover `output.glb` if one happened to exist.
- Caller: public/js/character-generator-2.js:280-311 (button "Generate High-Fidelity Model", public/character-generator.html:162-168). The prompt is fixed: "sci-fi futuristic suit", muscular or lean. It is sent to `http://<host>:4256/generate`. When the bridge is not there, it says "Ensure hunyuan_bridge.py is running".
- SmokinGames: no text-to-3D or image-to-3D server exists (grep of public/lib, public/forge, tools at d076410 found none). Photo intake and a cut-out have since been added on the engine side, without any AI model; see [engine-today.md](../technology/animated-objects/engine-today.md). Nothing worth porting. The only thing to keep is the idea: a local GPU service on its own port, called from the browser.

## 4. Image or sketch to model

None. No code in mmobuilder turns a photo or drawing into a 3D model. The nearest thing is the old Forge's Draw Shape, which turns a mouse outline into a flat bevelled slab (see section 2).
