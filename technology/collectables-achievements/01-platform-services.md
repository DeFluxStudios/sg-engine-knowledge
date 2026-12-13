# Platform services: Steam, Epic, Xbox, Roblox, PlayFab, Unity

All of these are proprietary services. We study their design, and none of them is code we reuse.

## Steam (Steamworks stats and achievements)
Source: https://partner.steamgames.com/doc/features/achievements [read 2 Nov]

What the player sees:
- An overlay pop-up when an achievement unlocks.
- An optional progress pop-up at milestones (`IndicateAchievementProgress`).
- A profile list of locked and unlocked achievements, each with an icon, name and description in the player's language.
- Global percentages on the store page, from most common to rarest.
- Achievements stay hidden publicly until the app reaches some community visibility.

Developer workflow:
- Achievements and stats are defined on the App Admin website, not in the game.
- A game starts with a limit of 100 achievements. More open up once it reaches the Profile Features threshold.
- Names and icons must suit all ages.
- An achievement can be unlocked directly, or tied to a stat so progress builds up across sessions and computers.

Settings on each stat. A "stat" here means a number Steam stores for each player.
- Type: INT, FLOAT or AVGRATE (a moving average over a sliding window).
- Set By: Client, GS (game server) or Official GS.
- Increment Only: the value can only go up.
- Max Change: the most a single update can move it.
- Min, max, default, Aggregated (counts toward a global total) and a display name.

