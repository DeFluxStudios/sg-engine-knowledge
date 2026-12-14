# Ranked roadmap

Written 8 Oct 2026, against engine v103. Updated the same day after every outside source was checked (roadmap/review-notes.md). Rechecked against SmokinGames commit 2d9c5a4 (engine v106) the same evening: items already built are marked **Done** with the version, and moved line numbers are fixed. One list across narrative, rendering, terrain and water, procedural, animation and AI, and tooling. Sources are the other pages in this repo; each item names the page that has the detail and links. Effort: S is days, M is 1 to 3 weeks, L is 3 to 6 weeks, XL is more.

## Status, 11 Oct 2026 (engine v122), with a 6 Dec 2026 (engine v203) update

Built and live since this list was written: item 3 rest (story checker: dead ends, stuck stages, items nothing gives, server split; Node checker on game load and nightly) in v117; item 4 rest (Show, Hide, Turn on, Turn off decided by the server, Wait, Play sound, Timer, Scene started, cooldown, Who, Triggers card) in v118; item 5 (NPC pages per player) in v119; item 6 rest (stage goals with counts, On complete, On fail, Quest log and Goal tracker widgets) in v120; item 7 (dialogue graph view, flow exits) in v121; item 8 (positional sound, buses, echo areas) in v122; item 9 (camera shots and sequences, story actions, letterbox, skip, server hold) in v115; item 14 (corner shadows; color grading) in v111. Also v113 ground and plants, v114 no capped number controls, v116 fog from the sky. Next unbuilt in order: 10 line ids and translation export, 11 foot and look-at IK (mostly built by v203, see the update below), 12 Gerstner ocean. **Update, 6 Dec 2026 (engine v203):** what `smokingames/engine-today.md` read again at v203 (its **[6 Dec]** lines): foot IK exists for two legs and four legs, and sounds and story events can be set on an animation clip (engine-today.md:111), so item 11 is built except look-at, which was not checked. Model sounds that fade with distance, a listener that follows the camera, four volume groups and echo rooms exist (engine-today.md:133-135), which covers item 8 and the mixing-group half of item 55 (ducking not checked). Choices, line versions and Go to rows have Only if conditions, and the server refuses a choice whose condition fails, and a line can have a voice (engine-today.md:143), which finishes item 3. Accessibility settings exist (engine-today.md:12; technology/audio-and-accessibility.md), so item 54 is at least partly built. Not checked again at v203: item 10 (line ids and translation export) and item 12 (Gerstner ocean). The Top 20 rows below are marked Done from this update and the v122 status before it.

## How items were ranked

1. **The owner's stated next goal first**: storyline, goals, dialogue and event triggers.
2. **Fix what silently fails today** before adding new things.
3. **Foundations before what they unlock** (for example the WebGPU port before compute oceans and GPU particles).
4. **Value per week of work**, measured as what a game maker or player notices.
5. **Works in a browser today**; research-stage items go to the end.

## Top 20

