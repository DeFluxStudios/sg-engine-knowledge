# SmokinGames engine knowledge

Research notes for the SmokinGames engine and Studio, and research on Steam, controllers and shipping games. Public copy: https://github.com/smokingames/sg-engine-knowledge. The private working copy also holds business, legal, pricing and Steam market research, which the public copy leaves out (`publish-public.mjs` builds it). Text is CC BY 4.0 and code is MIT (see `LICENSE`).

Layout: one folder per area. Larger topics get their own folder with a `README.md`. An area with many topics has an `INDEX.md`; start there when one exists. Claims about other tools cite a source. Claims about SmokinGames cite a file and line. Some older pages measure an older engine version and say which.

## smokingames

| File | What it holds |
|---|---|
| `smokingames/engine-today.md` | SmokinGames engine today: a measured inventory (v106, updated in part 6 Dec 2026 for v203) |
| `smokingames/narrative-today.md` | Storyline, goals, dialogue and triggers in SmokinGames today |

## roadmap

| File | What it holds |
|---|---|
| `roadmap/ranked.md` | Ranked roadmap |
| `roadmap/look-and-nature-plan.md` | Look and nature plan (checked 10 Oct 2026, engine v109) |
| `roadmap/review-notes.md` | Review notes: which outside links were opened and checked |

## narrative

| File | What it holds |
|---|---|
| `narrative/how-others-do-it.md` | How other tools build stories, quests, dialogue and triggers |
| `narrative/replan.md` | Replan: storyline, quests, dialogue and event triggers |
| `narrative/story-editor-design.md` | Story editor: design |
| `narrative/story-editor-patterns.md` | Story editor patterns: how the best narrative tools lay out their editors |

## technology

| File | What it holds |
|---|---|
| `technology/test-chrome-rules.md` | Test Chrome rules for every session: GPU balancer launch, at most two at once (one per card), timeouts, close only sg-temp Chromes, watch CPU, MCP browser tools on port 9222 (19-21 Nov 2026) |
| `technology/creator-usability-rules.md` | Usability rules for the Studio and Creators: never lose work, visible saving, same words everywhere, sound, gates (21 Nov 2026) |
| `technology/studio-saving-and-server-run.md` | The Studio's two saves and the open-time fix, save versions and conflicts, turning a running game server-run (and installing one by hand), built files going stale when the builder is fixed, own-work credits (21 Nov 2026) |
| `technology/level-start-time.md` | Level start time: shaders built one at a time under the loading cover, the fix, times before and after, what is still slow (5-6 Dec 2026) |
| `technology/living-creatures.md` | Living creatures: petting, pose changes, animal sounds, own gaits, herd crowds, animal voices and the cost of four-leg ground work (6 Nov to 6 Dec 2026) |
| `technology/networking-coop-one-body-per-animal.md` | Play Together: one body per animal, the row-of-copies fault and its fix (engine v210, 11 Dec 2026) |
| `technology/engine-v194-findings.md` | Engine v194 findings: a joined head tipped back in the walk, a horizon ring too bright after rebuilds, grass clump draw cost (26 Nov 2026) |
| `technology/engine-v217-v221-findings.md` | Engine v217 to v221 findings: calm herd animals inside each other, memory growing at level changes, static batching for props, files written behind an open Studio (19 Dec 2026) |
| `technology/looks-and-fill-in.md` | Looks and fill-in research: fur, parts on a bending spine, kitchenware and food props, indoor flora, kitchen textures (6 Nov 2026) |
| `technology/fur-on-a-bending-body.md` | Fur on a bending body: shells, clumping, seams, length per part; sources and what was built (11 Nov 2026) |
| `technology/animation-ai-and-world.md` | Animation, AI and world simulation |
| `technology/audio-and-accessibility.md` | Audio and accessibility |
| `technology/captured-scenery.md` | Captured scenery: Gaussian splats and photo scans in the browser |
| `technology/foliage-lighting.md` | Foliage lighting in three.js r186: bright/blue undersides, flat crowns, and the game fixes |
| `technology/horizon-land-plan.md` | Land to the horizon: checked plan (7-8 Oct 2026) |
| `technology/mobile-editor-ux.md` | Creative tools on phones and tablets: patterns for a browser game editor |
| `technology/networking-and-multiplayer.md` | Networking and multiplayer: prediction, interest and faster browser transports |
| `technology/ocean-and-water.md` | Ocean and water: what the best engines do, and what SmokinGames should build |
| `technology/ocean-implementations.md` | Ocean implementations we could learn from or lift |
| `technology/photoreal-lighting-web.md` | Photoreal lighting on the web: WebGL 2 now, what waits for WebGPU |
| `technology/photoreal-terrain-materials.md` | Photoreal ground materials at low cost |
| `technology/physics-and-navmesh.md` | Physics and navigation meshes |
| `technology/rendering-and-lighting.md` | Rendering and lighting: what a browser engine can use in 2026 |
| `technology/saving-and-persistence.md` | Saving and persistence: save slots, autosaves and a save format that survives releases |
| `technology/spec-exposure-lut-ao.md` | Spec: exposure and LUT grading, half-resolution AO, physical sky with haze |
| `technology/terrain-and-deformation.md` | Terrain and deformation: digging, burrowing, and land to the horizon |
| `technology/three-r184-to-r186.md` | three.js r184 to r186: what changes for a WebGL engine that patches shaders |
| `technology/ui-and-input.md` | Game UI and input: what to build for roadmap items 51 and 53 |
| `technology/animated-objects/README.md` | Animated objects |
| `technology/collectables-achievements/README.md` | Collectables, pickups and achievements |
| `technology/foliage-lighting-code/README.md` | Foliage lighting patches (three.js r186) |
| `technology/gravity-fields/README.md` | Gravity fields and walking on curved ground |
| `technology/ground-shader-code/README.md` | Ground shader patch (three.js r186) |
| `technology/gtao-foliage-code/README.md` | GTAO that sees through leaves (three.js r186) |
| `technology/input/README.md` | Controllers: PlayStation and other gamepads in the browser and in native shells |
| `technology/input/phone-play.md` | Playing on a phone: why portrait lagged, the on-screen button layout, traps and checks (16 Nov 2026) |
| `technology/engine-v176-v177.md` | Shaders compiled during loading, goals on screen, count-from, talking styles, demo line-ups, engine pinning (17 Nov 2026) |
| `technology/luts/README.md` | Color grading lookup tables (LUTs) |
| `technology/music-creation/README.md` | Music creation |
| `technology/procedural-humanoids/README.md` | Procedural humanoids |
| `technology/prop-creation/README.md` | Prop creation: what other platforms offer, and what we take from it |
| `technology/smart-brushes/README.md` | Smart brushes |
| `technology/texture-creation/README.md` | Texture creation |
| `technology/world-creation/README.md` | World creation |

