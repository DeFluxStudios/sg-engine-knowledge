# SmokinGames engine today: a measured inventory

**Updated in part on 6 December 2026** at commit 1f8cf6e, engine release **v203** (`public/lib/releases/manifest.json:2`). Lines marked **[6 Dec]** were read then. Text marked **[8 Oct]** history is the October reading kept as a record, with a pointer to the newer page. Everything else is the 8 October measurement of v106: treat a "missing" there as "missing in October" and check the code before relying on it.

| Size | 8 Oct (v106) | 6 Dec (v203) |
|---|---|---|
| Studio, `src/views/developer/studio.html` | 20,588 lines | 32,817 lines |
| Engine files `public/lib/sg-*.js` | 30 files, 27,039 lines | 112 files, 82,006 lines |
| Game server `packages/game-server/*.js` | 22 files, 5,145 lines | 35 files, 13,480 lines |
| Nightly run | 92 green of 141 gates | 337 green, 18 failed, 3 expected red of 358 gates; 7,333 checks (`reports/nightly/latest.md`, on 1f8cf6e) |

New since v106 and described elsewhere: four-leg feet, tilt and springs (rigging/animals/04-engine-today.md); animal voices (technology/living-creatures.md); smoothing of other players (technology/networking-and-multiplayer.md); accessibility settings (technology/audio-and-accessibility.md); plants saved as rules (procedural/natural-scatter.md); level start (technology/level-start-time.md); the Creators (forges/forges-today.md).

## The 8 October measurement

Measured 8 October 2026 against smokingames commit **2d9c5a4** on branch `revert/server-authority-arc`, with no uncommitted changes to tracked files. Engine release **v106** is current (`public/lib/releases/manifest.json:2`). Line numbers are from that commit.

**Changed since the v103 version of this page** (marked **[new]** below): tree distance pictures (v104), land to the horizon (v104), Studio-made goals and achievements that complete on the game server (v105), story variables with When / If / Do rules and the rebuilt Achievements and Goals editors (v106), the phone and tablet Studio and Forge layout (2d9c5a4, after v106), and Flora Forge trees getting distance pictures. The commits are `git log a58173a..2d9c5a4`. All paths are relative to the SmokinGames repository root. Where this page disagrees with an older document, it says so and gives the line that settles it.

**Sources read:** the engine modules `public/lib/sg-*.js` (30 files, 27,039 lines), the game-server library `packages/game-server/*.js` (22 files, 5,145 lines), the Studio `src/views/developer/studio.html` (20,588 lines) and its layout files in `public/studio-ui/`, the Character Forge `public/forge/` (12,240 lines), the Flora Forge `public/flora-forge/`, `docs/master_thesis/master_thesis.md` (the authoritative project assessment), `docs/design/2026-09-29-unity-parity.md` (the Unity comparison, partly re-measured 5 October), `docs/CHANGELOG.md`, and the latest nightly gate report `reports/nightly/latest.md`.

**Words used here:**
- A **gate** is an automated test script in `tools/` that must pass before a deploy. A **check** is one assertion inside a gate.
- The **fast tier** is the gates that run in Node in about 25 seconds. The **browser tier** is the gates that drive a real headless browser.
- A **release** is a frozen copy of the engine modules. A published game is **pinned** to one release, so later engine changes cannot break it.
- **Server authority** means the game server decides what is true (NPC positions, damage, inventory) and the browser only draws it.

## How the engine is proven, overall