Defaults and traps:
- Stats are set by the client unless you change it (Valve: "The default is Client"). Steam Achievement Manager (zlib license, LICENSE.txt read 2 Nov, https://github.com/gibbed/SteamAchievementManager) unlocks any client-set achievement in one click, so the default gives no protection.
- `StoreStats` is what uploads, and it is required to show the unlock pop-up. If the process ends normally with changes not yet uploaded, Steam calls `StoreStats` itself; a crash before the upload can lose them. `StoreStats` can be rate limited, so call it every few minutes or at checkpoints, not every few seconds, and retry if it fails. In the Facepunch wiki, `SetStat` calls `StoreStats` by default unless false is passed as the last argument ([read 2 Nov] Facepunch wiki pages in sources.md; corrected 2 Nov from "progress is lost if the game quits").
- `RequestCurrentStats` must finish before progress calls work. `IndicateAchievementProgress` returns false before stats load, when the achievement does not exist or has unpublished changes, or after it is unlocked ([read 2 Nov] Facepunch wiki).
- Stats set to Official GS can only be written by servers you host, registered by IP range. A server can only update players who are on it, with a short grace period after they leave.
- Steam advises against storing stats that can drift apart. Derive one from another instead, for example losses = played minus won.
- The Web API `ISteamUserStats/SetUserStatsForGame` exists ([read 2 Nov] https://partner.steamgames.com/doc/webapi/ISteamUserStats). It needs the publisher key that owns the app, and Valve says it must be called from a secure server, never from clients. That is how our server can push unlocks the client cannot fake. Still to check: the page does not say whether it may write stats marked Client, GS or Official GS, so test it on a test app before relying on it.
- There is no rule builder. "When X, unlock Y" is always code, and rules kept on the website drift out of step with the game code.

## Epic Online Services (EOS)
Sources: https://dev.epicgames.com/documentation/en-us/unreal-engine/achievements-interface-in-unreal-engine [read 2 Nov]; https://bugnet.io/blog/how-to-fix-epic-online-services-achievements-not-unlocking [dead 2 Nov, now a blog index]; https://www.construct.net/en/make-games/addons/1669/epic-games-plus/documentation [could not open 2 Nov, the site blocks fetches]

- [recall, not on Epic's Unreal page] Achievements are set up in the Developer Portal for each product, sandbox and deployment. The Unreal page only says its interface does not create or change achievements; each online service has its own backend for that.
- An achievement can unlock automatically when linked stats reach set values. With several stats it needs all of them (AND only) [read 2 Nov]. No OR, time window or "in this level" is described.
- [recall, its source link is dead] Epic's servers decide the unlock after the stats arrive, so the game must read the unlocked state back.
- In the Unreal integration, automatic unlocking is controlled by `bIsTitleManaged`, which defaults to false.
- [recall, its source link is dead] An achievement with no stat behind it never unlocks from play. Stats still come from the client unless a trusted server sends them.

## Xbox (GDK, Partner Center)
Sources: https://learn.microsoft.com/en-us/gaming/gdk/docs/services/player-data/achievements/live-achievements-eb-vs-tm [read 2 Nov]; https://devdocs.xbox.com/services/xbox-services/player-data/stats-leaderboards/live-stats-eb-vs-tm [read 2 Nov]; https://devdocs.xbox.com/services/xbox-services/player-data/achievements/event-based [read 2 Nov, an index page only]

- Title-managed achievements: the game calls unlock directly, and the title owns the unlock. Microsoft recommends them for new titles. (Corrected 2 Nov: the page says "recommended", not "the default for every product".)
- Event-based: the game sends events, and rules configured in Xbox services turn them into stats and unlock achievements. The Xbox service owns the unlock. Microsoft lists developer feedback that this is too complex to set up and hard to troubleshoot.
- Title-managed achievements can run side by side with event-based stats (Microsoft's FAQ). (Corrected 2 Nov: the pages do not say event-based achievements need event-based stats.)
- Title-managed unlocks made offline are queued by the API and sent when the device reconnects. This is the same queue idea as our build step 9.
- Title-managed stats: the game sends values and is the source of truth. Event-based stats: the service computes them from events and is the source of truth. Microsoft also recommends title-managed stats for new titles.
- Console detail beyond the public pages is under a non-disclosure agreement. PlayStation trophy rules need a partner login and were not reached.

## Roblox (BadgeService)
Sources: https://create.roblox.com/docs/production/publishing/badges [read 2 Nov]; devforum threads in sources.md [read 2 Nov, community]

- Creator Dashboard: Create Badge, a 512x512 icon cropped to a circle, a name, a description that says how to earn it, and enabled or disabled. Disabled badges are hidden and cannot be earned.
- `AwardBadgeAsync` is called from a server-side Script. The docs' example checks `IsEnabled` (from `GetBadgeInfoAsync`) first and wraps the calls in `pcall`. Touch pickups are server Scripts with a debounce that find the player with `Players:GetPlayerFromCharacter` (from devforum thread 2277099, not the docs).
- Known hole: a RemoteEvent that says "give me badge N" lets cheaters award themselves every badge. The client must never send the badge id. The server decides what was earned.
- Cost: 5 free badges per game every 24 hours, then 100 Robux each. That rules this pattern out, since we don't plan around purchases.

## PlayFab
Sources: https://learn.microsoft.com/en-za/xbox/playfab/api-references/events/leaderboards/player-statistic-changed [read 2 Nov]; https://community.playfab.com/answers/2568/view.html [could not open 2 Nov, the site blocks fetches; the segment workaround below is unconfirmed]

The `player_statistic_changed` event carries the stat's name, its old value and its new value. To grant an item when a stat crosses a value, the community workaround is a player segment on that stat plus a "segment enter" trigger. That is a no-code When/If/Do, but the conditions are limited to segment filters.

## Unity Cloud Code
Sources: https://docs.unity.com/cloud-code/cheat-prevention and https://docs.unity.com/cloud-code/scripts/use-cases/advanced-use-cases [read 2 Nov]

The server is the source of truth. In Unity's example, at level end the server checks that the finished level matches the one started and that the score is within that level's valid range, and only then changes the player's items. The server-time point comes from the advanced use cases page, not the cheat prevention page: its idle clicker example runs the simulation in the cloud so changes to the device's date and time do not matter.

## Other stores [recall, not checked]
itch.io has no achievements API. GOG Galaxy's SDK works much like Steam's. The Xbox and PlayStation SDKs are under separate agreements.

## What this means for us
1. A client-writable default gives no protection. Our default must be "the game server decides".
2. Steam's stat guards (increment only, a maximum change per update, min and max values, derived stats) are cheap, and worth copying as options that are on by default.
3. Each platform keeps its definitions on its own website. The Studio should hold the master list and export names and stats to each platform.
4. What players expect to see: an unlock pop-up, progress pop-ups at milestones, a list of locked and unlocked achievements with descriptions, rarity percentages, hidden achievements and translated text.