Superseded: `technology/input/native-shells-and-steam.md` (native shells, Steam Input and the bridge design) is older than `steam/`. Where they disagree, follow `steam/`.

## procedural

| File | What it holds |
|---|---|
| `procedural/models-without-ai.md` | Models without AI: how AI 3D generators work, and the procedural ways to match them |
| `procedural/asset-inventory.md` | SmokinGames asset inventory for license checking |
| `procedural/asset-licenses.md` | Asset licenses for a game engine asset library |
| `procedural/asset-shortlist.md` | Texture and building-kit shortlist (CC0) |
| `procedural/license-verification.md` | License verification of shipped assets |
| `procedural/buildings-and-settlements.md` | Buildings and settlements: grammars, tile solvers, kits, roads and a "Village maker" |
| `procedural/character-replacements.md` | Character replacements for the Adobe Fuse models |
| `procedural/natural-scatter.md` | Natural scatter: placing plants the way real ecosystems do |
| `procedural/rocks-cliffs-features.md` | Rocks, cliffs and land features: methods, libraries and a plan for a "Rock and cliff maker" |
| `procedural/stylized-humanoids.md` | Stylized humanoids, procedurally (30 Oct 2026) |
| `procedural/tree-generation.md` | Tree generation: methods, libraries and a plan for the Flora Forge |
| `procedural/rock-code/README.md` | Rock maker (code) |
| `procedural/scatter-code/README.md` | Scatter code (Poisson disc, clumping, crowding, masks, forest edge, gap filter, season tint) |
| `procedural/stylized-creatures/README.md` | Stylized cute creatures |

## image-to-model

| File | What it holds |
|---|---|
| `image-to-model/README.md` | Image to model, with no AI in the pipeline (start here) |
| `image-to-model/ai-tools-evaluated.md` | AI image-to-3D and auto-rigging tools, stage by stage |
| `image-to-model/brief-for-cloud.md` | Brief for the cloud agent: our code you cannot see |
| `image-to-model/classical-methods.md` | Image to model without AI: classical methods for every stage |
| `image-to-model/decision-rulebook.md` | Image to model with no AI: the decision rulebook |
| `image-to-model/evaluation-against-our-tools.md` | Image to model: the research checked against our own tools |
| `image-to-model/mmobuilder-tools-today.md` | mmobuilder model-making tools today |
| `image-to-model/objects-from-photos.md` | Furniture, houses and objects from photos (procedural methods) |
| `image-to-model/procedural-characters.md` | Procedural characters without AI: humans and animals that look finished |
| `image-to-model/smokingames-tools-today.md` | SmokinGames model-making tools today |
| `image-to-model/tooling-environments.md` | Image-to-3D and auto-rigging tools: what you must install, and what the licenses allow |
| `image-to-model/code/README.md` | Image to model: code drafts |

