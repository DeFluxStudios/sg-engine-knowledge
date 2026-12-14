# Physics and navigation meshes

A closer look at three physics engines that run in both the browser and Node (Rapier, Jolt, cannon-es) and at recast-navigation-js for navigation meshes, with a step-by-step way off cannon-es and off the grid A* pathfinder. This goes deeper than sections 2.8 and 2.9 of `technology/animation-ai-and-world.md` (checked on 8 Oct 2026) and backs roadmap items 15 and 16 (`roadmap/ranked.md:35-36`).

How this was checked (9 Oct 2026): package sizes come from the npm registry and the jsDelivr file listing, without installing or running anything. github.com was blocked, so GitHub files were read through raw.githubusercontent.com. Claims checked only from a search copy say **search copy only**. Every SmokinGames claim was then checked against the SmokinGames code at smokingames `2d9c5a4` (8 Oct 2026); each carries a verdict: Confirmed, Partly or Wrong, with file:line.

A few words used throughout:
- **WASM (WebAssembly):** compiled code that runs at near-native speed in browsers and in Node.
- **Determinism:** the same inputs give exactly the same result, bit for bit. Across machines, this lets a server and its browsers run the same simulation and agree.
- **Character controller:** code that moves a player's capsule (a pill shape) through the world. It climbs slopes up to a limit, steps up stairs and stays stuck to the ground going downhill.
- **Navmesh (navigation mesh):** a set of walkable polygons built from the level. Pathfinding runs over this instead of over a grid.

## 1. Where SmokinGames stands (checked at smokingames `2d9c5a4`)

| Area | Today | Evidence |
|---|---|---|
| Physics | cannon-es (pure JavaScript), one world | Confirmed: `public/lib/sg-physics-manager.js:18` imports cannon-es, `:60` makes the one `CANNON.World` |
| Collision | Boxes only | Partly: `docs/master_thesis/master_thesis.md:286` says axis-aligned box overlap only, but the physics manager also makes spheres (`public/lib/sg-physics-manager.js:96`, `:287`) and terrain is a cannon heightfield (`public/lib/sg-terrain-manager.js:2963`) |
| Pathfinding | A per-zone grid with A* search (a standard shortest-path search), 0.6 m clearance, a budget of 20000 nodes per search. The only obstacles are blocker boxes and the zone edge. | Confirmed, lines corrected: class at `packages/game-server/navgrid.js:26`, `findPath(..., maxNodes = 20000)` at `:122`, A* loop `:122-138`; the 0.6 m clearance is set by the caller, `packages/game-server/game-server.js:229-231` (`radius: 0.6`, 1 m cells) |
| Known gap | "Not a navmesh: only blocker boxes and the boundary are obstacles" | Confirmed: `docs/design/2026-09-29-unity-parity.md:157` |
| Release pinning | Each engine version has its own release folder | Confirmed: one folder per engine version, such as `packages/game-server/releases/v106/` (the latest on 8 Oct; later releases such as v203 and v210 exist by Dec 2026, see [studio-saving-and-server-run.md](studio-saving-and-server-run.md) and [networking-coop-one-body-per-animal.md](networking-coop-one-body-per-animal.md)) and the browser copies in `public/lib/releases/v106/` |

## 2. Physics engines compared

### 2.1 Download size

Figures are from the npm registry (`dist.unpackedSize`) and the jsDelivr file lists for the latest versions on 9 Oct 2026. "Unpacked" means the whole package on disk, docs and source maps included. The column that matters for players is the WASM file, or the single bundled file when the WASM is packed inside it ("compat" builds store the WASM as base64 text, which makes it about a third larger). Network compression (gzip or brotli) would shrink all of these; that was not measured.

