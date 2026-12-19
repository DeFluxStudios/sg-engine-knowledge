# mmobuilder survey

Surveyed 10 Oct 2026, read-only. mmobuilder is never to be changed; this page only describes it.

- mmobuilder: the MMOBuilder working copy (not a git repository, so no commit to quote; newest client file is `public/js/tissue-forge-manager.js`, dated 15 Jun 2026).
- SmokinGames citations are at commit `481b2a2` (engine v109).
- `node_modules` was skipped.

## Short answer

mmobuilder is an earlier web platform for building MMO-style games. It is a Node/Express server with Socket.io (a library for live two-way messages between browser and server), plus a set of browser tools built on three.js (the 3D library SmokinGames also uses). The pieces worth taking are:

1. **The voxel world generator and voxel building.** A voxel is a cube of a 3D grid, like a Minecraft block. SmokinGames has nothing like this; a search for "voxel" in the engine finds only three.js's own vendored loader.
2. **The "asset carries its own behavior" model.** This is what the owner calls asset-oriented programming. A GLB file (the standard single-file 3D model format) is the unit of everything: a world, a UI pack or a prop carries its game rules, voxel data, effects, scripts and button bindings inside the file. On load, those are "hoisted" (lifted out into one shared list) and run.
3. **The UI Pack Builder.** This is a visual HUD (on-screen game interface) designer that exports packs as files.
4. **Procedural content.** The seeded mob and structure generator (`genesis.js`) and the planet generator and baker.

**"Generous attribution" is not in the mmobuilder code.** Searches for attribution, credit, royalty, license, remix, parent asset and derived across the code (deprecated folders included) find nothing. The marketplace records one seller per asset and nothing else (`server/commerceManager.js:158-167`). A purchase moves coins from the buyer, and nothing goes to the seller (`server/commerceManager.js:99-101`). The attribution system that actually exists is SmokinGames' own. `src/services/CreditsService.js:2` builds the player-facing `/credits` page (`src/routes/viewRoutes.js:53`). Every served game gets a credits link (`gameserver.js:792`). The flora credits travel with the assets in use (`public/lib/sg-terrain-manager.js:1162-1170`). If the owner remembers a fuller attribution design (credit flowing back through every asset a piece was built from), it is still to be designed. It is not a port. The full finding is kept in [asset-oriented-programming.md](asset-oriented-programming.md).

## What is deprecated or broken

| Folder | State | Evidence |
|---|---|---|
| `depreciated/` (spelled that way) | Retired. `js_legacy`, `public_legacy`, `public_broken` and `scrap` are old copies of the client, each with its own three.js copy | Folder names; `depreciated/js_legacy/unified-workspace-manager.js` exists only here |
| `mmobuilder/mmobuilder/` | An older nested copy of the whole project (own Dockerfile, server and public). Its files differ from the top-level ones. Note (13 Dec 2026): [voxel-world-generators.md](voxel-world-generators.md) and [asset-oriented-programming.md](asset-oriented-programming.md) call this inner copy the live one and cite slightly different line ranges and sizes; which copy is live is not settled | `diff -rq mmobuilder/public public` reports differences in asset-creator, editor and character pages |
| `public/js/deprecated/`, `server/deprecated/` | Retired input systems and server bits | Folder names |
| `public/js/*.backup.js`, `.bak`, `.v1`, a file named `tissue-forge-manager.js#L1397-1414` | Stray backups next to live files | `ls public/js` |
| `public/js/workers/depreciated-*` | Retired worker copies | File names |
| Unified Workspace Manager | **Documented but missing** from the live client, so the editors each set up their own 3D scene | `docs/CONGRUENCY_REPORT.md:11-16` |
| `docs/*.bak`, `.v1`, `[DEPRECATED-...]` docs | Superseded docs | File names |
| VHACD collider generation | Half-wired. The import is commented out at `server/AssetOptimizer.js:7` and lazily required at `:54`. (VHACD is a method that breaks a model into a few simple convex pieces for physics.) | Lines cited |
| Text-to-3D character generator | Needs an outside Python server running the Hunyuan3D model (`server/hunyuan_bridge.py`, which itself says the model import is a placeholder, lines 9-12) | `public/js/character-generator-2.js:310` |