| Measure | Value | Where |
|---|---|---|
| Gate files in `tools/` | 158 files whose name contains "test" **[new: was 149]** | `ls tools` |
| Last nightly run (8 October, on tree e61a9e7, 4 h 31 m) **[new]** | **92 green, 42 failed, 6 timed out**, 1 expected red; 1,719 checks across 141 gates | `reports/nightly/latest.md:3-5` |
| Why that run is mostly red | The machine turned unhealthy after `forge-rig-fit-test.js` and the rest of the run fell back to the software renderer; most failures are navigation timeouts, not code faults. Two real ones: `docs-api-test` D3 (three new tree-detail exports undocumented) and `serving-paths-test` S1 (a stray copy of `play_home.html` in an agent worktree) | `reports/nightly/latest.md:7-14` |
| Previous clean run (6 to 7 October) | 126 green, 4 failed, 1,950 checks across 131 gates | the v103 version of this page |
| New gates since v103 **[new]** | `story-contract-test` (fast tier), `story-e2e-test`, `horizon-land-test`, `tree-detail-test`, `flora-far-tier-test` (fast tier), `tree-swap-frame-test` (expected red), `studio-mobile-test` (G1-G10, 358 checks) | `docs/CHANGELOG.md`; `git show --stat 2d9c5a4` |
| Fast tier | 37 gates, about 590 checks, about 25 s | unity-parity `:153`; master_thesis `:280` |
| CI | None. A workflow file is untracked and there is no git remote. The nightly runner is a scheduled local job | master_thesis `:288-289` |
| Known weakness | Check counts are scraped from printed "OK" lines, so they measure formatting, not proof | master_thesis `:291` |
| What gates cannot see | What an asset looks like. Two picture probes exist, but neither is a gate | master_thesis `:282` |

The project rule is that every new check is shown failing once on the old code before the fix lands (master_thesis `:278`).

## Inventory by area

### 1. Rendering

| What exists | Proof | Known limits |
|---|---|---|
| A three.js renderer with tone mapping (`sg-scene-manager.js`, unity-parity `:28`) | — | In October the engine served its own three.js copy, r184, while the npm copy was 0.182 (procedural/natural-scatter.md:7; technology/photoreal-terrain-materials.md:21). The served version at v203 was not checked |
| **Post-processing** (glow, dark edges, SMAA anti-aliasing) as a per-scene "Look" option since v92. It applies only in play mode and published games since v94 | `post-look-test` | No depth of field, motion blur or color grading look-up tables |
| **Level of detail** (LOD: cheaper copies of a model drawn when it is far away). Characters switch by distance from pre-built tiers (v89). Placed models get tiers built at load by screen size (v90). Flora with its own lod1 tier switches at 45 m with 6 m hysteresis (`sg-terrain-manager.js:1470-1471`) | `character-lod-swap-test`, `model-lod-test` | **[6 Dec]** Studio controls exist: Detail by distance has Characters on or off, Simpler from (15 m), Simplest from (30 m), and Placed models on or off (`studio.html:3431-3441`) |
| **[new, v104] Tree distance pictures** (impostors: a flat picture standing in for a far tree). Every shipped tree of 1.5 m or more has a 16-view picture (`<asset>_far.glb`, one quad) drawn past the **Tree detail distance**, a Studio choice (Off, 40, 60, 90, 150 m; default 60 m, `sg-terrain-manager.js:1355`; `sgSetTreeDetailDistance` at `:1360`). A cross-fade band from 90 % to 110 % of the distance; pictures cast picture-shaped shadows (Distant tree shadows, `:1372-1374`). Studio: `studio.html:4350`, `:4361`. Tree triangles 97.1 % fewer in three test woods | `tree-detail-test`, `flora-far-tier-test` | `tree-swap-frame-test` is still red against its own fixed limits (maple 6.44 % mean difference, limit 4 %), which a tree moved 0.5 m against itself also fails (`docs/CHANGELOG.md`, tree pictures entry). Harvestable trees stay at full detail |
| Instancing (one draw call for many copies) for entities, terrain props and precipitation | 41 sites, for example `sg-entity-manager.js:546` | — |
| A **VAT crowd renderer** (vertex animation textures: the animation is baked into a texture so many walkers cost one draw call each) for remote players past 30 m (v82) | `crowd-draw-test` C1-C5 | Remote players only |
| **KTX2 compressed textures** (a GPU-native format that cuts video memory) as a per-library-model side-car file, default "Compressed" (v96) | `texture-ktx2-test` | — |
| Procedural planets and suns as sky bodies, with shader terrain and atmosphere (`sg-planet.js:1-8`) | — | No textured Earth modes |
| Culling: frustum only (objects outside the camera view are skipped), the three.js default, switched off only for the sky (`sg-scene-manager.js:953`) | — | **No occlusion culling** (skipping objects hidden behind others) |

