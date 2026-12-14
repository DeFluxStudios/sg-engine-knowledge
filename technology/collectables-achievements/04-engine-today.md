# SmokinGames today (smokingames e0b704b, branch revert/server-authority-arc, 2 Nov 2026)

All claims are [code], from reading the files. No tests were run.

Short version: Collectables (v151) run entirely in the browser, and the game server has no pickup message for them. Harvesting, loot, resources and achievements already go through the server, and achievements already use an open When/If/Do rule system shared by browser and server.

## 1. Collectables: browser only
- `public/lib/sg-collectables.js` (473 lines). The header (1-26) describes the feature.
  - Presets: sprinkle (the default), gem, berry, shiny and custom (39-45).
  - Defaults in `BASE` (30-38): radius 1.2 m, clickReach 3, magnet 2.5, value 1, resource 'sprinkles', respawn 'never', remember true.
- `collect()` (339-355) decides the pickup in the page. It calls `window.sgAddResource` and `sgAddItem` directly, writes the picked key to `sgProfile.collected[sceneId]` (localStorage, or Steam Cloud through sg-achievements.js), and fires `sg:collected`.
- Walk pickup is a distance check from the feet up 1.6 m along gravity "up", in the tick loop (358-426). Click pickup measures to `_sgPlayerMesh` (429-438). Nothing goes to the server, and any page script can call `collect` or `sgAddResource`.
- Ground loot `spawnLoot()` (454-468) uses the same browser pickup with `remember: false`.
- Studio, in `src/views/developer/studio.html`: the Built-In Objects > Collectable button (3142), `sgPlaceCollectable` (7769), `sgSetCollectable` (7801), `sgCollectableCard` (7858), and a Collectable section on any model, off by default (7829).
- Tests: `tools/collectables-test.js` (CL1-CL8, Studio clicks on a scratch copy of FoxCraft 2.0 level 5-1) and `tools/collectables-unit-test.js`. None covers the server, cheating or two players.

## 2. Server authority that exists (the model to copy)
- `packages/game-server/game-server.js` checks each client message in a switch and refuses bad ones with `refuse(kind, reason)`.
- `case 'harvest'` (854-868) is the closest model: a per-player cooldown `lootSettings.harvestCooldownSec` (87), `zone.entities.harvest(...)` to decide, drops rolled on the server (`player.inv.rollDrops`), then `_pickedUp` (1439), a zone event `farmableHarvested`, `_progressEvent` and `persist.mark` to save. The `hit` handler (824, 846) ends the same way.
- The server inventory is `PlayerInventory` (`packages/game-server/inventory.js:38`), with `lootItem` (97) and `addResource` (105); the story hooks that call them for scripts are at game-server.js:492-493.
- `public/lib/sg-server-client.js:100-105` `setResource` makes the browser's bag match the server exactly. Likely gap, untested: in a server game a collectable's local `sgAddResource` is overwritten at the next server inventory update, so pickups vanish or become counts the server never approved.
- Missing: no `collect` message, no server list of a zone's collectables, no server record of what each player picked, no shared versus per-player choice.

## 3. Achievements: open When/If/Do, run by the server
- `packages/game-server/story-rules.js` (2199 lines); browser copy `public/lib/sg-story-rules.js`. The two files currently differ (`diff -q`).
- Shape (26): `{ id, title, desc, picture, unlock: { when: { event, match }, if }, then: [action] }`. Achievements run as beats in the same system as story and goals (845-889), `runs: 'oncePerPlayer'` (855).
- When events: `EVENT_KINDS` (173-201), including item.gained, resource.gained, npc.killed, area.enter, timer, item.picked, quest.stage and achievement.unlocked. Conditions include `achievement` (71, checked at 473). The action `unlockAchievement` runs on both sides (103). Presets such as `allOfAchievements` (213).
- Gap: `collectable.picked` exists only in the browser copy (`public/lib/sg-story-rules.js:194-195`, fed by `public/lib/sg-story.js:602`). The server copy has no "collectable", so a server game cannot use "When collectable picked up".
- Server: `_achievementUnlocked` (game-server.js:1323-1329) tells the player, runs Then and fires achievement.unlocked. `unlockAchievement` (1538-1542) refuses unknown ids and repeats and stores `Date.now()` on `player.record.achievements`, saved with the record (626, 639).
- Browser: `public/lib/sg-achievements.js` (197 lines). It keeps the profile in localStorage plus `SG.save` / Steam Cloud (the newer copy wins), takes the server's decision in `sgAchievements.unlock(id)` (189), and syncs Steam via `sgGameConfig.steam.achievements` (Studio > Goals > Achievements > Steam name) through `SG.steam.unlockAchievement` (141-148). `_resendSteam` re-sends all unlocked achievements.
- No Steam stats or progress pop-ups, and no other platforms.
- Site-wide profile achievements (`src/services/achievementService.js`, called from `src/routes/profileRoutes.js:99,141,169`) are separate from in-game ones.
- Docs: `docs/games/foxcraft2/steam/achievements.md` lists 126 achievements (252 pictures, 256x256 JPG, unlocked and gray locked). The Steam API name table in `store-kit.md` covers only 26. (Update 13 Dec 2026: this was the 2 Nov reading. As of 6 Dec 2026 FoxCraft 2.0 has 106 achievements, so 212 pictures, and all 106 have their own Steam name; see [publishing/steam/03-achievements-and-cloud.md](../../publishing/steam/03-achievements-and-cloud.md).) `docs/design/2026-10-30-studio-story-tools-gaps.md:126`: achievement text is not in the translated lines.

## Side by side
| Area | Best practice (01-03) | SmokinGames |
|---|---|---|
| Who decides a pickup | Server | Browser |
| Reach check | Server-held position plus lag slack | Browser distance only |
| Two players, one item | First claim wins in one step | Not handled |
| Shared or per player | Choice | Per browser profile only |
| Respawn | Server timer | Browser |
| Refusal log, rate cap | Yes | No (harvest has a cooldown) |
| Rule builder | Open When/If/Do | Yes, shared by both sides |
| Rules run on server | Yes | Yes, except collectable.picked |
| Stat guards | Increment only, max change | None for achievements |
| Steam unlocks | Server-set stats | Client unlock call |
| Steam progress pop-ups | IndicateAchievementProgress | None |
| Sync queue and merge | Queue that survives restarts, two-way merge | Re-send all, newer profile wins |
