# Sources (2 Nov 2026)

Every link below was opened again on 2 Nov 2026 in the source check pass.
Tags: [read 2 Nov] = opened and it says what our files claim; [corrected] = opened, and our claim was changed to match it; [dead] = the link no longer goes to the page; [blocked] = the site refuses automated fetches, so the claim is still unconfirmed.

## Platforms (all proprietary, study only)
- https://partner.steamgames.com/doc/features/achievements [read 2 Nov]
- https://partner.steamgames.com/doc/webapi/ISteamUserStats [read 2 Nov, added: SetUserStatsForGame exists, publisher key, secure server only; does not say which "Set By" stats it may write]
- https://dev.epicgames.com/documentation/en-us/unreal-engine/achievements-interface-in-unreal-engine [read 2 Nov; bIsTitleManaged defaults to false, AND across stats; Developer Portal setup is not on this page]
- https://bugnet.io/blog/how-to-fix-epic-online-services-achievements-not-unlocking [dead 2 Nov, now a blog index]
- https://www.construct.net/en/make-games/addons/1669/epic-games-plus/documentation [blocked]
- https://learn.microsoft.com/en-us/gaming/gdk/docs/services/player-data/achievements/live-achievements-eb-vs-tm [corrected: title-managed is "recommended for new titles", not "the default"; no rule that event-based achievements need event-based stats; offline unlocks are queued]
- https://devdocs.xbox.com/services/xbox-services/player-data/stats-leaderboards/live-stats-eb-vs-tm [read 2 Nov]
- https://devdocs.xbox.com/services/xbox-services/player-data/achievements/event-based [read 2 Nov, index page only]
- https://create.roblox.com/docs/production/publishing/badges [read 2 Nov; GetPlayerFromCharacter is from the devforum, not this page]
- https://devforum.roblox.com/t/badge-is-not-awarding/3015625 [read 2 Nov, community; the RemoteEvent hole]
- https://devforum.roblox.com/t/badge-giver-doesnt-run-in-server/2277099 [read 2 Nov, community; debounce, GetPlayerFromCharacter]
- https://devforum.roblox.com/t/why-is-my-script-not-working/2189673 [read 2 Nov, community]
- https://learn.microsoft.com/en-za/xbox/playfab/api-references/events/leaderboards/player-statistic-changed [read 2 Nov]
- https://community.playfab.com/answers/2568/view.html [blocked]
- https://docs.unity.com/cloud-code/cheat-prevention [read 2 Nov; has no server-time point]
- https://docs.unity.com/cloud-code/scripts/use-cases/advanced-use-cases [read 2 Nov; the device clock point is here]
Not reached: PlayStation trophy rules (partner login), GameMaker.

## Steam API wrappers
- https://wiki.facepunch.com/steamworks/SteamUserStats [corrected: in this wiki SetStat calls StoreStats by default]
- https://wiki.facepunch.com/steamworks/SteamUserStats.IndicateAchievementProgress~edit [read 2 Nov]
- https://wiki.facepunch.com/steamworks/SteamUserStats.StoreStats~edit [corrected: called automatically when the process ends; rate limited; retry on failure]
- https://wiki.facepunch.com/steamworks/SteamUserStats.SetStat~edit [read 2 Nov]
- https://wiki.facepunch.com/steamworks/Set_a_Stat_Value~edit [read 2 Nov; quit or crash before StoreStats may lose the update]
- Facepunch.Steamworks: MIT (LICENSE read 2 Nov, Copyright Facepunch Studios LTD 2016)
- https://kb.heathen.group/toolkit-for-steamworks/unity/api/statsandachievements.client [dead 2 Nov, redirects to a getting-started page] (commercial)
- https://kb.heathen.group/old-kb/old-toolkit-for-steamworks/unity/api-extensions/statsandachievements.client [dead 2 Nov, same redirect] (commercial)
- Valve lag compensation: https://developer.valvesoftware.com/wiki/Lag_Compensation and https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking [blocked; search summary only: about one second of history, sv_maxunlag default 1]

