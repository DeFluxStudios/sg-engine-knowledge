# Networking and multiplayer: prediction, interest and faster browser transports

Written 9 Oct 2026, against engine v103. This page compares how SmokinGames sends game state to players with Unreal, Godot, Unity and the web libraries, and ranks what to build next. Outside pages were fetched on 9 Oct 2026 unless marked "search copy only". This page was written without access to the SmokinGames code. Every SmokinGames fact was since checked against the code at commit 2d9c5a4 (engine v106); see the corrections section at the end.

## 1. The idea in one paragraph

SmokinGames already has the hard half: an authoritative Node game server (the server's copy of the world wins every disagreement) that sends each player only what is near them, as changes since last time. The browser already guesses its own movement ahead of the server and walks in any correction (prediction, `public/lib/sg-server-client.js:395-418`). Since v203 it also draws other players between two known updates (interpolation, `public/lib/sg-interp.js`). What it lacks is the rest of what makes play *feel* instant on a real internet line: one movement rules file both sides run, and the server judging hits as the shooter saw them (lag compensation). After that comes cheaper data on the wire (binary frames, per-player priority) and, later, a faster browser connection (WebTransport).

## 2. Words used here

| Word | Meaning |
|---|---|
| Tick | One step of the server's simulation. Tick rate is steps per second. |
| Snapshot | The server's picture of the world at one tick, as sent to a player. |
| Delta | Only what changed since the last snapshot the player has. |
| Replication | An engine copying game objects and their fields from server to players. |
| Interest management (area of interest) | Sending each player only the objects that matter to them, usually those nearby. Unreal calls this relevancy. |
| Client-side prediction | The browser applies the player's own input at once, without waiting for the server. |
| Server reconciliation | When the server's answer arrives, the browser snaps to it and replays the inputs the server has not seen yet. |
| Entity interpolation | Drawing other players slightly in the past, blending between two known snapshots so they move smoothly. |
| Lag compensation | The server rewinds the world to what the shooter saw before deciding a hit. |
| Reliable / ordered | Every message arrives, and in the order sent. TCP (used by WebSocket) is both; UDP is neither. |
| Head-of-line blocking | On a reliable ordered line, one lost packet holds up everything behind it. |

## 3. SmokinGames today

| What exists | Source |
|---|---|
| Static facts sent once, then deltas (v72); interest radius, zones, persistence checkpoints, tick budget | `packages/game-server/game-server.js:61-63` (tick rate, snapshot rate, interest radius), `:84` (persistence checkpoints), `:154-198` (zones), `:76` (route searches capped per zone per tick); no tick time budget is named in the file |
| Load gate: 100 players and 100 NPCs at 13.77 ms against a 50 ms budget, 116.8 KB/s per player; over loopback sockets 19.84 ms and 121.8 KB/s | `docs/master_thesis/master_thesis.md:101-121` |
| Known limits: no real network or socket.io in the measurement, snapshot building is O(P² + P·N), bandwidth margin 9%, one zone sends about 95.7 Mbit/s, no binary frames | `master_thesis.md:117-121` |
| One stat-rules file shared by browser and server | `master_thesis.md:291`; `public/lib/sg-stat-rules.js`, `packages/game-server/stat-rules.js` |
| Zone changes are a fade, teardown and rebuild, not seamless | `master_thesis.md:304` |
| Own-player prediction exists (input history, offset easing); other players are drawn from a buffer since v203 (last section). Missing: a shared movement rules file, server-side collision, lag compensation for hits | `sg-server-client.js:335-338`, `:395-418`; `docs/design/2026-09-29-unity-parity.md:92` |
| Collision is boxes only | `master_thesis.md:286` |
| Client in `public/lib/sg-server-client.js`; all seven MMO items done | `docs/design/2026-09-29-unity-parity.md:37` |
| Iris-style network priority was left out of the roadmap as too costly for now | roadmap/ranked.md:83 |
| Each published game is pinned to one engine release | `packages/game-server/vendor-pin.js`; `src/services/LiveSnapshot.js:118` |

O(P² + P·N) means the work grows with players times players plus players times NPCs: double the players and the snapshot cost roughly quadruples.

## 4. How the engines do it

| Engine | What it gives | Source |
|---|---|---|
| Unreal relevancy | "Unreal Engine only replicates actors to a client if they are relevant for that client", decided per connection. | [Actor Relevancy](https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-relevancy-in-unreal-engine) |
| Unreal Iris | The 5.8 notes say "Iris is now production-ready for licensees in UE 5.8", with refined serialization, cull distance handling and diagnostics, and RPC DoS detection re-enabled. The Iris introduction page still carries an "Experimental" banner and says Iris "builds on Epic's experience with Fortnite Battle Royale, which supports up to 100 players per server instance". The two pages disagree; the release notes are newer. Update 13 Dec 2026: UE 5.9 came out about 11 Dec 2026 and adds the web as a target platform [checked 13 Dec 2026: https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license/]. The 5.8 release-notes address now serves the 5.9 notes, and the Iris introduction page (5.9) still shows the "Experimental" banner [checked 13 Dec 2026: https://dev.epicgames.com/documentation/en-us/unreal-engine/introduction-to-iris-in-unreal-engine]. This row was not otherwise re-checked against 5.9. | [UE 5.8 release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-8-release-notes); [Introduction to Iris](https://dev.epicgames.com/documentation/en-us/unreal-engine/introduction-to-iris-in-unreal-engine) |
| Godot MultiplayerSynchronizer | "Synchronizes properties from the multiplayer authority to the remote peers"; who sees what is set with `set_visibility_for()` or `add_visibility_filter()`. | [MultiplayerSynchronizer](https://docs.godotengine.org/en/stable/classes/class_multiplayersynchronizer.html) |
| Godot MultiplayerSpawner | "Automatically replicates spawnable nodes from the authority to other multiplayer peers"; spawnable scenes are picked in the editor. | [MultiplayerSpawner](https://docs.godotengine.org/en/stable/classes/class_multiplayerspawner.html) |
| Godot peers | One API, swappable connections: ENet ("ENet only uses UDP, not TCP"), a WebRTC full mesh (one connection per peer), and WebSocket server and client. | [ENetMultiplayerPeer](https://docs.godotengine.org/en/stable/classes/class_enetmultiplayerpeer.html); [WebRTCMultiplayerPeer](https://docs.godotengine.org/en/stable/classes/class_webrtcmultiplayerpeer.html); [WebSocketMultiplayerPeer](https://docs.godotengine.org/en/stable/classes/class_websocketmultiplayerpeer.html) |
| Unity Netcode for GameObjects (2.7.0 docs) | "A high-level networking library" to send GameObjects and world data to many players; lists WebGL support with Netcode for GameObjects 1.2.0+ and Unity Transport 2.0.0+. Update 13 Dec 2026: version 3.0.0 came out on 17 Sep 2026 and needs Unity 6.7 LTS [checked 13 Dec 2026: https://discussions.unity.com/t/netcode-for-gameobjects-3-0-0-is-now-available/1736792/1]. Since NGO 3.2.0, "GhostObjects" bring prediction and rollback to GameObjects [checked 13 Dec 2026: https://discussions.unity.com/t/prediction-in-gameobject-netcode-ghostobjects-released/1741239/1.md]. | [Netcode for GameObjects 2.7](https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.7/manual/index.html) |
| Unity Netcode for Entities (1.6.2 docs; renamed Unity Netcode 7.2.0 on 5 Nov 2026 [checked 13 Dec 2026: https://discussions.unity.com/t/prediction-in-gameobject-netcode-ghostobjects-released/1741239/1.md]) | Keeps server authority but uses client prediction: "the client using its own inputs to predict the server's simulation, with both client and server running the same simulation code". | [Introduction to prediction](https://docs.unity3d.com/Packages/com.unity.netcode@1.6/manual/intro-to-prediction.html) |
| Unity Relay and Lobby | The Multiplayer Services SDK "unifies Lobby, Matchmaker, and Relay under a single, cohesive API, replacing their individual SDKs". | [Relay](https://docs.unity.com/ugs/en-us/manual/relay/manual/introduction); [Lobby](https://docs.unity.com/ugs/en-us/manual/lobby/manual/unity-lobby-service) |

For SmokinGames: Godot's split is the one to copy for the Studio. A "Synced" checkbox per field (like MultiplayerSynchronizer) and a "Spawned by server" list (like MultiplayerSpawner) are things a game maker can set by clicking. Unity's prediction idea fits, and Unity now offers it for plain GameObjects too (GhostObjects, see above), because SmokinGames already shares one rules file between browser and server ([smokingames/engine-today.md](../smokingames/engine-today.md), section 11, the shared stat-rules row; the old line number pointed at a blank line); movement code can be shared the same way.

## 5. Browser transports

| Transport | What the source says | Fit |
|---|---|---|
| WebSocket | MDN: "Baseline Widely available", across browsers "since July 2015". Runs on TCP, so reliable and ordered. | What SmokinGames uses today; one lost packet delays every later update. [MDN WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) |
| WebTransport | MDN: "Baseline 2026 Newly available", "Since March 2026, this feature works across the latest devices and browser versions". MDN's compatibility data lists Chrome 97, Firefox 114 and Safari 26.4. Offers unreliable datagrams and many streams over one connection, so no head-of-line blocking. | Best long-term choice; older Safari versions still need a WebSocket fallback. [MDN WebTransport](https://developer.mozilla.org/en-US/docs/Web/API/WebTransport); [browser-compat-data](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/WebTransport.json) |
| WebRTC data channels | `createDataChannel` takes `ordered` (may arrive out of order when false) and `maxRetransmits` ("in unreliable mode"). Needs a signaling step and ICE setup to connect. | Works in every major browser, but server setup is heavy. [MDN createDataChannel](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/createDataChannel) |
| geckos.io | "Real-time client/server communication over UDP using WebRTC and Node.js"; its README advises beginners to use socket.io or WebSocket instead. `@geckos.io/server` 3.1.0, BSD-3-Clause. | A ready Node server for WebRTC; a fallback path if WebTransport lags. [README](https://raw.githubusercontent.com/geckosio/geckos.io/master/README.md); [npm](https://registry.npmjs.org/@geckos.io/server/latest) |

For SmokinGames: keep WebSocket as the always-works path and add WebTransport datagrams for position updates only, behind the same `sg-server-client.js` interface (comparisons/unreal.md:137), so pinned games are untouched until they move to a new release.

## 6. Techniques

| Technique | What the source says | Source |
|---|---|---|
| Prediction and reconciliation | The client numbers each input; the server replies with "the sequence number of the last input it processed", and the client replays the newer inputs on top of the server's answer. | [Gambetta part II](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html) |
| Entity interpolation | Without it "you'd get players who teleport short distances every 100 ms"; the fix is to draw others between two known past positions. | [Gambetta part III](https://www.gabrielgambetta.com/entity-interpolation.html) |
| Lag compensation | The server "can authoritatively reconstruct the world at any instant in the past" and judges the shot as the shooter saw it. Summary: "Player sees himself in the present. Player sees other entities in the past." | [Gambetta part IV](https://www.gabrielgambetta.com/lag-compensation.html); [part I](https://www.gabrielgambetta.com/client-server-game-architecture.html) |
| Tick rate and interpolation delay | Source uses a 15 ms default timestep (about 66 ticks), clients get about 20 snapshots a second, and the default interpolation period is 100 ms; server lag compensation offsets that delay. | [Valve: Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking) (search copy only: the site blocks scripted fetches) |
| Delta snapshots and interest | Colyseus tracks "property-level changes", and "Only the latest mutation of each property is queued and sent to clients during the patchRate interval". | [Colyseus state](https://docs.colyseus.io/state) |

For SmokinGames: the server ticks 20 times a second and sends 10 snapshots a second by default (`game-server.js:61-62`). At that snapshot rate, holding two snapshots in hand needs about 200 ms of delay, not Source's 100 ms (Source sends about 20 a second), so one lost update does not cause a jump. Lag compensation needs the server to keep about a second of past positions per entity and a hit test against them; with box-only collision (roadmap/ranked.md:32) that test is cheap.

## 7. Libraries

Versions and licenses from the npm registry on 9 Oct 2026.

| Library | What it is | Version, license | Source |
|---|---|---|---|
| Colyseus | Node room server; state defined with `@colyseus/schema`; "Only the server can directly mutate the state". Docs now include client prediction and lag compensation pages. | `colyseus` 0.18.9 MIT; `@colyseus/schema` 5.0.36 MIT (now 0.18.12 and 5.0.52, 13 Dec 2026) | [npm colyseus](https://registry.npmjs.org/colyseus/latest); [npm schema](https://registry.npmjs.org/@colyseus/schema/latest); [prediction docs](https://docs.colyseus.io/netcode/client-prediction) |
| Nakama | Game backend: accounts, storage, chat, "Realtime, or turn-based" multiplayer, leaderboards, matchmaker; server logic in Lua, TypeScript/JavaScript or Go. | `@heroiclabs/nakama-js` 2.8.0 Apache-2.0 | [README](https://raw.githubusercontent.com/heroiclabs/nakama/master/README.md); [npm](https://registry.npmjs.org/@heroiclabs/nakama-js/latest) |
| PartyServer (PartyKit) | WebSocket rooms on Cloudflare Workers and Durable Objects; "Much like life, this is a Work in Progress." | `partyserver` 0.5.10 ISC; `partykit` 0.0.115 MIT | [README](https://raw.githubusercontent.com/cloudflare/partykit/main/README.md); [npm partyserver](https://registry.npmjs.org/partyserver/latest); [npm partykit](https://registry.npmjs.org/partykit/latest) |
| ws | The plain Node WebSocket server. | `ws` 8.22.0 MIT (now 8.23.2, 13 Dec 2026) | [npm](https://registry.npmjs.org/ws/latest) |

For SmokinGames: do not replace the game server. It already does deltas, interest and zones ([smokingames/engine-today.md](../smokingames/engine-today.md), section 11, the wire-format row), and its rules file is shared with the browser. Borrow ideas instead: Colyseus's per-field change tracking for binary deltas, and Nakama for accounts, friends and leaderboards only if those are wanted later.

## 8. Studio, by clicking

- **Object > Network** panel: "Synced" per field, "Who owns it" (server or player), and "Smooth" (interpolate) or "Snap".
- **Game > Multiplayer** tab: tick rate (default 20), snapshot rate (default 10), interpolation delay (built in v203 as Game server > Smoothing delay), interest radius (default 60 m). Today the others are read from `serverAuthority` in the game config (`game-server.js:60-63`) with no Studio control; max players is already asked at Publish (`src/views/developer/studio.html:9084`).
- A **network test** button in play preview that adds fake delay and packet loss, so makers feel a bad line before players do.

## 9. Ranked list

| Rank | Work | Why | Effort |
|---|---|---|---|
| 1 | ~~Entity interpolation buffer~~ **Built in v203** (last section) | Replaced the per-frame easing; browser only | done |
| 2 | Shared movement rules file, like `stat-rules.js`, so browser prediction and server step identically | Prediction and reconciliation already exist (`sg-server-client.js:395-418`); this removes the remaining small corrections | S-M |
| 3 | Real-network load test with added delay and loss | The only measurement is over loopback (`master_thesis.md:113-117`) | S |
| 4 | Binary frames with per-field change tracking | Bandwidth margin is 9% and there are no binary frames today | M |
| 5 | Spatial grid for interest checks | Removes the O(P² + P·N) snapshot cost | S-M |
| 6 | Lag compensation for hits (position history plus rewind) | Fair melee and shots at 100+ ms ping | M |
| 7 | Studio Network panel, Multiplayer tab and network test button | Makers set it up by clicking | M |
| 8 | Per-player priority: near and fast things more often, far things less (Iris-like, light) | More players per zone; roadmap/ranked.md:83 left full Iris out | M |
| 9 | WebTransport datagrams with WebSocket fallback | No head-of-line blocking; Safari support is new | M-L |
| 10 | Seamless zone handover | Today a fade and rebuild (`master_thesis.md:304`) | L |

## Corrections from a check against the SmokinGames code (9 Oct 2026, engine v106)

This page was written without the SmokinGames code, from notes pinned to v103. Checked against the code:

- **Own-player prediction already exists.** `public/lib/sg-server-client.js:395-418` keeps a history of sent inputs, compares each snapshot with where this client was when the acknowledged input left, and walks a real disagreement in as an offset (SOFT_M 0.15 m, HARD_M 12 m, EASE 0.2). Item 57 is therefore not new work; what remains is a shared movement rules file.
- **Other players are eased, not buffered.** `sg-server-client.js:335-338` eases each remote toward the latest snapshot every frame. A true interpolation buffer was still an upgrade then (item 56); built in v203.
- **Rates are stated, not inferred.** Tick rate defaults to 20 per second and snapshots to 10 per second (`packages/game-server/game-server.js:61-62`), so a two-snapshot interpolation delay is about 200 ms, not 100 ms.
- **Interest radius** defaults to 60 m, range 5 to 500 (`game-server.js:63`). The navigation grid in game-server.js is for pathfinding, not interest, so the spatial-grid point in item 59 stands.

## Corrections from a second check (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Line references now point at the code, not at other pages.** `game-server.js:59`, `:183`, `:246`, `:314` had drifted (they now land on the config read, a nav-grid comment, a roam line and a spawn interval). Now `:61-63` (rates and interest), `:84` (checkpoints), `:154-198` (zones). No line in `game-server.js` names a tick time budget; the nearest is the per-tick cap on route searches (`:76`).
- **master_thesis lines moved.** Load gate `:250-264` is now `:101-121`; stat rules `:320` is now `:291`; zone fade `:333` is now `:304`. `:286` (collision) is unchanged.
- **unity-parity line moved.** "All seven done" is `:37`, not `:39`.
- **Section 1 and the ranked list rewritten** so they no longer list own-player prediction as missing. Rank 1 now says 200 ms; rank 2 is the shared movement rules file.
- **Section 8:** tick rate, snapshot rate and interest radius have no Studio control today (config only); max players is set at Publish.

## Interpolation buffer (engine v203, 5-6 Dec 2026)

Read at SmokinGames 1f8cf6e.

- `public/lib/sg-interp.js` keeps the last second of positions for each body and draws it at "now minus the delay", on the line between the two positions either side. Past the newest position it carries on for at most 100 ms, then holds.
- Used for other players (`public/lib/sg-server-client.js:292`, `:410-414`) and for animals the game server runs (`public/lib/sg-scene-manager.js:5960`, `:8265`).
- Snapshots are placed by the server's own count (`snap.n`), so a late one is drawn late, not slow.
- Studio > Game server > Smoothing delay (ms), `studio.html:4839`. Blank is Automatic: two measured snapshot gaps, about 200 ms at 10 snapshots a second, never under 50 ms. The server's messages did not change.
- Gate: tools/net-interp-test.js, with one late snapshot and one bunched pair. Every frame's step stays within 1.6 times the true step; the old easing gave 0 to 2.7 times.
- Cost: others are seen about 200 ms in the past. The server still judges hits in the present, so lag compensation (rank 6) matters more now.
- Not measured: a real internet line with loss. Only positions are buffered, not turns.
