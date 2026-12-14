# Engine v176 and v177 (16-17 Nov 2026)

What we learned shipping the CrumbWorld's engine fixes (v176) and the three option sets (v177).

## Shaders compiled behind the loading cover (v176)
- The first frame used to stall while three.js compiled every material's shader program. Now, if the loading cover is up and Studio > Loading > Compile shaders is on (default on), `_sgMaybeReady` in `sg-scene-manager.js` calls `renderer.compileAsync(scene, camera)` before it lifts the cover.
- Hidden objects are made visible for the call and then hidden again. Otherwise their programs still compile on first sight.
- The wait is capped by the Longest wait loading setting. The time it took is in `window._sgShaderWarmMs`.
- Trap: the terrain scatter adds leaves, trunks and impostors after ready, so those compile late. The terrain has its own precompile, and the gate (tools/shader-warm-test.js) uses a simple scene for that reason.
- `renderer.debug.checkShaderErrors` is off in play mode. It is a synchronous GPU readback and costs frames.
- The renderer requests `powerPreference: 'high-performance'` so laptops with two graphics cards use the dedicated one.

## Player step can't freeze the game (v176)
- `_sgPlayerTick` runs inside try/catch. Each distinct error is reported once (console.error plus the `sg:playerStepError` event), and the frame still draws.

## Third-person camera ray (v176)
- The raycaster needs `.camera` set, or sprites throw. Hits on sprites, points and lines are ignored, so particles and labels never pull the camera in.

## Goals on screen and count-from (v176)
- When a level has goals but no visible goal widget of its own, an automatic tracker (`__sg_auto_goal`) appears on `sg:objectiveProgress`. Studio > Goals on screen can turn it off (`goalsOnScreen: 'off'`). The tracker is removed on every sceneLoaded.
- Goal cards have a Count from setting: This visit (default) or Whole game. For This visit, resource, var and item thresholds count up from what the player already had on arrival. Stats are excluded, because stat checks are re-checked absolutely and baselining them broke the story contract.
- `sgStory.why(cond)` explains a condition, and counted progress like 2/3 comes from it.

## Talking styles (v177)
- Game Organizer > Dialogue > Talking style offers Dialogue box (default), Speech bubble, Pictures with no words, Animal talk, and Bubbles with the box for long talks. Each character's Talk card can override the style. The same rules file runs in the browser and on the game server (`sg-story-rules.js` / `packages/game-server/story-rules.js`).
- Trap: older game pages have a `<script id="sg-scene-config">` tag. When the Studio adds its block, that tag must be switched off, not deleted. It is rewritten to `type="text/plain" id="sg-scene-config-retired"`. Left running, it re-applied old settings after the block's own. Deleting it risks losing data the Studio never read.

## Demo line-ups (v177)
- Game Organizer > Line-ups holds named scene sets. Play with picks which one the game uses (default Everything). Doors marked "Only with scene" hide when their scene is out. Publish and offline builds carry only that line-up's scenes (LiveSnapshot.js, OfflineBundle.js).
- There is an optional end screen after N completed worlds. Rules: `public/lib/sg-lineup-rules.js`.
- Trap: in a server-run game the page must not choose the end screen. `flowExit` checks for the server first.
- Trap: the end screen is marked as used only on `sg:sceneLoaded` of its scene, not when the exit is asked for. A move that is asked about and then canceled must not use it up.

## Engine pinning on republish
- The publish window ticks "Keep engine version N" by default. `EngineReleaseService.versionForPublish(existing, updateEngine)` keeps the old version when that release folder exists and otherwise falls back to current.

## Test temp files
- `tools/test-temp.cjs` points TMP/TEMP/TMPDIR at F:/sg-temp/tmp (override: SG_TEST_TMP). It is required first in every tool. Gate: tools/test-temp-on-f-test.js.

## Third-person camera and room walls (fix/cam-walls, 18 Nov)
- The camera ray tested only `_sgRegistry` models. The room tool's walls, floor and ceiling live in the scene group `sg-world-edge-look`, so the camera eased out through them. Scene objects marked `userData.sgCameraBlock` now count (the room group is marked). Mark any future engine-built wall group the same way.
- One-sided faces count from both sides for the ray only (material side swapped and restored inside the call).
- The room tool's walls are 0.2 m thick and reach 5 cm into the room, and the body is held to the boundary polygon (the room's edge), so a body backed up to a wall stands about 5 cm inside it. The camera pivot is pushed out of that wall first; a test ray from the head must ignore back faces.
- Gate: tools/camera-room-walls-test.js (`--red` against f0451c8 fails).

