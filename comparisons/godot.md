# Godot 4.x compared with SmokinGames

Written 8 October 2026. Godot versions covered: 4.4 (March 2025), 4.5 (September 2025), 4.6 (January 2026). Not covered below: Godot 4.7 (about 23 Jun 2026: HDR output, AreaLight3D, a VirtualJoystick node, and the new Asset Store replacing the Asset Library; 4.7.2 on 18 Aug 2026) and Godot 4.8 (about 11 Dec 2026: built-in 3D trails, experimental texture streaming in the Forward+ and Mobile renderers only, and decals in the Compatibility renderer, which web export uses) [checked 13 Dec 2026: https://godotengine.org/releases/4.7/, https://godotengine.org/article/maintenance-release-godot-4-7-2/, https://www.gamingonlinux.com/2026/12/godot-4-8-is-out-with-built-in-3d-trails-and-texture-streaming-to-save-vram/]. Outside claims carry a link. SmokinGames claims carry file:line, with paths relative to the SmokinGames repository root.

Godot is a free, MIT-licensed engine built by its community. What SmokinGames can learn from it is less about rendering and more about **how a game is put together**. Everything is a tree of nodes, any tree can be saved and reused, and parts talk to each other through named messages called "signals". The dialogue and quest gap the owner wants to replan is exactly where Godot's plugins are strongest.

## Where SmokinGames stands (measured)

| Area | SmokinGames today | Source |
|---|---|---|
| Dialogue | Branching choices. Since v106 a choice can run story actions (set a variable, give an item, start dialogue...) and lines seen are remembered; lines and choices still have no conditions | `public/lib/sg-dialogue-manager.js:13-14`; `packages/game-server/dialogue.js:8-13` |
| Flow | A list of screens; "next" means the next one in the list | `docs/design/2026-09-29-unity-parity.md:116`, `packages/game-server/flow.js` |
| Objectives | Several at once, run on the server, send an event when done; since v106 one can complete when a story condition passes | `packages/game-server/objectives.js:3-28`, `:34` |
| Localisation | None | `docs/design/2026-09-29-unity-parity.md:121` |
| Navigation | A grid; its own header says "not a navmesh" | `packages/game-server/navgrid.js:16` |
| Particles | `THREE.Points` emitters updated on the CPU | `public/lib/sg-particle-manager.js:6`, `:197` |
| Story state | Since v106: declared story variables (player, world or object scope), one condition shape, one action list and eight events, in one rules file run by browser and server | `public/lib/sg-story-rules.js:1-27`, `:39-87` |
| Baked light | Behind: no lightmaps or probes | `docs/design/2026-09-29-unity-parity.md:44` |

**Status note (13 Dec 2026).** The table above is the 8 Oct measurement at v106. Since then, per [ranked.md](../roadmap/ranked.md) (status of 11 Oct) and [engine-today.md](../smokingames/engine-today.md) (lines marked [6 Dec], v203): choices, line versions and Go to rows have Only if conditions, and the server refuses a choice whose condition fails; trigger volumes and When / If / Do triggers came in v118; quests with numbered stages, a quest log and a goal tracker in v120; a dialogue graph view and flow exits in v121. Gaps 1 to 3 in the ranked list below are marked to match.

---

## 1. Scene and node model, instancing

**What Godot gives.** A game is a tree of nodes. Any branch can be saved as a "scene" file (`.tscn`) and placed inside other scenes as many times as you like. Edits to the original reach every copy, and each copy can override chosen properties. Godot calls these "inherited scenes". This is Godot's version of a Unity prefab, but here it is the *only* building block, so a door, a level and a menu are all the same kind of thing. [Docs: Nodes and scenes](https://docs.godotengine.org/en/stable/getting_started/step_by_step/nodes_and_scenes.html), [Instancing](https://docs.godotengine.org/en/stable/getting_started/step_by_step/instancing.html). Godot 4.6 added stable node IDs, so references survive when a node is renamed or moved ([4.6 release](https://godotengine.org/releases/4.6/)).

**SmokinGames.** Placed models, NPCs, props and widgets each sit in their own manager's list. There is no general way to save a group and reuse it with per-copy changes. Instancing only exists at the GPU level, for drawing many copies of the same mesh (`public/lib/sg-scene-manager.js:1095`).

**Browser feasibility.** Full. This is a question of how the data is stored, not of rendering.
**Effort.** Large (4-6 weeks). It needs:
- a "Group" record that holds child entries
- a Studio "Save as reusable" action
- a per-copy override list
- the game server reading the same flattened form

## 2. Signals

**What Godot gives.** A node declares named events, such as `body_entered` or `died`. In the editor you connect other nodes to those events by clicking, with no code. This is how a pressure plate opens a door without either one knowing about the other. [Docs: Signals](https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html)

**SmokinGames.** Browser managers send `window` events (`public/lib/sg-scene-manager.js:417`) and the server uses event emitters (`packages/game-server/objectives.js:34`). None of them can be connected in the Studio. This is the missing piece behind "event trigger UIs".
**Feasibility.** Full.
**Effort.** Medium (2-3 weeks). It needs:
- a catalog of the events each kind of thing can send
- a "When X, then Y" panel in the Studio
- the connections saved in the world file
- the server running them for games where the server is in charge

## 3. GDScript and editor tooling

**What Godot gives.** GDScript is a Python-like language built for the engine, with optional static types. The editor has its own code editor, autocompletion and a debugger with breakpoints. A "remote scene tree" shows the running game's nodes live. 4.4 added typed dictionaries ([4.4 release](https://godotengine.org/releases/4.4/#typed-dictionaries), [docs](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html#typed-dictionaries)). 4.5 added script backtraces (the chain of calls that led to an error), which also work in release builds when the "Always Track Call Stacks" project setting is on ([4.5 release](https://godotengine.org/releases/4.5/#script-backtracing)). [GDScript reference](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_basics.html)

**SmokinGames.** Scripts are plain JavaScript and run in a script host on the server (`packages/game-server/script-host.js`). The parity doc rates scripting "at par" (`docs/design/2026-09-29-unity-parity.md:123`). Missing: a live view of the running game, and breakpoints in the Studio.
**Feasibility.** Full. JavaScript already is the language, and browser developer tools already exist.
**Effort.** Medium for a live "running world tree" panel. A new language is not worth building.

## 4. AnimationTree and state machines

**What Godot gives.** An AnimationTree mixes animations by values, for example blending walk into run as speed rises. It also holds visual state machines: idle, walk, jump and attack drawn as boxes, with arrows that carry the rule for switching. Many teams reuse the same state-machine editor for AI and game flow. [Docs: AnimationTree](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html)

**SmokinGames.** The parity doc rates animation "at par for what it makes" (`docs/design/2026-09-29-unity-parity.md:102`). But switching between animations is decided in code; there is no visual state graph.
**Feasibility.** Full. three.js `AnimationMixer` already supports cross-fades.
**Effort.** Medium (3 weeks) for a graph editor. Reusing the same graph widget for flow and quests would pay off twice.

## 5. TileMap and 2D

**What Godot gives.** A real 2D engine, with pixel units, 2D physics and 2D lights. You paint levels from tiles, and auto-tiling picks the right edge tile for you (Godot calls these rules "terrains"). 4.3 replaced the single TileMap node, which held its layers inside it, with separate TileMapLayer nodes, one per layer; the old node still works but is deprecated ([4.3 release](https://godotengine.org/releases/4.3/#highlights-new-tilemaplayer-node), [TileMapLayer class](https://docs.godotengine.org/en/stable/classes/class_tilemaplayer.html)). [Docs: TileMaps](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilemaps.html)
**SmokinGames.** The engine library is 3D only.
**Feasibility.** Full.
**Effort.** Large. Low value unless 2D games become a platform goal.

## 6. NavigationServer

**What Godot gives.**
- Navigation meshes baked from the level: walkable shapes that follow slopes and go around props.
- Re-baking while the game runs.
- Agents with local avoidance, called RVO, so crowds steer around each other.
- Links for jumps and ladders.

[Docs: 3D navigation overview](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_introduction_3d.html)

**SmokinGames.** A grid. Its own header says it ignores slopes, water, and props without a blocker box (`packages/game-server/navgrid.js:16`).
**Feasibility.** Full, and it has to run in Node. [recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js) is a WebAssembly build of Recast/Detour, a standard navmesh library, and it works in both the browser and Node.
**Effort.** Medium (3-4 weeks). It needs:
- a bake on save, from the terrain and colliders
- the bake stored beside the world bake
- the server's pathfinding switched over to it

## 7. GPUParticles

**What Godot gives.** Particles run on the graphics card. They can bounce off the scene, using either the depth image or a distance field. They also support attractors, sub-emitters (a spark on impact) and trails, and they scale to millions of particles. [Docs: 3D particle systems](https://docs.godotengine.org/en/stable/tutorials/3d/particles/index.html)
**SmokinGames.** Points updated on the CPU (`public/lib/sg-particle-manager.js:6`).
**Feasibility.** Good. On WebGL2 the trick is to store particles in textures and swap between two of them each frame. On WebGPU it is easier with compute shaders through the three.js WebGPU renderer and TSL, its shader language.
**Effort.** Medium (2-3 weeks).

## 8. Global illumination: SDFGI, VoxelGI, lightmaps

**What Godot gives.** Three ways to get light that bounces off surfaces:
- **Lightmaps:** light baked into textures. Cheapest while the game runs, and baked on the graphics card.
- **VoxelGI:** bounce light from a grid of small cubes, live, for a room-sized area. Forward+ renderer only.
- **SDFGI:** bounce light for large open worlds with no baking, built on a distance field (a stored "how far to the nearest surface" value). Forward+ renderer only, not the Mobile or Compatibility renderers.

[Docs: Introduction to global illumination](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/introduction_to_global_illumination.html)
**SmokinGames.** Behind on baked light (`docs/design/2026-09-29-unity-parity.md:44`).
**Feasibility.**
- Lightmaps: full. Bake offline in Node or a headless run, then load them as a texture on a second set of texture coordinates.
- Light probes: full.
- SDFGI and VoxelGI: not realistic on WebGL; experimental at best on WebGPU.

**Effort.** Lightmaps plus probes: large (4-6 weeks).

## 9. Physics, Jolt

**What Godot gives.** Jolt Physics, a fast modern engine for solid bodies, became the default for new 3D projects in 4.6. It arrived in 4.4 as an experimental option that had to be switched on in project settings ([4.4 release](https://godotengine.org/releases/4.4/#jolt-physics-module)). [4.6 release](https://godotengine.org/releases/4.6/#feature_jolt_default)
**SmokinGames.** cannon-es (`public/lib/sg-physics-manager.js`), rated "partial" (`docs/design/2026-09-29-unity-parity.md:84`). cannon-es is no longer actively developed.
**Feasibility.** Full. [JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js) is the official WebAssembly build. Its build targets the browser, Node and web workers, so the server can share it.
**Effort.** Medium-large (3-5 weeks), including checks that the server gets the same results every run.

## 10. Localisation

**What Godot gives.**
- Translation tables, as CSV or gettext `.po` files.
- UI text translated automatically by key.
- Pseudo-localisation: fake, stretched text for testing whether layouts break.
- Right-to-left text.
- Different resources per language.

[Docs: Internationalizing games](https://docs.godotengine.org/en/stable/tutorials/i18n/internationalizing_games.html)
**SmokinGames.** None (`docs/design/2026-09-29-unity-parity.md:121`).
**Feasibility.** Full. The browser's `Intl` API helps.
**Effort.** Small-medium (1-2 weeks) if done before dialogue grows; it gets harder later.

## 11. Theme and UI system

**What Godot gives.** UI nodes ("Controls") with anchors and containers (rows, grids, margins) that lay out correctly at any screen size. Theme files restyle every button at once. 4.6 also shipped a new default editor theme. [Docs: GUI](https://docs.godotengine.org/en/stable/tutorials/ui/index.html)
**SmokinGames.** About 21 widget kinds (`public/lib/sg-widget-manager.js:61-72`, `:519-536`; the parity doc's "six" at `docs/design/2026-09-29-unity-parity.md:115` is out of date) with nine anchor presets (`sg-widget-manager.js:37-55`). No containers or themes.
**Feasibility.** Full. HTML and CSS are already a better layout engine.
**Effort.** Medium: containers plus a theme record per game.

## 12. Resource system

**What Godot gives.** Any piece of data, such as an item, a stat block or a dialogue line, can be a "Resource". Each is saved to its own file, edited in the inspector, used by many scenes and loaded once. Game makers can define their own kinds. [Docs: Resources](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html)
**SmokinGames.** Items, resources and stats are fixed kinds (`public/lib/sg-items.js`, `public/lib/sg-resources.js`, `public/lib/sg-stat-rules.js`). Since v106 game makers can declare their own story variables, but only as on/off, number or text (`sg-story-rules.js:12`); they cannot define new kinds of record.
**Feasibility.** Full.
**Effort.** Medium: a "custom data kind" with fields, edited in the Studio and readable on the server.

## 13. Export templates

**What Godot gives.** One-click export to Windows, macOS, Linux, Android, iOS and the web. 4.5 added a shader baker, which compiles shaders ahead of time to cut stutter on first load. 4.6 added LibGodot, which lets other apps embed the engine. [Docs: Exporting](https://docs.godotengine.org/en/stable/tutorials/export/index.html), [4.5 release](https://godotengine.org/releases/4.5/)
**SmokinGames.** Web publishing, with games pinned to engine releases; rated "partial" (`docs/design/2026-09-29-unity-parity.md:165`).
**Feasibility.** Desktop and mobile wrappers such as Tauri and Capacitor are workable.
**Effort.** Medium per platform.

## 14. Editor plugins and the Asset Library

**What Godot gives.** Any folder under `addons/` can add editor panels, inspectors, gizmos (handles you drag in the viewport) and new node kinds. The Asset Library and the newer Asset Store share them; the Asset Store was meant to replace the Asset Library, and in Godot 4.7 it did [checked 13 Dec 2026: https://godotengine.org/releases/4.7/]. [Docs: Making plugins](https://docs.godotengine.org/en/stable/tutorials/plugins/editor/making_plugins.html), [Asset Store](https://store.godotengine.org/), [Asset Store announcement](https://godotengine.org/article/introducing-the-godot-asset-store/)
**SmokinGames.** The Studio is one large file (`src/views/developer/studio.html`) with no way for plugins to hook in.
**Feasibility.** Full.
**Effort.** Large to do safely: plugins need sandboxing and versions pinned to engine releases.

## 15. Open-source development model

Godot is MIT-licensed and funded through the Godot Foundation. Feature proposals are public, in the `godot-proposals` repo. Development snapshots and release candidates come before each stable release, roughly every 4-6 months. [Godot Foundation](https://godot.foundation/), [proposals repo](https://github.com/godotengine/godot-proposals)

Two parts carry over to SmokinGames: a public changelog for each release, and the snapshot-then-stable rhythm, which fits the existing engine pinning.

---

## Dialogue and quest plugins

| Plugin | What it gives | Link |
|---|---|---|
| **Dialogic 2** | A visual timeline editor. Characters with portraits and moods, text events, choices, conditions, variables, signals out to the game, styles and layouts, text effects, voice lines, save and load. Still in alpha on Godot 4: the latest release is 2.0-alpha-20 (July 2026), and it needs Godot 4.5 or later. | [github.com/dialogic-godot/dialogic](https://github.com/dialogic-godot/dialogic) |
| **Dialogue Manager** (Nathan Hoad) | Dialogue written in a short, script-like text file. `if`/`elif` conditions, `set` lines that change values, calls into game code, random lines, translations (CSV/PO) and a test-run button. It keeps no state of its own: the game owns the variables. Version 4 targets Godot 4.6+ per its README, but the v4.0.0 to v4.1.0 releases are titled "for Godot 4.7" [checked 13 Dec 2026: https://github.com/nathanhoad/godot_dialogue_manager/releases/tag/v4.0.0]. | [github.com/nathanhoad/godot_dialogue_manager](https://github.com/nathanhoad/godot_dialogue_manager) |
| **Questify** | A graph-based quest editor and manager for Godot 4. Each quest is a graph from a Start node to an End node, run by a singleton that sends signals as it goes. Also works from C#. Lightly maintained (last commit March 2026). | [github.com/TheWalruzz/godot-questify](https://github.com/TheWalruzz/godot-questify) |
| **QuestSystem** | A small quest addon where each quest is a resource, driven through a singleton you can extend. Custom quest types, saving, and CSV/POT translation. Version 2 needs Godot 4.4+; version 1 covers 4.0-4.3. Maintained (2.0.2, August 2026). | [github.com/shomykohai/quest-system](https://github.com/shomykohai/quest-system) |
| **Other quest plugins** | More are listed under a "quest" search in the Asset Library. | [Asset Library: quest](https://godotengine.org/asset-library/asset?filter=quest) |

**Lesson for the replan.** The plugins that work share four traits:
1. Dialogue is either text a writer can type fast (Dialogue Manager) or a timeline (Dialogic).
2. A shared **variable store** that dialogue, quests and triggers all read and write.
3. Dialogue can **send events** that a quest listens for.
4. Translation by key from day one.

SmokinGames has objectives and dialogue on the server (`packages/game-server/dialogue.js`, `packages/game-server/objectives.js`). Since v106 they share story variables, conditions and actions through one rules file (`packages/game-server/story-rules.js`, a byte copy of `public/lib/sg-story-rules.js`): an objective can complete on a condition, and a dialogue choice can run actions. At v106 dialogue lines and choices could not check a condition, and there was no quest graph. By v203 lines and choices have Only if conditions, and quests with numbered stages came in v120 (see the status note at the top).

**Browser feasibility.** Full. The server already runs dialogue and objectives, so conditions belong there too.
**Effort.** Medium-large: 4-6 weeks for variables, conditions, events, a quest graph and the Studio panels.

---

## Ranked: the 12 most valuable gaps

| Rank | Gap | Why it matters | Effort |
|---|---|---|---|
| 1 | ~~Shared game variables~~ (built in v106), ~~with conditions in dialogue~~ (built by v203) | Gives characters memory, and makes branching stories and quests possible | Done |
| 2 | ~~Signals: clickable "when X, then Y" wiring in the Studio~~ (Triggers card, v118) | The event-trigger UI the owner asked for | Medium |
| 3 | Quest graph (steps, branches, rewards) built on the existing objectives (numbered stages with On complete and On fail came in v120; whether branches are drawn as a graph is not recorded) | Story goals beyond a flat list | Medium |
| 4 | Dialogue as a text script with a test-run button (Dialogue Manager style) | Typing scripts is much faster for writers than filling in forms | Medium |
| 5 | Localisation by key | Cheap now, costly later; needed by 1 and 4 | Small-medium |
| 6 | Reusable groups with per-copy changes (scene instancing) | Build once, place many times; less copying | Large |
| 7 | Navmesh with avoidance (Recast in WebAssembly, on the server) | NPCs that handle slopes and props | Medium |
| 8 | Visual state machine editor (animation first, then flow and AI) | One widget serving three systems | Medium |
| 9 | Lightmaps and light probes | The biggest remaining visual gap | Large |
| 10 | Jolt physics in WebAssembly, shared with the server | Faster physics that is still maintained | Medium-large |
| 11 | Data kinds that game makers define (resources) | Custom items, cards and recipes without code | Medium |
| 12 | GPU particles | Richer weather, magic and impacts | Medium |

Not ranked:
- 2D and TileMap: not a current platform goal.
- SDFGI and VoxelGI: not practical in WebGL.
- A plugin system: too risky until the Studio is split into separate files.

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Dialogue:** `sg-dialogue-manager.js:126` was a typewriter line, not evidence. The row now cites the header (`:13-14`) and the server tree shape (`dialogue.js:8-13`), and says choices run story actions since v106.
- **Story state added (v106):** shared variables, conditions and actions exist (`sg-story-rules.js`). The plugin lesson's "no shared variables or conditions" and ranked gap 1 are updated; conditions on dialogue lines and choices are still missing.
- **Widgets:** about 21 kinds with nine anchor presets, not six kinds.
- Other references checked and unchanged: `navgrid.js:16`, `objectives.js:34`, `sg-particle-manager.js:6`, `sg-scene-manager.js:417`, `:1095`, and the unity-parity lines `:44`, `:84`, `:102`, `:116`, `:121`, `:123`.
