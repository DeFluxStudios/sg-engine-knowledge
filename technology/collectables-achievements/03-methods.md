# Methods: server pickups, cheat checks, rules engine, platform sync, browser cost

## 1. Server authority for pickups
The rule: the client never says "I picked it up". It says "I touched collectable 42", and the server decides, then tells every player the item is gone. Every guide describes this pattern ([read 2 Nov] https://mirror-networking.gitbook.io/docs/security/cheating (Mirror is MIT, LICENSE read 2 Nov), https://abratabia.com/multiplayer-web-games/authoritative-servers.php, https://crux.supercraft.host/blog/what-is-an-authoritative-game-server/, https://lootlocker.com/guides/supercharging-your-game-servers-token-exchange).

The server's checks, in order:
1. Exists: the id is a real collectable in this level, and it is still there.
2. In reach: compare the player's position as the server knows it with the item's position, never the position the client sends ([read 2 Nov] https://bugnet.io/blog/how-to-fix-trusting-client-position-for-collectible-pickups; it says "the server's tracked player position is within the collectible's radius at the claimed time"). The squared distance is our own maths, not from the page: use `dx*dx + dy*dy + dz*dz <= (radius + slack)^2`, so no square root is needed. A good default slack is the distance a player can move at top speed in one network round trip, plus one server tick (one step of the server's update loop).
3. First come wins: mark the item taken in a single step. A second claim in the same tick loses. This stops two players getting the same item.
4. Rate and sanity: cap pickups per second. Reject a player who moved farther between ticks than their top speed allows ([read 2 Nov] abratabia).
5. Refuse and log: drop the claim and write it to a log. Never ban on one refusal, because lag and bugs in the checks cause false alarms. Count refusals per player over time, and flag a player only when the count crosses a set level ([read 2 Nov] abratabia warns that bans on single incidents are risky and flags accounts that keep triggering anomalies for manual review; the numeric count is our choice).

How it feels: the client hides the item and plays the sound at once, as a guess. If the server says no, the item comes back. (Corrected 2 Nov: Mirror's page does not describe this; crux only says clients may do optional prediction. The early hide and roll back is our design, matching the Unreal pattern in 02.) The server owns what matters (counts, currency, keys), and the client owns looks only.

Rewinding positions (lag compensation): the server keeps recent positions for each player and checks reach against where the player was when they touched the item. Valve uses this for hit detection and keeps about one second of history by default (`sv_maxunlag`, default and maximum 1) ([search 2 Nov] https://developer.valvesoftware.com/wiki/Lag_Compensation and https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking; the wiki blocks fetches, so the figures come from the search summary). Our 200 to 500 ms window is our own choice, not Valve's number. For pickups, a little extra radius is usually enough, so rewinding should be an option that is off by default.

Shared or separate items:
- Items shared by everyone live in the server's state for the room. One player taking a gem removes it for all.
- Items each player collects separately are stored per player as a set of collected ids. A bit set (one bit per item) or a sorted id list keeps saves small.
- Respawn timers run on the server.

Design references, study only (commercial or engine-specific): Game Creator 2 networking checks "item exists, count valid" on the server and returns a rejection reason; it recommends that you log rejections but does not log them itself ([read 2 Nov] https://arawn-software-publishing.gitbook.io/networking-layer-for-gc2/network-modules/inventory); Rucksack has the same split for Photon PUN2 and UNet ([read 2 Nov] https://rucksack-docs.readthedocs.io/en/latest/PUN2/PUN2/, https://rucksack-docs.readthedocs.io/en/latest/UNet/UNet/); there was an Unreal ShooterGame thread ([dead 2 Nov] https://answers.unrealengine.com/questions/134989/view.html) and there is a browser-game forum thread ([read 2 Nov] https://www.html5gamedevs.com/topic/52774-how-would-i-prevent-cheaters-in-my-multiplayer-game/).

## 2. Achievements as open When/If/Do rules
A rules engine runs facts against rules, each a set of conditions plus an event that fires when they are met ([read 2 Nov] https://github.com/cachecontrol/json-rules-engine/blob/HEAD/docs/walkthrough.md; license ISC, LICENSE read 2 Nov, Copyright (c) 2017 Cache Hamm). The walkthrough shows `all` and `any`; `not` is our addition. It maps onto When/If/Do:
- When: a game event, such as collect, defeat, level end, stat changed or timer.
- If: a tree of all-of, any-of and not, with compares (`==, !=, <, <=, >, >=, in, contains`) on facts: the event's fields, player stats, level, time and counters.
- Do: a list of actions: unlock, add to a counter, set a stat, show a message, give an item, send to Steam.

Similar packages, licenses checked 2 Nov: js-rules-engine (MIT, npm registry), another-json-rules-engine (MIT, README), rulesenginejs (MIT, npm registry), finviet-rule (ISC, npm registry), drules (Apache-2.0, a Dart package on pub.dev). An evaluator is about 150 lines, so we write our own and take no dependency. Ours already exists (see 04-engine-today.md).

The maths in plain words:
- Checking: walk the condition tree. All-of stops at the first false, any-of at the first true.
- Cost: keep a map from event name to the rules that listen for it. Each event checks only those rules, so cost is matching rules times tree size. Nothing polls every frame.
- Counters: "collect 100 coins" is a counter with a goal. Progress = count / goal, which drives the progress bar and Steam's progress pop-up.
- Sequences: "within 10 seconds", "in a row" and "without taking damage" need a little state per rule and player: a start time, a streak count, or a flag another event resets. Offer these as ordinary condition kinds ("within N seconds since event X") so the builder stays open and no achievement needs special code.
- One-time unlocks: once unlocked, take that rule off the player's event list.

Who decides: in server games the server runs the rules, because a client can fake events. Offline builds run the same rules file in the browser. Mark offline unlocks "unverified" if a leaderboard must tell them apart.

## 3. Syncing to platforms
- Our own record is the master copy.
- Each platform gets a small adapter with three calls: `unlock(id)`, `progress(id, current, max)` and `pull()`.
- Unlocks waiting to send go in a queue that survives restarts and is retried when the platform comes back. Sending an unlock twice must be harmless, and Steam's SetAchievement is.
- On start, merge both ways: an unlock on either side counts, and a counter takes the higher value.
- For Steam: wait for `RequestCurrentStats`, then `SetAchievement` or `SetStat`, then `StoreStats` at checkpoints and on quit ([read 2 Nov] Facepunch wiki; Facepunch.Steamworks is MIT, LICENSE read 2 Nov, used for design only, we call the Steam SDK directly). `StoreStats` can be rate limited, so call it at checkpoints, not every few seconds, and retry on failure.
- Each achievement in the Studio has optional fields for its Steam API name and a linked stat.

## 4. Browser and three.js cost
- Pickup checks on the client: a uniform grid (spatial hash) of collectable positions, cells about the pickup radius. Each frame check only the 3x3x3 cells around the player, which is close to constant cost for any number of items. No raycasts or physics engine. The server uses the same grid code from the shared core.
- Drawing: one `InstancedMesh` per item kind is one draw call. Hide a collected item by scaling its instance matrix to 0 and setting `instanceMatrix.needsUpdate`; never rebuild the mesh. Bobbing and spinning go in the vertex shader from a time value.
- Messages: a claim is `{t:'pick', id, tick}`, a few bytes. The server batches "item gone" once per tick, sends only changes, and gives new joiners one full snapshot.
- Rules cost is event-driven and estimated well under 0.1 ms per event. This is an estimate, not a measurement; step 8 of the build plan measures it.

## 5. Licenses
- MIT, ISC or Apache-2.0 rules engines, Godot, GDevelop, Mirror and Facepunch (all license files read 2 Nov): designs may be studied, and we write our own code.
- Steam Achievement Manager (zlib): studied to understand the threat.
- Commercial tools (Game Creator 2, Rucksack, LootLocker): design only.
- No GPL sources were found. No patents were noted in these sources. Everything is procedural, and nothing needs buying (the Steamworks SDK is free for Steam partners).