**Missing:** reflection probes, baked lightmaps, decals, screen-space reflections, global illumination (unity-parity `:32`, `:38`, `:43`).

### 2. Lighting

| What exists | Proof | Known limits |
|---|---|---|
| The sky owns the sun and ambient lights | `sg-sky-manager.js` | One shadow-casting sun |
| **Cascaded shadows** (several shadow maps at rising distances, so near shadows stay sharp) as a Sky option, default on (v91) | `shadow-cascade-test` | The cascade library overwrites `onBeforeCompile`, so the engine has to chain shader hooks itself |
| **Environment lighting** (the sky rendered into a filtered cube map so metals and shiny surfaces reflect it), default on (v93). A mirror ball went from 1.3 to 177 of 255 brightness | `env-light-test` | It is a refresh-on-interval sky capture, not per-area probes |

**Missing:** baked light, light probes, area lights, real-time global illumination.

### 3. Terrain

| What exists | Proof | Known limits |
|---|---|---|
| **[new, v104] Land to the horizon**: past the world edge the ground carries on as scenery in three rings, the first folded from the edge regions' stored heights so the seam is exact (`public/lib/sg-horizon-land.js:1-23`, 638 lines). Studio > Terrain > World Edge: Land to horizon, Distance (`studio.html:4236-4241`) | `horizon-land-test` (25 checks; seam gap at most 3.3e-6 m) | Scenery only: no raycasts, no height queries, never saved, never on the server. Not built where a horizon ocean or a polygon region covers the side. Distance capped at 90 % of the camera far plane, so 2000 m draws to 900 m |
| Heightmap terrain from multi-octave value-noise fBm (fractal noise: several noise layers at rising detail added together) sampled in world space so regions tile (`sg-terrain-manager.js:6`, `:93`) | master_thesis `:309`, verdict "Real" | — |
| A physics heightfield built from the same height array as the mesh | master_thesis `:309` | — |
| Primitive blocks: floor, box, ramp, cylinder, sphere, wedge (`sg-terrain-manager.js:5`) | — | — |
| Biome painter: region polygons scattered with instanced props by density per square meter, altitude band, slope and seeded clustering. 13 presets, 5 backed by real models, and a custom biome maker | `forge-biome-scatter-test`; master_thesis `:310`, `:342` | The generator reads a fixed table, not the developer's choices (master_thesis `:341`) |
| Roads as polyline corridors (`sg-terrain-manager.js:27`); Studio sculpting | studio.html `:2721`, `:4066` | — |
| A server copy of terrain height | `packages/game-server/terrain.js` | — |

**Missing:** terrain texture painting (splat maps that blend ground textures by brush, unity-parity `:119`), holes, caves, overhangs, or any deformable or voxel ground (so no burrowing or digging), and world streaming (loading the world in pieces as the player moves; measured and deliberately not built, master_thesis `:331`).

### 4. Water

| What exists | Proof | Known limits |
|---|---|---|
| Three quality tiers read from one body config: **low** is a flat shader plane with fresnel and sun glint, **medium** adds planar reflection through three.js `Water`, **high** doubles the reflection resolution and adds shoreline foam (`sg-water-manager.js:1-14`, `:124`, `:145-160`, `:207`) | `water-test`, `water-v2-test`, `water-overlap-test`, `water-transition-test`, `studio-water-builds-test` | — |
| Water bodies follow drawn polygons (v2) | `sg-water-manager.js:229`; water-v2 gates | — |
| The ocean can run to the horizon past its edge | `sg-water-manager.js:246-251` | — |
| Swimming, diving and a sea wall (engine work live by v49) | `player-anim-test` | **That gate was red on 6 October:** dive depth and swim clip order (`reports/nightly/latest.md:18-22`) |