## Does it run

- **Syntax:** every file in `server/*.js` and `public/js/*.js` passes `node --check` (this parses the code without running it).
- **Server not started:** starting it writes `server/auth.json` and the data folders, which the read-only rule forbids.
- **Requirements:**
  - Node 22 or newer, for the built-in `node:sqlite` (`server/GameDatabaseManager.js:17`). Node 24.14.1 is installed.
  - The packages in `package.json`: express, express-session, socket.io, bcrypt, cannon-es (physics), three, gltf-pipeline and @gltf-transform/core (GLB compression), uuid and vhacd-js.
- **Entry point:** `npm start` runs `server/mmofactory.js`.
- **Pages:**
  - Marketplace at `/` (`server/mmofactory.js:613`)
  - Login (`:617`)
  - World builder at `/builder` (`:622`)
  - Asset creator (`:627`)
  - Pixel studio (`:632`)
  - Tissue Forge (`:41`, login required)
  - Docs viewer (`:715`)
  - Play page `/play/:gameId` (`:731`)
- **Real users have used it.** `drafts/` holds about 40 saved drafts under three user folders. One folder is named after a user's email address, so it should not be copied anywhere public. `marketplace/` holds about 20 published worlds and voxel assets.

## Every system

"SG equivalent" means: does SmokinGames already have this?

### Editors and creators