| Package (version, date) | License | Unpacked | Main runtime file(s) |
|---|---|---|---|
| `@dimforge/rapier3d` 0.21.0 (25 Sep 2026) | Apache-2.0 | 5.0 MB | `rapier_wasm3d_bg.wasm` 3.08 MB + 0.34 MB JS glue |
| `@dimforge/rapier3d-simd` 0.21.0 | Apache-2.0 | 5.2 MB | `rapier_wasm3d_bg.wasm` 3.29 MB |
| `@dimforge/rapier3d-compat` 0.21.0 | Apache-2.0 | 15.0 MB | `rapier.mjs` 4.34 MB (WASM inlined) |
| `jolt-physics` 1.1.0 (11 Jul 2026; now 1.1.2, still MIT, 13 Dec 2026 [checked 13 Dec 2026: https://registry.npmjs.org/jolt-physics/latest]) | MIT | 46.4 MB (seven builds) | `jolt-physics.wasm.wasm` 2.02 MB + 0.96 MB JS; multithreaded build 2.48 MB WASM; `wasm-compat` single file 3.22 MB |
| `cannon-es` 0.20.0 (12 Aug 2022) | MIT | 0.77 MB | `cannon-es.js` 0.35 MB, no WASM |
| `@recast-navigation/wasm` 0.43.1 (7 Apr 2026) | MIT (Recast itself: zlib) | 2.0 MB | `recast-navigation.wasm.wasm` 0.34 MB + 0.56 MB JS; compat single file 1.01 MB |

Sources: npm registry pages [rapier3d](https://registry.npmjs.org/@dimforge/rapier3d), [rapier3d-simd](https://registry.npmjs.org/@dimforge/rapier3d-simd), [rapier3d-compat](https://registry.npmjs.org/@dimforge/rapier3d-compat), [jolt-physics](https://registry.npmjs.org/jolt-physics), [cannon-es](https://registry.npmjs.org/cannon-es), [@recast-navigation/wasm](https://registry.npmjs.org/@recast-navigation/wasm). File lists: [rapier3d](https://data.jsdelivr.com/v1/packages/npm/@dimforge/rapier3d@0.21.0), [rapier3d-compat](https://data.jsdelivr.com/v1/packages/npm/@dimforge/rapier3d-compat@0.21.0), [rapier3d-simd](https://data.jsdelivr.com/v1/packages/npm/@dimforge/rapier3d-simd@0.21.0), [jolt-physics](https://data.jsdelivr.com/v1/packages/npm/jolt-physics@1.1.0), [cannon-es](https://data.jsdelivr.com/v1/packages/npm/cannon-es@0.20.0), [recast wasm](https://data.jsdelivr.com/v1/packages/npm/@recast-navigation/wasm@0.43.1).

Takeaways:
- Rapier and Jolt cost about 2-3.3 MB of WASM each, roughly ten times cannon-es. Jolt's plain WASM build is the smallest of the two.
- cannon-es has had no release since August 2022 (npm registry, above).
- Rapier's npm versions (0.21.0) do not match the Rust crate versions named in Dimforge's blog (0.24, 0.32). Keep that in mind when reading their changelogs.

### 2.2 Performance: what has been published

Fair, recent, head-to-head browser benchmarks of all three were not found. What exists:

- **Rapier, Dimforge's own figures (Jan 2026):** the fastest Rapier npm package is "between 2x and 5x faster" than the fastest one from 2024. The gains come from a new BVH (a tree that speeds up collision lookups), a new 3D friction model (25% faster on scenes with many contacts) and new SIMD packages such as `@dimforge/rapier3d-simd`. SIMD is the processor's ability to do several sums in one instruction. The graphs in the post were made on native code, not in a browser, and no hardware is named ([The year 2025 in Dimforge](https://dimforge.com/blog/2026/01/09/the-year-2025-in-dimforge)).
- **Jolt, author's own study (Jan 2022, updated Mar 2023):** native C++ only. It compares Jolt with PhysX 4.1 and Bullet 3.21 on two scenes (3680 ragdoll bodies; 484 shapes on a 2000-triangle mesh). Hardware: AWS EC2 compute instances on Ubuntu 20.04 built with Clang 12, plus an i7-7700HK with MSVC 2022 ([Jolt multicore scaling PDF](https://jrouwe.nl/jolt/JoltPhysicsMulticoreScaling.pdf); [test description](https://raw.githubusercontent.com/jrouwe/JoltPhysics/master/Docs/PerformanceTest.md)). It says nothing about the WASM build's speed.
- **Community sandbox (June 2023, three.js forum):** users tried a sandbox that runs Havok, Ammo, Oimo, PhysX and Rapier side by side (cannon-es was also in the repo). One user saw Rapier fall below 30 fps while the others held their rate. Another found Rapier less accurate in the ragdoll and mass demos, at about Ammo's speed. These are anecdotes from an older Rapier, before the 2025 speed work ([forum thread](https://discourse.threejs.org/t/anyone-used-the-havok-physics-engine-for-three/53205)). Jolt was not in that sandbox.
- Comparison guide sites rate Rapier fastest and cannon-es "moderate". They show no method, so they are not used here ([example](https://app.cinevva.com/tutorials/game-physics-libraries), search copy only).

**Conclusion:** no one has published a trustworthy number for the SmokinGames case. Run an in-house benchmark: the same scene (terrain, about 200 placed colliders, 50 capsules) on Rapier SIMD, Jolt wasm and cannon-es, timed in Node and in Chrome and Safari on one named laptop and one named phone (not run yet; open task).

### 2.3 Determinism across machines

| | What the docs say | What it means here |
|---|---|---|
| Rapier JS | "fully cross-platform deterministic": the same Rapier version and the same setup, with bodies added and removed in the same order, gives the same result on different browsers, operating systems and processors. A hash of `world.takeSnapshot()` matches. Inputs must also be deterministic; `Math.sin` and `Math.cos` are not ([Rapier determinism guide](https://rapier.rs/docs/user_guides/javascript/determinism)). | The strongest guarantee of the three, and it comes by default. Server-side setup code must avoid `Math.sin`/`Math.cos` when it builds the world (or use a fixed lookup table). |
| Jolt | Deterministic if the API is called in the same order and "the same binary code" runs. Full cross-platform determinism needs the `CROSS_PLATFORM_DETERMINISTIC` build option, which is about 8% slower. Checked on every build, among others, is "WASM32 emscripten running in nodejs". Broadphase queries, callback order and the active-body list are not deterministic ([Jolt architecture docs](https://raw.githubusercontent.com/jrouwe/JoltPhysics/master/Docs/Architecture.md), section "Deterministic Simulation"). | The JoltPhysics.js build script does not turn that option on; it lists it as an extra you pass when you build it yourself ([README](https://raw.githubusercontent.com/jrouwe/JoltPhysics.js/main/README.md); [build.sh](https://raw.githubusercontent.com/jrouwe/JoltPhysics.js/main/build.sh)). The same `.wasm` file is "the same binary" on every machine, so it is probably consistent between the Node server and browsers, but that is not promised. Safest: build your own copy with the option on, single-threaded. |
| cannon-es | No determinism claim in its README ([npm page with README](https://registry.npmjs.org/cannon-es)). | Plain JavaScript numbers follow one standard, so the same code and order usually agree, but nothing is promised and nothing is tested. |

### 2.4 Character controller: slopes and steps

| | Slopes | Steps and stairs | Other |
|---|---|---|---|
| Rapier | Max climb angle and min slide angle (e.g. 45 and 30 degrees) | `enableAutostep(maxHeight, minWidth, includeDynamic)`; only works when touching the ground just before the step | Snap-to-ground for going downstairs; moving platforms; filters ([Rapier character controller guide](https://rapier.rs/docs/user_guides/javascript/character_controller)) |
| Jolt `CharacterVirtual` | Better steep-slope detection (a funnel with too-steep sides still counts as standable) | Stair stepping through `ExtendedUpdate` | Sticks to the ground going down a slope; character-vs-character collisions; an optional inner body so sensors and ray casts can see the character. Known side effect: it can hover slightly above a descending lift because it moves at a different time from the rest of the world ([Jolt architecture docs](https://raw.githubusercontent.com/jrouwe/JoltPhysics/master/Docs/Architecture.md), section "Characters") |
| cannon-es | None built in | None built in | You write it yourself from ray casts, as SmokinGames does today. Partly: the SmokinGames player does not ray-cast; it snaps to `sgTerrainHeightAt` plus a platform top, with its own gravity of 12 m/s2 (`public/lib/sg-player-controller.js:1223`, `:1230`, `:1270-1285`) |

Both Rapier and Jolt cover what roadmap item 16 asks for ("capsule controller with step-up", `roadmap/ranked.md:32`). Jolt's is the more complete. Rapier's is simpler and documented for JavaScript directly. Jolt's JavaScript users follow the C++ docs, because "the interface of the library is the same as the C++ interface" ([JoltPhysics.js README](https://raw.githubusercontent.com/jrouwe/JoltPhysics.js/main/README.md)).

### 2.5 Other practical points

- **Jolt builds:** seven variants: compat (WASM inside the JS), plain WASM, asm.js, multithreaded and debug builds. Multithreaded builds turn on SIMD. Double precision, for worlds larger than "a couple of km", needs your own build ([README](https://raw.githubusercontent.com/jrouwe/JoltPhysics.js/main/README.md)).
- **Rapier repo:** the old rapier.js repo says it "has been merged into the main Rapier repository" ([rapier.js README](https://raw.githubusercontent.com/dimforge/rapier.js/master/README.md); [bindings README](https://raw.githubusercontent.com/dimforge/rapier/master/bindings/typescript/README.md)). Rapier JS now also has soft bodies, from Rapier 0.36 ([Dimforge, Sep 2026](https://dimforge.com/blog/2026/09/25/advanced-soft-bodies-for-games-in-the-rapier-physics-engine)).
- **Licenses:** Rapier is Apache-2.0 ([license](https://raw.githubusercontent.com/dimforge/rapier/master/LICENSE)), which asks you to keep its notices and grants a patent license. Jolt is MIT ([license](https://raw.githubusercontent.com/jrouwe/JoltPhysics/master/LICENSE)). cannon-es is MIT (npm registry, above). All three are fine for a commercial engine; ship their notices.

### 2.6 Recommendation

For SmokinGames, where the server and browsers must agree (roadmap 16), **Rapier first**. Its cross-machine determinism is documented and on by default, it has a ready JavaScript character controller and a Node build, and it can be checked by hash. Keep **Jolt** as the option to beat if ragdolls and character quality outweigh determinism. This refines 2.9 of `animation-ai-and-world.md`, which leaned to Jolt for features. The tie-breaker should be the in-house benchmark in 2.2.

## 3. recast-navigation-js

Recast builds navmeshes and Detour queries them; Unreal and Godot both use them (see 2.8 of `animation-ai-and-world.md`). recast-navigation-js wraps both in WASM.

- **Node and browser:** it "ships as ECMAScript modules, and is compatible with Node.js and browser environments" ([package README](https://raw.githubusercontent.com/isaac-mason/recast-navigation-js/main/packages/recast-navigation/README.md)).
- **Build at publish time:** for static levels the README advises generating the navmesh offline and loading it at runtime. `generateSoloNavMesh` (one tile, small areas), `generateTiledNavMesh` (many tiles, large areas) and `generateTileCache` (supports obstacles). `exportNavMesh` / `importNavMesh` and `exportTileCache` / `importTileCache` save and load a `Uint8Array`, which can be written as a `.bin` file (same README). Tiles can also be built in a worker and sent back as `Uint8Array`s, which also suits rebuilding parts at runtime.
- **Detour crowd on a server:** `new Crowd(navMesh, { maxAgents, maxAgentRadius })`, `crowd.addAgent(...)`, and `crowd.update(dt)` for full control of fixed time steps, which is what a server tick wants (same README). Crowd steering is plain C++ in WASM, so a server tick with a fixed `dt` should repeat the same way, but no determinism claim is made (not tested; open task).
- **Dynamic obstacles:** only box and cylinder "temporary obstacles" through a `TileCache`. Tiles should be about 32-64 cells across. At most 64 obstacle requests can wait in the queue; past that, adding fails with `DT_BUFFER_TOO_SMALL`. Call `tileCache.update(navMesh)` every tick until it reports `upToDate` (same README). Moving props (carts, doors) fit; free-form shapes need a tile rebuild.
- **Off-mesh connections:** hand-placed jumps and ladders, passed as `offMeshConnections` when the navmesh is built (same README).
- **Size:** 0.34 MB WASM + 0.56 MB JS glue, or a 1.01 MB single file (table in 2.1). The high-level packages add about 0.25 MB (`@recast-navigation/core`) and 0.08 MB (`generators`), unpacked ([core](https://registry.npmjs.org/@recast-navigation/core), [generators](https://registry.npmjs.org/@recast-navigation/generators)). If size matters, the README suggests generating only and then querying with a lighter library such as three-pathfinding, at the cost of crowds and obstacles.
- **License:** the wrapper is MIT ([license](https://raw.githubusercontent.com/isaac-mason/recast-navigation-js/main/LICENSE)). Recast/Detour is zlib, a short permissive license ([license](https://raw.githubusercontent.com/recastnavigation/recastnavigation/main/License.txt)).
- **Version risk:** still 0.x (0.43.1), so breaking changes between minor versions are possible. Pin the exact version, and the WASM file with it, in each release folder. Confirmed pattern: one folder per engine version, `packages/game-server/releases/v106/` and `public/lib/releases/v106/`; cannon-es itself is loaded from `/cdn/cannon-es.min.js` (`public/lib/sg-physics-manager.js:18`), not pinned per release.

## 4. Migration path

### 4.1 From cannon-es to Rapier (roadmap 16)

1. **Wrap first.** Put every cannon-es call behind one small interface in `sg-physics-manager.js` (create body, add collider, step, ray cast, move character, read pose). List what calls cannon directly today. Checked: only `public/lib/sg-physics-manager.js` (`:18`, `:60`) and `public/lib/sg-terrain-manager.js:2949-2965` (the heightfield); nothing in `packages/game-server` uses cannon.
2. **Better shapes on cannon-es.** Add convex and mesh colliders and a capsule with step-up in the current engine. That fixes "boxes only" without a new dependency, and gives a reference behavior to compare against.
3. **Second backend.** Add Rapier behind the same interface as a Studio option ("Physics: Classic or Rapier"), with Classic as the default. Load `@dimforge/rapier3d-simd`, falling back to `@dimforge/rapier3d` where WASM SIMD is missing. Map: cannon `Body` to a Rapier rigid body plus collider; the hand-made controller to `createCharacterController` with `setMaxSlopeClimbAngle`, `enableAutostep` and `enableSnapToGround`.
4. **Gates before it becomes the default:** same walking feel on the test zones (slope limit, step height); the in-house benchmark from 2.2; and a determinism check where the Node server and two browsers step the same scene 1000 times and compare snapshot hashes.
5. **Share with the server.** Run the same Rapier version in the game server for authoritative movement, pinned in each release folder. Keep `Math.sin`/`Math.cos` out of world setup.
6. **Remove cannon-es** once no zone uses Classic.

### 4.2 From grid A* to a navmesh (roadmap 15)

1. **Bake at Publish (Node):** collect terrain triangles and collidable placed models per zone, run `generateTiledNavMesh` (or `generateTileCache` for zones with moving props), and save `exportNavMesh` output as a `.bin` side-car next to the zone.
2. **Load in the game server:** `importNavMesh` per zone; use `NavMeshQuery` for paths. Use the same agent radius as the grid's 0.6 m clearance, so behavior stays close (Confirmed: `radius: 0.6` at `packages/game-server/game-server.js:231`).
3. **Keep NavGrid as the fallback** when a zone has no `.bin` or the bake fails, and log it.
4. **Crowds next:** move NPC path modes (roam, flee, follow, waypoints) onto Detour crowd agents, with `crowd.update(dt)` on the server tick (Partly, lines moved: `npcPath` with roam, hazard, flee, follow and waypoints is `packages/game-server/game-server.js:273-284`).
5. **Obstacles last:** map blocker boxes to `addBoxObstacle`, and keep each tick within the 64-request queue.
6. **Retire the grid** for zones where navmesh paths match or beat grid paths on the test cases.

## 5. Local check results (smokingames `2d9c5a4`)

- Confirmed: cannon-es, one world (`public/lib/sg-physics-manager.js:18`, `:60`); other caller only `public/lib/sg-terrain-manager.js:2963`.
- Partly: `docs/master_thesis/master_thesis.md:286` says boxes only; spheres and a terrain heightfield also exist (`sg-physics-manager.js:96`, `sg-terrain-manager.js:2963`).
- Confirmed: grid and A* with 20000 budget (`navgrid.js:26`, `:122`); 0.6 m clearance is at `game-server.js:229-231`, not `navgrid.js:106`.
- Partly: NPC path modes are at `game-server.js:273-284`, roam target at `:235`.
- Confirmed: `docs/design/2026-09-29-unity-parity.md:157`.
- Confirmed: per-version folders, such as `packages/game-server/releases/v106/` and `public/lib/releases/v106/` (latest on 8 Oct; newer ones exist since).
- Wrong: the controller is not ray-cast based. It lives in `public/lib/sg-player-controller.js`, snaps to terrain height and platform tops (`:1223`, `:1230`), with gravity, jump and swim (`:1110-1119`, `:1270-1285`).
- In-house benchmark (Rapier SIMD / Jolt / cannon-es, Node + Chrome + Safari, named hardware).
- Jolt npm build determinism between Node and browsers (hash test), if Jolt stays an option.
- Detour crowd repeatability with a fixed `dt` on the server.