**Limits:** the waves are a scrolling normal map made from summed sines (`sg-water-manager.js:33-35`). The surface is flat geometry, so there are no moving wave shapes, no FFT or Gerstner ocean (the methods that move real wave geometry), no buoyancy, no underwater caustics and no flow maps.

### 5. Sky and weather

| What exists | Proof | Known limits |
|---|---|---|
| Sun and moon placed from latitude, declination and hour angle | master_thesis `:311` | Sidereal time is approximated |
| Two procedural cloud layers, a low one and a higher thin one for parallax (`sg-sky-manager.js:253-257`) | `sky-test`, `realistic-sky-probe`, `sky-state-probe` | Flat shells, not volumetric clouds |
| Weather as seven states (clear, partly, overcast, rain, storm, snow, fog) blended linearly (`sg-weather-manager.js:41-49`) | `weather-test` | No humidity, pressure or wind movement of weather (master_thesis `:312`) |
| Precipitation: instanced, slanted by the wind, two draw calls | master_thesis `:312` | — |
| One global weather system that follows the player; server weather and a world clock | `packages/game-server/weather.js`, `worldclock.js` | You cannot see a storm over a distant region (master_thesis `:313`) |

### 6. Characters and animation

| What exists | Proof | Known limits |
|---|---|---|
| Animation mixer with crossfade and blending (`sg-character.js:322-331`), retargeting and a shared clip library (`sg-character.js:304`) | unity-parity `:82-83` | **[6 Dec]** Inverse kinematics (solving joint angles so feet land on targets) exists for feet: two legs `sg-character.js:1346`, four legs `:1722`. Sounds and story events can be set on a clip (`studio.html:20807`). Root motion not checked again |
| **Character Forge**: 17 measured bases (**[8 Oct]** history; by v203, 6 Dec, the base list has 20 entries, 10 of them live; see [forges/character-from-parts/05-engine-today.md](../forges/character-from-parts/05-engine-today.md)), vertex warping in a frame built from the body's own anchors, part slots, auto-rig, auto-weight, a workbench with preview before insert (`public/forge/tissue-forge-manager.js`, 10,872 lines; `forge-rig.js`) | About 30 `forge-*-test` gates | `forge-seam-test` S3 was red on 6 October (the seam opened 0.0072 during the walk). Its cause, a head joint aimed backwards, was found and fixed in v194, and the opening dropped to 0.0006 (technology/engine-v194-findings.md). The whole pipeline is one 21-joint biped, and the auto-rigger accepts animals without complaint (project memory, 22 September evaluation). **[8 Oct]** history: a 22-joint four-legged skeleton and a four-legged fitter now exist; see [rigging/animals/04-engine-today.md](../rigging/animals/04-engine-today.md) |
| **Flora Forge**: builds trees and shows them beside a 1.8 m player (`public/flora-forge/flora-forge.js:1-7`); a flora build pipeline producing Draco, WebP and LOD tiers. **[new, v104]** A Forge tree 1.5 m or taller gets its distance picture from the same bake (`tools/flora-impostor-core.mjs`), carried as `farUrl` in its custom-biome entry and copied to the library on promote. **[new, 2d9c5a4]** Phone layout (`public/studio-ui/sg-forge-layout.js:1-12`) | `flora-forge-ui-test`, `flora-forge-server-test` FS11, `flora-test`, `studio-mobile-test` | A recipe with its own lod1 tier keeps it and gets no picture |
| Player controller (`sg-player-controller.js`, 1,434 lines) with jump, swim and crouch | `player-anim-test` | Red on 6 October (see Water) |

