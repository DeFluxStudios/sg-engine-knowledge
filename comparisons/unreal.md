# Unreal Engine 5 against SmokinGames

*Written 8 October 2026. Unreal versions covered: 5.6 (June 2025) and 5.7 (November 2025), with a note on 5.8 where its release notes change the picture.*

*Update, 13 Dec 2026: UE 5.8 shipped on 17 Jun 2026, and UE 5.9 shipped on 10 Dec 2026 with an experimental web export (WebAssembly and WebGPU; it needs a source build and a C++ project) and an experimental import for Gaussian splats [checked 13 Dec 2026: https://forums.unrealengine.com/t/unreal-engine-5-8-released/2729274, https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274]. So the "Browser?" lines below compare against an Unreal that now has its own early path to the web. The "SmokinGames today" lines are the 8 Oct measurement at v106; where a later engine page shows a change, the line says so.*

## How to read this

- **What it does**: the feature in plain words, for a game maker.
- **Browser?**: can something similar run in a browser engine (three.js on WebGL2 or WebGPU)? Yes, Partly, or a cheaper idea.
- **Effort**: S = days, M = 1-3 weeks, L = 1-3 months, XL = more than a quarter, or research.
- SmokinGames facts come from the 29 September Unity parity evaluation (`smokingames/docs/design/2026-09-29-unity-parity.md`) and the code. Its verdict table is at `docs/design/2026-09-29-unity-parity.md:25-40`.

Two terms used throughout:
- **WebGPU** is the newer browser graphics interface. It adds *compute shaders*: small programs that run on the graphics card to do general work, not only draw pixels. three.js ships a WebGPU renderer.
- **LOD** (level of detail) means swapping a model for a simpler copy when it is far away.

Main outside sources: [UE 5.6 launch post](https://www.unrealengine.com/news/unreal-engine-5-6-is-now-available), [UE 5.7 launch post](https://www.unrealengine.com/news/unreal-engine-5-7-is-now-available), [UE 5.8 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-8-release-notes), [UE 5.5 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-5-release-notes?lang=en-US).

---

## 1. Rendering

### Nanite (virtualized geometry)
- **What it does**: an artist drops in film-quality models with millions of triangles; the engine splits each model into small clusters and draws only as much detail as the screen can show, so nobody makes LODs by hand. In 5.7, *Nanite Foliage* (experimental) extends this to trees and grass using *voxels* (tiny cubes that stand in for a mass of leaves at distance), with no pop when detail changes ([80.lv on 5.7](https://80.lv/articles/unreal-engine-5-7-is-now-availabe), [Digital Production](https://digitalproduction.com/2025/11/12/unreal-engine-5-7-foliage-pcg-and-in-editor-ai/)).
- **SmokinGames today**: LOD tiers made ahead of time for characters (v89) and placed models (v90), plus flora tiers; no Studio control for character LOD (`docs/design/2026-09-29-unity-parity.md:58`).
- **Browser?**: Partly. True Nanite needs GPU-driven drawing that WebGPU only partly supports. A practical browser version is *cluster LOD*: split meshes into clusters offline (the meshoptimizer library already builds clusters), then pick clusters each frame on the CPU or in a WebGPU compute pass.
- **Effort**: L for offline clustering with seamless per-cluster LOD; XL for anything near Nanite.

### Lumen (live bounce light and reflections)
- **What it does**: light bounces off surfaces in real time, so a red wall tints the floor and moving the sun relights a cave with no baking ([Lumen docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine)).
- **SmokinGames today**: sky environment map (v93); no reflection probes, no lightmaps, no screen-space reflections (`docs/design/2026-09-29-unity-parity.md:55-56`, `:63-67`).
- **Browser?**: Partly. Web steps, cheapest first: baked *light probes* (a grid of stored light samples), screen-space ambient occlusion (darkening in creases, worked out from the finished picture), then a WebGPU probe-based bounce light prototype (like DDGI, which updates a probe grid with a few rays each frame).
- **Effort**: M for probes and ambient occlusion; L-XL for live bounce light.

### Virtual Shadow Maps
- **What it does**: one huge, sharp shadow texture filled only where the camera needs it, so shadows stay crisp near and far ([VSM docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/virtual-shadow-maps-in-unreal-engine)).
- **SmokinGames today**: cascaded shadows by default since v91 (`docs/design/2026-09-29-unity-parity.md:54`).
- **Browser?**: Partly. Cascades cover most of the value; *contact shadows* (short rays traced in the finished picture) close the rest cheaply.
- **Effort**: S-M for contact shadows; XL for real virtual shadow maps.

### Substrate materials
- **What it does**: layered materials (clear coat over paint, dust over metal, wet skin) in one system; production-ready in 5.7 ([UE 5.7 post](https://www.unrealengine.com/news/unreal-engine-5-7-is-now-available)).
- **Browser?**: Partly. three.js `MeshPhysicalMaterial` already has clear coat, sheen, transmission and iridescence; a Studio layer stack on top is the missing piece.
- **Effort**: M.

## 2. Worlds

### World Partition
- **What it does**: one giant map cut automatically into a grid; cells load and unload as the player moves, and each artist edits only their part ([World Partition docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine)).
- **SmokinGames today**: terrain, placement and world bake modules (`public/lib/sg-terrain-manager.js`, `public/lib/sg-world-bake.js`); server zones (`packages/game-server/zones.js`). No cell streaming measured.
- **Browser?**: Yes; streaming suits the web (fetch cells over HTTP, cache in IndexedDB).
- **Effort**: L (cell format, streaming loader, Studio grid view, matching server zones).

### Data Layers
- **What it does**: tag parts of the world as layers ("before the flood", "night market") and switch them on in the editor or during play ([Data Layers docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition---data-layers-in-unreal-engine)).
- **Browser?**: Yes; it is data plus visibility. Directly useful for story states.
- **Effort**: S-M.

### PCG framework (procedural content generation)
- **What it does**: a node graph that places content by rule: "rocks on slopes over 30 degrees, trees near rivers, a fence along this curve". 5.7 makes it production-ready and adds a PCG Editor Mode of no-code tools for drawing splines (editable curves), painting points and drawing volumes ([UE 5.7 post](https://www.unrealengine.com/news/unreal-engine-5-7-is-now-available), [Digital Production preview](https://digitalproduction.com/2025/10/17/unreal-5-7-preview-pcg-grows-up-foliage-gets-fancy/)).
- **SmokinGames today**: biome presets, a custom biome maker and Flora Forge (`public/flora-forge`); the parity evaluation calls the editor "ahead in world-building" (`docs/design/2026-09-29-unity-parity.md:133`). No general rule graph.
- **Browser?**: Yes. Pure CPU work over points; runs in a Web Worker, and the same rules can run on the Node server so both sides agree.
- **Effort**: M for spline and volume tools alone; L for a graph editor with 20-30 node kinds.

### Landscape and the Water plugin
- **What it does**: Landscape is sculptable, paintable heightmap terrain with layers and holes. The Water plugin gives rivers along splines, lakes, and an ocean with *Gerstner waves* (summed rolling waves), carves terrain under the water, and floats objects ([Water docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-system-in-unreal-engine)).
- **SmokinGames today**: terrain with a heightfield collider (`docs/design/2026-09-29-unity-parity.md:88`); water manager (`public/lib/sg-water-manager.js`, 603 lines). No river splines or floating objects found.
- **Browser?**: Yes. Spline rivers with *flow maps* (a texture saying which way water runs), an *FFT ocean* (a WebGPU compute pass that builds realistic waves from a wave spectrum) and simple float points are all shown in three.js demos.
- **Effort**: M rivers; M-L FFT ocean; S-M floating on cannon-es bodies.

## 3. Effects and physics

### Niagara
- **What it does**: a node-based particle editor; particles can collide with the scene, spawn other particles, read meshes and run on the graphics card by the million ([Niagara docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-niagara-effects-for-unreal-engine)).
- **SmokinGames today**: particle manager, 702 lines at commit 2d9c5a4 (`public/lib/sg-particle-manager.js`; the parity doc's 641 at `docs/design/2026-09-29-unity-parity.md:61` is older).
- **Browser?**: Yes with WebGPU compute; WebGL2 can also do GPU particles by bouncing between two textures.
- **Effort**: M for GPU particles with a Studio module list; L for a full graph.

### Chaos physics and destruction
- **What it does**: rigid bodies, vehicles, cloth, and *geometry collections* (objects pre-cut into pieces that break apart when hit) ([Chaos destruction docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/chaos-destruction-in-unreal-engine)).
- **SmokinGames today**: cannon-es (`public/lib/sg-physics-manager.js:18`) with box, sphere, cylinder, plane and heightfield shapes; no trimesh or convex hull, no capsule controller with step-up, no server physics (`docs/design/2026-09-29-unity-parity.md:88-92`).
- **Browser?**: Yes. Rapier and Jolt, both compiled to WebAssembly, are faster than cannon-es, include convex hulls and character controllers, and run in Node too. Pre-cut destruction is an offline split of the mesh plus a swap to pieces on impact.
- **Effort**: L to move to Rapier or Jolt; M for pre-cut destruction after that.

## 4. Characters and animation

### MetaHuman
- **What it does**: a creator for realistic humans with full face rigs; since 5.6 it runs inside the editor, and 5.7 adds a Python and Blueprint API to script edits ([MetaHuman 5.6 news](https://www.metahuman.com/news/metahuman-leaves-early-access-with-a-feature-packed-new-release), [MetaHuman 5.7 release notes](https://dev.epicgames.com/documentation/metahuman/metahuman-5-7-release-notes), search copy only; [Guru3D](https://www.guru3d.com/story/unreal-engine-57-released-with-new-procedural-content-generation-and-more-features/) blocked).
- **SmokinGames today**: Character Forge (`public/forge`) with generated bases and parts by slot.
- **Browser?**: Partly. MetaHuman quality is too heavy for the web, but *morph targets* (stored shape changes, driven by sliders) on a base head plus a face rig with the common 52 expression shapes is doable in three.js.
- **Effort**: L.

### Control Rig
- **What it does**: rigs and animates in the editor and corrects animation during play with *IK* (inverse kinematics: place the hand and the arm follows), for feet on slopes and hands on ledges ([Control Rig docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/control-rig-in-unreal-engine)).
- **SmokinGames today**: no IK, no root motion, no animation events (`docs/design/2026-09-29-unity-parity.md:107`). By 6 Dec (v203) foot IK exists for two and four legs, and sounds and story events can be set on a clip; root motion was not checked again (smokingames/engine-today.md:111).
- **Browser?**: Yes. three.js ships `CCDIKSolver`; two-bone foot IK is a few hundred lines.
- **Effort**: M for foot and look-at IK; L for an editor rig.

### Motion Matching
- **What it does**: instead of a hand-made animation state graph, the engine searches a large motion-capture library for the frame that best matches where the player wants to go, giving natural movement. In 5.6, motion matching can steer a character into place for a cutscene that starts without a camera cut ([Puget Systems on 5.6](https://www.pugetsystems.com/blog/2025/06/19/unreal-engine-5-6-faster-open-worlds-smoother-animation-better-icvfx/)). In 5.8, the physics version of the Mover movement plugin (ChaosMover) predicts the character's future path for motion matching, and an experimental call searches for several characters at once ([UE 5.8 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-8-release-notes)).
- **Browser?**: Yes; the search is small math over a table of poses and can run in a Worker. The hard part is a large, license-clean motion library.
- **Effort**: L.

## 5. Story, logic and tools

### Sequencer
- **What it does**: a timeline editor for cutscenes: cameras, animation, sound, lights and events on tracks ([Sequencer docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/cinematics-and-movie-making-in-unreal-engine)).
- **SmokinGames today**: none found on 8 Oct; flow screens are a list where "next" is the next index (`docs/design/2026-09-29-unity-parity.md:116`). Camera shots and sequences with story actions, letterbox and skip came in v115, and flow exits in v121 (roadmap/ranked.md, status of 11 Oct).
- **Browser?**: Yes; keyframes on tracks driving existing objects.
- **Effort**: M-L. Central to the storyline replan.

### Blueprints
- **What it does**: visual scripting: boxes and wires instead of code, so designers build logic themselves ([Blueprints docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine)).
- **SmokinGames today**: scripting at par (`docs/design/2026-09-29-unity-parity.md:123`) and a server script host (`packages/game-server/script-host.js`); no visual graph.
- **Browser?**: Yes; graph editors such as Rete.js or LiteGraph run in the browser. Graphs could compile to the script the server host already runs.
- **Effort**: L.

### Gameplay Ability System (GAS)
- **What it does**: a framework for abilities, cooldowns, costs and buffs, using *tags* (labels such as "Stunned" that block other abilities), all sent over the network ([GAS docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-ability-system-for-unreal-engine), [Gameplay Abilities docs](https://dev.epicgames.com/documentation/unreal-engine/using-gameplay-abilities-in-unreal-engine)).
- **SmokinGames today**: one rules file shared by browser and server (`public/lib/sg-stat-rules.js`, `packages/game-server/stat-rules.js`) and server combat (`packages/game-server/combat.js`). Close in spirit.
- **Browser?**: Yes. The gap is a general tag system and a Studio ability editor.
- **Effort**: M.

### StateTree and Smart Objects
- **What it does**: StateTree is a tree of states with conditions, used for AI and story logic. Smart Objects are places that advertise a use ("bench: sit", "forge: work") which characters book and use ([StateTree docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/state-tree-in-unreal-engine), [Smart Objects docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/smart-objects-in-unreal-engine)).
- **SmokinGames today**: since v106, story variables, one condition shape and one action list shared by browser and server (`public/lib/sg-story-rules.js`); dialogue choices run actions and lines seen are remembered, but lines and choices have no conditions (`public/lib/sg-dialogue-manager.js:13-14`); a server dialogue class (`packages/game-server/dialogue.js:17`); concurrent objectives, which can complete on a condition (`packages/game-server/objectives.js:3-28`).
- **Browser?**: Yes; pure logic that can live in the shared rules on both sides.
- **Effort**: M each. This is the heart of the storyline, goals, dialogue and triggers replan.

### Mass Entity
- **What it does**: large crowds of simple agents, with their data packed together and processed in tight batches. Epic's docs page tags it experimental in 5.8 ([Mass docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/mass-entity-in-unreal-engine)); 5.8 overhauls it to use many CPU cores and adds MetaHuman crowds built on it ([UE 5.8 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-8-release-notes)).
- **SmokinGames today**: VAT crowds drawn as instanced meshes (`public/lib/sg-vat-manager.js:154`); server pathfinding grid (`packages/game-server/navgrid.js:26`).
- **Browser?**: Yes; packed number arrays in a Worker, with VAT drawing. Half there.
- **Effort**: M.

### Replication and Iris
- **What it does**: replication sends game state from server to players; Iris is the newer system that picks and orders what each player needs so more players fit. The 5.8 notes call it production-ready for licensees (teams building games with the engine) ([UE 5.8 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-8-release-notes)).
- **SmokinGames today**: all seven MMO items done (`docs/design/2026-09-29-unity-parity.md:37`), client in `public/lib/sg-server-client.js`, which already predicts the player's own movement (`:395-418`).
- **Browser?**: Yes; the gap is per-player priority, and later WebTransport (a faster, UDP-like browser connection).
- **Effort**: M.

### MetaSounds
- **What it does**: a node graph for sounds that react to play: engine pitch from speed, footsteps by surface ([MetaSounds docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/metasounds-in-unreal-engine)).
- **SmokinGames today**: a positional sound function exists (`sgPlaySFX3D`, `public/lib/sg-audio-manager.js:287`) but nothing calls it or moves the listener, so in practice there is none; no reverb or filters. (The parity doc's "none" at `docs/design/2026-09-29-unity-parity.md:99` missed the function.) That was the 8 Oct state: since v122 a model's Sounds card holds sounds that fade with distance, the listener follows the camera, and four volume groups and echo rooms exist (smokingames/engine-today.md:133-135).
- **Browser?**: Yes; the Web Audio API has all the pieces and three.js has `PositionalAudio`.
- **Effort**: S for positional audio and reverb; M for a sound graph.

### Common UI and Enhanced Input
- **What it does**: Common UI makes menus work alike with mouse and gamepad, with focus handling and on-screen button icons for each console. (Touch and back-button handling are often said to be included, but the cited page does not say so.) Enhanced Input maps actions ("Jump") to keys, with modes such as driving or walking ([Common UI docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/common-ui-plugin-for-advanced-user-interfaces-in-unreal-engine), [Enhanced Input docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine)).
- **SmokinGames today**: about 21 widget kinds with nine anchor presets (`public/lib/sg-widget-manager.js:37-72`); named actions with game-maker key, gamepad and touch bindings (`public/lib/sg-input-manager.js:3-20`), but no player rebinding screen; no localisation (`docs/design/2026-09-29-unity-parity.md:121`).
- **Browser?**: Yes.
- **Effort**: S-M for input modes; M for gamepad menu focus and localisation.

### Lyra sample
- **What it does**: a free, complete sample game showing how Epic expects the parts (abilities, UI, input, add-on game features) to fit together ([Lyra docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/lyra-sample-game-in-unreal-engine)).
- **SmokinGames today**: test games exist (FoxCraft 2.0, Spring Island) but no documented reference game.
- **Browser?**: Yes; a teaching sample is content, not technology.
- **Effort**: M once the systems above exist.

---

## Ranked: the 15 most valuable gaps for SmokinGames

Ranked by value to a browser game maker against effort, with the storyline replan weighted up.

| # | Gap | Unreal feature | Why it matters | Effort |
|---|---|---|---|---|
| 1 | ~~Conditions in dialogue, and quests~~ (variables and shared conditions built in v106; quests in v120; dialogue conditions by v203) | StateTree | Was: dialogue lines and choices could not react to the player | S-M |
| 2 | ~~Cutscene timeline~~ (camera shots and sequences, v115) | Sequencer | Was: no way to stage a story moment | M-L |
| 3 | World states switched by story | Data Layers | "After the bridge falls" with no second map | S-M |
| 4 | ~~Positional audio wired up, and reverb~~ (v122) | MetaSounds (basic) | Was: the function existed but was never called | S |
| 5 | Convex hulls, capsule controller with step-up, server physics | Chaos (via Rapier or Jolt) | Fixes walking; gives the server real physics | L |
| 6 | Rule-based placement with splines and volumes | PCG | Builds on the existing lead in world-building | M-L |
| 7 | Foot and look-at IK, animation events (foot IK and clip events exist by v203; look-at not checked) | Control Rig | No floating on slopes; footstep sounds | M |
| 8 | Places characters can use | Smart Objects | Living towns for little authoring | M |
| 9 | Visual scripting for triggers | Blueprints | Non-coders build event triggers in the Studio | L |
| 10 | Rivers, FFT ocean, floating objects | Water plugin | The realistic ocean waves the owner asked about | M-L |
| 11 | GPU particles with a Studio module list | Niagara | Fire, magic and weather at scale | M |
| 12 | Ability tags and a Studio ability editor | GAS | Turns existing combat into a general system | M |
| 13 | Streaming world cells | World Partition | Large worlds within browser memory | L |
| 14 | Light probes and ambient occlusion, then bounce light | Lumen (cheap path) | Biggest visual step left | M, then L |
| 15 | Cluster LOD for dense meshes and foliage | Nanite and Nanite Foliage | Dense forests with no pops; needs WebGPU | L-XL |

Left out on purpose: virtual shadow maps (cascades cover most of it), MetaHuman-level faces (large cost, small return in a browser), motion matching (needs a motion library first), Iris-style priority (matters only at player counts not yet measured).

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Story (section 5):** variables, conditions and actions exist since v106 (`sg-story-rules.js`); dialogue choices run actions; lines and choices still have no conditions. Gap 1 narrowed.
- **`dialogue.js:14`** was a comment end; the class is at `:17`.
- **Networking:** "all seven" is unity-parity `:37`, not `:39`.
- **Audio:** a positional function exists but is never called (`sg-audio-manager.js:287`, `:325`).
- **UI and input:** about 21 widget kinds and nine anchor presets, not six; no player rebinding screen.
- **Particles:** 702 lines today, not 641.
- Checked and unchanged: `sg-physics-manager.js:18`, `sg-vat-manager.js:154`, `navgrid.js:26`, `sg-water-manager.js` 603 lines, and the unity-parity lines `:54-58`, `:63-67`, `:88-92`, `:107`, `:116`, `:123`, `:133`.
