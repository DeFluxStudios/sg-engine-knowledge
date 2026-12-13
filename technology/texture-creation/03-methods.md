# Methods

## How a node texture tool runs
- A graph of steps. Each takes pictures in and gives pictures out: grayscale (height, masks, roughness) or color. [recall]
- Per pixel (Blender, Material Maker): all steps joined into one shader; each pixel works out its value from its position; no stored pictures, any size; blur and edge steps do not fit. [recall]
- Per step (Substance Designer): each step writes a full picture; allows blur, flood fill, distance and warp; costs one picture of memory per step. [recall]
- Mixed (Material Maker): per pixel, storing a picture only where neighbors are read. Right model for a GPU path. [inference]
- The output collects base color, normal, roughness, metal, height and AO, which match three.js MeshStandardMaterial. [recall]

## Step families (all procedural)
- Noise: value noise (random numbers on a grid, blended); gradient (Perlin) noise (random directions, less grid look); simplex noise (triangle grid, cheaper in 3D); cell noise (Worley/Voronoi, distance to nearest random point; second-nearest minus nearest gives cell edges); layered noise (fBm: copies at double frequency and half strength, each copy an "octave"); ridged (1 minus absolute value); turbulence (absolute values summed); warp (move the lookup position by another noise first, giving marble and smoke). [recall; Inigo Quilez's warp article to be checked]
- Patterns: bricks, tiles, hexagons, weave, stripes, checker, radial. floor gives the cell number, fract the position inside it; a hash of the cell number gives each cell its offset, color or turn. [recall]
- Scatter (Substance "tile sampler", Material Maker "splatter"): copies of a shape on a jittered grid with random size, turn and color; each pixel checks its own cell and the 8 around it. [recall]
- Filters: levels, curves, blend modes, blur, sharpen, warp, slope blur, edge detect, emboss, invert, clamp. [recall]
- Distance and flood fill: distance to the nearest white pixel by jump flooding (about log2(size) GPU passes); flood fill gives each separate island its own random value, which is how every stone gets its own color. [recall]
- Map makers: height to normal (compare with neighbors, normal = normalize(-dh/dx * s, -dh/dy * s, 1)); height to AO (how much higher ground surrounds a pixel); height to curvature (second slope, for edge wear). [recall; three.js NormalMapShader read 2 Nov: "compute normals from heightmap", https://threejs.org/docs/pages/module-NormalMapShader.html]
- Weathering: thermal and hydraulic erosion of height, dirt in low places, wear on high edges, masks from curvature and AO mixed with noise. [recall]

## The maths in plain words
- Hash: turn a cell number into a repeatable random number. Use an integer hash (PCG or similar); the common fract(sin(x) * 43758) gives different results on different GPUs. [recall]
- Smooth blend: Perlin's fade curve 6t^5 - 15t^4 + 10t^3 avoids creases at cell borders. [recall]
- Octaves: total = sum of amp * noise(p * freq), freq doubled and amp halved each step, divided by the sum of amps to stay in 0 to 1.
- Normal green channel: three.js uses OpenGL (Y up); export needs a "DirectX (flip green)" choice. [recall]
- Seamless grid: wrap the cell number by the period before hashing; the period must divide the picture size.
- Seeds: one seed per recipe plus an offset per step; same seed, same picture. Matches our "seed meadow-3" grass set.
