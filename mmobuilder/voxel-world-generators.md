# mmobuilder voxel and world generators: what exists, and how SmokinGames could use it

Written 10 Oct 2026. A read-only survey of the MMOBuilder working copy, checked against SmokinGames commit `481b2a2` (engine v109). mmobuilder is not a git repository, so there is no commit to quote; its line numbers are as of this date. mmobuilder is never to be changed. Anything worth keeping is rebuilt inside SmokinGames, not copied across as-is.

All mmobuilder paths below are under `mmobuilder/mmobuilder/`, the live copy. Older copies of the same files sit under `depreciated/` and `public/`; this page ignores them.

## Terms used below (one sentence each)

- **Voxel:** a cube of space in a grid that is either empty or holds one material (stone, grass, water and so on).
- **Chunk:** a fixed block of the voxel grid (for example 16 x 16 x 16) handled as one unit for drawing or collision.
- **Noise:** a smooth, random-looking function of position; the same position and seed always give the same value.
- **Perlin noise / simplex noise:** two well-known kinds of noise; simplex is a newer, slightly faster form.
- **fBm (layered noise):** several noise layers added together, each finer and quieter than the last, so land has big hills and small bumps. "Octaves" is the number of layers.
- **Heightmap:** one height for each (x, z) spot, so it cannot make caves or overhangs.
- **Instanced drawing:** drawing many copies of one shape (here, one cube) in a single call to the graphics card.
- **Greedy meshing:** merging the touching faces of many cubes into a few large rectangles, so far fewer triangles are drawn.
- **Marching cubes / surface nets:** ways of turning voxels into a smooth surface instead of visible cubes.
- **Server authority:** the game server, not the player's browser, decides what is true (here: where the ground is).

## 1. What mmobuilder has

| Piece | What it does | Output | How complete | Where |
|---|---|---|---|---|
| Seeded Perlin noise | Classic 3D Perlin noise. Each seed reshuffles the noise table, using a small number generator (an LCG, a one-line formula that makes a repeatable sequence) | A number from about -1 to 1 for any (x, y, z) | Complete and correct. The same seed gives the same noise | `public/js/genesis.js:38-82` |
| Layered noise (fBm) | Adds octaves of the Perlin noise in 2D, with y fixed at 0 | A height value | Complete; the same code is in two files | `public/js/genesis.js:85-96`, `public/js/unified-canvas-manager.js:1304-1315` |
| **Voxel world generator** ("Gen: Smooth World" button) | 1) one layer of bedrock; 2) stone columns up to an fBm height; 3) **caves**: wherever 3D Perlin noise is above 0.4, the stone is left out; 4) the top layers are repainted by height (sand low, grass in the middle, stone high); 5) water fills empty cells up to a quarter of the maximum height; 6) small stone or brick ruins; 7) trees on 2 % of grass tops | A voxel map `"x,y,z" -> material`, 128 x 128 by default, with heights up to 36 | Works end to end; the gaps are listed below | `public/js/asset-creator.js:1085-1167`; settings fields `public/asset-creator.html:144`, button `:156` |
| Ruin and tree stamps | Fixed little shapes the generator places: a 5 x 5 floor with four posts, and a trunk topped with a diamond of leaves | Voxels | Complete, very simple | `public/js/asset-creator.js:1170-1196` |
| Voxel prop generators | Rock (a noisy ball, some of it gold), chest, block creature | A group of separate cube meshes, not voxel-map entries | Toy level | `public/js/asset-creator.js:1200-1216` |
| Shape generators (not voxels) | Skyscraper, house from an extruded outline, dungeon room with torches and lights, castle with towers | three.js meshes | Toy to fair; random each time, with no seed | `public/js/asset-creator.js:1218-1262` |
| Planet generator | A sphere pushed out by 3 octaves of noise and colored by height (water, shore, grass, rock, snow), or one of four shader looks (shaders are small programs that run on the graphics card). Adds an atmosphere glow and a cloud shell | A planet mesh group | Complete as a showpiece; not walkable | `public/js/planet-generator.js:11-188`, `:190-258`; simplex noise in the shader code at `public/js/planet-shaders.js:27`, `:252` |
| Asset library generators | A `registerAsset(category, name, generator)` registry holding generated trees, rocks, furniture, random creatures and houses in five color themes | three.js groups | Fair. This is the "asset-oriented" registry | `public/js/genesis.js:11-36`, `:99-109`, `:111-200`, `:205-410` |
| Voxel drawing manager | 32-cubed chunks, one instanced mesh per material per chunk, one shared cube shape, and the space doubles when a mesh fills up | What you see in the editor and the game | Works, but draws every cube, buried ones too | `public/js/unified-canvas-manager.js:768-900` |
| Editor voxel limit | One instanced mesh per material, capped at 10,000 cubes | The editor brush | Hard cap | `public/js/editor.js:70`, `:1444-1463` |
| Background index | A Web Worker (a separate browser thread) builds a lookup of voxel positions in 16-cubed chunks | Fast answers to "which voxels are near me" | Works; the slow fallback path is unfinished | `public/js/client.js:448-470`, `public/js/workers/spatial-index-worker.js` |
| **Server voxel physics** | The server keeps the voxel map. Only voxels within 2 chunks (16 cubes each) of a player get a collision box | Static boxes in the cannon-es physics library | Works, with one box per voxel | `server/UnifiedPhysicsManager.js:3-13`, `:55-111`, `:134-139` |
| World saved in the model file | The voxel map travels inside the exported GLB (a 3D model file) and the server reads it back | The starting world for each game room | Works | `server/gameManager.js:66-80`, `:190-196` |
| Live edits | When a player sends `voxelSet` or `voxelRemove`, the server applies it, passes it to the other players and saves it to a list of changes. A player who joins later gets the base world plus those changes | Shared, saved digging and building | Works, **but the server trusts every edit a player sends** | `server/gameManager.js:265-274`, `:593-610`; `server/GameDatabaseManager.js:156` |