### 7. Physics and collision

| What exists | Proof | Known limits |
|---|---|---|
| cannon-es with a fixed 1/60 s step and up to 3 substeps (`sg-physics-manager.js:178`) and contact materials | master_thesis `:314`, "Real" | — |
| Collider shapes: box, sphere, cylinder, plane, heightfield | unity-parity `:64` | **No triangle-mesh or convex-hull colliders** |
| Gameplay collision: layers, masks, triggers, raycasts (`sg-collision-manager.js`) | unity-parity `:67` | Axis-aligned box overlap only, every pair checked every frame (O(n²)), no continuous detection, so fast thin objects can pass through (master_thesis `:315`) |
| Character movement snaps to terrain with a slope check (`sg-player-controller.js:1123`) | — | **No capsule controller and no step-up** |
| Server physics | — | **None.** The server knows terrain height and blocker boxes only (unity-parity `:68`) |

**Missing:** ragdolls, vehicles, cloth, destruction, soft bodies.

### 8. Audio

| What exists | Proof | Known limits |
|---|---|---|
| Listener, per-category volume, streaming, ambient and music loops (`sg-audio-manager.js:34-55`, `:93-161`, `:319-328`) | — | **[8 Oct]** history: "per-category volume" was wrong in October; there was one master volume only (`sgSetMasterVolume`; see [technology/audio-and-accessibility.md](../technology/audio-and-accessibility.md)). Four volume groups came later (see below) |
| **Positional sound exists:** `sgPlaySFX3D(id, pos)` plays a sound at a world position through an HRTF panner (head-related panning that makes sound seem to come from a direction) with inverse distance falloff and a 50 m maximum (`sg-audio-manager.js:282-298`) | No gate found | **This corrects unity-parity `:75`**, which says there is no positional audio. **[6 Dec]** The Studio exposes it: a model's Sounds card holds any number of sounds that fade with distance (`studio.html:15592`, `:20917-20967`), and the listener follows the camera (`sg-audio-manager.js:822`) |

**Missing in October:** reverb, filters, occlusion (muffling sound behind walls), mixer snapshots, and any audio gate. **[6 Dec]** Four volume groups and echo rooms now exist (`sg-audio-manager.js:42`, `:763-770`).

### 9. UI, widgets, flow, dialogue, objectives