| System | What it does | How complete | Where | Depends on | SG equivalent |
|---|---|---|---|---|---|
| World builder (editor) | Places marketplace assets, environments, spawn points and NPCs with events. Has voxel layers, voxel types with their own physics (liquids too), save-and-launch, and touch controls | Large and working: 3,063 lines | `public/js/editor.js:208` (init), `:1073` (place environment), `:2261` (place NPC), `:2934-3020` (voxel types), `:2146` (save and launch) | three.js, cannon-es, Socket.io, the unified managers | Yes. The Studio is far ahead on everything except voxels (`src/views/developer/studio.html`) |
| Asset creator | Block-by-block voxel building with a placement preview, primitives, generated textures, object "zones" (local light, fog, quality), effects per object, explore (walk-around) mode, marketplace import, publish and export | Large: 2,853 lines | `public/js/asset-creator.js:48` (set voxel), `:364` (placement preview), `:814-885` (zones), `:1659` (explore), `:2688` (publish), `:1301` (bake and export) | three.js, Perlin noise, AssetSystem | Partly. The Forge workbench places parts from a catalog, but there is no block building |
| Voxel world generator | Builds a terrain of up to 128 x 128 x 32 blocks. It uses fBm noise (several layers of smooth random noise added together, for natural hills) for height, 3D noise to carve caves, then sand, grass, stone and snow by height, a water level, scattered ruins and trees | Complete and simple. One pass over a block map; everything lives in one map in memory, so it is not split into chunks (fixed-size sections loaded separately) | `public/js/asset-creator.js:1086-1169` (pipeline), `:1171` (structure), `:1180` (tree) | `Perlin` and `fbm` from `public/js/genesis.js:85` | Heightmap terrain only, no blocks: fBm noise at `public/lib/sg-terrain-manager.js:6` and `:4244`, land to the horizon at `public/lib/sg-horizon-land.js:1`, world package at `public/lib/sg-world-bake.js:1` |
| Voxel stamp generators | One-click rock, chest, mob, skyscraper, house, dungeon room, castle and planet made of blocks | Complete as small presets | `public/js/asset-creator.js:1201-1265` | Same as above | None |
| Genesis (seeded content) | A repeatable random generator (same seed, same result). Makes themed palettes, mobs from capsules and boxes, structures, and fills an asset library from them | Complete for primitive-shape mobs and buildings | `public/js/genesis.js:11` (seeded class), `:24` (palette), `:111` (mob), `:164` (structure), `:422` (library) | three.js | None for mobs or buildings. Flora Forge generates trees (`public/flora-forge/flora-forge.js`) |
| Planet generator and baker | Noise-displaced sphere planets (earth, photorealistic, procedural earth), with shaders, atmosphere and baked texture maps | Complete as a feature | `public/js/planet-generator.js:1`, `:191` (atmosphere); `public/js/planet-baker.js:11`; `public/js/planet-shaders.js` | three.js, a WebGL renderer | Yes: `public/lib/sg-planet.js` |
| Tissue Forge (characters) | Clay sculpting brushes (pull, push, smooth, flatten, inflate, grab, clay, stamp), "goo", humanoid and smart rigs (rigging means adding the bones that move a mesh), skin weights, muscle groups, an animation tray, export to GLB or UI pack | Most complete tool: 5,559 lines | `public/js/tissue-forge-manager.js:1` (class), `:622` (goo rig), `:786` (humanoid rig), `:1121` (smart rig), `:2620` (bake), `:3635` (export) | three.js, TransformControls | **Already ported and grown** to 10,927 lines at `public/forge/tissue-forge-manager.js`. Its marketplace was deliberately deleted (`:10920-10925`) |
| Character creator and generators | Procedural character builder with a skin shader. The second version calls the Hunyuan text-to-3D bridge | Version 1 works. Version 2 needs the Python bridge | `public/js/character-generator.js:2`, `public/character-creator.html:252-255`, `public/js/character-generator-2.js:310` | three.js; version 2 needs Python, Flask and Torch | The Forge character bases. No AI generation (the owner's no-AI-models direction, see `procedural/models-without-ai.md`) |
| Pixel studio | 2D pixel painting page that saves to the marketplace | Small: 282 lines | `public/pixel-editor.html:127`, route `server/mmofactory.js:632` | marketplace.js | None (the Studio only has a "pixel" widget theme, `src/views/developer/studio.html:3423`) |
| UI Pack Builder (HUD editor) | Draw windows from presets, drag and drop UI elements, bind them to game actions and player data, export as a GLB UI pack | Large: 4,161 lines, plus a consolidation note (`CONSOLIDATION_CODE.md`) | `public/js/unified-ui-pack-builder.js:5-11` (features), `public/js/widget-creator.js`, `public/js/ui-element-mesh-factory.js` | three.js | Partly. Studio widgets are rendered by `public/lib/sg-widget-manager.js:1`, but there is no pack you can draw and share |
| Effects and triggers | Particles, ambient sound and wind zones in one system. Effects fire on triggers (near the player, combat, weather) | Large: 2,653 + 614 + 203 lines | `public/js/unified-effects-manager.js:2-3`, `public/js/effect-triggers.js:4-7`, `public/js/trigger-evaluator.js:6` | three.js, Web Audio | Yes. `public/lib/sg-particle-manager.js:1`, weather, and the When/If/Do story rules (`public/lib/sg-story-rules.js:2`) |
| Zone renderer | Per-object local environment (light, fog) with Low, Medium and High quality tiers | Complete | `public/js/zone-renderer.js:2-13` | three.js | Partly: the scene Look and quality options |

### The asset system: "asset carries its behavior"

| System | What it does | How complete | Where | SG equivalent |
|---|---|---|---|---|
| AssetSystem | Loads and exports a GLB with voxel data, metadata and custom shaders embedded. Falls back to an old separate `voxel.json` file | Complete | `public/js/AssetSystem.js:13-17` (load), `:116-120` (export) | Partly. SG keeps behavior in game JSON, not inside model files |
| Unified Asset Manager | Packs a whole world into one GLB. The voxel layer becomes an InstancedMesh (one mesh drawn many times, cheap) when large. Also packs object count, player state, environment, zones and spawn point (`:845-869`), and a versioned `unifiedAssetData` block per node (`:1924`) | Large: 2,190 lines | `public/js/unified-asset-manager.js:1154` | `public/lib/sg-world-bake.js:1` (a checksummed world package, not one GLB) |
| Script and rule hoisting | Scripts inside assets are registered when the asset loads. Rule packs stack by priority, can be switched on and off, and are saved | Complete as a registry | `public/js/unified-system-manager.js:1-12` ("Hoisting logic from assets"), `:46`, `:125`, `:149`; `public/js/game-client-api.js:41-51`, `:182` (hoist bindings) | Partly. Story rules and stat rules are shared between browser and server, but they belong to the game, not to the asset |
| Client script sandbox | Compiles user scripts, blocks `eval`, `fetch` and `require`, and stops runaway loops after 10,000 steps a frame | Basic. A keyword block list is easy to get around | `public/js/unified-script-manager.js:7-30` | The SDK sandbox (`src/controllers/sdkController.js`) |
| Server-side rules read from the GLB | The server reads game rules and voxel data straight from the world GLB | Complete | `server/gameManager.js:17`, `:66` | Server authority reads the world package (`public/lib/sg-world-bake.js:5-10`) |
| Game rules schema | One schema for every play-client setting ("No settings should be hardcoded") | Complete | `public/js/game-rules-schema.js:2-5` | Studio options with defaults, the same principle |

### Workspace managers

| System | What it does | Where | SG equivalent |
|---|---|---|---|
| Unified Persistence Manager | Shared save and load format for the editor and asset creator | `public/js/unified-persistence-manager.js:2-5` | Studio drafts and Publish |
| Drafts API | Save, load, list and delete drafts, up to 200 MB | `server/mmofactory.js:439`, `:488`, `:528`, `:577` | Yes |
| Unified Canvas Manager | Voxel type registry. Physics properties drive the physics materials | `public/js/unified-canvas-manager.js:2-4` | None (no voxels) |
| Unified Workspace Manager | Shared scene setup. **Missing** (deprecated copy only) | `docs/CONGRUENCY_REPORT.md:11-16` | Studio shell |
| Unified Building Tools | Object settings panel, effects, zones, export, import, rehydrate (rebuild live objects from saved data) | `public/js/unified-building-tools.js:1-2`, `:523` | Studio inspector |

### Marketplace and commerce

| System | What it does | How complete | Where | SG equivalent |
|---|---|---|---|---|
| Catalog and marketplace | Reads each seller's folder and `asset.json`. Has three built-in system assets. The marketplace page is the site root | Works | `server/commerceManager.js:32-79`; `public/marketplace.html:185` | No user asset marketplace. SG has a curated library with license records (`procedural/asset-licenses.md`) |
| Purchase | Takes coins from the buyer and adds the asset to their inventory. **The seller is not paid** | Minimal | `server/commerceManager.js:83-104` | Not applicable (the owner's rule: no purchases) |
| Publish asset | Checks size (50 MB) and the file's first bytes against its type. Saves the asset, metadata and voxel JSON. Publishing into a game needs a checksum that expires after 5 minutes | Works | `server/commerceManager.js:122-186`, `:8-22` | Publish to the game library |
| Sculpting library | Lists building blocks, base meshes and rig presets | Works | `server/commerceManager.js:112-116` | The Forge parts catalog |
| Unified Commerce Manager | One client for the catalog, library and purchase | `public/js/unified-commerce-manager.js:2-4` | None |

### Server

| System | What it does | Where | SG equivalent |
|---|---|---|---|
| Main server | Express, sessions, auth-guarded tool pages, docs API | `server/mmofactory.js:1-66` | `gameserver.js` |
| Game manager | Lobbies. Socket messages for movement, setting and removing blocks, moving objects, placing and removing objects, bind points. Sends the world GLB with caching | `server/gameManager.js:84`, `:99-103`, `:534-641` | `packages/game-server/game-server.js` (server authority) |
| Server voxel physics | Physics bodies for blocks only near players: 16-block chunks, 2 chunks around each player | `server/UnifiedPhysicsManager.js:1-13` | None. A good starting point if SG adds voxels |
| Per-game database | One SQLite file per game: progression, leaderboard, block changes on top of the authored world, placed objects, NPC state | `server/GameDatabaseManager.js:3-17` | SG persistence. The "block changes on top of the authored world" idea is new |
| Asset optimizer and cache | Draco compression (a mesh-shrinking format), hashing, collider tiers (primitive, hull, VHACD, CSG), compressed-file cache by ETag (a file version tag) | `server/AssetOptimizer.js:10-58`, `server/CompressionCache.js:5-7` | KTX2 textures and LOD (level of detail) side-cars. Draco is not used (a known trap) |
| Auth | bcrypt passwords, migration script | `server/authManager.js:11`, `server/migrate-passwords.js:8` | SG accounts |
| Player data API | REST (plain web requests) for players: get, save, list, delete | `server/game-data-api.js:115-158` | Yes |

### Play client and libraries

| System | What it does | Where | SG equivalent |
|---|---|---|---|
| Play client | Plays a published world | `public/js/client.js` (1,166 lines), `public/play.html` | SG engine (`public/lib/sg-*.js`) |
| Player controller | Controls with settings, presets and generated UI | `public/js/unified-player-controller.js:2-5` (4,527 lines) | `public/lib/sg-player-controller.js` |
| Network manager | Client-side prediction (the browser moves the player at once, then corrects to the server) and object sync | `public/js/unified-network-manager.js:2-5` | `public/lib/sg-server-client.js` |
| Texture generator | Procedural textures | `public/js/texture-generator.js:2` | `public/lib/sg-materials.js` |
| Docs viewer | In-app viewer for the docs folder | `public/js/docs-viewer.js`, `server/mmofactory.js:640-715` | None needed |
| `libs/` | three.js examples (controls, exporters, loaders), Draco and socket.io copies | `libs/` | SG vendors its own (`public/lib/`) |

## What to bring across, and how it would look in a plain Forge

Every suggestion below is a copy of the idea into SmokinGames. mmobuilder itself stays untouched.

| Idea | Value | Effort | Plain-labeled form in SmokinGames |
|---|---|---|---|
| Voxel world generator | High. A whole new kind of game (block worlds) | Medium. The noise exists; it needs chunked meshes (one mesh per 16-block section, only visible faces drawn), server block physics (`UnifiedPhysicsManager.js` shows the 16-block, 2-chunk pattern) and saving block changes | A separate **Block World** forge, or a "Blocks" kind of scene. One panel with four sliders: Width, Depth, Height, Hilliness. Two tick boxes, Caves and Water, then a Generate button. Seed and Roughness sit under "More settings". Words only, no icons |
| Block building | High, together with the above | Medium | Tools named **Add block**, **Remove block**, **Paint block** with a block picker that shows names ("Grass", "Stone"), not icons. The placement preview the Forge already uses (`public/lib/sg-placement.js`) |
| Block stamps (house, castle, dungeon room) | Medium | Low | A "Place a ready-made" list in the Block World forge, each with a name and a picture |
| Genesis mobs and structures | Low to medium. Primitive shapes look rough next to the CC0 animals and Tavern bases | Low | A "Make a random one" button with a Seed box, as Flora Forge does for trees |
| Asset carries its behavior | High for sharing between games. A door that already knows how to open | High. Needs a trust rule (an asset's rules run through the same When/If/Do rules and the server checks them, never raw scripts) | In the Studio library, an asset card gets a "Comes with" line ("Comes with: opens when the player is near"). When placing it, a tick box reads "Use its built-in behaviour", on by default |
| UI Pack Builder | Medium | Medium | A "HUD layouts" page: drag named elements (Health bar, Coins, Map) onto a screen preview, and Save as layout. Bindings are dropdowns of plain names ("Player health") |
| Block changes saved on top of the world | Medium, for block worlds and destructible props | Low once blocks exist | Invisible to the developer. One option, "Players can change the world", on by default for Block World |
| Generous attribution | High. The owner wants it, and it does not exist in mmobuilder | Medium. Extend `CreditsService` so an asset made from others lists its sources, and the credits page follows that chain | An asset's card shows "Made from: Tavern Man 1 (Francois Espagnet, CC BY)". The credits page lists everyone in the chain, and it cannot be removed |