| # | Item | Player or developer gets | Matches | Effort | Depends on | Why here | Detail |
|---|---|---|---|---|---|---|---|
| 1 | **Done in v105.** Fix the Studio and server mismatches for objectives and achievements | Studio-made goals and achievements actually work on a game server | (bug) | S | none | Was a silent failure at v103. Now the server reads the Studio's objective shape through `goal-rules.js` (objectives.js:3-8) and achievements are decided by `story.js` with the shared rules (progress.js:4-6) | narrative/replan.md step 0 |
| 2 | **Done in v106.** Story variables, shared conditions and actions (one rules file for browser and server) | Characters and the world remember what the player did; one "if" and "do" language everywhere | Unreal Gameplay Tags and StateTree conditions; Godot Dialogue Manager variables; Unity has none built in | M | 1 | Built as `sg-story-rules.js` = `packages/game-server/story-rules.js`, with a Story section in the Studio; achievements and goals are When / If / Do rules. The owner rejected the v106 Story panel, so `narrative/story-editor-design.md` (lists, records, references, tables, beats, quests) is the follow-up now being built | narrative/replan.md 3.1-3.3 |
| 3 | **Done by v203.** Dialogue conditions, plus the story checker. Choices ran actions from v106 (dialogue.js:12); the story checker came in v117; line versions, choices and Go to rows have Only if at v203 (smokingames/engine-today.md:143) | Branching, reactive dialogue; mistakes found before playing | articy pins, Yarn `<<if>>`, Dialogic | S-M (what is left) | 2 | Small step on top of 2 with large gain; the checker keeps every later step honest | narrative/replan.md steps 2-3 |
| 4 | **Done in v118.** Trigger volumes and When / If / Do triggers in the Studio (Triggers card) | Non-coders wire "enter this box: open the gate" by clicking | Unreal Trigger Volumes and Blueprints; Godot Area3D and signals; Unity Is Trigger | M-L | 2 | The event-trigger UI the owner asked for | narrative/replan.md step 4; comparisons/godot.md |
| 5 | **Done in v119.** NPC pages and a use prompt | Talk to an NPC with no code; NPCs change with the story | RPG Maker event pages; Roblox ProximityPrompt | M | 2, 4 | Removes the most common reason to write a script | narrative/replan.md step 5 |
| 6 | **Done in v120.** Quests with numbered stages, quest log and goal tracker | Real storylines, not just "herd into a zone" | Creation Kit quests; Unreal StateTree for quest flow | L | 2-5 | The center of the storyline goal | narrative/replan.md step 6 |
| 7 | **Done in v121** (graph view and flow exits; the status line does not say whether play-from-here shipped). Dialogue graph view, play-from-here tester, flow branches | Writers see and test branches; levels can branch | articy flow and simulation; Unreal and Unity plugin graphs | M | 3, 6 | Makes long dialogue workable | narrative/replan.md steps 7-8 |
| 8 | **Done in v122.** Positional audio and reverb exposed in the Studio | Sounds come from where they happen, with room echo | Unreal MetaSounds; Godot AudioStreamPlayer3D and buses | S | none | At v106 the play function existed (sg-audio-manager.js:287) but nothing called it and nothing moved the listener (`:325`). Since v122 a model's Sounds card holds sounds that fade with distance, the listener follows the camera, and echo rooms exist (smokingames/engine-today.md:133-135) | technology/audio-and-accessibility.md; comparisons/unreal.md |
| 9 | **Done in v115** (camera shots and sequences, story actions, letterbox, skip). Cutscene timeline and camera director | Story moments staged on a clock: camera, dialogue, animation, actions | Unreal Sequencer; Unity Timeline and Cinemachine; Godot AnimationPlayer Call Method tracks | M-L | 2 (actions) | Natural next step once the story can run actions | comparisons/unity-and-others.md; comparisons/unreal.md |
| 10 | Line ids and translation export | Games can be translated; voice files attach to lines | Yarn line ids; Unreal Localization Dashboard; Godot translation by key | S-M | 3 | Cheap now, costly to retrofit later | comparisons/godot.md; narrative/replan.md step 9 |
| 11 | **Mostly done by v203.** Foot and look-at IK, animation events | No floating feet on slopes; heads turn to speakers; footstep sounds | Unreal Control Rig; Godot 4.6 TwoBoneIK3D and LookAtModifier3D | M | none | At v106 there was no IK code in public/lib (a search found IK only inside the bundled three.js files). At v203 foot IK exists for two legs (`sg-character.js:1346`) and four legs (`:1722`), and sounds and story events can be set on a clip (smokingames/engine-today.md:111; rigging/animals/04-engine-today.md). Look-at was not checked | technology/animation-ai-and-world.md |
| 12 | Gerstner wave ocean with one shared wave height, then buoyancy | Real swells; boats and crates float; swimming and the server agree on the surface | Unreal Water plugin; Crest (Unity); Godot has no built-in ocean | M, then S | none | The owner asked for realistic waves; water is flat today (sg-water-manager.js:125,146) | technology/ocean-and-water.md; technology/ocean-implementations.md |
| 13 | Water depth color, refraction and shoreline foam | Clear shallows, dark deeps, foam where water meets land | Unreal Water; Crest | M | 12 helps | Large visual gain on every water scene | technology/ocean-and-water.md; technology/ocean-implementations.md |
| 14 | **Corner shadows (ambient occlusion) done in v111**, with color grading; temporal anti-aliasing is not recorded as built. Ambient occlusion and temporal anti-aliasing in the Look chain | Grounded, less shimmery picture | Unity URP and HDRP; Unreal; Godot SSAO and TAA | S | none | Works on today's WebGL renderer | technology/rendering-and-lighting.md; technology/photoreal-lighting-web.md; technology/spec-exposure-lut-ao.md |
| 15 | Recast navmesh at Publish, with Detour crowds on the server | NPCs handle slopes, floors and props | Unreal and Godot navmesh; Unity AI Navigation | M | none | Grid A* only knows blocker boxes today (navgrid.js:26) | technology/animation-ai-and-world.md; technology/physics-and-navmesh.md |
| 16 | Collision beyond boxes: convex and mesh colliders, capsule controller with step-up; later Rapier or Jolt in WebAssembly shared with the server | Correct walking, melee hit areas, server physics | Godot 4.6 Jolt default; Unreal Chaos; Unity PhysX | L | none | Collision is boxes only today (master_thesis.md:286). Rapier's JavaScript build is cross-platform deterministic by default, which suits a browser and server that must agree | comparisons/godot.md; comparisons/unreal.md; technology/physics-and-navmesh.md |
| 17 | Procedural tree maker (space colonisation, seeded) in the Flora Forge | Unlimited distinct trees, no downloads, no AI | SpeedTree; Unreal PCG | M | none | Flora Forge later steps already exist (flora-forge.js:113,168,187) | procedural/models-without-ai.md; procedural/tree-generation.md |
| 18 | Terrain distance rings inside the world, and erosion bake | Cheaper far ground in big worlds; realistic valleys | Unreal Landscape; Godot Terrain3D | M (rings), S (erosion) | none | **Land to the horizon is done in v104** (`sg-horizon-land.js`, scenery rings past the world edge), and **tree distance pictures are done in v104** (`sg-terrain-manager.js:854-952`). What is left is distance-based detail for the playable ground itself | technology/terrain-and-deformation.md; technology/horizon-land-plan.md |
| 19 | Gaussian splats (Spark library on WebGL 2) | Photo-real captured scenery | PlayCanvas, Babylon.js; Unity plugins; Unreal plugins, and since UE 5.9 an experimental built-in splat import [checked 13 Dec 2026: https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274] | S-M | none | The engine serves its own three.js copy, r184; only the npm copy is 0.182 (procedural/natural-scatter.md:7; technology/rendering-and-lighting.md). The r186 upgrade planned in roadmap/look-and-nature-plan.md is not recorded as done. Spark needs r180+, so it runs on r184. The newest three.js is r187 [checked 13 Dec 2026: https://registry.npmjs.org/three/latest]. three.js r186 adds a built-in `GaussianSplat` object, so weigh a three.js upgrade against adding Spark | technology/rendering-and-lighting.md; technology/captured-scenery.md |
| 20 | WebGPU renderer port behind a Studio option | Unlocks compute: GPU particles, compute oceans, GPU culling, SSGI | Unity 6 and Unreal are GPU-compute engines; Godot Forward+ | L-XL | rewrite 37 ShaderMaterial and onBeforeCompile lines (count at 2d9c5a4), including CSM | Gate for many later items; ranked 20 because it shows nothing on its own | technology/rendering-and-lighting.md; comparisons/unity-and-others.md |

## The rest, in order

Note (review, 8 Oct): continuous checks on every commit (S) now sits first in this list. The narrative replan puts one rules file in both browser and server, so a mismatch like item 1 must be caught on the commit that causes it, not the next night.

21a. Continuous checks on every commit, not only the nightly run - S

21. Smart objects and day and night schedules for NPCs, using the server world clock (Unreal Smart Objects) - M
22. NPC decision layer: server state tree with scored transitions, editable in the Studio (Unreal StateTree, utility AI) - M-L
23. World states switched by story variables (Unreal Data Layers) - S-M, after item 2
24. Ability tags and a Studio ability editor that generalises combat (Unreal GAS) - M
25. GPU particles with a Studio module list (Unreal Niagara, Unity VFX Graph, Godot GPUParticles3D) - M, after 20
26. Terrain holes and cave entrances - M
27. Diggable ground: an underground layer that only stores dug chunks, edits saved as a replayable list, server in charge (Godot Voxel Tools, Enshrouded, Astroneer) - L to XL
28. River flow maps and directional flow - M
29. FFT ocean tier - L, after 20 (luma.gl SpectralOceanSimulation is the design to port; technology/ocean-implementations.md)
30. Seeded rock generator with LOD versions - S (detail: procedural/rocks-cliffs-features.md)
31. Distance-field sculpt and solid add and subtract panel (three-bvh-csg, Manifold) - M
32. Rule-based and wave-function-collapse building placer from the CC0 modular kits - M-L (detail: procedural/buildings-and-settlements.md)
33. Rule-based placement with splines and volumes (Unreal PCG) - M-L
34. Creature skeletons beyond the 21-joint biped, plus random creature from a seed - L
35. Reusable groups with per-copy changes (Godot scene instancing, Unity prefabs, Unreal Level Instances) - L
36. Scene hierarchy tree in the Studio (Godot scene tree, Unity Hierarchy) - M
37. Data kinds that game makers define for items, cards and recipes (Godot custom resources, Unity ScriptableObjects) - M
38. Addressable asset ids instead of URLs, and per-level streaming (Unity Addressables) - M
39. Visual state machine editor shared by animation, flow and AI (Godot AnimationTree, Unity Animator) - M
40. Shader graph that writes TSL (Unity Shader Graph, Unreal material editor) - M-L, after 20
41. Lightmaps and light probes, then bounce light (Godot LightmapGI, Unity baked GI, Unreal Lumen) - L. A young three.js WebGPU DDGI library now exists (speedball-gi, see technology/rendering-and-lighting.md); three.js r186 adds a WebGL light-probe grid (technology/photoreal-lighting-web.md)
42. Level layout modeling in the Studio (Unity ProBuilder, Godot CSG) - M
43. Ragdoll and physical animation - M, after 16
44. Procedural texture baking into the KTX2 side-car pipeline (Material Maker) - S-M
45. Profiler panel in the Studio (Unity Profiler, Unreal Insights, Godot profiler) - M
46. Streaming world cells for large worlds (Unreal World Partition) - L
47. GPU occlusion culling and indirect draw - M-L, after 20 (three.js already has `geometry.setIndirect()` on WebGPU)
48. (moved up to 21a)
49. Cluster LOD for dense meshes and foliage (Unreal Nanite) - XL, research
50. Probe or radiance-cascade GI, meshlets, virtual shadow maps - track only. Radiance cascades already run on WebGL (three-rc), so this may move up once tested

## Added in review: areas the first pass missed

51. Game UI builder (detail: technology/ui-and-input.md): menus, health bars, inventory screens laid out by clicking, with anchors that work on phones (nine anchor presets already exist, `sg-widget-manager.js:37-55`; safe-area margins, containers and themes do not) ([Unreal UMG](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-for-unreal-engine), [Godot UI](https://docs.godotengine.org/en/stable/tutorials/ui/index.html), Unity UI Toolkit) - M-L. Needed by item 6 (quest log and goal tracker), so build its basic layer alongside item 6.
52. Save slots (detail: technology/saving-and-persistence.md): named saves, autosave points from story actions, versioned save format that survives engine releases ([Unreal SaveGame](https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine), [Godot saving games](https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html)) - M, after item 2. Today a solo browser game keeps one unversioned profile per game in localStorage (`public/lib/sg-achievements.js:37-48`), which since v106 also holds story variables, so they do survive reload (`public/lib/sg-story.js:8`); the bag and gear go to the site's API (`sg-items.js:359-382`); `sg-player-controller.js` stores only the birthday (`:161-176`). There are no slots and no format version.
53. Input rebinding and gamepad prompts per action (detail: technology/ui-and-input.md) ([Unreal Enhanced Input](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine), Godot InputMap, Unity Input System) - S-M. Named actions with keys stored by `KeyboardEvent.code` already exist (`sg-input-manager.js:3-20`); missing are a player rebinding screen and prompt pictures.
54. Accessibility (detail: technology/audio-and-accessibility.md): subtitles with speaker names, text size, color-blind safe UI, hold-to-press options - S-M, after item 3. Source-checked 8 Oct: none of these existed then. By 6 Dec (v203) accessibility settings exist (smokingames/engine-today.md:12; technology/audio-and-accessibility.md); which of the four were built is not recorded here.
55. Audio mixing groups and ducking (detail: technology/audio-and-accessibility.md), so dialogue lowers music ([Godot audio buses](https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html), Unreal Sound Classes, FMOD and Wwise in other engines) - S, with item 8. At v106 there was one master volume only (`sg-audio-manager.js:30-39`, `:194-197`). By 6 Dec (v203) four volume groups exist (smokingames/engine-today.md:135); ducking was not checked.

Left out on purpose (from comparisons/unreal.md): MetaHuman-level faces, motion matching, Iris-style network priority and sharper shadow maps, because their cost is far above their value in a browser engine today.

## Added 9 Oct: multiplayer feel (detail: technology/networking-and-multiplayer.md)

56. Replace the per-frame easing of other players with a true interpolation buffer (draw them about 100 ms behind, between two known snapshots). Today they are eased toward the latest snapshot (sg-server-client.js:335-338); snapshots default to 10 a second (game-server.js:62), so the delay should be about 200 ms - S
57. (Already built, corrected 9 Oct) The browser already predicts its own player and reconciles against acknowledged inputs with offset easing (sg-server-client.js:395-418, SOFT_M 0.15 m, HARD_M 12 m). Remaining work: move the movement step into a shared rules file so browser and server step identically - S-M
58. Network test with added delay and packet loss - S
59. Binary frames, a spatial grid for who-sees-whom, and lag compensation for hits - M
60. WebTransport with a WebSocket fallback (Safari has WebTransport from 26.4) - M, later

## Added 10 Oct: Forge tools to Blender quality, and mmobuilder (detail: forges/forge-roadmap.md)

Checked against SmokinGames commit 481b2a2 (engine v109). The full plan is in `forges/forge-roadmap.md`, with designs, the mmobuilder code each item reuses (file:line), and gates. It also has the Workspace rules every item must follow so the Forges do not get cluttered.

| # | Item | Effort | Depends on |
|---|---|---|---|
| F0 | Clean rerun of every Forge gate on the current tree (the 8 Oct run fell back to the software renderer). **Done (v203):** all 32 `forge-*` gates were green on 6 Dec; flora-forge-server-test was red (forges/forges-today.md:62, :76) | S | none |
| F1 | Undo and Redo for every Forge edit, a History list, "Start again?" checks. **Done (v203)** except the History list, which is not recorded (forges/forges-today.md:50-51) | M | F0 |
| F2 | Plain names on the visible path (Fit skin to bones, Build skeleton, Detail level Near / Far). **Done (v203)** (forges/forges-today.md) | S | none |
| F3 | Find an action box, and My tools | M | F2 |
| F4 | Pose stage: keyframes, a timeline strip, easing chosen in words | L | F1 |
| F5 | Shape by hand: points, lines, faces | L | F1 |
| F6 | Weight brush with Add / Remove / Smooth, and smoother automatic weights | M | F1 |
| F7 | Two-bone IK; feet on the ground and look-at in the Studio | M | F4 |
| F8 | Surface section with material presets (mmobuilder asset-creator.js:315-323) | S-M | none |
| F9 | Grow a tree from settings in the Flora Forge (the plain-labeled design for item 17) | M | none |
| F10 | Credit that follows remixes; Publish refused when a source does not allow remixing | S-M | none |
| F11 | A strip for changing the last action | M | F1 |
| F12 | Protect brush, Only sculpt on one region, more brushes | S-M | F1 |
| F13 | Voxel Forge and a Blocks ground type (mmobuilder asset-creator.js:1085-1167 and genesis.js:30-96, rebuilt seeded and server-checked) | L-XL | F10 |
| F14 | Kits: assets that carry When / If / Do behavior and credits (mmobuilder's idea, not its raw scripts) | M | F10, items 4-5 |
| F15 | Automatic picture layout, then painting on the model | M, then L | F1, F8 |

Finding: mmobuilder's code has no "generous attribution". It records only the seller, and the credit is lost on a remix. SmokinGames' CreditsService is the base for F10. Detail: mmobuilder/asset-oriented-programming.md, which is the source for this finding.

## Built since this list was written (checked 8 Oct 2026, commit 2d9c5a4)

| What | Version | Where |
|---|---|---|
| Item 1: Studio goals and achievements work on the game server | v105 | `packages/game-server/objectives.js:3-8`, `goal-rules.js`; `progress.js:4-6` |
| Item 2: story variables, shared conditions and actions; achievements and goals as When / If / Do rules; Story section | v106 | `public/lib/sg-story-rules.js` = `packages/game-server/story-rules.js`; `src/views/developer/studio.html:13042` |
| Item 3, part: actions on dialogue choices | v106 | `packages/game-server/dialogue.js:12` |
| Tree distance pictures (16-view pictures past the Tree detail distance) | v104 | `public/lib/sg-terrain-manager.js:854-952`, `:1470-1471`; Studio `studio.html:4350` |
| Land to the horizon (scenery rings past the world edge) | v104 | `public/lib/sg-horizon-land.js` |
| Studio and both Forges usable on phones and tablets | Studio change, commit 2d9c5a4 (the Studio is not part of an engine release) | `src/views/developer/studio.html` |
| Item 57: own-player prediction (already corrected 9 Oct) | before v103 | `public/lib/sg-server-client.js:395-418` |

In progress, not in the code at 2d9c5a4: the story editor build (`narrative/story-editor-design.md`: lists, records, references and tables; beats and quests; the editor tab; Play from here). It covers parts of items 3, 6 and 7.