| What exists | Proof | Known limits |
|---|---|---|
| **Widgets: about 21 HUD kinds**: stat, health, mana, stamina and custom bars, label, button, crosshair, counter, timer, portrait, minimap, resource HUD, inventory grid, loot window, death screen, graphics settings, character select, start screen, lobby (`sg-widget-manager.js:61-72`, `:519-536`) | — | **This corrects unity-parity `:115`** (cited here earlier as `:91`, which is now a collision row; see roadmap/review-notes.md), which says six kinds. No layout system such as anchors or flexible containers is documented here. **[8 Oct]** history: later pages found nine anchor presets (corners, edge middles, center) already in the code (`sg-widget-manager.js:37-55`; see [technology/ui-and-input.md](../technology/ui-and-input.md)); containers are still missing |
| Flow screens: a list where "next" is the next index; a screen can name an explicit target (`packages/game-server/flow.js`) | master_thesis `:319` | **A list, not a graph** |
| Dialogue: a branching tree walker with start, stop and end events (`sg-dialogue-manager.js:1-20`); a server copy (`packages/game-server/dialogue.js`, 74 lines). **[new, v106]** A choice carries story actions (Then do), run once per player (`dialogue.js:12`); a `flag` effect sets the story variable of that name (`dialogue.js:10-11`); `sgStartDialogue(treeId, object)` names the character spoken to (`sg-dialogue-manager.js:8`) | master_thesis `:318`; `story-contract-test`, `story-e2e-test` | **[6 Dec]** Choices, line versions and Go to rows now have Only if (`studio.html:25890-25893`, `:26252-26258`). A choice whose condition fails is hidden or grayed, and the server refuses it too (`packages/game-server/dialogue.js:93`). A line can have a voice (`sgPlayVoice`, `sg-audio-manager.js:464`). Barks and translation not checked again |
| **[new, v106] Story variables and rules**: one rules file shared byte for byte by browser and server (`public/lib/sg-story-rules.js:1-27`, `packages/game-server/story-rules.js`). Variables (Yes / No, Number, Text; each player, whole world or each object), 10 condition kinds plus All of / Any of / None of groups (`:39-55`), 11 actions (`:63-75`), 8 events (`:78-87`), a problem checker (`lint`, `:328`). Browser side `public/lib/sg-story.js`, server side `packages/game-server/story.js`; world values saved through new Persist hooks (`persist.js:7-8`, `:49-58`) | `story-contract-test` (100+ checks), `story-e2e-test` | Start dialogue is the only browser-only action (`sg-story-rules.js:74`). **[8 Oct]** No trigger volumes or scene-wide When rules yet: rules hung off achievements, objectives and dialogue choices. Trigger volumes and a Triggers card came in v118 (roadmap/ranked.md, status of 11 Oct) |
| Objectives: several at once, live zone tests, shared timers. **[new, v105-v106]** The server reads the Studio's shape through shared goal rules, and an objective can complete when a story condition passes (`completeWhen: 'condition'`) or by a Complete objective action (`packages/game-server/objectives.js:1-19`; browser `sg-spawn-manager.js:330-339`) | `goal-contract-test`, `goal-e2e-test`, `game-server-lib-test` | **[8 Oct]** Still per scene and all at once: no order, no quest object. Quests with stage goals, On complete, On fail, a Quest log and a Goal tracker came in v120 (roadmap/ranked.md, status of 11 Oct). Only the first objective sets the win and lose slots (`studio.html:12581-12582`) |
| Achievements **[new, v106]** are `{ id, title, desc, picture, unlock: { when, if }, then }`, decided by the story rules on both sides (`sg-achievements.js:1-24`; `packages/game-server/progress.js:1-8`). Items, resources (`sg-items.js`, `sg-resources.js`); `icon` became `picture` | `story-contract-test`, `goal-e2e-test` | — |
| Input rebinding, gamepad, touch (`sg-input-manager.js:3`, `:312`, `:358`); a WebXR button | unity-parity `:95-96` | **No localisation**. **[8 Oct]** history: "rebinding" means only that the game maker sets each key in the Studio; there was no screen where the player rebinds keys (`sg-input-manager.js:417-440`; see [technology/ui-and-input.md](../technology/ui-and-input.md) and the newer [input/ folder](../technology/input/README.md)) |

**Missing in October:** a quest object and quest log, trigger volumes, a dialogue graph view; cutscenes or a timeline (an editor for scripted sequences); visual scripting. Since then, per roadmap/ranked.md (status of 11 Oct, not re-read at v203): camera shots and sequences (v115), trigger volumes (v118), quests and a quest log (v120) and a dialogue graph view (v121). Visual scripting is still not recorded as built.

### 10. AI and NPCs

| What exists | Proof | Known limits |
|---|---|---|
| Four NPC movement modes (roam, flee, follow, waypoint). Flee steers through five headings and remembers which way round an obstacle worked | master_thesis `:316`, "Real" | — |
| The **server owns NPCs** (v80): waves spawn on the server, and every path mode runs there (v85) | `tier2-authority-test` N1-N3; `game-server-lib-test` M4-M8, W0-W3 | — |
| **Pathfinding** (v81): a grid per zone built from blocker boxes, A* routes pulled straight, searches budgeted per tick (`packages/game-server/navgrid.js`) | `game-server-lib-test` P1-P4 | **Not a navmesh** (a walkable surface built from the real geometry). Only boxes and the boundary block movement |
| **Combat** (v83, then v86-v88): health, aggro, chase, leash home, cooldowns, weapon reach, PvP modes, moves, kinds of damage, conditions over time (`packages/game-server/combat.js`) | `game-server-lib-test` K1-K6; `tier2-authority-test` N5-N6 | Attention exists in the library only. The distance weight is unused |

