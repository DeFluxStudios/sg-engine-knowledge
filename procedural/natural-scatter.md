# Natural scatter: placing plants the way real ecosystems do

Research notes on how games imitate real plant communities when they scatter trees, bushes, grass and rocks over land. This page is about *where* things go. How a single tree is built is in [tree-generation.md](tree-generation.md); other non-AI modeling methods are in [models-without-ai.md](models-without-ai.md); the land itself (heightmaps, erosion, horizon-scale terrain) is in [../technology/terrain-and-deformation.md](../technology/terrain-and-deformation.md). Those pages are linked rather than repeated.

Sources were fetched on 10 Oct 2026 unless marked "search copy only". SmokinGames statements were checked against the smokingames code at commit 481b2a2 (engine v109) on 10 Oct 2026; each carries a file:line.

**three.js version.** Two versions are on disk. `node_modules/three` is 0.182.0 (`node_modules/three/package.json`, `package.json:43` asks for `^0.182.0`). The copy the engine actually serves is r184: pages load `/cdn/three/build/three.module.min.js` (`src/views/developer/studio.html:8202`), `/cdn` is `public/lib` (`gameserver.js:513-524`), and `public/lib/three/build/three.core.js` says `REVISION = '184'` (the minified core says the same). So browser answers depend on r184, not 0.182.

**Update 6 Dec 2026:** plants can now be saved as a seed and rules; see the last section. Sections 2 and 5 describe engine v109. Spacing (`minGap`) and even placement exist since then (`public/lib/sg-terrain-manager.js:5340`, `:5665`; tools/scatter-rules-test.js), so their "no minimum gap" claims are out of date; the rest was not checked again.

## 1. Words used here

