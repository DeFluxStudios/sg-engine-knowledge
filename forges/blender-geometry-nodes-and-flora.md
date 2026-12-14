# Blender geometry nodes and flora: how the Flora Forge and terrain scatter compare

Status: evaluation, 10 Oct 2026. Read-only review. SmokinGames claims checked at SmokinGames commit **481b2a2** (engine v109). mmobuilder claims checked in the MMOBuilder working copy (never edited). Builds on [procedural/tree-generation.md](../procedural/tree-generation.md) and [procedural/models-without-ai.md](../procedural/models-without-ai.md).

Source note: the Blender links below are the official manual and release notes. They were **not fetched in this session**. They come from known manual paths, so treat them like a search copy until someone opens them. A later review fetched all of these links on 10 Oct 2026, replaced 5 that returned 404 at the time (two of them, Rigify and glTF, work again; see review-notes.md) and read 8 claims against the page text; see [review-notes.md](review-notes.md). The "latest" manual path points at the current 4.x/5.x manual.

## 1. Words used here

- **Geometry nodes**: Blender's way of building or changing a model with a chain of boxes ("nodes") joined by wires, instead of editing points by hand. Each box does one job, such as "scatter points on a surface" or "put a copy of a model on each point".
- **Node group**: a saved chain of boxes that looks like one box from outside and shows only a few settings. Blender shows those settings as plain sliders on the object, so a user can use a node group without ever opening the wires.
- **Scatter**: placing many copies of a thing (trees, rocks, grass) over an area by rules rather than one by one.
- **Instance**: a copy that shares the original's shape data, so a thousand trees use little memory. three.js calls this an InstancedMesh.
- **Density mask**: a painted or computed map that says "more here, fewer there".
- **Seed**: the number that starts the random choices. Same seed, same result.
- **Hair curves**: thin lines grown from a surface (fur, grass blades), shaped with brushes.
- **Parts kit**: a set of ready pieces (trunk, branch, leaf cluster) that a tool joins together.

## 2. What Blender offers