## Engines and builders
- https://answers.unrealengine.com/questions/868106/view.html [dead 2 Nov, redirects to a tag page]
- https://answers.unrealengine.com/questions/810295/view.html [dead 2 Nov, same]
- https://forums.unrealengine.com/t/networking/9759 [read 2 Nov, community]
- https://answers.unrealengine.com/questions/134989/view.html [dead 2 Nov, same]
- https://forum.godotengine.org/t/multiplayer-authority-issues-with-synchronizer-and-rpcs/143025 [read 2 Nov; does not mention get_remote_sender_id]
- https://slicker.me/godot/multiplayer.html [read 2 Nov; RPC mode defaults to authority, any_peer, get_remote_sender_id]
- Godot: MIT (LICENSE.txt read 2 Nov)
- https://dev.epicgames.com/documentation/fortnite/using-accolades-devices-in-unreal-editor-for-fortnite [read 2 Nov; does not say XP scales with frequency]
- https://create.fortnite.com/news/introducing-accolade-devices-for-uefn [blocked; moved to https://www.fortnite.com/news/introducing-accolade-devices-for-uefn]
- https://uefncentral.com/how-to/grant-items-verse-uefn [read 2 Nov, community]
- https://wiki.gdevelop.io/gdevelop5/events/ [read 2 Nov]
- GDevelop: MIT for core, GDJS, IDE and extensions; name and logo excluded (LICENSE.md read 2 Nov)
- https://www.construct.net/en/blogs/construct-official-blog-1/event-sheet-improvements-875 [blocked] (proprietary)
- https://www.construct.net/en/forum/construct-3/how-do-i-8/trigger-once-true-180597 [blocked] (community)

## Methods
- https://mirror-networking.gitbook.io/docs/security/cheating [corrected: no early-hide-and-roll-back description]; Mirror is MIT (LICENSE read 2 Nov)
- https://abratabia.com/multiplayer-web-games/authoritative-servers.php [read 2 Nov]
- https://crux.supercraft.host/blog/what-is-an-authoritative-game-server/ [read 2 Nov]
- https://lootlocker.com/guides/supercharging-your-game-servers-token-exchange [read 2 Nov] (commercial)
- https://bugnet.io/blog/how-to-fix-trusting-client-position-for-collectible-pickups [read 2 Nov; radius check at the claimed time, no squared distance]
- https://arawn-software-publishing.gitbook.io/networking-layer-for-gc2/network-modules/inventory [corrected: returns rejections, recommends logging, does not log itself] (commercial)
- https://rucksack-docs.readthedocs.io/en/latest/PUN2/PUN2/ [read 2 Nov] (commercial)
- https://rucksack-docs.readthedocs.io/en/latest/UNet/UNet/ [read 2 Nov] (commercial)
- https://www.html5gamedevs.com/topic/52774-how-would-i-prevent-cheaters-in-my-multiplayer-game/ [read 2 Nov]
- https://github.com/cachecontrol/json-rules-engine/blob/HEAD/docs/walkthrough.md [read 2 Nov]; license ISC (LICENSE read 2 Nov, Copyright (c) 2017 Cache Hamm)
- https://github.com/CacheControl/json-rules-engine/pull/45/files [read 2 Nov; a 2017 walkthrough fix, nothing we use]
- https://npmjs.com/package/js-rules-engine [blocked; npm registry says MIT]
- https://app.unpkg.com/another-json-rules-engine@0.5.4/files/README.md [read 2 Nov, MIT]
- https://www.npmjs.com/package/rulesenginejs [blocked; npm registry says MIT]
- https://www.npmjs.com/package/finviet-rule [blocked; npm registry says ISC]
- https://pub.dev/packages/drules [read 2 Nov, Apache-2.0, Dart]
- https://github.com/gibbed/SteamAchievementManager [read 2 Nov; zlib License (LICENSE.txt, Copyright (c) 2024 Rick); the cheat tool]

No GPL sources. No patents noted.

## Still to check
1. Whether SetUserStatsForGame may write stats marked Client, GS or Official GS (test app).
2. The Construct, PlayFab community and Fortnite news pages (blocked to fetches; open by hand).
3. A live replacement for the dead Unreal answers threads.
4. A real benchmark of rules and grid cost (build step 8).