### Not present

None of these exist: greedy meshing, marching cubes, surface nets, maps of biomes, streaming of generated land in chunks, or erosion. "Biome" in mmobuilder means only the height bands (sand, grass, stone) and the five color themes; there is no climate or region map. `public/asset-creator.html:486` loads the `simplex-noise.js` library (and `libs/` has no such file, so that request fails), but the world generator uses its own Perlin code instead.

### Gaps and performance notes (from reading the code; nothing was run)

- **Snow never appears.** The code checks for "above 70 %" before it checks for "above 85 %", so the snow test can never be reached (`asset-creator.js:1124-1126`).
- **Not repeatable.** The seed is the current time (`:1095`), and ruins and trees use `Math.random()` (`:1148`, `:1165`), so the same settings never give the same world twice.
- **Slow finishing passes.** Steps 4, 6 and 7 search each column from the top, using text keys such as `"12,30,-4"` (`:1120`, `:1152`, `:1163`). For 128 x 128 columns, each searched through up to 46 cells, that is up to 750,000 text lookups per pass. That is fine for an editor button pressed once, but too slow for land made while a player moves.
- **Every cube is drawn.** A 128 x 128 world about 20 high is roughly 300,000 cubes at 12 triangles each, and most of them are buried. Greedy meshing, or simply skipping buried cubes, would cut this many times over.
- **One collision box per voxel** on the server (`UnifiedPhysicsManager.js:96-111`), rebuilt as players move. Merging solid runs into bigger boxes, or a simple "is this cell solid" test, would be much cheaper.
- **Caves can open to the sky** and leave floating rock, because the cave test ignores depth (`:1110-1111`).

## 2. What SmokinGames has today

| Fact | Where |
|---|---|
| Terrain is a heightmap built from layered **value noise** (a simpler cousin of Perlin noise), with `CANNON.Heightfield` collision | `public/lib/sg-terrain-manager.js:3-6`, `:75`, `:93-96` |
| Biome regions are drawn rectangles or outlines. Each has a preset that sets its noise and scatters props as instanced meshes | `public/lib/sg-terrain-manager.js:7`, `:11`, `:20-26`, `:206`, `:909` |
| Each region is one flat grid at one fixed level of detail | `public/lib/sg-terrain-manager.js:256`, `:321` |
| Scenery land runs on to the horizon. You cannot walk on it and the server never sees it | `public/lib/sg-horizon-land.js:1-23` |
| The world package: each region's heights as raw bytes, plus props, blockers and a checksum (a fingerprint that changes if any byte changes). The server refuses to start when the checksum does not match | `public/lib/sg-world-bake.js:1-19` |
| The game server reads the same bytes, or regenerates the land from the scene settings with the same maths | `packages/game-server/terrain.js:1-10` |
| Published games are pinned to frozen copies of the engine and the server | `public/lib/releases/manifest.json:2` (current release 109); `packages/game-server/releases/v109/terrain.js` |
| Diggable ground is on the roadmap: an underground layer stored only where it is edited, surface nets in a Worker, edits kept as a list of operations that the server checks, and a "Diggable ground" option that is off by default | `technology/terrain-and-deformation.md` in this repo, sections "What burrowing would take" and "Recommended order" |

