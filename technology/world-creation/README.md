# World creation

Research of 2 Nov 2026 for the World Creator (plan: smokingames `docs/design/2026-10-30-world-creator-plan.md`). Owner request: "start each one on its own workflow". This topic fills the gap that the World Creator plan has no comparison with how other engines and editors build terrain, biomes, roads, rivers, scatter and level layout.

Tags in every file: [S] from a search copy only (the page was not opened this pass); [V] opened and read this pass; [K] prior knowledge, needs a source before anyone relies on it; [I] our own engineering estimate, not measured. Almost every outside claim here is [S]: only the Godot GridMap page was opened directly.

Files:
- 01-engine-editors.md: Unreal Landscape, splines, water, PCG biomes, World Partition; Unity Terrain and Splines; Godot Terrain3D and GridMap; Roblox Terrain Editor
- 02-standalone-generators.md: World Machine, Gaea, World Creator (BiteTheBytes), Houdini heightfields
- 03-game-world-generation.md: Minecraft multi-noise biomes, Townscaper and Bad North (wave function collapse), follow-ups
- 04-methods.md: noise, erosion, rivers, roads, biome layers, scatter, level layout, big terrain in the browser, saving; papers and code with licenses
- 05-engine-today.md: what smokingames has at e0b704b, with file:line, and the gaps against the tools above
- 06-build-plan.md: ranked build plan; each step says what the user sees, the Studio control and default, and a test that fails first
- sources.md: every URL with how it was checked

Related older pages: `technology/terrain-and-deformation.md`, `technology/horizon-land-plan.md`, `technology/photoreal-terrain-materials.md`, `procedural/natural-scatter.md`, `procedural/rocks-cliffs-features.md`, `procedural/buildings-and-settlements.md`, `procedural/scatter-code/`.

Owner rules for anything built from this: procedural methods only, never AI or machine learning; our own code (GPL tools may be studied, never copied; closed tools studied from their docs only); no purchases; every feature is a Studio control with a default; labels only, drag-or-type numbers with no max; plain words, American spelling.

Common conclusion: every strong tool keeps three things apart: the recipe (seeded steps that can be re-run), the hand edits on top, and the baked result. The best beginner tool (Roblox) is one Generate button with a biome checklist, size, blend and seed. The pro tools add masks by height and slope, erosion, and splines that both shape the ground and paint it. Our scatter is already strong. Our gaps are hand sculpting, texture painting, erosion, and roads and rivers that shape the ground.
