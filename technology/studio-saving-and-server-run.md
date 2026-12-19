# Studio saving, turning a game server-run, and stale built files (21 Nov 2026)

What was learned while fixing the last old failing checks and moving CrumbWorld's onto the game server. Line numbers were read again on 6 Dec 2026 at commit 1f8cf6e (engine v203). `studio.html` is `src/views/developer/studio.html`; it changes daily, so search for the function name if a line has moved.

## 1. The Studio saves a game in two separate writes

A game in the Studio is kept in two files, saved by two different requests:

- **The editor state**, `sg-studio-state.json`: everything the Studio panels show. Saved by `_sgAutoSaveNow` (studio.html:12054) to `/api/developer/games/<slug>/studio-state`.
- **The game files**, above all `index.html`, whose `<script id="sg-scene-config">` block holds the settings the engine boots from. Saved by `_sgSaveProjectOnce` (studio.html:28808) to `/studio-sync`.

Because they are separate, a person can close the Studio after one lands and before the other. On reopening, the panels showed the newer settings (from the state) while the preview booted the older ones (from `index.html`). Seen as: Grid Floor box off, grid still drawn. It applies to every scene setting, not only the grid.

**Fix (9d175db):** when a game opens, the Studio bakes the loaded editor state into `index.html`'s settings block before the first preview (studio.html:28726). It keeps the existing refusal to overwrite a game that has content with an empty scene, and keeps any statements after the assignment in that block (the zone legs listener).

**Rule:** the editor state is the source of truth. Anything that reads `index.html`'s baked settings (the preview, publish) must not assume they match the state unless they were just rebuilt from it.

## 2. Save versions and conflicts

See also [saving-and-persistence.md](saving-and-persistence.md), which covers player save slots; its "save format version" is a layout number, not this write-time stamp.

Each state save is stamped with the time it was written, `_sgVersion` (src/routes/developerGameRoutes.js:2126; the check is at :2105-2118). The Studio keeps the stamp it last saw in `_sgStateVersion` (studio.html:12137) and sends it with the next save. The server refuses with 409 "Game was modified by another session" when the stamp it gets is older than the file's, or missing while the file has one.

The stamp is taken from the saved file when a game loads (studio.html:12141). In-memory game data never carries it, only the file does. So any code or test that "reloads" by passing the in-memory game to the load function resets the stamp to nothing, and every later save is refused as a conflict. A real reload always reads the file, so users are not hit. The studio-rational test was (fixed in 6291629).

## 3. Turning a running game into a server-run game

The Studio's **Game settings > Server authoritative** box (`sgSetServerAuthority`, studio.html:13450) does, in order:

1. `sgEmitServerFiles` (studio.html:12646): writes `server.js`, `manifest.json` (tier 2, `serverEntry`, `serverAuthority: true`, engine version and vendor pins) and `game.config.json`, and runs the world build if the ground changed since the last build or there is none.
2. The world build, `sgBuildWorld` (studio.html:12393): visits every scene in the preview one at a time and writes `world/world.json` plus, per zone, the ground regions, farmable props, blockers and walk-on surfaces (`walk.json` + `walk.f32`, public/lib/sg-world-bake.js:18). The game server reads the walk surfaces back in packages/game-server/terrain.js:89.
3. A project save. When the save carries `manifest.json`, the server updates the game's record: `serverAuthority`, `tier`, `serverEntry`, `maxPlayers`, and copies its own `sg-sdk.js` into the game (developerGameRoutes.js:2055-2062). **Changed since November:** for a game that is already published with a live copy, the save holds these changes until Publish (:2022-2039).

Starting the server is separate: `POST /:slug/start` (developerGameRoutes.js:2551) calls `startGameById` (src/services/MultiplayerRouter.js:492), which makes sure the developer's container is up and starts the game's process in it. It does **not** publish or list the game; listing is its own step.

**Installing by hand** (copying files onto the server rather than saving through the Studio) must also do what step 3 does: update the record (tier 2, `serverEntry`, `serverAuthority`) and copy the server's own `sg-sdk.js`. Otherwise `/start` treats the game as browser-only and refuses it. This is how CrumbWorld's was moved on 21 Nov: 14 zones, Home's 5 walk-on pieces as 17,820 triangles, world build 149e017d.

**Side effects of the world build to expect in the saved state:** each scene visit refreshes each animated model's list of move names from its model file, and fills in default fields (for example an empty star events list on the sky). Check the state diff before installing: same scenes, same model count.

## 4. Built files go stale when the builder is fixed

A model built from a recipe is only as current as the code that built it. Example: the Pastry shape used to fall back to a second copy of the base when a layer the kind does not have was asked for, such as icing on a croissant. That doubled its triangles and gave it two colliders. The fix (55d8bf0, the `pastry` shape in public/lib/sg-prop-shapes.js:486) makes such a layer empty, but the starter croissant built before it kept the doubled model until rebuilt (3b3a4af).

**Rule:** after changing shape, pastry or other builder code, rebuild the shipped models made with it (for starters, `tools/build/build-prop-parts.js --only=<id>`), and keep a check that rebuilds each from its recipe and compares (prop-library-test L1 does this). To find which file changed a build, rebuild with the whole library from older commits and swap changed files in one at a time.

## 5. Own-work replacements and credits

When a third-party asset is remade as own work, its credit must change with the file, and checks that expected the old credit must follow:

- Oak, spruce and old tree were remade in the Flora Creator (4d591bb): new model files with recipes, credited "SmokinGames, Own work". Their far pictures carry the same credit. The CC BY plants still in use keep their authors.
- FoxCraft 2.0's animals carry the Creature Creator's own four-legged moves, made from numbers on each body's own skeleton (bb006b2). The old clip names (Survey, Walk, Run) are kept so games keep working, so **a clip name is not evidence of where the motion came from**. Check the commit or the model's move source. The live models also have clips the original Fox never had (Trot, Eat).

## 6. Browser tools for coding sessions

See `test-chrome-rules.md`: Chrome DevTools MCP and Playwright MCP connect to one test Chrome on port 9222 started through the graphics-card picker. If an editor was started before Node was installed it has no `node` on its PATH, and MCP servers launched with `npx` close at once. Start them with Node's full path and give each its own PATH (the repo's `.mcp.json`).