**Missing:** behavior trees or state-machine editors, perception (sight and hearing), group tactics, NPC-versus-NPC fights.

### 11. Networking and server authority

| What exists | Proof | Known limits |
|---|---|---|
| Wire format: static facts sent once, then deltas (v72). Interest radius, persistence checkpoints, zones, tick budget (`packages/game-server/game-server.js:61-63`, `:84`, `:154-198`, `:76`, as corrected in technology/networking-and-multiplayer.md:29; no line names a tick time budget) | Load gate: 100 players and 100 NPCs at 13.77 ms against a 50 ms budget, 116.8 KB/s per player. Over loopback sockets 19.84 ms and 121.8 KB/s (master_thesis `:250-264`) | No real network or socket.io in the measurement. Snapshot building is O(P² + P·N). The bandwidth margin is 9%. One zone sends about 95.7 Mbit/s. No binary frames |
| Admission control (`maxPlayers`) | `game-server-lib-test` M1-M3 | — |
| One stat-rules file shared by browser and server (`sg-stat-rules.js`, `packages/game-server/stat-rules.js`) | master_thesis `:320`, "the best-built system" | — |
| Server scripts in an isolated-vm sandbox that fails closed (`packages/game-server/script-host.js`; `src/services/GameSandbox.js:7`) | — | Sandbox tests exist in `test/` but nothing runs them (master_thesis `:293`) |
| Persistence by write-behind checkpoints (`persist.js`) | — | A crash loses up to 60 s, and that default was never chosen deliberately (master_thesis `:332`) |
| Zone changes | — | A fade, a teardown and a rebuild, not seamless (master_thesis `:333`) |

**Missing:** client prediction and rollback for physics, server-side collision, lag compensation for hits. **[8 Oct]** history: "no client prediction" is wrong for the player's own movement. The browser already predicts it and eases in server corrections (`sg-server-client.js:395-418`; see [technology/networking-and-multiplayer.md](../technology/networking-and-multiplayer.md)); prediction and rollback for physics are still missing.

### 12. Tooling: Studio and editors

| What exists | Proof | Known limits |
|---|---|---|
| A Studio in the browser (one HTML file, 32,817 lines **[6 Dec]**): gizmo, snapping, undo and redo, object list, templates, play mode, console | unity-parity `:113` | The single huge file is the main risk of breakage (master_thesis `:226`) |
| **[new, 2d9c5a4] Phone and tablet layout**: below 900 px one area at a time (Panels, Code, Preview) from a bottom bar; below 1200 px the top bar folds into a Menu; code window and preview close and reopen; preview Full screen; sidebar Hide panels; touch drag bars (`public/studio-ui/sg-studio-layout.js:1-23`; `sg-studio-mobile.css:36`, `:99`; `studio.html:2734`, `:4951`). The Game Manager editor tab now holds the live panel (`studio.html:5960`) | `studio-mobile-test` G1-G10, 358 checks, each shown failing on the old Studio | Scene card Rename, Refresh, Duplicate and Delete show only on mouse hover, so a phone cannot reach them (owner report, 8 October) |
| **[new, v106] Story section** in Game Managers: Variables, Test a condition, Problems with a count on the header (`studio.html:4509-4520`, `sgRenderStory` at `:13042`); Goals rebuilt with Completes when, Start from, Unlock when, Only if, Then do (`:12541-12650`); a Picture chooser replaces the emoji box (`:12930`) | `story-e2e-test`, `goal-e2e-test` | — |
| Terrain sculpting, roads, water drawing, prop painter, biome propagation, custom biome maker | unity-parity `:114` | — |
| **Live co-editing** (two people in one game, through yjs) | unity-parity `:116` | — |
| A documented SDK of 294 functions, each tied by a gate to a real export | `docs/sdk/sg-reference.md`; `docs-api-test` | — |
| Asset browser | studio.html `:5992` | **Assets are referenced by URL**, so renaming a file breaks every reference silently. No per-asset import settings, no dependency graph |

