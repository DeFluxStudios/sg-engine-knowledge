# Ranked build plan

Each step lists what the user sees, the Studio control and its default, and a test that must be shown failing on today's code before the fix. Pickup logic goes in the shared core so offline play and server play behave the same. Numbers are drag-or-type with no maximum.

## 1. Pickups decided by the game server
- What the user sees: in a server game, walking into a gem adds to the counter for real. If the server refuses, the gem pops back within one round trip.
- How: a new `pick` message `{t:'pick', id, tick}` copying `case 'harvest'` (game-server.js:854-868). The server checks that the item exists and is still there, then reach against the server-held position with slack, then adds the value with `PlayerInventory.addResource`, then `_pickedUp`, `persist.mark`. The browser hides the item early and restores it on refusal.
- Studio: Collectable section > "Decided by" with Game server (default for online builds) and This device (offline builds).
- Test: two-browser harness on a scratch copy; client A collects a gem; assert the server inventory went up by its value and A's bag still shows it after the next `setResource`. Fails today because the server has no `pick` case.

## 2. Server list of each zone's collectables
- What the user sees: nothing new; pickups the level never placed are refused.
- How: on zone load the server reads the scene's models with a `collectable` block and builds an id table, ids from the Studio's existing keys.
- Studio: none beyond placing collectables (as today).
- Test: send `pick` for an unknown id; assert `refuse('collect','unknown')`. Fails today (no table).

## 3. Shared or per player, and respawn on the server
- What the user sees: a coin taken by one player disappears for everyone (shared), or each player sees their own copy (per player).
- Studio: Collectable section > "Who can take it": Everyone shares (default for coins and gems), Each player (default for story items). "Comes back after" seconds, default never (matching `respawn: 'never'` today).
- Test: two clients claim the same shared coin in the same tick; assert exactly one gains it. Fails today (both gain it locally).

## 4. Picked items saved on the server record
- What the user sees: a remembered collectable stays gone after logging in on another computer.
- How: per-player set of collected ids on `player.record`, saved with achievements (game-server.js:626, 639).
- Test: collect, reconnect with a cleared localStorage, assert the item is still gone. Fails today.

## 5. "Collectable picked up" on the server rules
- What the user sees: an achievement "When collectable picked up, If kind = gem and count >= 10, Do unlock" works online.
- How: add `collectable.picked` to `EVENT_KINDS` in packages/game-server/story-rules.js and fire it from step 1; bring the two rules files back in step and add a check that they match.
- Studio: the When list already shows it (browser copy); the starter rule in a new achievement is exactly the example above.
- Test: run the rule on the game server; assert the unlock. Fails today (no such event on the server). A second check fails today: `diff` of the two rule files is not empty.

## 6. Cheat checks and refusal log
- What the user sees (developer): Studio > Server > Refusals lists each refused claim with player, reason and time; players are flagged only after a count.
- How: a pickups-per-second cap, a speed check between ticks, refusals counted per player over a time window.
- Studio: "Most pickups per second" default 20; "Flag a player after" refusals default 30 in 5 minutes; "Rewind positions" off by default.
- Test: a scripted client teleports 100 m and claims a far coin; assert refused and logged. Fails today.

## 7. Stat guards and counters for achievements
- What the user sees: progress bars ("37 of 100 coins") in the achievement list, and progress pop-ups at chosen steps.
- How: a counter with a goal on each achievement; optional guards Increment only (on by default) and Most change per update (default none).
- Studio: Goals > Achievements > "Counts toward" goal and "Show progress at" percentages, default 25, 50, 75.
- Test: add 37 coins, assert the list reads 37 of 100. Fails today (no counters).

## 8. Measure rules and grid cost
- What the user sees: nothing; it turns the estimate in 03-methods.md into a measured number.
- How: a uniform grid for client and server pickup checks, plus a benchmark of 1,000 collectables and 500 rules in a real browser and in Node.
- Test: assert under 0.1 ms per event and under 0.2 ms per frame for the grid. Shown failing first by running it against the current linear scan with 10,000 items.

## 9. Steam sync that cannot be faked, with a queue
- What the user sees: Steam unlocks and progress pop-ups match the game, even after a crash.
- How: an adapter with `unlock`, `progress` and `pull`; a send queue saved to disk; two-way merge on start (either side unlocked counts, counters take the higher value); `StoreStats` at checkpoints and on quit; server-set stats through the Web API `ISteamUserStats/SetUserStatsForGame` when the game runs a server (confirmed 2 Nov: it exists, needs the publisher key and must be called from a secure server; still to test on a test app which stat "Set By" values it may write). The publisher key stays on the server only. The Facepunch wiki says `StoreStats` is rate limited and is called automatically when the process ends normally; the saved queue is what covers crashes. (Step rewritten 2 Nov.)
- Studio: Goals > Achievements > Steam name (exists) plus "Linked Steam stat"; Steam > "Who sets stats": Game server (default when the game has a server), This device.
- Test: unlock while Steam is offline, restart, bring Steam back; assert the unlock reaches the fake Steam layer once. Fails today (no queue).

## 10. Export definitions for each platform
- What the user sees: Studio > Goals > Achievements > Export for Steam produces the names, descriptions and both pictures ready for App Admin, and warns about missing Steam names.
- Test: FoxCraft 2.0 export reports 106 achievements, all with a Steam name. (Corrected 13 Dec 2026: this said 126, with only 26 named, on 2 Nov; as of 6 Dec 2026 there are 106 and all are named, see [publishing/steam/03-achievements-and-cloud.md](../../publishing/steam/03-achievements-and-cloud.md). The export button itself still has to be checked.)

## 11. Achievement text in translations
- What the user sees: titles and descriptions appear in the translation table.
- Test: the translation check lists achievement lines. Fails today (studio-story-tools-gaps.md:126).

## Owner decisions
None needed: the defaults above follow existing owner rules (server decides online, offline as a choice).
