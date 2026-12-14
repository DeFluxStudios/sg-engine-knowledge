# Offline play and saves for CrumbWorld on Steam

## Question
CrumbWorld runs in SmokinGames, a JavaScript and three.js browser engine that normally talks to the owner's own server. On Steam, how should it work with no internet, and how should saves be stored and synced?

## Short answer
Make all single-player play work with no internet: save to local files in fixed folders under `%LOCALAPPDATA%`, sync them with the Steam Cloud API (`ISteamRemoteStorage`) through our shell's Steamworks bridge, and send data to the owner's server later, only when it is online.

The Steam Cloud API lets the game itself read and write files that Steam stores on its servers. (Auto-Cloud, the no-code option where Steam copies chosen folders, is not used.) Valve "strongly recommend[s] all singleplayer content is accessible without an Internet connection" for Steam Deck (the handheld Steam PC) [Deck].

## Recommendation
1. **Offline first.** Treat the owner's server as optional. Valve says Deck owners "may have more sporadic network access" and asks you to test with no connection, including "the first run on a new Steam account" [Deck]. Offline play is a recommendation there, not a rule for the Deck "Verified" badge [Deck].
2. **Local save files.** Our own shell, GameShell.exe, keeps saves and WebView2 data in fixed folders under `%LOCALAPPDATA%` (per 4 Nov 2026 owner handoff; code not in this repo). The page reaches them through the shared `SG.save` API. Only if we fall back to Electron (see `../wrapper-choice/README.md`): Electron (MIT License, [LICENSE](https://github.com/electron/electron/blob/main/LICENSE)) would save in `app.getPath('userData')`. Electron says this is "the directory for storing your app's configuration files." By default it is the appData folder plus the app name. On Windows that is `%APPDATA%`. On Linux it is `$XDG_CONFIG_HOME` or `~/.config`. On macOS it is `~/Library/Application Support` [Electron]. A desktop wrapper is a small program that runs a web game as a normal desktop app.
3. **Cloud API, not Auto-Cloud.** The Cloud API (`ISteamRemoteStorage`) gives finer control but needs native code [Cloud]; our shell's C++ Steamworks bridge (SDK 1.63) already provides it (per 4 Nov 2026 owner handoff). Auto-Cloud "allows apps to use Steam Cloud without writing code" [Cloud]; it would only matter for the Electron fallback.
4. **Sync to the owner's server later.** Keep a local "outbox" list of changes. Send it when online. The server should accept late, repeated sends without harm. This is a design choice, not a Valve rule.
5. **Share saves with the demo.** The Cloud settings have a "Shared cloud APP ID" field. Valve says this "is most commonly used to share saved games between a demo and a full game" [Cloud].

## Steps
1. Write a small save module: write to a temp file, then rename it over the old one, so a crash does not leave half a file.
2. Put saves in the shell's fixed `%LOCALAPPDATA%` save folder, one file per slot, and write each to the Cloud API through `SG.save`. Split data that changes often from data that changes rarely; Valve says smaller, split files avoid re-uploading unchanged data [Cloud].
3. In Steamworks App Admin, open Steam Cloud Settings. Set the byte quota per user and the number of files per user. Valve enforces these "on a per-user-per-game basis" [Cloud]. Click Save and then Publish [Cloud].
4. (Electron fallback only) Add Auto-Cloud root paths. Each has a Root (for example WinAppDataLocal, MacAppSupport, LinuxXdgDataHome), a Subdirectory, a Pattern such as `*.sav`, an OS Restriction, and a Recursive flag [Cloud]. Use Root Overrides for different per-OS folders; these need the root set to `[Cross-Platform]` [Cloud]. Check that the root matches the Electron folder for each OS: Windows `%APPDATA%` is the roaming folder, so use the WinAppDataRoaming root there, not WinAppDataLocal (this page said on 4 Nov that the mapping was not confirmed; Valve's list of roots includes WinAppDataLocal, WinAppDataRoaming, LinuxXdgDataHome, LinuxHome, MacAppSupport and SteamCloudDocuments) [checked 13 Dec 2026 from a stored copy: https://partner.steamgames.com/doc/features/cloud].
5. Use `{64BitSteamID}` in the subdirectory if more than one Steam user may share a PC [Cloud].
6. Test: unplug the network, start the game on a fresh account, play, quit, check the files. Test on Steam Deck in offline mode.
7. Set the demo's Shared cloud APP ID to the full game.

## Costs
- Steam Cloud: Valve's Cloud page lists no fee [Cloud]; not confirmed elsewhere.
- Our shell: already built. Electron (fallback): free, MIT License.
- Work: a save module, an outbox for server sync, and offline testing. Rough estimate only: a few days.

## Risks
- Valve's limits "may change over time." The API write limit is 100MB per call. Files of 256MB or more can be slower [Cloud].
- The Cloud page does not say what happens with no connection; not confirmed. Steam's own offline mode help page loaded with no content for me, so its rules (for example, logging in online first) are not confirmed.
- Wrong root path (Auto-Cloud) or missed API writes mean saves silently do not sync. Check `cloud_log.txt`, which Valve names for debugging [Cloud].
- If gameplay truly needs the server (for example shared online worlds), that part cannot work offline. Show a clear message instead of a hang.

## Sources
- [Cloud] Steamworks, Steam Cloud: https://partner.steamgames.com/doc/features/cloud (read 2026-11-04)
- [Deck] Steamworks, Steam Deck recommendations: https://partner.steamgames.com/doc/steamdeck/recommendations (read 2026-11-04)
- [Electron] Electron `app` API docs: https://www.electronjs.org/docs/latest/api/app (read 2026-11-04; first 100,000 characters only)
- Electron LICENSE: https://github.com/electron/electron/blob/main/LICENSE (read 2026-11-04)
- Steam Support, Offline Mode: https://help.steampowered.com/en/faqs/view/0E18-319B-E34B-B2C8 (opened 2026-11-04; page body did not load, nothing cited from it)
