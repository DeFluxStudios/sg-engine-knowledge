# 3. Achievements, stats and cloud saves

## Achievements and stats
- Every engine follows the same three steps: define the achievement in the Steamworks console, **publish** the console changes, then unlock it by its API name from the game. Forgetting to publish in the console is the top troubleshooting item. [read 2 Nov] https://github.com/samsface/godot-steam-api (no license shown and no LICENSE file found: read only, never copy)
- GodotSteam is MIT (license.md, read 2 Nov at https://codeberg.org/godotsteam/godotsteam; the GitHub copy is archived and points there). Corrected 2 Nov: the article https://superjumpmagazine.com/integrate-steamworks-into-your-godot-project-with-godotsteam does not mention clear or reset helpers; the Steamworks calls for that (`ClearAchievement`, `ResetAllStats`) are [recall].
- Under the hood: `SetAchievement(name)` then `StoreStats()`; `IndicateAchievementProgress` shows a progress pop-up at milestones. [read 2 Nov] https://partner.steamgames.com/doc/features/achievements
- A stat is a whole or decimal number kept by Steam; an achievement can unlock by itself when a stat passes a threshold (for example "herd 100 sheep" = stat at least 100). [recall; not on that page]
- Each achievement needs an unlocked picture and a gray locked picture at 256x256 [recall; not on the achievements page or the assets page]. FoxCraft 2.0 has 106 achievements, so 212 pictures (count of 6 Dec 2026 in file 05, gap 8; the 2 Nov reading of `docs/games/foxcraft2/steam/achievements.md` said 126 and 252) [ours] `05-engine-today.md:29`.
- Unlocks made offline are kept by the Steam client and sent later; unlocks from several machines are merged. [read 2 Nov, achievements page]
- Trust: Steam client calls run on the player's machine. For our online games the server decides first and tells the client to unlock; the achievements page describes `ISteamGameServerStats`, which lets a game server set stats marked "Set by GS" or "Official GS" [read 2 Nov]; the web API call is [recall].

Studio match: Studio > Goals > Achievements already has a Steam name per achievement, saved as `steam.achievements` in the game config [ours] `tools/studio-steam-names-test.js`. On 2 Nov only 26 of FoxCraft 2.0's then 126 had names [ours] `games/foxcraft2/steam/STEAM-PLAN.md`; by 6 Dec all 106 have their own Steam name (file 05, gap 8).

## Cloud saves: two ways
> Shorter copy of [offline-and-saves](../../steam/offline-and-saves/README.md) for Auto-Cloud, the Cloud API and safe saves; that page is the one kept up to date.

Source: [read 2 Nov] https://partner.steamgames.com/doc/features/cloud
- **Auto-Cloud** needs no code. In the console set a byte quota and a file-count quota, then add root paths. Each root path has Root, Subdirectory, Pattern, OS Restriction and Recursive. Roots include WinAppDataLocal, WinAppDataRoaming, LinuxXdgDataHome, LinuxHome, MacAppSupport and SteamCloudDocuments; the 2 Nov "correction" that WinAppDataRoaming and LinuxXdgDataHome were missing was wrong [checked 13 Dec 2026 from a stored copy: https://partner.steamgames.com/doc/features/cloud]. `{64BitSteamID}` in the subdirectory keeps each Steam account's saves apart. Steam syncs at launch and at exit and writes a `steam_autocloud.vdf` file into each synced folder. Console changes take up to 10 minutes or a Steam restart. Test with the Steam console commands `testappcloudpaths <AppId>` and `set_spew_level 4 4` (`0 0` to stop), and read `logs\cloud_log.txt` in the Steam folder.
- **OS Restriction** defaults to Cross-Platform and Valve says keep it; locking a root to one OS stops those saves carrying over if other systems are added later.
- **Cloud API** (ISteamRemoteStorage): the game reads and writes named files itself; each write is capped at 100 MB, and files of 256 MB or more slow syncing.
- **Shared Cloud App ID**: lets a demo and the full game share cloud saves. Default 0, off. Useful for Next Fest: demo progress can carry into the full game.
- Valve advises against syncing settings that belong to one machine, such as graphics settings.

Our shell uses the Cloud API, not Auto-Cloud, because WebView2 keeps localStorage in a locked database whose layout changes between versions; each save is one whole named file [ours] `tools/webview-win/STEAM.md`, `tools/webview-win/SteamBridge.h:223-318`. That is sound. Auto-Cloud on the same `saves` folder would be a no-code fallback.

## Saves that survive crashes [inference, standard practice]
1. Each save file holds a format version and a save counter.
2. Write to `name.tmp`, then rename over `name`. A rename on the same disk is all or nothing, so a crash leaves either the old or the new file, never half of one.
3. Keep the previous file as `name.bak`.
4. On load, if the file fails to parse, use `.bak`.
5. When local and cloud copies disagree: Auto-Cloud shows Steam's own conflict prompt; with the Cloud API our loader picks the higher save counter.

Our shell already does step 2 and prefers the cloud copy [ours] `tools/webview-win/STEAM.md`; steps 3 to 5 are not recorded there.
