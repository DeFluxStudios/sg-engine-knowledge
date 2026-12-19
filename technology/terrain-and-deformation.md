# Terrain and deformation: digging, burrowing, and land to the horizon

Written 8 Oct 2026. This covers the current techniques for ground you can dig into, and for land that reaches the horizon. For each one: what it gives a game maker, where to read more, and whether it works in a browser with three.js (WebGL2 now, WebGPU next).

## Where SmokinGames is today

| Fact | Where |
|---|---|
| Terrain is a heightmap made from layered noise, and physics uses `CANNON.Heightfield` | `public/lib/sg-terrain-manager.js:3-6` |
| Heightmap config comes from `sgGameConfig.scenes[].heightmapTerrain` and is rebuilt with the `sg:updateHeightmap` event | `public/lib/sg-terrain-manager.js:10-18` |
| Every land or sea-bed mesh inside the world is one flat `PlaneGeometry` grid at one fixed detail. **Since v104**, past the world edge, three rings of scenery land (coarser further out) carry on to a Distance setting; they are not walkable and the server never sees them | `public/lib/sg-terrain-manager.js:256`, `:321`; `public/lib/sg-horizon-land.js:1-23` |
| Water bodies cut into the biome heightfields; the ocean floor is its own patch, about 4 m a cell, capped at 192 cells | `public/lib/sg-terrain-manager.js:117`, `:243-252` |
| Placed scenery switches to a cheap version past 45 m, with a 6 m gap so it does not flicker; since v104 trees past the Tree detail distance draw as 16-view pictures | `public/lib/sg-terrain-manager.js:1462-1527` (switch at `:1470-1471`), `:854-952` |

**What follows from that:**
- A heightmap stores one height per (x, z) spot, so it **cannot** make caves, tunnels or overhangs. Burrowing needs a different way of storing the ground.
- One fixed-detail grid also means the playable land cannot get cheaper with distance. The v104 horizon rings cover the view past the edge, but inside the world nearby ground and far ground still cost the same per square meter.

## Terms used below (one sentence each)

- **Voxel:** a 3D pixel, meaning a small cube of space that is either ground or air, or holds a material.
- **SDF (signed distance field):** each point stores how far it is from the surface, below zero inside the ground and above zero in the air. Digging becomes "subtract a sphere".
- **Meshing:** turning voxels or an SDF into triangles the graphics card can draw.
- **LOD (level of detail):** drawing fewer triangles for things further away.
- **Compute shader:** a program on the graphics card that does general work rather than drawing. WebGPU has them. WebGL2 does not.
- **Chunk:** a fixed block of the world, for example 32 x 32 x 32 voxels, that gets rebuilt on its own when something in it changes.

---

## 1. Ways to store ground you can dig into