| Blender feature | What it does in plain words | Source |
|---|---|---|
| Geometry nodes modifier | Builds or changes a model with node boxes. The settings a node group shows appear as sliders on the object | [Manual: Geometry Nodes](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/index.html) |
| Distribute Points on Faces | Scatters random points on a surface, either "Random" or "Poisson Disk" (keeps a minimum gap), with a density value, a density map and a seed | [Manual: Distribute Points on Faces](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/point/distribute_points_on_faces.html) |
| Instance on Points | Puts a copy of a model (or a random pick from a collection) on each point, with rotation and scale per point | [Manual: Instance on Points](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/instances/instance_on_points.html) |
| Curve to Mesh, curve nodes | Sweeps a cross-section along a line to make a tube (branches, ropes) | [Manual: Curve to Mesh](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/curve/operations/curve_to_mesh.html) |
| Hair curves and curves sculpting | Grows curves from a surface and shapes them with brushes (comb, add, cut, density) | [Manual: Curves Sculpting](https://docs.blender.org/manual/en/latest/sculpt_paint/curves_sculpting/index.html) |
| Essentials hair node groups (3.5) | Ready node groups that ship with Blender ("Interpolate Hair Curves", "Frizz", "Clump"), used from a menu without building wires | The hair assets shipped with Blender 3.5 as its first built-in assets ([Blender 3.5 features](https://www.blender.org/features/releases/3-5/); [3.5 release notes: Pipeline, Assets & I/O](https://developer.blender.org/docs/release_notes/3.5/pipeline_assets_io/)) [checked 14 Dec 2026]; the 3.5 [Nodes and Physics notes](https://developer.blender.org/docs/release_notes/3.5/nodes_physics/) list only the new Interpolate Curves node |
| Node tools (4.0) | Turns a node group into a menu command, so a tool one person makes becomes a plain menu item for everyone else | [Blender 4.0 release notes: Geometry Nodes](https://developer.blender.org/docs/release_notes/4.0/geometry_nodes/) |
| Panels in node group settings (4.1) | Groups a node group's settings into folding panels, so long lists stay tidy | [Blender 4.1 release notes: Nodes and Physics](https://developer.blender.org/docs/release_notes/4.1/nodes_physics/) |
| Sapling Tree Gen | An add-on that makes a tree from settings: levels of branching, branch counts, angles, length curves and leaves, with presets per species. It is based on the Weber and Penn 1995 method | [Manual (4.1): Sapling Tree Gen](https://docs.blender.org/manual/en/4.1/addons/add_curve/sapling.html). From 4.2 it is an extension at [extensions.blender.org](https://extensions.blender.org/add-ons/sapling-tree-gen/) |
| Asset Browser | Drags ready assets (node groups included) from a library panel | [Manual: Asset Browser](https://docs.blender.org/manual/en/latest/editors/asset_browser.html) |

The lesson for the owner is not the wires. It is the **two layers**. An expert builds the chain once, and everyone else sees a few named sliders or a menu item. Blender's own Essentials groups and node tools show that the second layer alone covers most daily use.

## 3. What SmokinGames has today

### 3.1 Flora Forge (imports and prepares tree models)
- A five-step flow (recipe, preview, build, checks, add). The steps reset together at public/flora-forge/flora-forge.js:112, and named step buttons switch between them at :63-68.
- The recipe is a short list of plain settings: height in meters, one detail tier (triangles and texture size), leaf cut-off, an optional leaf tint, which material is bark and which is leaf, and an optional single part of the file (public/flora-forge/flora-forge.js:168-180). The material chooser lists each material with the words "Bark" or "Leaf" (:150-166).
- The server builds detail tiers named lod0, lod1 and so on (src/services/FloraForgeService.js:343-345) and checks them. Trees 1.5 m or taller also get a distance picture (:525-531). At play time a lod1 model wins over the picture as the far version (:653-657).
- Out of date (13 Dec 2026): the Flora Creator now makes plants too, with Draw and Parts tabs, a preset and a seed; see [forges-today.md](forges-today.md) section 3. The October finding follows.
- What it does **not** do: make a tree from nothing. It only takes an existing model file and prepares it. There is no seed, no branch settings and no "make from parts".

### 3.2 Terrain scatter (Biome Painter)
- Regions scatter props with InstancedMesh, one draw call per prop type (public/lib/sg-terrain-manager.js:7, :2278).
- Scatter is seeded per region (:2307, `region.seed ?? 42`), so the same region always looks the same.
- Each prop rule has a density per square meter, a guaranteed minimum count, a height band, a scale range, the steepest slope allowed and optional clusters (examples at :438-575, such as `cluster: { size: 6, radius: 9 }, maxSlope: 0.5` at :559). A region can replace the preset's list (:2316-2318).
- Flora Forge trees join the scatter as `flora:<id>` types (for example :454 and :468).

Verdict: the scatter already matches the useful core of Blender's Distribute Points plus Instance on Points (density, seed, random scale, slope and height limits, clusters). The Flora Forge's game preparation (detail tiers, far picture, checks) goes further than Blender, which has no built-in step for game detail tiers. The big gap is **making** plants.

### 3.3 mmobuilder parts worth reusing (read only)
- A voxel (box-block) world generator that reads width, depth, height, noise scale and roughness from form fields (mmobuilder/mmobuilder/public/js/asset-creator.js:1085-1097). Its seed is `Date.now()` (:1095), so it can never rebuild the same world. A stored seed would fix that if the idea is carried over.
- Ready generators: tree, rock, chest, creature, skyscraper, house, dungeon room, castle and planet (asset-creator.js:1179-1264). The tree is a wood column with a diamond of leaf blocks (:1179-1191). It shows a style, not a natural tree.
- An exporter that packs a scene, its metadata (name, type, author) and its voxel data into one GLB file (mmobuilder/mmobuilder/public/js/AssetSystem.js:115-122). The author field is where "generous attribution" starts: the credit travels inside the asset.

These parts fit as a "Blocky" style option in a future parts or tree tool, and as a separate Voxel Forge. The natural tree maker does not need them.

## 4. Gaps, and how each would look in a plain Forge

The effort figures here are this page's own guesses on its own scale; [forge-roadmap.md](forge-roadmap.md) holds the one estimate to plan by.

Layout rule for every row: the first screen shows a species or style picker, at most six named sliders and a "New seed" button labeled in words. Everything else sits behind one "More settings" fold. A non-expert never sees node wires. An optional "Recipe" view for experts can come later.

| Gap | Blender | Plain Forge design | Effort | Value |
|---|---|---|---|---|
| Make a tree from settings | Sapling Tree Gen, geometry node trees | A new recipe kind, "Grow a tree", inside the same five steps. First screen: Species (Oak, Pine, Birch, Palm, Bush), Height, Trunk thickness, Branchiness (Sparse to Bushy), Leaf amount (Bare to Full), Season, and Seed with a "New seed" button. "More settings": crown shape, branch droop, twist. The result goes through the existing build, tiers and distance picture (flora-forge.js:168, FloraForgeService.js:343). Method as in tree-generation.md section 8: ez-tree (MIT) plus our own space colonisation | Medium, 2-3 weeks | High |
| Make from parts | Instance on Points, node groups, Asset Browser | A "Build from parts" recipe kind with three labeled rows (Trunk, Branches, Leaves). Each row is a picture list from the library with a count slider and a size slider. Parts keep their license and author, and the credits page shows them | Medium | High |
| Reusable presets | Node groups as assets, node tools as menu items | A "Save as my preset" button beside Species. Presets are listed by name with a picture. No new panel | Low | High |
| Grass, ferns, small plants | Hair curves, Essentials hair groups | A "Grow a small plant" kind: Plant type (Grass, Fern, Reed, Flower), Height, Fullness, Color, Seed. Built with L-systems (lindenmayer, MIT), as in tree-generation.md section 3 | Low-medium | Medium |
| Wind | No game wind built in | One "Sways in wind" switch, on by default for leaves, with "Strength" under More settings. The wind amount per point is stored in vertex colors (tree-generation.md section 7 step 5) | Low | Medium |
| Scatter painting | Density maps, weight paint | In the Biome Painter: a "Paint more" and "Paint fewer" brush over a region, saved as a density map next to the region seed. The current rules stay the default | Medium | Medium |
| Scatter rules beyond slope and height | Any node logic (distance to water or paths) | Under More settings for each prop: a "Keep away from" picker (Paths, Water, Buildings) with a distance in meters | Low-medium | Medium |
| Minimum spacing | Poisson Disk mode | A "Keep apart at least ... m" field for each prop, off by default | Low | Medium |
| Expert recipe view | Node editor | Later and optional: a read-only list in words of the steps a recipe ran ("Grow trunk 8 m, 3 branch levels, 1200 leaves"). Build a wire editor only if a real user asks for one | High | Low for now |
| Voxel world and blocky props | Not a Blender strength | A separate "Voxel Forge" built from the mmobuilder generators (asset-creator.js:1085-1264), with a stored seed and the author metadata from AssetSystem.js:115-122. Its output is ordinary placed models | Medium | Medium |

## 5. Rules carried over
- Generate while authoring, store the seed and recipe, and save the baked GLB (models-without-ai.md section 3). Published games must not change.
- Every new option is a Studio choice with a default, labeled in words, never an icon on its own.
- Parts and library pieces carry their author and license through every bake.

## 6. Suggested order
1. "Grow a tree" recipe kind with the six-slider first screen.
2. "Save as my preset".
3. "Build from parts", with credits carried through.
4. Small plants, then the wind switch.
5. Scatter: minimum spacing, then keep-away, then the paint brush.
6. Voxel Forge from the mmobuilder generators.