## 3. Side by side

| Question | mmobuilder | SmokinGames |
|---|---|---|
| Caves and overhangs | Yes (cut out with 3D noise) | No (heightmap only) |
| Digging and building while playing | Yes, shared and saved | No |
| Same seed, same world | The noise yes; the ruins and trees no | Yes, and checked by a checksum |
| Server decides where the ground is | It holds the map but accepts any edit | Yes, from the baked bytes |
| Look | Visible cubes | Smooth, textured ground with real models scattered on it |
| Different land in different places | Height bands only | Drawn regions with presets |
| Drawing cost | Every cube, buried ones too | One grid per region, plus distance versions of props |

**Worth taking:**
- The generator recipe: bedrock, columns, caves cut with 3D noise, surface repaint, water fill, stamps.
- The save model: a base world in the file plus a list of edits.
- The idea of giving collision only to the ground near a player.

**Not worth taking:** the cube drawing, the collision box per voxel, the text keys, seeds taken from the clock, and edits the server accepts without checking.

## 4. What Blender offers for comparison

Blender is not a voxel game editor, so the comparison is narrower: how Blender builds terrain, and how it turns a volume into a surface. The links below go to the Blender manual or the Blender extensions site. They were **not opened in this session** and are given from memory, so check each one before quoting it.

