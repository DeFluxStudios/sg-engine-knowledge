# Engines and no-code builders: Unreal, Godot, UEFN, GDevelop, Construct

## Unreal Engine replication (pickups)
License: the Unreal EULA. The source can be read, but it is not open source, so we study it only.
Sources: https://forums.unrealengine.com/t/networking/9759 [read 2 Nov, community: a pickup where the server checks the character and the count, then adds]; https://answers.unrealengine.com/questions/868106/view.html and https://answers.unrealengine.com/questions/810295/view.html [dead 2 Nov, the old answers site redirects to a tag page]. Points below beyond "the server checks, then gives" are [recall] until a live page is found.

The standard pattern:
1. The overlap event fires on every machine, so the handler starts with Has Authority / Is Server.
2. The server checks that the overlapping character should get the item.
3. The server gives the item and destroys the pickup. The pickup replicates (is copied to every player), so it disappears for everyone.
4. Client-only effects go out as a replicated notify.

Rules:
- Actors spawned by a client do not replicate, so pickups are placed in the map or spawned by the server.
- Run On Server events are how a client asks for something.
- BeginPlay, Tick and overlap do not assume server-only, so they need the authority check.
- Forgetting the authority check is the classic duplicate-item bug.
- A pickup feels delayed by one round trip unless the client hides the item early and restores it if the server says no.

## Godot 4 multiplayer
License: MIT (LICENSE.txt read 2 Nov), safe to study and reuse.
Sources: https://forum.godotengine.org/t/multiplayer-authority-issues-with-synchronizer-and-rpcs/143025, https://slicker.me/godot/multiplayer.html [read 2 Nov, community]

- By default, an RPC (remote call) can only be called by the node's authority. `any_peer` opens it to every client.
- The common pattern: the client sends an `any_peer` request with its intent, not the result. The server checks `get_remote_sender_id()` and validates the input (slicker.me), then removes the item and confirms with an `authority` RPC. The distance, still-exists and owner checks are our own list. slicker.me also says pickups should be sent reliably because they must arrive exactly once.
- A MultiplayerSynchronizer only sends from the authority, so the server must own the pickup's state.
- Weak point: synchronizer setups can push developers into marking calls `any_peer`, which opens a security hole. The forum thread's fix: keep the root at server authority and give only the MultiplayerSynchronizer to the client.

## Fortnite UEFN and Creative
Proprietary. Sources: https://dev.epicgames.com/documentation/fortnite/using-accolades-devices-in-unreal-editor-for-fortnite [read 2 Nov]; https://create.fortnite.com/news/introducing-accolade-devices-for-uefn [could not open 2 Nov: it moved to https://www.fortnite.com/news/introducing-accolade-devices-for-uefn, which blocks fetches]; https://uefncentral.com/how-to/grant-items-verse-uefn [read 2 Nov, community]

- Rewards are devices placed in the level. The Accolade device gives XP for an action.
- Devices are wired event to function: a trigger, button or elimination sends a signal to the Accolade's Award. Verse code can call the same devices.
- [unconfirmed, its news page could not be opened] XP scales with how often an accolade can be earned, and Epic tunes the numbers, not the creator. The device page only says XP shows after the island's calibration period, and that Limit Award Count can cap an award at one grant.
- The Item Granter gives every configured item by default, and `GrantItemIndex` gives just one. A conditional button that takes currency before granting makes a shop.
- There is no dedicated collectable device. Creators build collectables from spawners, triggers, trackers and accolades.
- Strength: it is fully no-code, and all logic runs on Epic's servers, so pickups are server-decided by design.
- Weak points: wiring spreads across many devices and is hard to read, and players get no achievement list for each island.

## GDevelop and Construct 3 (event sheets)
GDevelop is MIT. Construct is proprietary.
GDevelop license read 2 Nov: core, GDJS, IDE and extensions are MIT; the name and logo are not covered.
Sources: https://wiki.gdevelop.io/gdevelop5/events/ [read 2 Nov]; https://www.construct.net/en/blogs/construct-official-blog-1/event-sheet-improvements-875 and https://www.construct.net/en/forum/construct-3/how-do-i-8/trigger-once-true-180597 [could not open 2 Nov, the site blocks fetches; the Construct points below are from the first pass]

- An event is conditions plus actions. The conditions both trigger the event and pick which objects it acts on.
- GDevelop's own example is a collectable: "player collides with a collectable, add to score".
- Construct runs the sheet from top to bottom. "Trigger once" (under System) is the usual guard for a one-time unlock.
- This is the closest match to the owner's open When/If/Do builder. Any condition, including counters, compares, groups and OR blocks, can drive any action.
- Weak points: the logic runs on each client, with no server-authority model. Achievements are not built in. Steam sync comes from add-ons such as Greenworks or Construct's Epic add-on.

## Not reached
GameMaker: the search returned nothing usable this pass.

## Patterns
- Who decides: Roblox and UEFN only allow server awarding. Unreal and Godot leave it to authority checks that the developer writes. Event sheets have no such checks.
- The pickup flow every engine converges on: the client asks or overlaps. The server checks that the pickup exists, the distance and who may take it. The server removes it and gives the item, and the result is copied to every player. The client may hide the item early and roll back if the server refuses.
