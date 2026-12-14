# Methods behind world tools: papers, code, licenses, browser cost

Six searches; on 2 Nov every code repo below had its LICENSE file opened, and the licenses here are the exact ones found. Other claims are [S] or [K] unless `sources.md` marks the page read. Browser timings are [I] estimates, not measured.

## 1. Height from noise
Layered noise (fBm, "fractal Brownian motion"): add copies of a smooth random function, each with double the detail and about half the height. Settings: octaves (how many layers), lacunarity (detail step, usually 2), gain (height step, usually 0.5) and a starting scale. Variations:
- Ridged noise (1 - |noise|) gives sharp crests.
- Domain warp (noise moves the sample point of other noise) gives folded, twisted shapes.
- Derivative-weighted fBm (Inigo Quilez): each layer is damped where the layers below are already steep, which looks eroded at almost no extra cost.

Sources: https://iquilezles.org/articles/morenoise (article; snippets on the site are often MIT, check each), https://scratchapixel.com/lessons/procedural-generation-virtual-worlds/perlin-noise-part-2/perlin-noise-computing-derivatives.html, https://computer-graphics.se/TNM084/Files/pdf23/7b%20Fractal%20terrains.pdf, simplex ports such as https://github.com/simongeilfus/SimplexNoise (BSD 2-clause, stated in `include/Simplex.h`, no LICENSE file; adapted from Stefan Gustavson's public domain code). The 3D simplex patent (US 6,867,776) expired in January 2022 [K]; OpenSimplex2 is public domain (CC0) [K].
Legal check: confirm the simplex patent expiry date before shipping 3D simplex noise. Result: Google Patents lists US6867776 as "Expired - Lifetime", with an anticipated expiration of 8 Jan 2022; Google labels that status an assumption, not a legal conclusion [checked 13 Dec 2026: https://patents.google.com/patent/US6867776].

Browser [I]: 1024 x 1024 with 8 octaves on the CPU is about 8 million noise calls, 100-300 ms in JavaScript, so run it in a Web Worker. A fragment shader writing to a float texture does it in under 5 ms. A Float32Array of 1024 squared is 4 MB.

## 2. Erosion
- **Droplets:** each raindrop rolls downhill from a random spot, picks up sediment when fast (capacity = speed x slope x water x a factor), drops it when slow or full, and evaporates a little each step. Cheap, good gullies, runs on the CPU in a worker; 50k-200k drops in seconds [I]. Code: Sebastian Lague Hydraulic-Erosion, https://github.com/SebLague/Hydraulic-Erosion (MIT, LICENSE file read 2 Nov, Unity C#); https://github.com/ctkrug/erosion (MIT, LICENSE file read 2 Nov; WebGL2 demo, erosion code tested in Vitest, confirmed); https://docs.rs/crate/symbios-ground/0.2.1 (MIT, Rust). A WebGPU port is described at https://app.cinevva.com/blog/2026-05-13-open-world-browser-part-27-island-and-terrain (no repo link; it says it ported Lague's MIT code to a WebGPU compute shader with whole-number heights so parallel drops can add and subtract safely; read 2 Nov).
- **Pipe model:** every cell holds water and sediment. Water flows to the 4 neighbors through imagined pipes, driven by the difference in water height. Flow gives speed, speed gives carrying capacity, then the cell erodes or deposits. Each step only looks at neighbors, so it suits the GPU (ping-pong float textures in WebGL2, or WebGPU compute). Mei, Decaudin and Hu 2007, https://hgpu.org/?p=2256 (the pipe idea is from O'Brien and Hodgins 1995); thermal erosion on the GPU, Jákó and Tóth 2011, https://diglib.eg.org/handle/10.2312/EG2011.short.057-060; overhangs and layered terrain, VMV 2024, https://diglib.eg.org/bitstream/handle/10.2312/vmv20241211/vmv20241211.pdf. Papers only, so a clean-room build from the equations is fine.
- **Thermal (slumping):** if the slope between two cells is steeper than the material's resting angle (its "talus angle"), move part of the difference downhill. Gives scree and softer cliffs; a few lines of code.
- **Stream power (whole landscape):** height change = uplift - K x (upstream area)^m x slope^n, with water routed downhill as a tree. Gives branching valleys at kilometer scale. Cordonnier et al., Eurographics 2016 [K]. Red Blob Games mapgen4 uses a similar drainage idea on a triangle mesh, https://www.redblobgames.com/maps/mapgen4/ (code Apache-2.0, confirmed in the GitHub repo redblobgames/mapgen4 on 2 Nov; the page says maps you make are yours).

Browser [I]: droplets take 1-5 s for 1024 squared in a worker; pipe erosion runs around 1000 steps per second for 512 squared in WebGL2 (needs EXT_color_buffer_float, which nearly every WebGL2 browser has).

## 3. Rivers and lakes
- **Fill dips:** Priority-Flood (Barnes, Lehman and Mulla 2014; citation [K]) starts at the map edge and grows from the lowest cell found so far using a heap, O(N log N). Filled dips become lakes.
- **Flow direction and accumulation:** each cell points to its lowest neighbor (called D8); then count how many cells drain through each cell. A high count is a river, with width about the square root of the count. In plain words: a river is wherever a lot of rain ends up.
- **Rivers first, terrain after:** Génevaux et al., SIGGRAPH 2013, https://www.cs.purdue.edu/homes/bbenes/papers/Genevaux13ToG.pdf, grows the river network from the coast inland, then builds the land around it. Draw a river and the valley follows. Code inspired by it: https://github.com/wattzhikang/terrainHydrology (no LICENSE file and no license in the README, checked 2 Nov: all rights reserved, so study the paper, never its code).
- **Carving:** lower the height along the curve with a U or V cross-section, smooth the banks, and make the water surface a strip mesh with flow direction stored in vertex data.

## 4. Roads
Galin et al., "Procedural Generation of Roads", Eurographics 2010, https://diglib.eg.org:443/xmlui/handle/10.2312/CGF.v29i2pp429-438: the cheapest path on a grid, where cost rises with slope, water (a bridge cost), forest and curvature. A wider move set than the 8 neighbors gives smooth turns; then the road is carved in.

Plain recipe: A* (a standard shortest-path search) with cost = length x (1 + slope weight x slope squared) + water penalty; smooth the path into a Catmull-Rom curve; flatten the ground under it with a soft edge; build a strip mesh with UVs measured along its length. Cities later: Parish and Müller 2001 (roads grown by rules) [K], tensor-field streets, Chen et al. 2008 [K]. Browser [I]: A* on 512 squared with 16 directions takes tens of milliseconds.

## 5. Biomes and ground layers
- Biome from climate: height plus moisture as two keys into a table (Whittaker diagram style). Moisture comes from distance to water, rain carried by wind (rain shadow) or noise. https://www.redblobgames.com/maps/terrain-from-noise/, http://www-cs-students.stanford.edu/~amitp/game-programming/polygon-map-generation/
- Rule layers (how Unreal layers and World Machine/Gaea selectors work, studied from docs): each texture layer has a height range, slope range, curvature, facing and noise mask, with soft edges. The weights at each pixel are scaled to add up to 1.
- three.js: 4 weights per RGBA "splat map" (a picture whose color channels hold layer amounts), so 2 textures for 8 layers; layer pictures in a DataArrayTexture; triplanar (project from 3 directions, 3x the reads) only on steep ground; height-based edges. Phone cost: 8 layers x 3 reads = 24 or more reads per pixel, so blend only the top 4. KTX2 layers fit the v96 texture pipeline. More in `technology/photoreal-terrain-materials.md`.

## 6. Scatter
Poisson disk (random points never closer than r): Bridson 2007, https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf (O(N), grid cells r/sqrt 2 wide, usually k = 30 tries); variable radius and direction, https://arxiv.org/pdf/2004.06789; improved version, https://extremelearning.com.au/an-improved-version-of-bridsons-algorithm-n-for-poisson-disc-sampling/. Rules per kind: density mask, keep-away distances, noise clumping, align to ground 0-1, size, turn and lean ranges. Repeating seeded Poisson tiles make chunks deterministic. Drawing: InstancedMesh, BatchedMesh (three r159+) for mixed props, CPU culling per chunk; grass made in the vertex shader from the instance number; billboards past about 60 m. Our own code already exists in `procedural/scatter-code/`.

## 7. Level layout
- Wave function collapse: https://github.com/mxgmn/WaveFunctionCollapse (code MIT, LICENSE file read 2 Nov; the README credits many samples to other people and games, such as Ultima IV and Nyan Cat, so never ship the samples. https://github.com/dlannan/defold-wfc is MIT and says its sample pngs may differ; https://github.com/sjcasey21/wavefunctioncollapse-clj now lives at allison-casey/wavefunctioncollapse-clj, MIT). Every cell starts as "any tile". Pick the cell with the fewest options, choose one weighted, remove neighbor options that no longer fit, repeat; restart or step back on a dead end. Weak at big structure, so place a path or graph first.
- Room splitting (BSP): split a rectangle again and again, put a room in each piece, join neighbors. Cave automata: random fill, then repeat "become wall if 5 or more of my 8 neighbors are wall". Mission-graph-first layouts (Dormans, lock and key) [K].

## 8. Big terrain in the browser
- Chunks with several mesh resolutions; seams hidden by skirts (a downward strip on each edge).
- CDLOD, Strugar 2010, https://github.com/fstrugar/CDLOD (MIT, LICENSE file read 2 Nov): a quadtree picks the detail by distance, every node draws the same small grid, the vertex shader reads height from a texture, and vertices blend between levels so nothing pops. three.js: https://www.npmjs.com/package/lod-terrain (MIT per the npm registry, repo csbrandt/lod-terrain); https://github.com/tschie/terrain-cdlod (MIT, LICENSE file read 2 Nov; the earlier "no license shown" was wrong).
- Geometry clipmaps, Losasso and Hoppe 2004 [K]: nested rings around the camera, each twice as coarse as the one inside.
- Height as an R32F or R16 texture read in the vertex shader makes live editing instant. Keep a CPU Float32Array for ground lookups, colliders and the game server (the shared sim core).
- Budget [I]: 200-500k visible triangles on desktop, about 100k on phones; splat shading is the main cost.

## 9. Saving
Save the recipe (steps plus seeds) and the baked height as 16-bit PNG or raw R16 for fast loading. Hand edits go in a separate layer on top so steps can re-run without losing them (how Gaea, World Machine and Houdini keep generation apart from hand work; studied from their docs).

## 10. Licenses
| Source | License | Use |
|---|---|---|
| Papers (Mei 2007, Génevaux 2013, Galin 2010, Bridson 2007, Strugar 2010, Cordonnier 2016, Barnes 2014) | No code license | Clean-room from the equations |
| iquilezles.org | Articles; snippets often MIT | Ideas free; check snippets |
| Lague Hydraulic-Erosion, ctkrug/erosion, symbios-ground | MIT (LICENSE files read 2 Nov) | May study or port with a notice |
| mxgmn/WaveFunctionCollapse, defold-wfc, wavefunctioncollapse-clj | MIT code; samples by others | Code okay; never ship the sample images |
| lod-terrain (npm), fstrugar/CDLOD, tschie/terrain-cdlod, Terrain3D | MIT | Okay with a notice |
| simongeilfus/SimplexNoise | BSD 2-clause | Okay with a notice |
| wattzhikang/terrainHydrology | None (all rights reserved) | Do not copy; use the Génevaux paper |
| mapgen4 | Apache-2.0 (confirmed 2 Nov) | Okay with the notice; Apache-2.0 also has a patent grant |
| Poisson ports | Unknown | Check before reading closely |

No GPL source was used.
