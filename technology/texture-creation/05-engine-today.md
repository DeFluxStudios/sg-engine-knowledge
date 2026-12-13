# Our engine today (smokingames at e0b704b, read only)

## The maker: public/lib/sg-texture-maker.js (1114 lines)
- API: sgTextureMaker.build(recipe, {size}) returns {size, height, rough, ao, color, normal} float arrays, normal in OpenGL convention (:10-15); bytes(maps) gives 8-bit arrays (:922-929); rgba for display (:931); exports at :1109-1113.
- The recipe is the whole state: {version, seed, size, normalStrength, aoStrength, aoInColor, layers} (:25-27). An ordered layer list, not a graph.
- Seamless by construction: positions on a torus, lattice noise and cells wrap by a whole-number period (:20-23, :65), every octave has a whole-number period (:207), shapes wrap, blur and erosion read wrapped neighbors.
- Layer types (:739; defaults :741-749): noise, colorRamp, scatter, erosion, levels, blur.
- Noise kinds (list at :122; labels at public/creators/texture/texture-creator.js:20): value, gradient, cells, cells-edge, cells-far, ridged, strata, cracks, plates, bricks, planks, grid, woodgrain, cups (patterned kinds :126-182).
- Scatter shapes (:308; labels texture-creator.js:19) blade, needle, pebble, twig, leaf, clover, crystal, drift, speck; placement (labels texture-creator.js:24; code :470-520) random, spaced (Poisson disc with wrapped distance, :481), clumped, even.
- Blend modes (:261; labels texture-creator.js:21) mix, add, multiply, max, min, height-wins. Masks (:273; labels texture-creator.js:22) none, another layer, above or below a height, noise patches. Channels (:740) height, roughness, color (code keys keep the British "colour" so saved data loads; shown as Color).
- After the layers (finish, :854-919): normal from Sobel slopes on wrapped height, AO from blurred height minus height, sun shadows across the height (:882), AO into color.
- Presets (:944-1100): Grass, Snow, Forest floor, Sand, Dirt, Rock, Stone, Concrete, Planks, Metal grid and others; plain editable recipes.
- Purity gate TM5: no fetch, Image, import() or require in the source.

## The page: public/creators/texture/
- texture-creator.js (436 lines): layer list with add, select and set, each change an undo step; worker preview (texture-worker.js) at a typed size, default 256 (:252); Flat, Tiled 3x3 and Lit views; Open saved (:334-350); Save sends only the recipe (:356-372); import of free-license photo sets (:375-415).
- effects-mode.js: particle sprite sheets. Route /studio/texture (gameserver.js:557, :1341).

## Server and export
- src/routes/textureCreatorRoutes.js: GET /library (:21); POST /save (:26) with size min 4 and no max (:31-32), refuses a name owned by another set (:38), rebuilds on the server (:39); /source and /import refuse NC, ND and unknown licenses (:56).
- tools/build-texture.js writes color, normal, roughness, height and AO plus recipe, library.json entry and credits; tools/build-texture-ktx2.js writes KTX2 copies.

## Tests (docs/TESTING.md:134-135, tools/texture-maker-test.js:7-70)
TM1 same recipe same bytes; TM2 no step at the wrap larger than inside; TM3 unit normals leaning the right way on 99% of slopes; TM4 presets differ; TM6 size below 4 errors, 2048 builds; TM8/TM11 match the old photos; TM12 no visible tile over 8x8 squares; TM9/TM10 saved sets equal presets and page offers every setting; TM13/TM14 credits and licenses; browser test for undo and save; tools/creators-mainthread-test.js fails any block over 50 ms. No recorded build times at full size.

## Gaps against the tools
| Area | Tools have | We have |
|---|---|---|
| Structure | Graph with branches, reuse, groups, exposed inputs | Layer list; another layer only as a mask |
| Maps | Color, normal, roughness, metal, height, AO, emissive, opacity | Five maps; no metal, emissive or opacity |
| Export | Per-map download, channel packing, DirectX normals, engine setups | PNG and KTX2 inside the library only; OpenGL only (import side has normalDX, routes :53) |
| Filters | Warp by a map, slope blur, directional blur, curves, HSL, gradient map, edge detect, distance, flood fill, curvature | Levels (low, high, gamma), blur, erosion |
| Shapes | Custom shapes, SVG, picture inputs | Fixed shape list; pictures refused by design |
| Presets | Shared libraries, saved fragments | Presets hard-coded at :944 |
| Repeats | Hex tiling material option | Gate TM12 only; ground shader rotation in technology/ground-shader-code/ |
| Speed | GPU, cached steps | CPU worker, full rebuild; not measured |

## 17 Nov 2026: the last photo grounds replaced (branch feat/own-tex-inst)
- dirt, grass005, sand_01 and sandstone_cracks were CC0 photo sets (Poly Haven, ambientCG). They are now Texture Creator sets under the same names, so every scene and game naming them picks them up: presets Packed dirt, Lawn grass, Dry sand, Sandstone cracks (sg-texture-maker.js), built at 2048 (photos were 1024) by tools/build/build-own-grounds.js through build-texture.js saveToLibrary (five maps, recipe, credits own work, library entry, KTX2).
- Colors matched to the photos' means (dirt 0.38/0.32/0.24 vs 0.39/0.32/0.24; sandstone 0.80/0.63/0.47 vs 0.82/0.63/0.45; grass 0.37/0.45/0.15 vs 0.40/0.52/0.17, a little darker).
- Traps: the cracks noise is low on the crack lines; invert makes raised ridges. Two cell layers (plates, cracks) have different salts, so their borders never line up (double lines); use one. The rock picture is read as sRGB: sandstone_cracks_diff's credits row keeps color "srgb" and saveToLibrary now keeps an existing srgb row when a set is saved again.
- Build times at 2048 on CPU: dirt 73 s, grass 133 s, sand 74 s, sandstone 79 s.