**Missing:** a profiler or frame debugger (only an fps readout), a scene hierarchy tree, prefab variants (reusable objects with overrides), real multi-select (two sites), visual scripting, a timeline or cutscene editor, and splat painting (unity-parity `:118-122`). **[8 Oct]** list: camera shots and sequences came in v115 (roadmap/ranked.md, status of 11 Oct).

### 13. Publishing and release pinning

| What exists | Proof | Known limits |
|---|---|---|
| Publish from the browser with no build step. A publish copies the game to `data/published`, and saves stay drafts | — | — |
| Frozen engine releases: v203 current **[6 Dec]**, each published game pinned to one (`packages/game-server/vendor-pin.js`; `src/services/LiveSnapshot.js:118`) | Release hashes checked by the CRLF-normalized rule since v52 (master_thesis `:232`) | The manifest does not record which hashing rule applies. The pinned-game gate passed while checking zero pinned games. A live tier-2 pin was not re-verified (unity-parity `:146`) |
| An Android builder (`src/services/BuildService.js:207`) | — | Windows (`buildWin`, `BuildService.js:140`) and Linux builders exist; a Steam Windows build is online (default) or offline, the developer's choice. macOS is refused on purpose: `BuildService.canBuild` refuses it and the dashboard shows "Not available yet" |
| Engine reach | Only 3 of 58 published snapshots load the engine at all (master_thesis `:301`) | — |

## Summary: strong, partial, absent

| Strong (built and gated) | Partial | Absent |
|---|---|---|
| Server authority, combat, the load budget, stat rules, story rules (shared) **[new]**, release pinning, co-editing, biome scatter, LOD and tree distance pictures **[new]**, land to the horizon **[new]**, cascaded shadows, environment light, KTX2, VAT crowds, the Character Forge | Water (no wave geometry), weather (one global system), dialogue (conditions added since **[6 Dec]**), flow (a list), collision (boxes only), audio (model sounds and echo rooms added since **[6 Dec]**), objectives (conditions now; quests with stages came in v120 per roadmap/ranked.md), phone Studio (one hover-only gap) | Lightmaps and probes, GI, decals, SSR, occlusion culling, navmesh, trimesh colliders, capsule controller, deformable or voxel terrain, splat painting, visual scripting, profiler, localisation, CI. (Timeline or cutscenes was absent on 8 Oct; camera shots and sequences came in v115.) |

## Corrections found while measuring

1. **Positional audio exists.** `sg-audio-manager.js:287` defines `sgPlaySFX3D` with an HRTF panner. unity-parity `:75` and `:187` say there is none.
2. **There are about 21 widget kinds, not six.** See `sg-widget-manager.js:61-72` and `:519-536`, against unity-parity `:115` (earlier cited as `:91`).
3. **The gate count has grown.** The 8 October nightly run counts 141 gates (`reports/nightly/latest.md:5`). unity-parity `:153` says 121 gates, measured before the nightly runner existed.
4. **[new] Studio objectives and achievements now complete on the game server.** The v103 narrative page said the server read a different shape and never completed them. Since v105 the server reads the Studio's shape through `goal-rules.js` (`packages/game-server/objectives.js:4-6`) and achievements through the story rules (`progress.js:4-6`).
5. **[new] The docs lag the code.** `docs-api-test` D3 is red because `sgSetTreeDetailDistance`, `sgGetTreeDetailDistance` and `sgForceTreeTier` are not in the SDK reference (`reports/nightly/latest.md:10`).
