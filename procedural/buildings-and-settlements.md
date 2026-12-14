# Buildings and settlements: grammars, tile solvers, kits, roads and a "Village maker"

Checked 10 Oct 2026. This page goes deeper than the buildings part of [models-without-ai.md](models-without-ai.md) (section 2.3, which already covers Müller 2006, CityEngine and the original WFC). It serves roadmap item 32 in [../roadmap/ranked.md](../roadmap/ranked.md) (line 59). License words (CC0, MIT and so on) are explained in [asset-licenses.md](asset-licenses.md).

How dates were found: github.com and its API could not be reached, so "last release" means the publish time of the newest version in the npm registry (the public package list for JavaScript), read from `https://registry.npmjs.org/<name>`. Where a project is not on npm, the date is marked "not checked".

## 1. The methods in plain words

- **Shape grammar (CGA)**: a list of rules that keep splitting a box: building into floors, floor into bays, bay into a window or door. Same rules plus a different seed (the number that drives all random choices) give a different house. Background in models-without-ai.md section 2.3. No maintained JavaScript library was found; the rules are short enough to write by hand.
- **Wave function collapse (WFC)**: a grid is filled from tiles; each cell may only take a tile that its neighbors allow, and the solver always settles the most constrained cell next. Good for house footprints, walls and roofs on a small 3D grid.
- **Townscaper-style irregular grid**: the game Townscaper runs WFC on a grid of four-sided cells that are not squares. The grid is made by merging random triangles in a hexagon, splitting everything into quads and smoothing it. A step-by-step write-up (code in C#) is at [Sylves Townscaper tutorial](https://boristhebrave.com/docs/sylves/1/articles/tutorials/townscaper.html). A C++ version with no license file is [HexagridRelaxing](https://github.com/CedricGuillemet/HexagridRelaxing) (README read from raw.githubusercontent.com; no LICENSE file found, so not usable). No JavaScript version was found.
- **Modular kit snapping**: kit pieces are made on a fixed grid (for example 2 m or 4 m), so a placer only has to put a piece on a grid point and turn it by 0, 90, 180 or 270 degrees. This is what makes WFC and grammars practical.
- **Procedural interiors**: the same splitting idea indoors: split the footprint into rooms, put doors on shared walls, then drop furniture against walls. Best done later, and only for houses the player can enter.
- **Road and path networks**: either grow roads from a seed point with rules (the "L-system" road growth of [citygen](https://github.com/t-mw/citygen)), or connect houses to the village center with a shortest-path search on the terrain where steep slopes cost more (A*, a standard shortest-path method).
- **Village layout that follows terrain**: pick spots spread evenly (Poisson disk sampling: random points that keep a minimum gap), throw away spots that are too steep, in water or too far from the road, then turn each house to face the nearest road.

## 2. Open-source JavaScript pieces

| Project | Does | License | Last release (how) | Notes |
|---|---|---|---|---|
| [wavefunctioncollapse](https://registry.npmjs.org/wavefunctioncollapse) (kchapelier) | 2D WFC, overlapping and simple-tiled models | MIT ([LICENSE](https://raw.githubusercontent.com/kchapelier/wavefunctioncollapse/master/LICENSE)) | 2.1.0, npm record modified 28 Jun 2022 | Straight port of mxgmn's original; small, quiet but stable. 2D only, so 3D needs layering. |
| [ndwfc](https://github.com/LingDong-/ndwfc) (Lingdong Huang) | WFC in 2D, 3D or more, endless canvas, web workers | MIT ([LICENSE](https://raw.githubusercontent.com/LingDong-/ndwfc/master/LICENSE)) | not on npm; not checked | Best fit for a 3D house grid; demo-quality code. |
| [citygen](https://github.com/t-mw/citygen) | Road growth for a city, interactive | MIT ([LICENSE](https://raw.githubusercontent.com/t-mw/citygen/master/LICENSE)) | not on npm; not checked (README says it now builds with Vite) | Good reference for road rules; city scale, not village. |
| [MapGenerator](https://github.com/probabletrain/mapgenerator) | Roads, plots, buildings from flow fields (TypeScript) | LGPL-3.0 ([README](https://raw.githubusercontent.com/probabletrain/MapGenerator/master/README.md), "License" section) | not on npm; not checked | LGPL means changes to the library itself must be shared; read only for ideas. |
| [poisson-disk-sampling](https://registry.npmjs.org/poisson-disk-sampling) | Evenly spread random points | MIT | 2.3.1, 5 Jun 2022 (npm) | Takes a custom random function, so it can be seeded. |
| [ngraph.path](https://registry.npmjs.org/ngraph.path) | A* shortest path on a graph | MIT | 1.6.1, 18 Nov 2025 (npm) | Paths across a terrain grid. |
| [PathFinding.js](https://github.com/qiao/PathFinding.js) | A* on grids | MIT (stated in [README](https://raw.githubusercontent.com/qiao/PathFinding.js/master/README.md); npm record has no license field) | 0.4.18, 10 May 2016 (npm) | Old; ngraph.path is preferred. |
| [seedrandom](https://registry.npmjs.org/seedrandom) | Random numbers from a seed | MIT | 3.0.5, 17 Sep 2019 (npm) | Old but tiny; a 10-line generator is just as good. |
| [delaunator](https://registry.npmjs.org/delaunator) | Triangulates points (for linking houses into a path network) | ISC | 5.1.0, 23 Mar 2026 (npm) | Active, fast. |

Quality is judged from READMEs only; no code was run. Package links point at the npm registry record, which loads here; the npmjs.com and github.com pages could not be opened from this network, so each GitHub project was checked through its raw.githubusercontent.com files instead.

## 3. Free modular building kits

| Kit | Pieces | License (where read) |
|---|---|---|
| [Kenney Fantasy Town Kit](https://kenney.nl/assets/fantasy-town-kit) | 160 files: walls, roofs, town pieces (v2.0 remake) | CC0, kit page |
| [Kenney Modular Buildings](https://kenney.nl/assets/modular-buildings) | 100 files (v2.1 remake) | CC0, kit page |
| [Kenney City Kit (Suburban)](https://kenney.nl/assets/city-kit-suburban) | 40 files, whole houses | CC0, kit page |
| [Kenney Castle Kit](https://kenney.nl/assets/castle-kit) | 75 files, walls and towers | CC0, kit page |
| [Quaternius Medieval Village MegaKit](https://quaternius.itch.io/medieval-village-megakit) | Free "Standard" tier; full kit 300+ grid-snapping walls, roofs, doors, stairs | CC0 on the [itch.io page](https://quaternius.itch.io/medieval-village-megakit) and [OpenGameArt](https://opengameart.org/node/174568); the [Quaternius page](https://quaternius.com/packs/medievalvillagemegakit.html) does not show it in plain HTML |
| [Quaternius Ultimate Modular Ruins](https://quaternius.com/packs/ultimatemodularruins.html) | 90 models | CC0, kit page |

Warning: Quaternius published a new [Quaternius Asset License (QAL) v1.0](https://quaternius.com/license.html), dated 28 Aug 2026. It allows free use in games without credit, but forbids passing the models on as assets, "whether for free or for payment". That is not CC0. A Studio asset library that lets users download the raw models could break it. Before adding any Quaternius pack, check which license came in that exact download, and keep the copy from the CC0 release if that is the one we have. In short: the pack pages still say CC0, while the site-wide QAL v1.0 (28 Aug 2026) says the version in force when you obtained the asset governs [checked 13 Dec 2026: https://quaternius.com/license.html and the pack pages linked above]. Kenney pages still say CC0.

## 4. SmokinGames today (checked against smokingames commit 481b2a2)

- **Kenney building pieces and grid size.** **Wrong: there are none.** The Kenney packs on disk are character and animal packs only: data/academy/models/kenney-raw/ holds animated-characters-1/2, blocky-characters, cube-pets and mini-characters-1; the converted folder data/academy/models/kenney-draco/ has 24 kenney_animal-* and 18 kenney_character-* files, and public/sg-assets/parts/ holds animal parts cut from them (for example public/sg-assets/parts/kenney-beaver-torso.glb). data/academy/models/kenney-raw/mini-dungeon.zip is a broken 7.6 KB file (unzip: "End-of-central-directory signature not found"). No Fantasy Town, Modular Buildings, City or Castle kit is present, so there is no grid size to read. A kit has to be downloaded first.
- **Quaternius files and license.** **Partly.** Only one Quaternius item is present: the Universal Animation Library (Standard), in assets_src/animations/quaternius-ual/ (ual.zip, src/ual-standard.glb), served as /sg-assets/characters/anims.glb (public/lib/sg-scene-manager.js:474). It is recorded as "CC0" with an OpenGameArt link (public/sg-assets/characters/credits.json:122-127), but no license text file came with the download (the folder has only the zip, the GLB and a Godot folder). No Quaternius building kit is present, so the new QAL license does not touch anything we have yet.
- **Terrain height and slope; seeded random.** **Confirmed, with detail.** Height at a world point: window.sgTerrainHeightAt(x, z) (public/lib/sg-terrain-manager.js:4194) and sgTerrainHeightAtOrNull (line 4204), built on _sampleHeight (line 373). There is no slope function, but the scatter code already does the slope test this page needs: two extra height samples one meter away, rejected when the rise is above maxSlope (sg-terrain-manager.js:2430-2437), plus altitude limits minY/maxY (line 2428). Seeded random already exists twice: _seededRng, a small linear generator (sg-terrain-manager.js:105-111, used with region.seed at line 2307), and FNV-1a hashing into mulberry32 (public/lib/sg-character.js:84-113). So seedrandom is not needed.
- **How placed models and their collision boxes are saved.** **Partly.** A placed model is saved in the scene as an entry with id, url, transform {px, py, pz, rx, ry, rz, s} and physics {body, mass, restitution, friction} (shape shown at public/lib/sg-scene-manager.js:3489-3490). The box itself is not saved: at load the physics manager measures the mesh bounding box and makes a cannon-es Box of that size, or a sphere when body is 'sphere' (public/lib/sg-physics-manager.js:80-109). Collision layer and mask are optional saved fields (sg-scene-manager.js:2269-2273). So a Village maker only has to write ordinary model entries with physics.body 'box'; one box per house piece is what it gets anyway.
- **three.js version.** node_modules/three/package.json says 0.182.0, but the engine does not serve that copy. Pages load /cdn/three/build/three.module.min.js (src/views/developer/studio.html:6507, 8202), and /cdn serves public/lib (gameserver.js:513-524), where public/lib/three/build/three.core.js:6 says REVISION '184'. Frozen releases use public/lib/vendor/three-fba800cdc621/, also r184 (build/three.core.js:6, served at /cdn/vendor, gameserver.js:503-507). The npm copy is two versions behind what players get.
- Related plans: [../mmobuilder/voxel-world-generators.md](../mmobuilder/voxel-world-generators.md) and the "Kits" idea in [../mmobuilder/asset-oriented-programming.md](../mmobuilder/asset-oriented-programming.md) section 5, which fits a kit that carries its own snapping rules; Forge plans in [../forges/forge-roadmap.md](../forges/forge-roadmap.md).

## 5. Proposal: "Village maker"

A Studio panel with plain labels:

- **Kit**: pick a building kit (start with Kenney Fantasy Town Kit, CC0).
- **Seed**: a number; same seed, same village. A "New village" button picks a new one.
- **Number of houses**, **Village size**, **Steepest slope allowed**, **Keep away from water**.
- **Make village** and **Clear village**.

Steps under the hood:
1. Pick house spots with seeded Poisson disk sampling inside the chosen circle; drop spots that are too steep or wet.
2. Choose a center (the flattest spot), link spots with delaunator, keep the shortest links, and lay paths with ngraph.path where slope adds cost.
3. For each house: a seeded mini-grammar picks a footprint (1x1 to 2x3 grid cells), 1 or 2 floors, and a roof; later swap in ndwfc for richer shapes.
4. Snap pieces to the kit grid, turn the door to face the path, sit the floor at the lowest corner height and add a foundation piece to hide the gap.
5. Output ordinary placed models plus box colliders, so the game server only sees boxes (as in models-without-ai.md section 2.3).
6. Each kit ships a small rules file: piece names, grid size, which sides join. That is the "Kit" idea from mmobuilder.

Order: steps 1, 2, 4, 5 with whole Kenney houses first (size S-M), then the grammar (M), then WFC (M-L), then interiors (L).

## What this means for us

The cheapest parts are the ones the code already has. Spot picking with a slope and height test is already written for plant scatter (sg-terrain-manager.js:2427-2437), terrain height is one call, and seeded random exists, so step 1 of the Village maker is mostly reuse; only poisson-disk-sampling (tiny, MIT) would be new. Step 5 is nearly free too: saved models with physics.body 'box' already get a box collider sized from the mesh. Paths (step 2, delaunator plus ngraph.path) are small new code. The real first cost is the kit itself: no Kenney or Quaternius building pieces are in the repo, so step zero is to download one CC0 Kenney kit (Fantasy Town first), keep its License.txt beside it, and write its rules file (pieces, grid size, joining sides). Whole Kenney houses placed by the scatter-style picker are the cheapest working village; the grammar, WFC and interiors stay later, as ranked above.
