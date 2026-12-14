# Tree generation: methods, libraries and a plan for the Flora Forge

Research notes for roadmap item 17, "Procedural tree maker (space colonisation, seeded) in the Flora Forge" (roadmap/ranked.md:37). This goes deeper than section 2.1 of [models-without-ai.md](models-without-ai.md) (procedural/models-without-ai.md:20-25), which already lists ABOP, Runions 2007, ez-tree, proctree.js and SpeedTree.

Sources were fetched on 9 Oct 2026 unless marked "search copy only". SmokinGames claims were checked against the SmokinGames code at commit 2d9c5a4 on 8 Oct 2026; verdicts are given in place.

## 1. Words used here

- **Mesh**: the 3D shape a game draws, built from small flat triangles. **Triangle count** is how many it has; fewer means faster drawing.
- **Skeleton** (of a tree): just the branch lines and their thickness, before any surface is built.
- **Generalised cylinder**: a tube swept along a branch line, made of rings of points joined by triangles. Most tree tools make bark this way.
- **Leaf card**: one flat rectangle (two triangles) with a picture of a leaf or a leaf cluster on it. Transparent parts of the picture are cut away with **alpha test** (each pixel is either fully shown or fully hidden).
- **Seed**: a number that starts the random number generator. Same seed and same settings give the same tree every time.
- **LOD** (level of detail): simpler copies of a model that are swapped in when the camera is far away.
- **Billboard / impostor**: a single flat picture of the whole tree that turns to face the camera; used for very distant trees.
- **GLB**: the single-file binary form of glTF, an open 3D file format ([three.js GLTFExporter docs](https://threejs.org/docs/pages/GLTFExporter.html)).

## 2. The three methods in plain words

### 2.1 L-systems
An L-system is a word-rewriting game. You start with a short string of letters and a few rules such as "replace F with F[+F]F[-F]". Apply the rules a few times and the string grows. Then a "turtle" reads it: F means "draw forward", + and - mean "turn", [ means "remember where I am" and ] means "go back there", which makes branches ([Prusinkiewicz and Lindenmayer, *The Algorithmic Beauty of Plants*, chapter 1 PDF](http://algorithmicbotany.org/papers/abop/abop-ch1.pdf)).

- Good at: ferns, grasses, weeds, stylised or symmetrical trees; very small recipes.
- Weak at: big natural trees. Branches do not "know" about each other, so they can cross or crowd unless you add extra rules about the environment.
- Hard for a non-expert: the rules are a tiny programming language. Hide them behind presets.

### 2.2 Space colonisation (Runions, Lane and Prusinkiewicz, 2007)
Imagine the crown of the tree as a cloud of invisible "food" dots (**attraction points**). Start with one node at the base. Each round, every food dot pulls on the closest branch tip within a **radius of influence**; each tip grows a small step toward the average direction of the dots pulling it. When a branch gets within the **kill distance** of a dot, the dot is eaten and removed. It stops when no dots remain or none are in range. Branches then get thicker toward the trunk using the **pipe model** (a parent branch is as thick as its children combined, by a power rule), and are wrapped in generalised cylinders ([Runions et al. 2007, paper PDF](http://algorithmicbotany.org/papers/colonization.egwnp2007.large.pdf), steps shown in its figure 2; [paper page](http://algorithmicbotany.org/papers/colonization.egwnp2007.html)).

- The paper shows that the number of dots and the kill distance change the look a lot: many dots with a small kill distance give a dense, fine tree; a larger kill distance gives sparse, open branching (paper, figure with N = 12000/1500 and dk = 2D/20D).
- Good at: natural-looking crowns that fill a chosen shape without branches crossing. The crown shape itself (sphere, cone, umbrella) is the main artistic control.
- Weak at: it makes only the woody skeleton; leaves, bark and twigs still have to be added. It is also slower (many distance checks per round), though fine for one tree in a browser.

### 2.3 SpeedTree-style node trees ("generators")
SpeedTree is the commercial tool used in many games and films ([store.speedtree.com](https://store.speedtree.com)). Instead of growing a tree, you stack **generators**: a trunk generator, then a branch generator that places children along the trunk, then twigs, then leaves. Each level has its own settings (how many, where along the parent, angle, length, droop from gravity), usually as curves. This is also how ez-tree and proctree.js work (sections 3.1 and 3.2).

- Good at: direct, predictable control, and easy to put behind sliders.
- Weak at: with careless settings, branches can collide, because levels do not compete for space.

### 2.4 Which to use
A practical mix: space colonisation for the main branch skeleton (natural shape), generator-style rules for twigs and leaf placement (cheap and controllable), and L-systems only for small plants. All three can be driven by one seed.

## 3. JavaScript / WASM implementations

| Library | Method | License | Latest version | Output | Notes |
|---|---|---|---|---|---|
| **ez-tree** (`@dgreenheck/ez-tree`) by Dan Greenheck | Generator levels (trunk + up to several branch levels) | MIT ([LICENSE](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/LICENSE)) | 1.1.0, 15 Jan 2026 ([npm](https://registry.npmjs.org/@dgreenheck/ez-tree)) | three.js meshes; web app exports PNG and GLB ([README](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/README.md)) | Presets, seed, wind animation, built-in LOD |
| **proctree.js** by Paul Brunt | Generator levels ("levels", "branchFactor", "clumpMax", ...) | BSD 3-clause style in the file header ([proctree.js source](https://raw.githubusercontent.com/supereggbert/proctree.js/master/proctree.js)) | No npm release by the author; a third-party repackage `proctree` 0.1.1 (2017) says MIT ([npm](https://registry.npmjs.org/proctree)) | Plain arrays of vertices, normals, UVs, faces for trunk and twigs ([README](https://raw.githubusercontent.com/supereggbert/proctree.js/master/README.md)) | From 2012; the three.js example uses the removed `THREE.Geometry`, so it needs a small adapter to `BufferGeometry` |
| **lindenmayer** by nylki | L-systems (including classic ABOP syntax with branches and context rules) | MIT ([npm](https://registry.npmjs.org/lindenmayer)) | 1.5.4, Jun 2020 | Strings and turtle callbacks only, no mesh ([README](https://raw.githubusercontent.com/nylki/lindenmayer/main/README.md)) | Good base for grasses and ferns |
| Space colonisation | Runions 2007 | none found as a maintained npm package | | | Small enough to write in-house (a few hundred lines plus a spatial grid for nearest-node search). No WASM tree generator was found that is worth the extra build step; plain JavaScript is fast enough for one tree at a time. |

License notes: MIT and BSD 3-clause both allow commercial use; keep the copyright notice in shipped code. BSD 3-clause also forbids using the author's name to promote the product. The proctree license clash (author file says BSD, repackage says MIT) means: take the code from the author's file and follow BSD.

## 4. Comparison

### 4.1 Output quality
- **ez-tree**: the most game-ready of the three; textured bark, leaf textures by type, tint colors, wind, presets such as "Ash Medium", and LOD levels made from one skeleton so the outline does not "pop" when switching ([README](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/README.md)).
- **proctree.js**: clean, low-poly stylised trees with a single twig mesh; looks dated without good textures.
- **Space colonisation (own code)**: best natural branch layout, but quality depends on what we add on top (leaves, bark, smoothing of joins).
- **L-systems**: best for small plants; trees look rule-made unless tuned.

### 4.2 Triangle counts
No library publishes fixed numbers, because counts depend on settings. Rough arithmetic for a generalised cylinder: triangles ≈ 2 × rings × sides for each branch. For example, a trunk with 12 rings × 8 sides is about 190 triangles; 200 small branches at 4 rings × 5 sides are about 8,000; 2,000 leaf cards at 2 triangles each are 4,000, or 8,000 if each leaf is two crossed cards. This is an estimate, not a measurement. ez-tree's default LODs cut to roughly 40% and 20% of the full count at 100 and 250 units away ([README](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/README.md)). A useful game budget to aim for: near tree under about 20,000 triangles, mid LOD under 5,000, far billboard 2 to 8 triangles (suggested targets, not from a source).

### 4.3 Leaf card handling
- ez-tree: `leaves.billboard` is `Single` (one card) or `Double` (two cards crossed at right angles, so the leaf looks full from any side); also `count`, `size`, `sizeVariance`, `tint`, `alphaTest`. Its LOD step can keep every second leaf, enlarge it ×1.4 and drop the crossed card ([README](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/README.md)).
- proctree.js: one separate "twig" mesh (`vertsTwig`, `uvsTwig`) using a twig-cluster texture, scaled by `twigScale` ([README](https://raw.githubusercontent.com/supereggbert/proctree.js/master/README.md)).
- Own space colonisation: place cards at branch tips that ate attraction points last; the tip direction gives the card's angle.

## 5. Baking bark and leaf textures procedurally

"Baking" means drawing a texture once into an image so the game does not compute it each frame. ez-tree picks bark and leaf looks from built-in types (`BarkType`, `LeafType`) ([README](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/README.md)); for a fully procedural path with no image downloads:

1. **Bark color and normal map**: on a hidden canvas, draw stretched noise (simplex noise, a smooth random pattern; [simplex-noise.js](https://raw.githubusercontent.com/jwagner/simplex-noise.js/main/README.md)), much taller than wide so it looks like vertical cracks. Darken the crack lines. Turn the same height pattern into a **normal map** (an image that fakes small bumps for lighting) by comparing neighboring pixels. Make it **tile** (wrap seamlessly) so it can repeat up the trunk.
2. **Leaf atlas**: draw 4 to 8 leaf shapes into one image (an **atlas**, several pictures packed into one texture) from simple outlines (ellipse, lobed oak, needle cluster), fill with a color gradient and a vein line, transparent background. One image means one material, which is cheaper to draw.
3. **Season color**: do not bake new images per season; multiply the leaf texture by a tint color (ez-tree already has `tint`), or blend between a summer and autumn color by a 0-1 value, with a little per-leaf random shift so the crown is not flat.
4. Save canvases as PNG or WebP; three.js's exporter supports `EXT_texture_webp` ([GLTFExporter docs](https://threejs.org/docs/pages/GLTFExporter.html)).

Material Maker (MIT) is an offline alternative for richer bark sets, already noted at procedural/models-without-ai.md:48.

## 6. Minimum controls for a non-expert

Six sliders, everything else hidden in a species preset:

| Control | What the user sees | What it drives |
|---|---|---|
| Height | "Short ... Tall" | trunk length and crown size together |
| Trunk | "Thin ... Thick" plus a "straight ... twisted" toggle | base radius; ez-tree `gnarliness` on level 0 |
| Branchiness | "Sparse ... Bushy" | number of attraction points and kill distance (space colonisation), or `children`/`levels` (generators) |
| Leaf density | "Bare ... Full" | leaf `count` and `size` (bigger leaves when fewer, to keep coverage) |
| Season color | Spring / Summer / Autumn / Winter, or one slider | leaf tint; Winter hides leaves |
| Seed | number plus a "dice" button | the random start; same seed, same tree |

Plus one dropdown: species preset (oak, pine, birch, palm, bush), which sets crown shape, branch angles and leaf type. Advanced options can sit behind a "More" panel.

## 7. Exporting a game-ready GLB with a distance billboard

1. Build three versions from **one skeleton**: full, medium (fewer rings, fewer but larger leaves) and far. ez-tree's `generateLODs()` or `createGeometry(detail)` already do the first two ([README](https://raw.githubusercontent.com/dgreenheck/ez-tree/main/README.md)).
2. **Billboard**: render the full tree with a transparent background from 8 angles around it (optionally one from above) into one atlas image, with matching normal maps if possible. At run time show a single card that faces the camera and picks the closest angle. Store it as a quad mesh with that atlas.
3. **Export**: use three.js `GLTFExporter` with binary output to get a .glb ([docs](https://threejs.org/docs/pages/GLTFExporter.html); `three` 0.186.1 was current on 9 Oct 2026; 0.187.0 has been the latest since 30 Oct 2026, MIT, [npm](https://registry.npmjs.org/three) [checked 13 Dec 2026: https://registry.npmjs.org/three]). Note from the ez-tree README: exporting a tree made with `generateLODs()` puts every level into the GLB, so name the nodes clearly (e.g. `LOD0`, `LOD1`, `Billboard`).
4. **Telling engines which is which**: the glTF extension `MSFT_lod` lists lower-detail nodes for a node so engines can pick by distance ([MSFT_lod spec](https://raw.githubusercontent.com/KhronosGroup/glTF/main/extensions/2.0/Vendor/MSFT_lod/README.md)). three.js's exporter does not list it among supported extensions ([docs](https://threejs.org/docs/pages/GLTFExporter.html)), so either add it in a small post-step or rely on node names plus a side-car file.
5. Keep two materials only (bark, leaves), alpha test on leaves, and put wind weight in a custom vertex attribute if the engine supports wind (not the vertex color alpha: with vertex colors on, three.js multiplies a 4-component color's alpha into opacity, which would cut alpha-tested leaves). Do not put it in the vertex color RGB: [foliage lighting](../technology/foliage-lighting.md) bakes canopy shading (ambient occlusion) into the `color` attribute, which three.js multiplies into the leaf color when `vertexColors` is on, so wind weights there would darken the leaves. Section 4.3 above suggests crossed `Double` leaf cards with alpha test; the foliage lighting page covers the lighting problems of exactly that case.
6. Store the recipe (preset + six controls + seed) next to the GLB so the same tree can be rebuilt.

**SmokinGames fit (checked at SmokinGames commit 2d9c5a4)**: (1) Step flow of recipe, preview, build, checks and add: **Confirmed**. The five steps are reset together at public/flora-forge/flora-forge.js:113 and marked done at :188 (recipe), :396 (preview), :250 (checks) and :295 (add). (2) Recipe sent to a server-side build: **Confirmed**. The browser posts the recipe at public/flora-forge/flora-forge.js:187 (the recipe itself is built at :170-180, not :168); the route is src/routes/floraForgeRoutes.js:67, which calls enqueueBuild in src/services/FloraForgeService.js:364. (3) Existing LOD and picture side-car steps: **Partly**. They are not separate steps; they are part of the build. The recipe carries a list of detail tiers named lod0, lod1 and so on (src/services/FloraForgeService.js:323-331), the checks require every tier to be built (:487), and a tree 1.5 m or taller gets a distance picture checked at :505-511. At play time a lod1 model wins over the picture as the far tier (:631-635). The browser form currently sends only one tier (public/flora-forge/flora-forge.js:174). So a "Grow" recipe kind would plug in at the recipe step (public/flora-forge/flora-forge.js:170) and the GLB from section 7 would go through the existing build, tiers, distance picture and checks.

## 8. Suggested path
1. Prototype with ez-tree (MIT) for the generator part, preview and LOD.
2. Write a small space-colonisation module that outputs a skeleton ez-tree-style meshing can wrap (or replace ez-tree's branch levels 0-1 with it).
3. Add canvas-baked bark and leaf atlas (section 5), then the billboard and GLB export (section 7).
4. Keep lindenmayer (MIT) for grasses and ferns later.
