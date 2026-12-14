# Forge roadmap: Blender-quality tools without the clutter

> **Out of date (13 Dec 2026):** items 0, 1 and 2 are done as of engine v203, apart from the History list in item 1, which is not recorded: Undo and Redo cover every edit, New asks before losing work, the plain names are in, and all 32 `forge-*` gates were green on 6 Dec (flora-forge-server-test was red; see forges-today.md). The Flora Creator now makes plants from a preset and a seed, and a Texture Creator with procedural presets exists, so items 8 and 31 overlap [technology/texture-creation/06-build-plan.md](../technology/texture-creation/06-build-plan.md). See [forges-today.md](forges-today.md). The "Where things stand" list below is the October record.

Written 10 Oct 2026 against SmokinGames commit `481b2a2` (engine v109). mmobuilder has no git history, so its line numbers are as of this date (paths are under the inner `mmobuilder/` folder of the MMOBuilder working copy, the live copy). mmobuilder is read only. Anything useful is rebuilt inside SmokinGames, never copied across as-is.

This page merges the six Forge surveys and the three mmobuilder surveys in this repo into one ranked plan. The detail and links are in those pages:

- `forges/forges-today.md` (rewritten 6 Dec 2026 for engine v203; this roadmap was written against its October version, in the repo's history at 9425c00)
- `forges/blender-modeling.md`, `forges/blender-rigging-animation.md`, `forges/blender-materials-uv.md`, `forges/blender-geometry-nodes-and-flora.md`
- `forges/workspace-without-bloat.md` (how Blender organizes its tools, and where people find it overwhelming)
- `mmobuilder/survey.md`, `mmobuilder/asset-oriented-programming.md`, `mmobuilder/voxel-world-generators.md`

**About the Blender links.** Nobody opened the Blender manual pages in the sessions that wrote these surveys. The links were written from the manual's known layout (`docs.blender.org/manual/en/latest/...`), so treat every one as a search copy until someone opens it. Two rows (retargeting add-ons and root motion) rest on general knowledge, not the manual. A later review fetched all of these links on 10 Oct 2026, replaced 5 that returned 404 at the time (two of them, Rigify and glTF, work again; see review-notes.md) and read 8 claims against the page text; see [review-notes.md](review-notes.md).

## Terms (each explained once)

- **Forge:** a SmokinGames page for making one kind of asset. The **Character Forge** (code name Tissue Forge, `tissue-forge-manager.js`) makes characters. The **Flora Forge** prepares trees and plants.
- **Gate:** an automated test under `tools/` that drives the real page by clicking, and fails if the result is wrong. Every item below names the gate that proves it. Each new gate must be shown failing once on the old code.
- **Rig / skeleton:** the bones inside a character that make it move. **Weights:** how strongly each bone pulls each point of the skin.
- **Keyframe:** a saved pose at a moment in time. The computer fills in the movement between keyframes.
- **IK (inverse kinematics):** you move a hand or foot, and the arm or leg bends to follow.
- **Picture layout (UV layout):** how a 3D surface is laid flat so a picture can be painted onto it.
- **Baking:** working out detail or shading once and saving it into a picture, so the game does not have to compute it every frame.
- **Voxel:** a cube in a grid that is either empty or holds one material (stone, grass, water).
- **Seed:** a number that makes "random" results repeatable. The same seed gives the same result.
- **Progressive disclosure:** show only the few controls most people need, and keep the rest one plain click away ("More settings").

## Where things stand

- The Forges already avoid Blender's worst traps. They have numbered steps, word buttons, no icons, a Show all tools switch that hides 13 older controls, and a phone layout that shows one area at a time (`forges/forges-today.md`; `forges/workspace-without-bloat.md`).
- The biggest weakness is **undo**. Only placements and rim closes can be undone (`tissue-forge-manager.js:2815-2830`). Brush strokes, cuts, weights, rigging and Reset are permanent, and Reset and New wipe the work without asking first.
- There is **no keyframe posing**. Animate only plays existing clips or bakes motion driven by sliders.
- There is **no point, line or face editing**, no **picture layout or painting**, no **material editor**, and no **tree made from settings**. The Flora Forge only prepares imported files (`flora-forge.js:168-180`).
- mmobuilder has a working **voxel world generator** (`public/js/asset-creator.js:1085-1167`), seeded **Perlin noise**, a smooth random-looking pattern that repeats exactly for the same seed (`public/js/genesis.js:30-96`), and **assets that carry their own behavior** inside the model file (`public/js/unified-script-manager.js:70-93`, `public/js/AssetSystem.js:116-190`).
- **mmobuilder's code has no "generous attribution".** It records one seller per asset (`server/commerceManager.js:158-167`), and the credit is lost when someone remixes the asset (`public/js/asset-creator.js:2472-2541`). The SmokinGames credits page is already ahead (`src/services/CreditsService.js:1-35`, `:195-210`). The full finding is in [asset-oriented-programming.md](../mmobuilder/asset-oriented-programming.md). Credit that follows a piece back through everything it came from is a new SmokinGames design, built on CreditsService.
- **Gate status is unproven.** The last nightly run (8 Oct, tree `e61a9e7`) fell back to the software renderer partway through. Most red Forge gates therefore need a clean rerun on `481b2a2` before they count as real defects (`reports/nightly/latest.md:5-7`). That rerun is item 0.

## Workspace rules (every item must follow these)

1. **Words, not icons.** Every control has a word label that says what you will see happen ("Fit skin to bones", not "Auto-Weight"). `tools/forge-words-test.js` already rejects glyphs, and every new control is added to it.
2. **No Blender names in the interface.** No "modifier", "dyntopo", "NLA", "UV", "BSDF" or "lacunarity". A technical name may appear only in these docs.
3. **A label only, never a paragraph under it** (owner rule). If a label needs explaining, change the label. No explanations that exist only on hover, because phones cannot hover.
4. **A tool's settings show only while that tool is chosen.** No other tool's settings stay on screen.
5. **Three levels, no more.** First, what most people need. Second, a **More settings** fold under each group, closed by default. Third, the existing **Show all tools** switch for old or expert tools.
6. **Every new feature has a default that works without being touched** (owner rule: a developer option, not hardcoded). The default is on when the owner wants to see the feature.
7. **No new top-level stage unless it is a new job.** Pose and Paint are new jobs. Bevel and Knife are not, so they appear inside an existing stage when something suitable is picked.
8. **Number fields can be dragged or typed, with no upper limit** (`tissue-forge-manager.js:9656-9675`). The Flora Forge's fixed ceilings are removed to match.
9. **Everything can be undone,** and anything that throws work away asks first, in plain words.
10. **Phones get everything.** Every action can be reached by tapping. A long press opens the same menu as a right-click. Touch targets are at least 44 px.
11. **One place to find anything.** A "Find an action" box (item 3) lists every action by its label, including actions in other steps (grayed, with "Go to step"). So no control has to stay on screen just to be findable.
12. **Open-ended builders, not short dropdowns.** Behavior uses the Studio's When / If / Do builder, never a fixed list of a few cases (owner rule).
13. **Nothing the engine saves may break the pinned releases or the glTF path** (KTX2 textures and detail levels). glTF is the standard 3D model format, and KTX2 is its compressed picture format. New data goes in standard glTF fields or `extras`, the format's slot for custom data.
14. **Credit travels with everything made from something else.** Painted, baked, generated or remixed output records its sources and their licenses.

## Ranking rules

1. Fix what loses work before adding tools.
2. Foundations come before what they unlock: undo before "change the last action", point editing before bevel, keyframes before IK and layering.
3. Value per week of work, as a game maker notices it.
4. Plain-word cost: an item that cannot be made plain moves down the list or is left out.

Effort: **S** is days, **M** is 1 to 3 weeks, **L** is 3 to 6 weeks, **XL** is more.

## Top 15 in detail

### 0. Before anything: a clean rerun of every Forge gate on 481b2a2

This is not a feature. Rerun the 26 Character Forge gates and the 6 Flora Forge gates on a healthy machine with a working graphics card. Fix any real failures and record the result. Effort S. Gate: `reports/nightly/latest.md` shows every Forge gate green on the current tree, with no fallback to the software renderer.

### 1. Undo and Redo for everything, and "Start again?" checks

| | |
|---|---|
| User gets | Any edit can be taken back: brush strokes, cuts, weights, the skeleton, Reset. A slip loses nothing |
| Plain Forge design | **Undo** and **Redo** buttons in the toolbar (also Ctrl+Z and Ctrl+Shift+Z). After an undo, a short line says what went: "Undid: Smooth". A **History** list of named steps ("Placed arm", "Cut", "Fit skin to bones") sits under the Menu, and clicking a step goes back to it. Reset and New ask "Start again? Your unsaved character will be lost", with **Keep working** and **Start again** |
| Blender match | Undo, Redo and Undo History (`https://docs.blender.org/manual/en/latest/interface/undo_redo.html`, search copy) |
| mmobuilder reuse | None |
| Effort | M (save only the changed points for each stroke, not the whole model), plus S for the confirmations |
| Depends on | 0 |
| Gate | New `forge-undo-test.js`. It brushes, slices, paints weights and fits the skeleton, then undoes each one and compares point positions and weights with the saved originals. Redo must bring them back. Reset with unsaved work must show the question, and Keep working must leave the character intact |

### 2. Plain names on the visible path

| | |
|---|---|
| User gets | Every button says what it does |
| Plain Forge design | Renames: Download GLB becomes **Download model file**, Auto-Weight becomes **Fit skin to bones**, Skin influence becomes **Bone reach**, Generate Rig becomes **Build skeleton**, Low-Poly becomes **Simple body**, Join becomes **Attach to body**, and headSize becomes **Head size**. In the Flora Forge: Tier / lod0 becomes **Detail level: Near / Far**, Triangle budget becomes **Detail (shape count)**, Texture size becomes **Picture sharpness: Low / Medium / High / Highest**, and Leaf cut-out becomes **Leaf edge: Soft to Sharp**. The four hover-only tips are dropped and their meaning moves into the labels ("Rig as animal (four legs)"). Skeleton buttons stop using color to carry meaning |
| Blender match | Blender's own interface guidelines warn against jargon (search copy only: the guidelines overview page does not say so, and a subpage was not opened [checked 13 Dec 2026: https://developer.blender.org/docs/features/interface/human_interface_guidelines/]). Here the Forges go further than Blender |
| mmobuilder reuse | None |
| Effort | S |
| Depends on | none |
| Gate | Extend `forge-words-test.js` with a list of banned words (GLB, Weight, Rig, Poly, lod, budget, and labels written as code names like headSize). Add a check that no control's only explanation is a hover tooltip |

### 3. Find an action

| | |
|---|---|
| User gets | Type what you want ("mirror", "smooth", "save") and do it, wherever it lives |
| Plain Forge design | A **Find an action** box at the top of Tools (Ctrl+K; on phones it sits in the Menu). Each result shows its label, the step it belongs to and its shortcut key. Actions from another step show grayed with **Go to step**. A right-click or long press on any result offers **Add to My tools**. The My tools group stays hidden until something is added |
| Blender match | Menu Search (F3) and Quick Favorites (Q) (`https://docs.blender.org/manual/en/4.1/interface/controls/templates/operator_search.html`, search copy; that page covers Operator Search, not F3, and the claim that F3 hides actions from other modes is unproven, see `forges/review-notes.md`) |
| mmobuilder reuse | None |
| Effort | M |
| Depends on | 2 (search works on the plain names) |
| Gate | `forge-find-test.js`: every visible control can be found by its label. Picking an action in another step switches to that step and runs the action. My tools survives a page reload |

### 4. Keyframe posing and a timeline (a Pose stage)

| | |
|---|---|
| User gets | Your own animations (wave, sit, attack, idle) on any rigged character, instead of only playing existing clips |
| Plain Forge design | A new **Pose** stage. Click a bone and turn it with the existing Move / Rotate handles. A single strip along the bottom has **Save pose here**, **Length (seconds)** and a **Loop** tick. Between poses there is a word choice instead of a curve editor: **Smooth / Steady / Snap / Bounce**. One row per bone ("Show each bone") sits under More settings, closed. **Save as clip** puts the clip in the tray, with Rename, Copy and Delete |
| Blender match | Pose Mode, keyframes, the Timeline and the Dope Sheet; Graph Editor easing; the Action Editor (`https://docs.blender.org/manual/en/latest/editors/dope_sheet/index.html`, search copy) |
| mmobuilder reuse | None. mmobuilder has no rigging or animation code outside its deprecated folder |
| Effort | L |
| Depends on | 1 |
| Gate | `forge-pose-test.js`: pose three bones at 0 s and 1 s, save the clip, and play it in the Studio and in the game. Bone rotations at 0.5 s must match the chosen easing. The clip must survive export and the shared retargeting library, which fits one clip to many skeletons |

### 5. Shape by hand: editing points, lines and faces

| | |
|---|---|
| User gets | Exact control over a shape when brushes are too rough: pull out one corner, flatten one face |
| Plain Forge design | A **Shape by hand** choice inside Sculpt, behind More tools. **Points / Lines / Faces** word buttons choose what a click picks. The existing Move / Rotate / Scale handles move the selection. **Move nearby points too**, with a **Reach** number, lets the surrounding surface follow gently |
| Blender match | Edit Mode and Proportional Editing (`https://docs.blender.org/manual/en/latest/modeling/meshes/editing/index.html`, search copy) |
| mmobuilder reuse | None |
| Effort | L |
| Depends on | 1 |
| Gate | `forge-handshape-test.js`: select one point and move it 0.1 m. Only that point, or the points within Reach, may move. The model must stay closed and the skin must still follow the bones. Undo restores it |

### 6. A weight brush that also removes and smooths, and smoother automatic weights

| | |
|---|---|
| User gets | Elbows and shoulders that bend without tearing or denting, and a way to fix them when they do |
| Plain Forge design | Under Skin: **Add / Remove / Smooth** brush buttons, and **Paint both sides**, on by default. A bone color view shows what a bone moves when you click it. Under **Fit skin to bones**: a **Smoother bends** tick, on by default |
| Blender match | Weight Paint tools and Automatic Weights (`https://docs.blender.org/manual/en/latest/sculpt_paint/weight_paint/index.html`, search copy) |
| mmobuilder reuse | None |
| Effort | M |
| Depends on | 1 |
| Gate | `forge-weights-test.js`: Remove lowers the weight under the brush, and Smooth narrows the difference between neighboring points. Painting both sides matches the mirrored point. With Smoother bends on, a bent elbow keeps its volume within a set tolerance |

### 7. Two-bone IK for posing, and feet on the ground

| | |
|---|---|
| User gets | Drag a hand or a foot and the arm or leg follows, so posing takes seconds |
| Plain Forge design | In Pose, dragging a hand or foot moves the whole limb. A **Move one bone only** tick turns this off. In the Studio, each character gets **Feet stay on the ground** and **Looks at who is talking**, both on by default |
| Blender match | The IK constraint and Damped Track (`https://docs.blender.org/manual/en/latest/animation/constraints/tracking/ik_solver.html`, search copy) |
| mmobuilder reuse | None |
| Effort | M |
| Depends on | 4 |
| Gate | `forge-ik-test.js`: drag the hand to a target. The hand must end within 1 cm of it, the elbow must bend the natural way, and bone lengths must not change |

### 8. A Surface (material) section with presets

| | |
|---|---|
| User gets | Make something look like metal, glass or stone, or make it glow, and fix color zones that came out wrong |
| Plain Forge design | A **Surface** section lists **Materials on this model**. Each has **Color**, **Picture**, **Shine**, **Metal**, **Glow** and **See-through: Solid / Cut-out edges / Blended**. Bump strength shows only when the model has a bump picture. A **Preset** list offers Plain, Metal, Glass, Glowing, Stone, Polished stone and Water, and editing any field turns it into Custom. A zone dropdown corrects the tint zone guessed from material names (`sg-character.js:575-584`). Assigning faces to a material is under More settings. The layout reuses the Flora Forge's Bark / Leaf list |
| Blender match | Principled BSDF, Blender's general material, and material slots (`https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html`, search copy) |
| mmobuilder reuse | Its named presets, `public/js/asset-creator.js:315-323` (rebuilt, not copied) |
| Effort | S-M |
| Depends on | none |
| Gate | `forge-surface-test.js`: apply Metal, save, reload in the Studio and in the game, and check the material values in the saved glTF file. KTX2 compression must still run on the result |

### 9. Grow a tree from settings (Flora Forge)

| | |
|---|---|
| User gets | Unlimited different trees in seconds, with no downloads |
| Plain Forge design | A **Grow a tree** recipe inside the existing steps: **Species**, **Height**, **Trunk**, **Branchiness**, **Leaf amount**, **Season**, and **Seed** with a **New seed** button. Crown, droop and twist are under More settings. **Save as my preset** sits beside Species. The tree goes through the existing detail levels and distance picture (`FloraForgeService.js:343`, `:525-531`). The number boxes lose their ceilings, and an **Add a farther detail level** button sends the extra levels the server already accepts |
| Blender match | The Sapling Tree Gen add-on and trees built with geometry nodes (`https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/index.html`, search copy) |
| mmobuilder reuse | Seeded Perlin noise and its number generator (`public/js/genesis.js:30-96`) for variety in bark and crown. The tree generator in its asset library (`genesis.js:111-200`), as a starting idea only |
| Effort | M |
| Depends on | none (the methods are in `procedural/tree-generation.md`) |
| Gate | `flora-grow-test.js`: the same seed gives the same bytes twice, and a new seed gives something different. The tree passes the existing Flora checks, scatters in a biome and is drawn in the game |

### 10. Credit that follows remixes (generous attribution)

| | |
|---|---|
| User gets | Shared pieces can be used and remixed safely. Everyone in the chain is credited automatically and permanently |
| Plain Forge design | Every asset card shows **Made from: name (author, license)**, and **Show all sources** unfolds the full chain. Characters save their parts list, so each game's credits name the exact parts. The problem checker refuses to publish when a source in the chain does not allow remixing ("Wooden Cart does not allow remixing"). A new piece's default license is the strictest one in its chain. The credits page cannot be removed |
| Blender match | None built in. A linked library file only records a file path |
| mmobuilder reuse | None. mmobuilder records only the seller (`server/commerceManager.js:158-167`). The work builds on `src/services/CreditsService.js:195-210`, where parts already inherit the credit of the body they were cut from |
| Effort | S-M |
| Depends on | none |
| Gate | `credits-chain-test.js`: a part cut from a CC BY body is put on a character, the character goes in a kit, and the kit is placed in a game. All three authors must show on `/credits?game=`. A non-commercial (NC) source in the chain must block a commercial Publish |

### 11. A strip for changing the last action

| | |
|---|---|
| User gets | After Smooth, Mirror or Cut, you can adjust the amount without doing it again |
| Plain Forge design | A thin strip above the view shows the last action's settings (for example "Smooth: Strength 40"). They can be edited until the next action. Nothing is hidden in a corner panel |
| Blender match | The Adjust Last Operation panel (`https://docs.blender.org/manual/en/latest/interface/undo_redo.html`, search copy) |
| mmobuilder reuse | None |
| Effort | M |
| Depends on | 1 |
| Gate | Extend `forge-undo-test.js`: change a value in the strip, and the result must equal doing the action once with that value |

### 12. Protect areas, and sculpt only one region

| | |
|---|---|
| User gets | Sculpt the face without wrecking the neck |
| Plain Forge design | A **Protect** brush paints areas the other brushes cannot change, with **Clear protection**. An **Only sculpt on: Head / Left arm / ...** list reuses the region names Remove region already has (`tissue-forge-manager.js:2311`). Under More brushes: **Flatten**, **Sharp line** and **Pinch**, plus **Edge: Soft / Medium / Hard**. **Make both sides match** sits next to Symmetry |
| Blender match | Masking, Face Sets, the sculpt brushes and Symmetrize (`https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/index.html`, search copy) |
| mmobuilder reuse | None |
| Effort | S-M |
| Depends on | 1 |
| Gate | Extend `forge-brush-test.js`: a stroke across a protected area leaves those points where they were, and Only sculpt on: Head leaves the arm points where they were |

### 13. A Voxel Forge, and a Blocks ground type

| | |
|---|---|
| User gets | A whole new kind of game (blocky worlds with caves, water and ruins), and blocky props for any game |
| Plain Forge design | A separate **Voxel Forge**, because this is a new job. It has **Width**, **Depth**, **Height** and **Hilliness**, **Caves** and **Water** ticks, and **Generate**. **Seed** with **New seed**, **Roughness** and **Detail** are under More settings. A plain step list (Bedrock, Hills, Caves, Surface layers, Water, Ruins, Trees) gives each step an on/off switch, and its settings show only when the step is clicked. Surface layers are a table: **From height / To height / Top material / Under material**. **Look: Smooth / Blocks**. A low-detail preview updates while you drag and full detail appears on release, so there is no Apply button. The tools are **Add block**, **Remove block**, **Paint block** and **Place a ready-made** (house, ruin, room). Pieces are saved into the catalog with their credit. In the Studio: **Scene > Ground type: Surface only** (the default, so nothing changes) / **With caves** / **Blocks** |
| Blender match | Not a Blender strength. Nearest: the A.N.T. Landscape add-on, Volume to Mesh, and Remesh in voxel mode (search copies) |
| mmobuilder reuse | The world generator steps (`public/js/asset-creator.js:1085-1167`); the ruin and tree stamps (`:1170-1196`); seeded Perlin noise and layered noise (`genesis.js:30-96`); the idea of drawing the world in chunks, one batch per material (`unified-canvas-manager.js:768-900`). To fix while rebuilding: the seed comes from the clock and ruins and trees use unseeded random numbers (`asset-creator.js:1095`, `:1148`, `:1165`); the snow test can never be reached (`:1124-1126`); caves can open to the sky (`:1110-1111`); buried cubes are drawn; the server makes one collision box per voxel (`server/UnifiedPhysicsManager.js:96-111`); and the server accepts every edit a player sends (`server/gameManager.js:593-610`) |
| Effort | L for the Forge and the Blocks look; XL with digging during play |
| Depends on | 10 (credit on saved pieces). Play needs the server authority rules, plus one shared generator file that tests show gives the same bytes in the browser and on the server |
| Gate | `voxel-forge-test.js`: the same seed gives the same world bytes in the browser and on the server. Snow appears above its height. With Keep caves underground ticked, no cave cell is open to the sky. A buried cube draws no faces. The server refuses a dig request from out of range |

### 14. Kits: assets that carry their own behavior (asset-oriented programming)

| | |
|---|---|
| User gets | A door that opens, a chest that gives loot, a torch that flickers: place it and it works, in any game |
| Plain Forge design | **Save as kit** in every Forge (not a new Forge). A **Behavior** section uses the Studio's When / If / Do builder. The asset card says what it does ("Comes with: opens when used") and has a **Use its built-in behavior** tick, on by default. A kit is placed like any catalog model and carries its credits (item 10). The behavior runs as rules the server checks, never as raw scripts |
| Blender match | Assets in the Asset Browser, which can hold shapes and node setups but no game logic (`https://docs.blender.org/manual/en/latest/editors/asset_browser.html`, search copy) |
| mmobuilder reuse | The idea and the file layout. Behavior is stored in the model's `userData` (custom data inside the model file) and starts when the asset is placed or the game is played (`public/js/unified-script-manager.js:70-93`, `public/js/editor.js:511-512`, `:882-883`, `public/js/game-client-api.js:45-51`). Effects with triggers (`public/js/effect-triggers.js:554-557`). Metadata in the GLB model file (`public/js/AssetSystem.js:116-122`, `:186-190`). Raw `clientScripts` are not ported, because they cannot run under server authority |
| Effort | M |
| Depends on | 10, and the Studio trigger work (`roadmap/ranked.md` items 4 and 5) |
| Gate | `kit-test.js`: save a door kit, place it in a second game and play it on a game server. The door must open only when the server's rule passes, and its credit must appear on that game's credits page. Check first: confirm that no SmokinGames asset already carries packaged behavior in the Studio save format |

### 15. Automatic picture layout, then painting on the model

| | |
|---|---|
| User gets | Paint scars, dirt or markings straight onto a character or prop |
| Plain Forge design | On save, a model without a usable picture layout gets one automatically, with a line of facts about it. **Redo picture layout** and **Space between pieces** are under More settings, and a **Show picture layout** switch draws a checkerboard on the model. Then a **Paint** stage: **Color**, **Brush size**, **Softness** and **Erase**, painting on its own layer with **Clear paint**, so the original picture is never lost. Color zones stay the default |
| Blender match | Smart UV Project, Pack Islands and Texture Paint (`https://docs.blender.org/manual/en/latest/sculpt_paint/texture_paint/index.html`, search copy) |
| mmobuilder reuse | None for the layout. Painted pictures record their source model and its license (rule 14) |
| Effort | M for the layout, then L for painting |
| Depends on | 1, 8 |
| Gate | `forge-paint-test.js`: a model with no picture layout gets one with no overlapping pieces. A stroke changes only the paint layer. Clear paint brings back the original pixels. The result survives KTX2 compression |

## The rest, in order

16. Named views: a **View: Front / Side / Top / Fit** word row over the canvas - S
17. **Bring in animation** from a dropped file, showing "Bones matched: N of 21", with dropdowns for the bones that did not match (Blender: retargeting add-ons, search copy) - M
18. Bone editing: **Split bone**, **Add bone after**, **Copy to other side**, with the bone's twist (roll) set automatically - S
19. **Add detail** (point count given in words) and **Even out the surface** (Blender: Subdivision Surface, Remesh) - M-L
20. Changes you can switch off later: a **Keep mirrored** tick and a **Changes on this part** list with on/off boxes (Blender: the modifier stack) - M-L
21. Mesh tools that show only when something suitable is picked: **Pull out new faces**, **Shrink a border inside**, **Round the edge**, **Add a ring** (Blender: extrude, inset, bevel, loop cut) - M each, after item 5
22. **Draw a cut** next to Slice (Blender: knife), and **Join two openings** (Blender: bridge) - M
23. **Build from parts** for flora: Trunk, Branches and Leaves rows picked from the library, with credit (Blender: Instance on Points) - M
24. **Grow a small plant** for grass, ferns and bushes (Plant type, Height, Fullness, Color, Seed) - S-M
25. A **Sways in wind** switch, on by default - S
26. Scatter rules in the Biome Painter: **Paint more / Paint fewer**, **Keep away from** (Paths, Water, Buildings) and **Keep apart at least ... m** (Blender: density maps, Poisson disk). The scatter core is already at `sg-terrain-manager.js:438-575` - M
27. Upper and lower body playing different clips, as a Studio rule, default off (Blender: NLA) - M
28. **Expressions** (Blender: shape keys): sculpt a change, then a 0 to 100 % slider that dialogue can use - M
29. A **Poses** drawer with pictures, hand poses included - S
30. Rig templates: Person, Four legs, Bird, Snake (Blender: Rigify) - M each
31. Patterns saved as pictures (Noise, Spots, Bricks, Veins, Wood rings, each with a Seed), and a second surface for wear, moss and snow. The mmobuilder patterns (`public/js/asset-creator.js:280-310`) need a seed and a credit - M
32. Baking: **Darken creases** (ambient occlusion) for props, bump pictures on far detail levels, and **Combine into one picture** when a model has more than three materials - L
33. **Add detail where I brush** (Blender: dyntopo, off by default) and **Sculpt in high detail** (Blender: multiresolution, saved as a bump picture) - L
34. Typing exact numbers while dragging (as in SketchUp), and long-press menus on phones - M
35. A **With caves** ground type for the normal terrain, once item 13 has proved the generator - M
36. A HUD layouts page: drag named elements onto a screen preview (the idea of mmobuilder's UI Pack Builder, `public/js/unified-ui-pack-builder.js:5-11`) - M
37. A **Make a random one** button with a Seed box for creatures and buildings (mmobuilder Genesis, `public/js/genesis.js:111`, `:164`) - S
38. A **Players can change the world** option for Block World, with edits saved on top of the original (mmobuilder `server/GameDatabaseManager.js:3-17`, but checked by the server) - S once item 13 exists
39. Root motion per clip, a "This clip moves the character" tick, default off - M plus server work
40. A shared kit library between developers - L, needs an owner decision
41. Planets inside the Voxel Forge, as scenery only, hidden by default (`public/js/planet-generator.js:11-258`) - S
42. A read-only list of a recipe's steps in words. A wire editor (Blender: node editor) only if a user asks for one - left out for now

## Left out on purpose

- Blender's node graph, a full picture-layout workspace, a brush library, pie menus, and workspaces that show many editors at once. Each adds clutter or jargon for little gain in making games.
- From mmobuilder: marketplace payments, raw browser scripts inside assets, the half-wired collider generator, the text-to-3D character server, everything under `depreciated/`, and the older nested copy of the project (`mmobuilder/survey.md`).