- **Scatter**: placing many copies of a few models (trees, grass, stones) across land by rules instead of by hand.
- **Instance**: one placed copy of a model. Drawing thousands of copies of the same model in one go is called **instancing**.
- **Blue noise**: a spread of points that is random but even, with no clumps and no big holes. It looks natural to the eye. (The name comes from sound: the pattern has little "low-frequency" variation.)
- **Poisson disc sampling**: one way to make blue noise. Every point keeps at least a set distance *r* away from every other point, like coins on a table that may not overlap.
- **Mask / map**: a grayscale picture laid over the land, where each pixel's brightness means something (how wet, how steep, how shaded). Rules read these maps.
- **Density map**: a mask that says how many plants per square meter to place at each spot.
- **Ecotope**: Guerrilla Games' word for a type of environment (for example "dry pine forest") that bundles which plants, colors, weather, sounds and animals belong there ([Horizon slides, p. "Ecotope describes environment"](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf)).
- **Succession**: the order in which plant communities replace each other over years, for example grass, then shrubs, then young trees, then old forest.
- **Self-thinning**: in a crowded stand, plants grow, shade each other, and the weak ones die, so you end up with fewer, bigger plants ([Deussen et al. 1998](https://algorithmicbotany.org/papers/ecosys.sig98.pdf), section on self-thinning).
- **GPU**: the graphics chip. Running placement on it means many spots are worked out at once.

## 2. Techniques

Each technique below lists what it looks like, its cost, and a plain control the Studio could expose (a one-word label and a suggested default). The defaults are starting suggestions from this research, not measured values.

### 2.1 Poisson disc / blue-noise placement

**How it works.** Bridson's 2007 method keeps a background grid with cells of size r/√n (n = number of dimensions), so each cell holds at most one point. It keeps a list of "active" points; it picks one, tries up to *k* random spots in the ring between r and 2r around it, and accepts the first spot that is far enough from all neighbors (checked using only nearby grid cells). If all *k* tries fail, the point is retired. The paper suggests k = 30 and shows the running time grows only in step with the number of points ([Bridson 2007, PDF](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf)).

**What it looks like.** Even, natural spacing: no two trees touch, but no grid pattern shows. On its own it looks a little *too* tidy, like a planted orchard, which is why it is usually mixed with the clustering rules in 2.2.

**Cost.** Linear in the number of points ([Bridson 2007](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf)). No published timing exists for browsers on a stated device; measure locally.

**JavaScript libraries.**
- `poisson-disk-sampling` 2.3.1, MIT license, published 5 Jun 2022; supports any number of dimensions and a variable distance (so a density map can change spacing) ([npm registry record](https://registry.npmjs.org/poisson-disk-sampling)).
- `fast-2d-poisson-disk-sampling` 1.0.3, MIT license, published 28 May 2022; 2D only, fixed distance ([npm registry record](https://registry.npmjs.org/fast-2d-poisson-disk-sampling)).

**Studio control.** `Spacing` - minimum gap between plants, default 3 m for trees, 0.3 m for grass clumps.

**SmokinGames: Wrong to assume either is missing, but no Poisson disc.** The Biome Painter scatters with plain seeded random spots (`public/lib/sg-terrain-manager.js:2420-2421`), from a seeded generator (`public/lib/sg-terrain-manager.js:104`). ~~There is no minimum gap between plants anywhere in the file (no spacing or distance rule).~~ Out of date: a minimum gap (`minGap`) exists by engine v203 (see the 6 Dec update note at the top). Count comes from `density` times area (`public/lib/sg-terrain-manager.js:2323`).

### 2.2 Clustering and competition rules

**How it works.** Real plants clump (seeds fall near the parent) and also compete (big plants shade or crowd out small ones). Deussen et al. 1998 start from an initial spread of plants, then simulate growth where each plant is a circle; when circles overlap, the smaller plant is dominated and may die. This produces self-thinning and, with several species, segregation into patches ([Deussen et al. 1998](https://algorithmicbotany.org/papers/ecosys.sig98.pdf)). Unreal's Procedural Foliage tool works the same way in a game editor: each foliage type has seeds, a spread distance, a number of steps, a **Collision Radius**, a **Shade Radius**, an **Overlap Priority** (who wins when two collide) and a **Max Age** ([Unreal procedural foliage docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-foliage-tool-in-unreal-engine)). The tutorial values there include Num Steps 4, Initial Seed Density 0.125, Average Spread Distance 100 (same page).

**What it looks like.** Groves and clearings, a few big old trees with young ones around the edges, mixed species sorted into patches instead of evenly mixed.

**Cost.** It is a simulation, so it runs once at edit time, not every frame. Deussen et al. reported 35 minutes for 25 simulation steps on a 150 MHz SGI Indy in 1998 ([paper](https://algorithmicbotany.org/papers/ecosys.sig98.pdf), results section); modern machines are far faster, but no current browser timing is published.

**Studio controls.** `Clumping` - 0 (even) to 1 (tight groves), default 0.4. `Crowding` - how strongly big plants kill small ones, default 0.5.

### 2.3 Plant succession (age of the land)

**How it works.** The same competition simulation, run for more steps, moves from many small plants to fewer large ones (Deussen et al. show stages of self-thinning in their figures ([paper](https://algorithmicbotany.org/papers/ecosys.sig98.pdf))). Unreal's foliage tool imitates this with Max Age and growth settings, so later steps give bigger, older instances ([Unreal docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-foliage-tool-in-unreal-engine)). The EcoBrush work by Gain and others lets artists paint ecosystem types and fills them from pre-simulated examples, so the slow simulation is done once and reused ([EcoBrush, HAL record](https://hal.science/hal-01519852)).

**What it looks like.** A slider from "freshly burnt meadow" to "old forest".

**Cost.** Edit-time only. Reusing pre-simulated patches (EcoBrush approach) avoids running the simulation for each world.

**Studio control.** `Age` - 0 (young meadow) to 100 years (old forest), default 40.

### 2.4 Moisture, light and slope maps

**How it works.** Rules read masks of the land. Horizon Zero Dawn's world data is "a collection of 2D maps" (terrain height, object height, water height, roads and more), streamed in sections, and placement graphs combine these into a density for each asset type ([Horizon slides](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf)). Deussen et al. also drive placement from painted terrain maps ([paper](https://algorithmicbotany.org/papers/ecosys.sig98.pdf)). Typical masks: wetness (distance to water, valley floors), sunlight (which way a slope faces, shade from bigger plants), and slope (steepness from the heightmap; see [terrain-and-deformation.md](../technology/terrain-and-deformation.md) for heightmaps).

**What it looks like.** Reeds by rivers, bare rock on cliffs, ferns in damp hollows, dry grass on sunny ridges.

**Cost.** Small: a few texture reads per placement point. Making the maps (e.g. a wetness map) is a one-off step when the land changes.

**Studio controls.** `Wetness` - prefer wet / dry, default 0 (no preference). `Steepness` - steepest slope allowed, default 35 degrees for trees. `Sun` - shade-loving to sun-loving, default 0.

**SmokinGames: Partly.** Slope: yes, as a per-plant rule `maxSlope` (rise per meter), tested with two extra height samples, not a map (`public/lib/sg-terrain-manager.js:2430-2437`). Height band: yes, `minY`/`maxY` (`public/lib/sg-terrain-manager.js:2427-2428`). Water distance, wetness and sun maps: none found in the scatter code; low ground near water is only approximated with `maxY` (e.g. `public/lib/sg-terrain-manager.js:535`).

### 2.5 Forest edges

**How it works.** In Horizon, artists paint a tree line or move a road and the placement updates automatically, because roads and painted areas are just more maps feeding the density rules ([Guerrilla talk page](https://www.guerrilla-games.com/read/gpu-based-procedural-placement-in-horizon-zero-dawn)). An edge is made by fading density near a boundary and swapping which species are allowed: shrubs and small trees in a band outside the forest, big trees inside.

**What it looks like.** A soft, layered border (grass, bushes, young trees, then forest) instead of a hard wall of trunks.

**Cost.** Small: a distance-to-edge map plus per-species rules.

**Studio control.** `Edge` - width of the soft border, default 15 m.

### 2.6 Undergrowth under canopy

**How it works.** Layered placement: big trees go first, then their crowns become a shade map that controls what goes under them. Unreal's foliage types have "Can Grow in Shade" and "Spawns in Shade" switches for exactly this ([Unreal docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-foliage-tool-in-unreal-engine)). Horizon places in layers too, using "layered dithering" so layers with different footprints share one density map ([Horizon slides](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf)). (**Dithering** here means turning a smooth gray density into on/off placement points, like a newspaper photo made of dots.)

**What it looks like.** Ferns and moss under trees, grass in clearings, and nothing growing through tree trunks.

**Cost.** One extra pass per layer.

**Studio control.** `Undergrowth` - amount of low plants under trees, default 0.6.

### 2.7 Wind

**How it works.** Ghost of Tsushima uses many simple, fast simulations driven by one shared wind direction so that cloth, particles and "millions of blades of grass" all react together; the talk says these are "not always perfectly accurate, but … quite fast" ([GDC Vault: Blowing from the West: Simulating Wind in Ghost of Tsushima](https://www.gdcvault.com/play/1027124/Procedural-Grass-in-Ghost-of)). Its grass is generated per blade on the GPU, each blade with its own look and animation ([GDC Vault: Procedural Grass in Ghost of Tsushima, Eric Wohllaib](https://gdcvault.com/play/1027214/Blowing-from-the-West-Simulating)). Note: on GDC Vault the two URLs' text slugs are swapped; the links above go to the stated talks. The full talks are behind a GDC Vault membership; only the public summaries were read.

**What it looks like.** Waves rolling across grass fields, trees bending the same way as flags and smoke.

**Cost.** The public summaries give no frame-time numbers; none found.

**Studio controls.** `Wind` - strength 0 to 1, default 0.3. `Direction` - compass angle, default 270 (from the west).

### 2.8 Seasonal variation

**How it works.** Horizon's ecotopes control coloring as well as which assets appear ([Horizon slides](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf)). A common, cheap approach is a per-instance random number plus a global season value that shifts leaf color and hides some leaf cards; no primary source with numbers was found for a specific game, so treat this as a suggestion.

**What it looks like.** Trees turning yellow at slightly different times instead of all at once.

**Cost.** Very small: a color change in the shader.

**Studio control.** `Season` - spring, summer, autumn, winter; default summer.

## 3. Whole systems in shipped games and tools

### 3.1 Horizon Zero Dawn (Jaap van Muijden, GDC 2017)

Talk page: [GDC Vault](https://gdcvault.com/play/1024120/GPU-Based-Run-Time-Procedural); slides: [Guerrilla PDF](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf). Main points from the slides:
- Placement started on the CPU and moved to the GPU; it builds the world around the player at run time, not ahead of time.
- Procedural placement is used "for all nature": 500+ asset types, 100,000+ objects in scene, about 250 microseconds average GPU load. The slides do not state the hardware; the game shipped on PlayStation 4, so this is most likely a PS4 figure, but that is an inference.
- Steps: build a density map from world maps and artist logic, then dither it into points, scaled to each asset's footprint.
- Ecotopes decide assets, distribution, color, weather, effects, sound and wildlife.

### 3.2 Unreal Engine PCG and Procedural Foliage

Unreal's PCG (Procedural Content Generation) framework is a node graph for scattering and building content in the editor or at run time ([PCG overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview)). The older Procedural Foliage tool is the competition/aging simulation described in 2.2 ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-foliage-tool-in-unreal-engine)). Both are good references for which controls artists expect.

### 3.3 Research systems

- Deussen et al. 1998: terrain maps, competition simulation, then grouping similar plants into a few representative models to save memory ([PDF](https://algorithmicbotany.org/papers/ecosys.sig98.pdf)). The ACM page (dl.acm.org/doi/10.1145/280814.280898) refused our download, so the author-hosted PDF was used.
- Gain et al. 2017, EcoBrush: paint ecosystems on a large landscape and get consistent results quickly ([HAL record](https://hal.science/hal-01519852)).

## 4. Suggested order for the Studio

1. ~~Poisson disc spacing with a density map (`Spacing`) - biggest visual gain for little work.~~ Done: the engine has had a minimum gap (`minGap`) and even placement by v203 (see the 6 Dec update note at the top).
2. Slope, wetness and sun masks (`Steepness`, `Wetness`, `Sun`).
3. Layering: trees, then shade map, then undergrowth (`Undergrowth`, `Edge`).
4. Edit-time competition and aging (`Clumping`, `Crowding`, `Age`).
5. Wind and season in the shader (`Wind`, `Direction`, `Season`).

Fit with the existing engine is in section 5 and the closing paragraph.

## 5. Checked against SmokinGames (commit 481b2a2)

- Whether the engine already scatters vegetation, and how. **Confirmed it scatters; method is random, not Poisson disc.** Biome regions scatter flora with InstancedMesh (`public/lib/sg-terrain-manager.js:7`, `public/lib/sg-terrain-manager.js:2370`); spots are uniform random (`public/lib/sg-terrain-manager.js:2420-2421`). Clumping already exists as an opt-in `cluster: { size, radius }` with gaussian offsets around seeded centers (`public/lib/sg-terrain-manager.js:2345-2366`, `public/lib/sg-terrain-manager.js:2410-2417`), used by many biome presets (e.g. `public/lib/sg-terrain-manager.js:559`). No competition, crowding or aging rule.
- Whether terrain exposes slope, height and water-distance data. **Partly.** Height and slope are sampled per spot (`public/lib/sg-terrain-manager.js:2426-2437`); there is no water-distance, wetness or sun map.
- Whether instancing is used. **Confirmed.** One InstancedMesh per model part (`public/lib/sg-terrain-manager.js:2369-2383`), with a cheaper far tier swapped by distance (`public/lib/sg-terrain-manager.js:2395-2398`). Frustum culling is off for these meshes (`public/lib/sg-terrain-manager.js:2378`). How many instances target devices handle was not measured here.
- Whether there is a wind or season value in the shaders. **Partly.** Wind: confirmed; foliage sways in the vertex shader from one shared wind uniform fed by the sky's `sgWind()` (`public/lib/sg-terrain-manager.js:782-845`, `public/lib/sg-sky-manager.js:3033`). Season: the sky works out a season name (`public/lib/sg-sky-manager.js:2542`), but nothing in the scatter shaders reads it; autumn is a separate biome preset instead (`public/lib/sg-terrain-manager.js:737`).
- Where these controls would sit in the Studio. **Partly.** Scatter rules live in biome definitions (`public/lib/sg-terrain-manager.js:445-780`) and custom biomes (`public/lib/sg-terrain-manager.js:402-428`); the Studio stores painted regions as `biomeRegions` (`src/views/developer/studio.html:8984-8991`). No Studio control for `maxSlope` or `cluster` was found in `studio.html`; they are set in biome data.
- Undergrowth under canopy (2.6). **Wrong to expect a shade pass.** Ground cover is placed independently of trees; the presets say it is "scattered uniformly beneath them" (`public/lib/sg-terrain-manager.js:544`).

## What this means for us

The cheapest items are the ones that bend code we already have. Clumping (2.2, first half) and slope (2.4, slope part) are already built as `cluster` and `maxSlope`; the cheap win is giving them Studio controls (`Clumping`, `Steepness`) so they are not set only in biome data. ~~Next cheapest is spacing (2.1): add a minimum gap check inside the existing placement loop (`public/lib/sg-terrain-manager.js:2408-2437`) using a small grid, which turns the random spots into blue noise without a new library.~~ Done by v203 (`minGap`; see the 6 Dec update note at the top). Season (2.8) is also cheap: the sky already knows the season, so a per-instance color shift reading it is a small shader change next to the wind sway. Wind (2.7) is done. Wetness/sun masks, forest edges, a canopy shade pass for undergrowth, and competition/aging (2.3) are new work, because there are no water-distance or shade maps and no simulation today.

## Plants saved as seed and rules (engine v203, 5-6 Dec 2026)

Read at SmokinGames 1f8cf6e.

- **What it does:** a painted region used to save every plant. Now it can save its seed, its rules and your hand edits (plants deleted, moved or added), and the plants grow again at load (`sgScatterRules`, `public/lib/sg-terrain-manager.js:912-992`; the Studio holds the same block).
- **Studio:** each region card has Plants saved as: Rules or Every plant (`studio.html:31105`). New regions use Rules (`:30908`). Choosing Rules on a painted region keeps its look: what the rules would not grow is stored as edits.
- **Limit:** a region with farmable props keeps the full list, because the game server checks harvests against it.
- **FoxCraft 2.0:** all 37 regions use Rules. The play page went from 12.91 MB to 3.00 MB and the saved editor state from 10.05 MB to 2.19 MB (committed file sizes, 8d5c63a and the commit before).
- **Where the saving comes from:** worlds 1, 2 and 5 had plants the rules did not grow, so keeping them as edits saved little in a trial. Their regions were scattered again before the switch.
- **Trap:** the plants now depend on the scatter code and the biome's rules. Changing either can move plants in a Rules region. A published game is safe while it stays pinned to its engine release.
- **Gate:** tools/scatter-rules-test.js, green on 6 Dec: the same plants on two page loads, and a saved form under 2 percent of the full list. tools/biome-seed-repeat-test.js was red that night: the regions it painted did not have matching edges, so it did not test the seed. The cause is not known.
- Not measured: load time on a phone, and whether different processors grow exactly the same plants.