## forges

The Forges are now called Creators in the Studio. Most of these pages keep the older name.

| File | What it holds |
|---|---|
| `forges/forges-today.md` | The Creators today: addresses, files, what the Character and Flora Creators have (6 Dec 2026, v203) |
| `forges/prop-resculpt.md` | Prop Creator Sculpt tab, edible surfaces, Resculpt variants (19 Nov) |
| `forges/forge-roadmap.md` | Forge roadmap: Blender-quality tools without the clutter |
| `forges/blender-geometry-nodes-and-flora.md` | Blender geometry nodes and flora: how the Flora Forge and terrain scatter compare |
| `forges/blender-materials-uv.md` | Materials, UVs, painting and baking: Blender against the Forges |
| `forges/blender-modeling.md` | Blender modeling and sculpting vs the Character Forge |
| `forges/blender-rigging-animation.md` | Rigging and animation: Blender against the Forge |
| `forges/workspace-without-bloat.md` | A big toolset without a cluttered workspace: lessons from Blender for the Forges |
| `forges/review-notes.md` | Review notes: forges and mmobuilder pages (history, 10 Oct 2026) |
| `forges/character-from-parts/README.md` | Building characters from parts |

## Research added 19 Dec 2026

These pages were adapted on 19 Dec 2026 from private research notes. Each page says when it was written or checked.

### design-research

| File | What it holds |
|---|---|
| `design-research/attention-and-gamers.md` | Attention research and what it means for players and game design |
| `design-research/first-look-comprehension-testing.md` | Testing whether new players understand a screen at first look |
| `design-research/genre-demographics-and-persona-profiles.md` | Who plays which genres, with invented example personas |
| `design-research/synthetic-user-research.md` | Using language-model personas for early concept research, and its limits |
| `design-research/finding-your-own-voice.md` | A method and blind test for giving an AI storyteller a distinct voice |

### art-craft

| File | What it holds |
|---|---|
| `art-craft/skia-python-masterclass.md` | Drawing game art in code with Skia for Python |
| `art-craft/drawing-the-human-form.md` | Drawing the human form: proportion, gesture, folds, color and motion |

### card-games

| File | What it holds |
|---|---|
| `card-games/magic-the-gathering-mechanics.md` | How Magic: The Gathering's mechanics work, in plain words |
| `card-games/card-combo-and-synergy-design.md` | Designing card combos and synergy, and stopping runaway loops |
| `card-games/card-game-balance-and-economy.md` | A general guide to card game balance and card economy |

### ai-memory

| File | What it holds |
|---|---|
| `ai-memory/memory-system-mechanics.md` | The math and mechanics behind retrieval-based AI memory |
| `ai-memory/literature-2026-12/README.md` | A literature review of AI memory research in four parts (Dec 2026) |

### research-tools

| File | What it holds |
|---|---|
| `research-tools/gap-areas-resource-pack.md` | Open resources for research areas with little coverage so far |
| `research-tools/gap-areas-resources.csv` | The same resources as a table |

### tool-cards and papers

| File | What it holds |
|---|---|
| `tool-cards/README.md` | 69 cards on open-source and source-available tools: what each does, its license and what to borrow |
| `papers/README.md` | Citations for 80 papers: 19 open-access with license, 61 cited only |

## rigging

| File | What it holds |
|---|---|
| `rigging/animated-objects.md` | Animated objects: how to rig and animate personified things |
| `rigging/parts-on-a-bending-spine.md` | Rigid and soft parts on a bending spine: what the sources say and what was built (11 Nov 2026) |
| `rigging/animals/README.md` | Rigging and animating animals |
| `rigging/layered-clothing/README.md` | Layered clothing that stays outside a moving body |
| `rigging/skin-bending/README.md` | Skin bending at joints |

## comparisons

| File | What it holds |
|---|---|
| `comparisons/unreal.md` | Unreal Engine 5 against SmokinGames |
| `comparisons/godot.md` | Godot 4.x compared with SmokinGames |
| `comparisons/unity-and-others.md` | Unity 6 re-check, and the web engines we compete with |
| `comparisons/meshy-humanoids-procedural.md` | How Meshy makes humanoids, and how we do each step procedurally |

## mmobuilder

| File | What it holds |
|---|---|
| `mmobuilder/survey.md` | mmobuilder survey |
| `mmobuilder/asset-oriented-programming.md` | mmobuilder: asset-oriented programming and attribution |
| `mmobuilder/voxel-world-generators.md` | mmobuilder voxel and world generators: what exists, and how SmokinGames could use it |