## v186-v188 (18 Nov): CPU, rooms, stairs, scene change
- v186: cascaded shadows gave every material its own shader key (a counter per material), so identical materials never shared a program; one number per shadow switch now. Gate: shadow-cascade-test S5b (20 identical materials: 20 programs before, 2 after).
- v187: a room's warm lamps were one PointLight per 5 m cell (48 in a 40 x 30 m hall); every lit shader carried 48 copies of the light loop (114-139 KB, ~2 s each to compile on D3D). Now at most 6 lamps, brighter. The left scene's room is also cleared on sg:sceneLoaded.
- v188: sg:sceneWillLoad fires before a scene's models load and the terrain manager clears the old ground on it (spawn heights came from the previous world). Walk-on floors count from both sides (faces built facing down let the ray through). Walk-on models are skipped by NPC push-back, and the step check measures from the surface the body will stand on, so stairs climb straight. Third person: a scene start's Turn puts the camera behind it (the camera kept its own angle, so Turn did nothing).
- How the CPU cause was found: a Task Manager dump of Chrome's GPU process showed 22,000 CPU s in 11 ThreadPoolForegroundWorker threads with d3dcompiler loaded (shader compiles). A CDP profile showed the page blocked in getProgramParameter. Wrapping getProgramParameter timed each link and gave each shader's size; counting scene lights found the 48 lamps.

## Branch feat/server-walkon (19 Nov, not released yet)

> Update 13 Dec 2026: this work has since shipped. By engine v203 (6 Dec 2026) the world build writes the walk-on surfaces and the game server reads them, see [studio-saving-and-server-run.md](studio-saving-and-server-run.md) section 3. The exact release that first carried it was not checked.

- Walk on top on the game server. One rules file in two places, byte for byte: `public/lib/sg-walk-rules.js` (window.sgWalkRules) and `packages/game-server/walk-rules.js`. A surface is a model's world-space triangles (9 floats each), indexed in a 1 m grid; a vertical line through (x, z) meets each triangle from either side. groundAt = highest surface at or below feet + 0.45 m; blocks = any surface above that; sweep = the page's _sweepObstacles feet test (center and 4 corners, judged from the surface ahead, x then z).
- The page builds its surfaces from the meshes (sgWalkOnTriangles, rebuilt when the model moves); the raycaster and the material-side swap are gone. The server has no meshes: Build World writes `world/zones/<zone>/walk.json` `{surfaces:[{id,start,count}]}` + `walk.f32` (sgExportZone `walk`, sg-world-bake zoneFiles). Walk on top boxes are left out of the player blockers (export marks `walkOn`; the server also filters by the scene's walkOn models, for older builds). `walkOn` is in sourceHash, so turning it on marks the build stale and Publish rebuilds.
- Server: ZoneTerrain.groundAt(x, z, feetY) = max(land, walk surface); the tick's heightFn per player closes over its feet; walkSweep before the blockers. A game without a build (config generation) has no walk surfaces.
- Server start: _spawnPoint uses the level's playerStart (At a point) and its turn, as the page does (the page skips its own start once the server is active, so the server's spawn was the config spawnPosition and turn 0: a snap-back). _groundY finds the ground from the start's height, so a start on a gallery stays up. A zone message's turn now also puts the third-person camera behind it (sg:playerPlaced).
- Spawn height: the terrain manager's sgGroundBuiltFor(sceneId) is true once sg:biomesBuilt fired for that scene (cleared on sg:sceneWillLoad / sg:sceneLoaded). loadModel's snap waits for it, then snaps (and once more 1.5 s later). Before, a model snapped to the first built region and a later, higher region left it buried.
- Gates: tools/walk-on-server-test.js (R1-R5 Node, H1-H4: the CrumbWorld's hall baked in one browser, then played on the GameServer: Forward from the start climbs to 4.81 m in 132 packets, none stalled), tools/scene-change-spawn-test.js, tools/prop-resculpt-test.js R7/R8/B7.
- Resculpt: per-developer limits (200 variants, 500 MB, 20 saves per 10 min; SG_RESCULPT_*), My variants list with Delete (refused while a game or published page names the file). Use everywhere matches by path (origin, query, hash stripped) and skips NPCs and path walkers, reporting both counts.