| Technique | What it gives | Reference | Browser feasibility |
|---|---|---|---|
| **Marching cubes** | Smooth surface from voxels or an SDF. Simple, and the standard starting point | Lorensen & Cline 1987; three.js ships an example: [MarchingCubes](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/objects/MarchingCubes.js) | **Easy.** It runs in a Web Worker on the CPU for 32-cubed chunks; a chunk rebuild after one dig takes a few milliseconds |
| **Surface nets / dual contouring** | Fewer, better-shaped triangles than marching cubes. Dual contouring also keeps sharp edges such as cut stone | [Ju et al., Dual Contouring of Hermite Data (2002)](https://www.cs.rice.edu/~jwarren/papers/dualcontour.pdf); [0fps: Smooth voxel terrain](https://0fps.net/2012/07/12/smooth-voxel-terrain-part-2/) | **Easy (surface nets), medium (dual contouring).** Surface nets is the best first pick for JavaScript |
| **Transvoxel** | Fills the cracks where a detailed chunk meets a coarser one, so voxel terrain can have LOD with no gaps | [transvoxel.org (Eric Lengyel, 2009)](https://transvoxel.org/) | **Medium.** It is lookup tables plus marching cubes; the tables are free to reuse under the MIT license, a short license that only asks you to keep the copyright notice ([Transvoxel tables](https://github.com/EricLengyel/Transvoxel)) |
| **Godot Voxel Tools** (open source) | A complete working example: blocky and smooth terrain, transvoxel LOD, runtime digging, streaming, saving | [Zylann/godot_voxel](https://github.com/Zylann/godot_voxel) | Not browser code, but the best design to copy for chunks, edits and saving |
| **Blocky voxels with greedy meshing** | Minecraft-style cubes; greedy meshing merges flat faces into big quads | [0fps: Meshing in a Minecraft game](https://0fps.net/2012/06/30/meshing-in-a-minecraft-game/) | **Easy.** Many three.js projects already do this |
| **Heightmap plus "holes" and cave pieces** | Keep the heightmap, cut holes in it, and drop hand-made cave meshes in. This is what Unity and Unreal landscapes do | [Unreal Landscape Holes](https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-hole-materials-in-unreal-engine) (page text loads only in a browser; search copy only) | **Easy** for SmokinGames: a hole mask on the existing grid. It gives entrances, not free digging |

### Games and demos that show it working

- **Teardown:** the whole world is small voxels that are ray-traced and fully breakable ([developer blog, Voxagon](https://blog.voxagon.se/); "ray-traced" from a search copy only).
- **Enshrouded:** a voxel world where players dig and build at large scale ([enshrouded.com](https://enshrouded.com/)).
- **Astroneer:** a smooth deformable planet surface built with a terrain-shaping tool ([astroneer.space](https://astroneer.space/)).
- **A Game About Digging a Hole (2025, Unreal Engine 5):** began with voxel terrain, then **switched to a simpler Motherload-style system** ([Wikipedia](https://en.wikipedia.org/wiki/A_Game_About_Digging_a_Hole)). The lesson is that the simplest thing that feels right often wins.
- **Digger for Unity (v8.1, 29 March 2026):** sells cave and overhang digging as an add-on, which shows Unity has no built-in version. The basic [Digger](https://assetstore.unity.com/packages/tools/terrain/digger-terrain-caves-overhangs-135178) works in the editor only; digging while the game runs needs [Digger PRO](https://assetstore.unity.com/packages/tools/terrain/digger-pro-149753).
- **Browser / WebGPU:**
  - [JamesKevinJones/webgpu-voxel-engine](https://github.com/JamesKevinJones/webgpu-voxel-engine/pull/1): chunks with terrain generation and greedy meshing done in compute shaders, plus indirect drawing, which means the graphics card decides how much to draw.
  - [sbobyn/three-avbd](https://github.com/sbobyn/three-avbd): a SIGGRAPH 2025 physics solver in three.js with WebGPU, published as an npm package. A separate demo built with it, Voxel City, is a Teardown-style breakable city of 94,000 voxel bodies. **Research demo.**
  - [Spiri0/Threejs-WebGPU-Voxelizer](https://github.com/Spiri0/Threejs-WebGPU-Voxelizer): turns any mesh into voxels on the graphics card, which helps with "dig through a placed model".

### What burrowing would take for SmokinGames

1. **Keep the heightmap as the surface, and add an "underground layer" only where a game turns digging on.** This is a sparse SDF, meaning only the chunks that have been edited take memory.
   - Above ground nothing changes, so published games pinned to older releases are unaffected.
2. **Meshing:** surface nets in a Web Worker for WebGL2. A compute-shader path comes later when SmokinGames moves to `WebGPURenderer`.
3. **Edits are a list of operations** ("subtract sphere r=1.5 at x,y,z, material dirt"), not voxel arrays.
   - The list is small to save, easy to send over multiplayer, and can be replayed.
   - The game server (`packages/game-server`) applies the same list, so it stays the authority on where the ground is. That matches the shared-rules pattern the engine already uses for stats.
4. **Physics:** `CANNON.Heightfield` cannot have holes. Edited chunks would need `CANNON.Trimesh` (a collision shape made of triangles) rebuilt per chunk, or a simple SDF test of "is this point solid" for the player capsule.
5. **Pathfinding:** server navigation would need to rebuild the walkable areas of edited chunks only.
6. **Studio:** a "Diggable ground" option per scene (off by default for existing games), a dig/fill brush, a material for each layer, and a cave-entrance stamp.

**Rough size:** about 3-5 weeks for a single-player version on the CPU. Multiplayer, saving and server checking each add another stretch of work.

---

## 2. Large terrain out to the horizon

> The fuller notes on CDLOD, clipmaps, three.js ports, licenses and triangle budgets are in [world-creation/04-methods.md §8](world-creation/04-methods.md#8-big-terrain-in-the-browser) (added 13 Dec 2026). This table keeps one line per method.

| Technique | What it gives | Reference | Browser feasibility |
|---|---|---|---|
| **Geometry clipmaps** | Rings of grids around the camera; each ring is twice as coarse as the one inside it. A fixed number of triangles shows any amount of land | [Losasso & Hoppe 2004](https://hhoppe.com/geomclipmap.pdf); [GPU Gems 2 ch. 2](https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-2-terrain-rendering-using-gpu-based-geometry) | **Easy-medium.** It needs only a vertex shader that reads a height texture, so it works on WebGL2 today. **Best fit for SmokinGames** |
| **CDLOD (quadtree)** | Splits the land into a tree of squares and picks detail by distance, blending smoothly so nothing pops | Strugar 2010; paper, code and three.js ports linked in [04-methods §8](world-creation/04-methods.md#8-big-terrain-in-the-browser) | **Easy-medium.** Works on WebGL2 with instanced patches |
| **Chunked LOD with skirts** | Pre-built tiles at several detail levels, with a short downward "skirt" that hides cracks | [Ulrich, Rendering Massive Terrains](https://tulrich.com/geekstuff/sig-notes.pdf) | **Easy**, but uses more memory than clipmaps |
| **Virtual texturing** | Only the parts of a huge terrain texture that are visible get made or loaded, in small tiles at the right sharpness. Unreal's runtime version has the graphics card draw those tiles on demand and keep them | [Unreal Runtime Virtual Texturing](https://dev.epicgames.com/documentation/en-us/unreal-engine/runtime-virtual-texturing-in-unreal-engine) | **Hard** on WebGL2. Simpler: bake one low-detail color map for the far rings and blend near-ground materials only close up |
| **Distant impostors / horizon ring** | Past a few kilometers, draw a cheap ring mesh or a painted strip of hills that fog blends into the sky | [Unreal World Partition HLOD](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition---hierarchical-level-of-detail-in-unreal-engine) | **Easy.** This is what the current v104 "land to the horizon" plan already does |
| **Atmospheric fade (aerial perspective)** | Far land turns bluish and pale, which hides low detail and gives a sense of scale | [Hillaire 2020, sky and atmosphere](https://sebh.github.io/publications/egsr2020.pdf) | **Medium.** It plugs into the sky manager, which already owns the lights |

### Tessellation on WebGL2 and WebGPU

Neither WebGL2 nor WebGPU has hardware tessellation, which is the graphics-card stage that splits triangles into finer ones automatically. The alternatives:

- **Instanced patches with height read in the vertex shader** (clipmaps or CDLOD). This is the normal answer.
- **WebGPU compute:** build or refine triangles in a compute shader, then draw them with indirect drawing. It uses three.js `WebGPURenderer` and TSL, the three.js shader-building language ([three.js WebGPU examples](https://threejs.org/examples/?q=webgpu)).
- **Parallax or displacement in the pixel shader:** fakes bumps close up without adding triangles.

**What clipmaps would take for SmokinGames:**
- Move the height data into a float texture, and draw a handful of ring meshes that follow the camera.
- Keep the CPU height function for `sgTerrainHeightAt`, physics and the server, so placing objects and running the game logic stay the same.
- Physics only needs the nearby heightfield.
- Studio option "Terrain detail: Fixed grid / Distance rings", with the rings as the default for new scenes.
- **Rough size:** about 2 weeks.

---

## 3. Erosion: making land look real

> The fuller notes on droplet, pipe, thermal and stream-power erosion, with their code licenses and browser timings, are in [world-creation/04-methods.md §2](world-creation/04-methods.md#2-erosion) (added 13 Dec 2026). The papers and code are linked there, once each.

| Technique | What it gives | Reference | Browser feasibility |
|---|---|---|---|
| **Hydraulic erosion (particles)** | Simulated raindrops carve valleys, gullies and fans of sediment | Sebastian Lague, Hydraulic-Erosion; see [04-methods §2](world-creation/04-methods.md#2-erosion) | **Easy.** 100k drops on a 512-square map takes seconds in a Worker. Run it as a Studio "bake" button, not live |
| **Grid (shallow-water) erosion on the GPU** | Faster, and also gives rivers and wet areas | [Mei et al. 2007](https://inria.hal.science/inria-00402079/document); see also [04-methods §2](world-creation/04-methods.md#2-erosion) | **Medium.** Fragment-shader ping-pong (two textures swapped each step) on WebGL2, or compute on WebGPU |
| **Thermal erosion** | Loose rock slides down until slopes settle; gives scree and softens cliffs | [Jákó, Fast Hydraulic and Thermal Erosion on the GPU (2011)](https://www.old.cescg.org/CESCG-2011/papers/TUBudapest-Jako-Balazs.pdf); see also [04-methods §2](world-creation/04-methods.md#2-erosion). The Mei paper lists it only as future work | **Easy** |
| **Erosion-like noise (no simulation)** | Fake erosion patterns built straight into the noise, cheap enough for endless terrain | [Inigo Quilez, noise derivatives](https://iquilezles.org/articles/morenoise/) | **Easy.** It could replace the current plain layered noise (`public/lib/sg-terrain-manager.js:6`) |

The **Studio** version is a "Weather the land" button with strength and rain sliders. Its result is saved into the heightmap, so the server and published games read plain heights.

---

## Recommended order

1. **Erosion bake and erosion-like noise:** cheap, and every terrain looks better at once.
2. **Clipmap rings:** this takes over from the fixed grid and joins up with the v104 horizon-ring work.
3. **Hole mask and cave entrances on the heightmap:** a quick win that gets close to Unity and Unreal.
4. **Sparse SDF digging layer** (surface nets in a Worker, edits as a list of operations, checked by the server): the real burrowing feature.
5. **WebGPU compute meshing and generation:** after the renderer moves to WebGPU.

**Caution:** the Teardown-scale breakable worlds and the AVBD demo are research or one-off engines. Copy their ideas, not their scale.

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Land to the horizon is built** (v104, `sg-horizon-land.js`). The page described it as future work; it now says what exists and what is still fixed-detail.
- **LOD switch moved** from `sg-terrain-manager.js:1066-1139` to `:1462-1527` (constants at `:1470-1471`); tree distance pictures (v104) are at `:854-952`.
- Checked and unchanged: `sg-terrain-manager.js:3-6`, `:6`, `:10-18`, `:117`, `:243-252`, `:256`, `:321`.