## technology: added 19 Dec 2026

New pages from a December 2026 research pass. Each was checked on the date it gives and adapted for this repo on 19 Dec 2026; none is checked against the engine's code yet.

| File | What it holds |
|---|---|
| `technology/many-small-lights-webgl2.md` | Many small moving lights on WebGL 2 (three.js): fireflies, sparks and candles that light nearby surfaces, and what each method costs |
| `technology/photoreal-render-pipeline-web.md` | A photoreal browser scene from real materials, made models and a real sky, with rules of thumb and the TRELLIS.2 license limit |
| `technology/blender-lighting-and-render.md` | Blender lighting and render settings for cinematic stills and clips, with a worked dusk example |
| `technology/fluid-simulation.md` | Fluid simulation: Mantaflow ink and smoke settings, browser fluid options, and when footage beats a bake |
| `technology/game-feel-physics.md` | Game feel physics: springs, shake, squash, trails, cloth and dice, with libraries, licenses and calm-mode rules |
| `technology/game-front-end-and-opening.md` | The game front end and opening: title, menus, saves, store and the first minute, and the words for each part |
| `technology/web-intro-video-delivery.md` | Short silent 4K and 1080p intro loops on a web page: codecs, encoding settings, autoplay rules and banding |
| `technology/local-text-to-speech.md` | Local text-to-speech for characters and a narrator: models, licenses, voice control and what fits which use |

## publishing

| File | What it holds |
|---|---|
| `publishing/console-pipeline.md` | Getting SmokinGames games onto Steam, the Microsoft Store and consoles |
| `publishing/print-art/README.md` | Print art export |
| `publishing/steam/README.md` | Publishing web-engine games to Steam (2 Nov 2026, superseded) |

Superseded: `publishing/steam/` is older than `steam/`. `steam/INDEX.md` says the `steam/` folder (4-5 Nov 2026) is current, and to follow it where the older notes disagree. It lists the known disagreements.

## steam

Start at [`steam/INDEX.md`](steam/INDEX.md): shipping a browser-engine game on Steam (read 4 Nov 2026, updated 5 Nov 2026). This folder is current.

| File | What it holds |
|---|---|
| `steam/INDEX.md` | Topic list, one-line answers and the final recommendation |
| `steam/OPEN-ITEMS.md` | Open items and notes (5 Nov 2026) not yet fixed in the topic READMEs |
| `steam/wrapper-choice/README.md` | Desktop wrapper for CrumbWorld on Steam |
| `steam/our-shell-tests/README.md` | Our WebView2 shell (GameShell.exe): what it does and what testing showed (4 Nov 2026) |
| `steam/steamworks-from-js/README.md` | Calling Steamworks from JavaScript |
| `steam/steam-overlay-webgl/README.md` | Steam overlay and Steam Input over a Chromium/WebGL window |
| `steam/webview2-overlay/README.md` | Steam overlay over a WebView2 window |
| `steam/webview2-runtime/README.md` | WebView2 runtime for a Steam game: Evergreen or Fixed Version? |
| `steam/steam-input-webview2/README.md` | Steam Input and the Gamepad API in a WebView2 game |
| `steam/steam-deck-verified/README.md` | Steam Deck Verified for a browser-engine game |
| `steam/offline-and-saves/README.md` | Offline play and saves for CrumbWorld on Steam |
| `steam/store-assets-and-demo/README.md` | Store page assets and demo for CrumbWorld (its Next Fest Feb 2027 dates are void) |
| `steam/deck-linux-tests/README.md` | Deck build tests in a Linux container (4 Nov 2026) |
| `steam/examples/README.md` | Web-tech games on Steam: which wrapper they used |
| `steam/steam-keys/README.md` | Selling and giving Steam keys outside Steam: rules, volumes, open items (5 Nov 2026) |


## licenses

Start at [`licenses/INDEX.md`](licenses/INDEX.md): license notes for our code dependencies.

| File | What it holds |
|---|---|
| `licenses/gpl-session-store/README.md` | Replacing the GPL session store |
| `licenses/license-audit-method/README.md` | Auditing dependencies for copyleft licenses |


## Other files

| File | What it holds |
|---|---|
| `CLAUDE.md` | Working rules for anyone editing this repo |

## How research is added

- Commit straight to `main` (one commit per job, with a clear message); do not leave work only on a side branch.
- Open every source and write the date it was read. If a source could only be read from a search copy, say so.
- Cite our own code as file:line.
- Commit as `SmokinGames Dev <dev@local>`.
- No AI attribution in commits or files.
- No secrets: no keys, tokens or passwords in any file.
- Then refresh the public copy: `git fetch origin && node publish-public.mjs --push`. Business, licensing and Steam market pages stay out of it.