| Blender tool | What it does | Link |
|---|---|---|
| A.N.T. Landscape (a free extension) | Generates terrain from many kinds of noise, set with sliders, and can regenerate it with a new seed | [extensions.blender.org/add-ons/antlandscape](https://extensions.blender.org/add-ons/antlandscape/) |
| Noise Texture node | Layered noise with Detail (octaves), Roughness and Lacunarity settings | [Noise Texture node](https://docs.blender.org/manual/en/latest/render/shader_nodes/textures/noise.html) |
| Geometry Nodes: Volume to Mesh | Turns a volume (a density field) into a smooth surface, the same job marching cubes does | [Volume to Mesh](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/volume/operations/volume_to_mesh.html) |
| Remesh modifier, Voxel mode | Rebuilds any shape on an even voxel grid; used when sculpting | [Remesh modifier](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/remesh.html) |
| Sculpt mode | Brushes that push, pull and smooth a surface | [Sculpt mode](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/index.html) |

**What a Forge should match:**
- Every generator setting is a slider with an instant preview.
- A seed field that you can change or keep.
- Steps you can go back and change. In Blender's modifier stack, if you change one step, every later step recalculates.

**What it does badly for this owner:** the settings are named in noise jargon (Lacunarity, Distortion, Basis), and much of the control sits behind node graphs and icon-only buttons.

## 5. Gaps, and how each would look in a plain Forge

| Gap | What Blender has | How it would look in a plain-labeled Forge | Effort | Value |
|---|---|---|---|---|
| No caves or overhangs | Volume to Mesh from a density field | Studio > Scene > Ground: **"Ground type: Surface only / With caves"**, default Surface only. Choosing "With caves" shows two sliders, **Cave amount** and **Cave size**, plus a tick box **Keep caves underground** (ticked) | Medium | High |
| The same seed must give the same world | A seed field on every generator | One **Seed** box with a **New seed** button beside it. Ruins and trees use the same seed, which fixes mmobuilder `:1148` and `:1165` | Small | High |
| Live preview while sliding | Every slider updates the view | Low-detail preview while you drag, full detail when you let go; no "Apply" button | Small | High |
| Steps you can go back and change | Modifier stack | A plain list of steps, top to bottom: **Bedrock, Hills, Caves, Surface layers, Water, Ruins, Trees**. Each line has an on/off box and shows its own few sliders only when clicked | Medium | High |
| Jargon settings | Lacunarity, Octaves, Roughness | **Hill height, Hill spread, Bumpiness, Detail** (Detail is the number of octaves), with the technical name only in a hover tip | Small | Medium |
| Surface layers by height | Not built in | A small table, **From height / To height / Top material / Under material**, starting with Sand, Grass, Stone and Snow (with snow actually reachable) | Small | Medium |
| Smooth or blocky look | Remesh voxel size; shading | **Look: Smooth / Blocks**. Smooth uses surface nets; Blocks uses greedy meshing. Default Smooth, to match current games | Medium | High |
| Digging and building in play | Sculpt brushes, in the editor only | Game rule actions **Dig** and **Fill** with **Brush size** and **Material**, and a Studio brush that uses the same words | Large | High |
| Stamps (ruins, trees, rooms) | Geometry Nodes instancing | Reuse the existing Forge catalog: a **Place models** step picks catalog items and has a **How often** slider, so each model's license credit comes with it | Medium | Medium |
| Whole planets | Not a game tool | Hidden from the default view: a separate **Planet** choice in the Voxel Forge, for scenery only | Small | Low |

Progressive disclosure (showing only the basics at first and the rest when asked for) works like this here:
- A new developer sees one choice (Ground type) and one button (New seed).
- The step list appears only after choosing caves, or inside the Voxel Forge.
- Each step's sliders appear only when that step is clicked.

## 6. Proposal: build both, with today's ground as the default

The owner's rules apply here:
- When the owner has not chosen between two options, build both and make the recommended one the default.
- Every engine feature is a Studio choice with a default.

So there are two parts.

### A. Studio terrain option (recommended first)

- **Studio > Scene > Ground type:** Surface only (the default: today's behavior, nothing changes), With caves, or Blocks.
- "With caves" keeps the heightmap as the surface and adds the underground layer described in `technology/terrain-and-deformation.md`. The mmobuilder recipe supplies the cave noise and the surface-layer rules.
- The generator runs in a Web Worker, in chunks of 32. It stores positions as numbers rather than text keys, and skips buried cells when it builds the surface.

### B. Voxel Forge (second)

- A separate Forge, next to the Character and Flora Forges, for building **pieces**: a ruin, a cave room, a block-style building, a planet backdrop.
- It uses the step list above. It saves each piece into the catalog like any other model, with its source and license recorded (the "generous attribution" model).
- A piece placed in a scene is an ordinary model, so it also works in games whose Ground type is "Surface only".

### Constraints both must meet

| Constraint | What it means here |
|---|---|
| **Server authority** | The generated underground is stored in one of two ways. Either it goes into the world package (`sg-world-bake.js`) as bytes covered by the checksum, or it is stored as "seed + settings + edit list" and the server regenerates it with the same shared code, as `packages/game-server/terrain.js:7-9` already does for heights. A player's dig is only a **request**: the server checks range, tool and rules, then applies it and tells the other players. mmobuilder's `voxelSet` handler (`server/gameManager.js:593-600`) is the example to avoid, because it accepts any edit from anyone. |
| **Collision on the server** | Not one box per voxel (`UnifiedPhysicsManager.js:96-111`). Use a "solid at this point" test for the player's collision shape, or merged boxes for each edited chunk. |
| **Pinned releases** | New code ships in a new engine release, so games pinned to older releases (`public/lib/releases/manifest.json`) never see it. Cut the release before the engine deploy. Ground type defaults to Surface only, so games that are not pinned also look the same until their developer chooses otherwise. |
| **Same maths on both sides** | The noise and generator code is one file that the browser, the Studio and Node all load, the way `sg-world-bake.js:20-23` works. A test checks that both sides produce identical bytes for the same seed. |
| **Tests** | Each new check is shown failing on the old code first: the same seed gives the same bytes; the snow band can be reached; a dig the server refuses is not applied in the browser. |

## 7. Rough order

1. Shared generator code that the browser and the server both run, giving the same world for the same seed. This is a port of the mmobuilder recipe, with the snow and seed bugs fixed. Small.
2. The Ground type option with "With caves", the smooth look, and surface building in a Worker. Medium to large.
3. Dig and Fill as game rule actions that the server checks. Large.
4. The Voxel Forge for pieces, with the Blocks look and greedy meshing. Medium.
5. A planet backdrop in the Voxel Forge. Small, low priority.
