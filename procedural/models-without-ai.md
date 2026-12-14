# Models without AI: how AI 3D generators work, and the procedural ways to match them

Status: research note, 8 Oct 2026. Outside links were checked on 8 Oct 2026; where a page could only be read from a search copy, the line says so. Section 1 is a shorter copy of [AI image-to-3D tools](../image-to-model/ai-tools-evaluated.md) sections 1.1 to 1.4; that page is the one kept up to date. It also covers TRELLIS.2, Hunyuan3D 2.5 and 3.0, and each tool's license (Hunyuan's territory clause is the main reason that page advises against it). The table in section 1 below is the 8 Oct 2026 summary.

## 1. How AI 3D generators work, in plain words

| Tool | How it works | Link |
|---|---|---|
| Tencent Hunyuan3D 2.x (2.5 and 3.0 came later; see the newer page above) | Two steps. **Shape** first: a *diffusion model* (a network that starts from random noise and removes it bit by bit until a result appears) works in a *latent shape space* (a compressed code for a shape, learned by a "shape autoencoder" that turns meshes into codes and codes back into an SDF, then a mesh). The picture you give it guides each step. **Texture** second (Hunyuan3D-Paint): a multi-view image diffusion model ([paper](https://arxiv.org/abs/2501.12202)) paints the bare mesh from several camera angles, and the views are projected and blended into one texture map. Version 2.1 (June 2025) swapped the plain-color texture model for a PBR one (PBR, physically based rendering: maps such as metalness and roughness that tell a renderer how light behaves on the surface). | https://github.com/Tencent-Hunyuan/Hunyuan3D-2 , https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1 |
| Microsoft TRELLIS | Stores shapes as a *structured latent*: a sparse 3D grid of filled cells, with learned features in each cell. One model picks which cells are filled, a second fills in their features, and decoders then output a mesh, Gaussian splats or a radiance field. Its mesh decoder uses FlexiCubes (a learned relative of marching cubes) ([code](https://raw.githubusercontent.com/microsoft/TRELLIS/main/trellis/representations/mesh/cube2mesh.py)). Since this note, Microsoft has released TRELLIS.2, a 4-billion-parameter model, around 18 Dec 2025 (the date is from a search copy) [checked 13 Dec 2026: https://huggingface.co/microsoft/trellis.2-4b]. | https://github.com/microsoft/TRELLIS |
| TripoSR (Stability AI + Tripo AI, MIT license) | No diffusion. A transformer reads one image and predicts a *triplane* (three flat feature images that together describe a 3D field) in under 0.5 seconds on an NVIDIA A100 card ([paper](https://arxiv.org/abs/2403.02151)). Marching cubes then turns that into a mesh. Fast, but rough. | https://github.com/VAST-AI-Research/TripoSR |
| Meshy / Tripo-style services | Hosted pipelines with these stages: image or text, then multi-view images, then a shape model, then remeshing (cutting the polygon count down; Meshy called it Low Poly Mode, which has since been replaced by its smart topology mode with the `meshy-t2.5` model), UV unwrapping, texture painting and, as an option, auto-rigging (Meshy's rigging docs now say it supports textured humanoid models and four-legged animals) [checked 13 Dec 2026: https://docs.meshy.ai/en/api/rigging; see [ai-tools-evaluated.md](../image-to-model/ai-tools-evaluated.md)]. The inner stages are not published; this list is inferred from the features each service advertises. | https://www.meshy.ai |

Takeaway: nearly all of these end in the same chain: an implicit field (an SDF or occupancy grid), then marching cubes or a close relative, then a mesh, then texture projection. The learned part only chooses *which* field to build. Procedural methods choose the field (or the mesh) with rules and random numbers, so the back half of the chain is reusable without any AI.

## 2. Non-AI procedural methods

Most rows below name JS libraries. Each "SmokinGames path" cell is a proposal, not existing code.

### 2.1 Trees and plants
- **L-systems**: a start string plus rewrite rules (for example F becomes F[+F]F[-F]), expanded a few times and then read as turtle drawing commands. Good for ferns, grasses and stylised trees. Reference: Prusinkiewicz and Lindenmayer, *The Algorithmic Beauty of Plants* (free PDF at http://algorithmicbotany.org/papers/#abop).
- **Space colonization**: scatter "attraction points" inside a crown shape, then grow branches toward the nearest points, deleting each point once a branch reaches it. The result is natural, non-overlapping branching. Paper: Runions et al. 2007, http://algorithmicbotany.org/papers/colonization.egwnp2007.html.
- **SpeedTree-style**: layered *generators* (trunk, then branches, then twigs, then leaves) with curves for length, angle and gravity, plus wind weights baked into vertex colors. https://store.speedtree.com
- JS: `ez-tree` by Dan Greenheck, a three.js procedural tree generator with presets (https://github.com/dgreenheck/ez-tree); `proctree.js` (https://github.com/supereggbert/proctree.js).
- **SmokinGames path:** the Flora Forge already works as a step flow (recipe, preview, build, checks, add; public/flora-forge/flora-forge.js:113) and sends its recipe to a server-side build (public/flora-forge/flora-forge.js:168, :187). Add a "Grow" recipe kind: seed, species preset, levels and crown shape, run with space colonization in the browser. Bake the result to GLB, then feed it to the existing LOD and picture side-car steps so far trees stay cheap. Same seed gives the same tree, so published games stay reproducible. Effort: medium (2-3 weeks). Deeper page: [tree-generation.md](tree-generation.md), especially section 8.

### 2.2 SDF modeling and constructive solids
- **SDF** (signed distance field): a function that returns how far any point is from a surface (negative inside). Shapes combine with min/max and *smooth union* to make blobby, organic joins (Inigo Quilez, https://iquilezles.org/articles/distfunctions/ and https://iquilezles.org/articles/smin/. The site returned "page not found" when fetched on 8 Oct 2026; the smin page loads now and gives the quadratic smooth minimum, with no license note for its snippets, so we still write our own code [checked 13 Dec 2026: https://iquilezles.org/articles/smin/]). Turn the result into a mesh with marching cubes or *surface nets* (a smoother, lower-polygon alternative).
- **CSG** (constructive solid geometry): add, subtract and intersect meshes. JS: `three-bvh-csg`, which its README calls "experimental, in progress" (https://github.com/gkjohnson/three-bvh-csg), and Manifold, which ships a WASM build (npm package `manifold-3d`; https://github.com/elalish/manifold).
- **SmokinGames path:** an "SDF sculpt" panel in the Studio for rocks, caves and props. The same field could drive digging into terrain (see the ground-burrowing notes in technology/). Effort: medium.

### 2.3 Buildings
- **Shape grammars and CGA**: rules that split a box into floors, then bays, then windows and doors (Müller et al. 2006, "Procedural modeling of buildings", https://doi.org/10.1145/1141911.1141931; Esri CityEngine, https://www.esri.com/en-us/arcgis/products/arcgis-cityengine/overview).
- **Wave function collapse (WFC)**: fills a grid from tiles, picking each cell only from the tiles its neighbors allow. Good for towns, dungeons and interiors. https://github.com/mxgmn/WaveFunctionCollapse ; Townscaper-style irregular grids by Oskar Stålberg (listed in the same README).
- **SmokinGames path:** a modular kit (wall, corner, roof and window pieces from the CC0 libraries already in the repo) plus a WFC or split-grammar placer that outputs ordinary placed models. The game server only needs the resulting collision boxes. Effort: medium-high. Deeper page: [buildings-and-settlements.md](buildings-and-settlements.md), section 5 ("Village maker").

### 2.4 Rocks and terrain features
- Rocks: start from an icosphere, push its points in or out with layered noise (fBm, which stacks the same noise at several sizes), then cut it with random planes for hard faces. Or carve an SDF with Voronoi noise (noise built from cells around random points).
- Terrain features: erosion simulation (hydraulic and thermal), and overhangs or arches, which need voxels or SDFs because a heightmap cannot make them. Example (hydraulic erosion on a heightmap, a Unity project): https://github.com/SebLague/Hydraulic-Erosion
- **SmokinGames path:** a rock preset generator in the Flora Forge (one seed gives a rock plus its LOD versions). Erosion as an offline "Weather the land" step for terrain in the Studio. Effort: low (rocks), medium (erosion). Deeper page: [rocks-cliffs-features.md](rocks-cliffs-features.md), section 7; a rock generator draft now exists in [rock-code/](rock-code/README.md).

### 2.5 Creatures from part kits
- Spore-style method: a spine curve, metaballs (blobs that merge smoothly) for skin, and limbs that attach to the spine, with procedural walk animation from IK.
- **SmokinGames already has the kit approach:** the Character Forge catalogs parts by slot (public/forge/forge-ui.js:97) and attaches them to a body skeleton (public/forge/forge-rig.js). The gap when this was written (8 Oct 2026): the pipeline was a single 21-joint biped skeleton, so quadruped skeletons and a "random creature from seed" button were the next steps. Newer pages show four-legged rigs now exist: `QUAD_CANON` and `fitQuadruped` in the character rig ([technology/procedural-humanoids/engine-today.md](../technology/procedural-humanoids/engine-today.md)) and four-legged Creature Creator bodies ([stylized-creatures/05-engine-today.md](stylized-creatures/05-engine-today.md)). The four-legged skeleton has 22 joints; see [rigging/animals/04-engine-today.md](../rigging/animals/04-engine-today.md). Effort was rated high for new skeletons, low for random assembly.

### 2.6 Procedural texturing
- Noise (Perlin, simplex, Worley/Voronoi), *triplanar mapping* (projecting a texture from three axes so cliffs need no UVs), and *material layering* (blending grass, rock and snow by slope, height or a mask).
- Tools: Material Maker, open source (MIT license) and node-based, exports PBR maps; pay-what-you-want on itch.io, $14.99 on Steam (https://github.com/RodZill4/material-maker, https://rodzilla.itch.io/material-maker); JS noise: https://github.com/jwagner/simplex-noise.js. Deeper page: [image-to-model/classical-methods.md](../image-to-model/classical-methods.md), section 8 (Texture).
- **SmokinGames path:** bake noise textures to KTX2 at build time, reusing the KTX2 side-car pipeline (engine v96), or run them as shader nodes in three.js TSL (three.js's node-based shader language). Effort: low-medium.

### 2.7 The big node tools (for reference)
| Tool | What it gives | Lesson for us |
|---|---|---|
| Houdini (SideFX) | Node graphs for everything: Houdini Engine runs the same graph inside Unreal or Unity, and artists change exposed settings (https://www.sidefx.com/products/houdini-engine/) | A recipe should be a saved graph with exposed parameters, not one-off code |
| Blender Geometry Nodes | Free node graphs for scattering, mesh building and instancing | Can be run headless to make library assets offline (https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/) |
| Unreal PCG framework | Scatters and builds content across worlds from node graphs (production-ready from UE 5.7, Nov 2025, per [Epic's 5.7 notes](https://www.unrealengine.com/en-US/news/unreal-engine-5-7-is-now-available); search copy only) | A Studio "PCG graph" for placement would close a gap with Unreal |

## 3. Recommended order for SmokinGames
1. Tree maker in the Flora Forge (space colonization, seeded): highest value, and the bake steps already exist.
2. Rock generator: small effort. Done as a standalone draft: [rock-code/](rock-code/README.md).
3. Procedural texture baking into KTX2.
4. SDF sculpt and CSG panel.
5. WFC or grammar buildings.
6. Non-biped creature skeletons. Partly done since: four-legged rigs exist (see section 2.5).

Rule for all of them: generate **at author time**, store the seed and recipe, and save the baked GLB. Published games pin to engine releases, so the bake must be saved; a runtime regenerate must not change a published game.
