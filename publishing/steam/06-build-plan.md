# 6. Ranked build plan

Status 6 Dec 2026 (1f8cf6e, engine v203): steps 2 and 3 are done; step 6 is written but its C++ part is not compiled; step 7's names and pictures are done for FoxCraft 2.0. Steps 1, 4, 5, 8, 9 and 10 were not checked again.

Order: what Next Fest needs first, then what makes the full release safe. Each step gives what the user sees, the Studio control and its default, and the test, which must be shown failing on today's code before the fix.

1. **Steam tab in Publish settings**
   - Sees: Studio > Publish > Steam with App ID, Demo App ID, Depot IDs, Test mode (uses 480), Cloud saves, Overlay.
   - Default: App ID empty, Test mode on until an App ID is typed, Cloud on, Overlay on.
   - Test: open the tab in the real Studio, type an App ID, save, reload; the game config holds `steam.appId`. Fails today (no tab).
2. **Demo export from the same project: DONE in v203, with one change**
   - The change: no scene is ticked to begin with. The "first two levels" default below was dropped because it pulls toward a chapter 1 demo; see steam/store-assets-and-demo/README.md, "Which levels go in the demo". There is no "Share saves with the full game" option.
   - Gate: tools/steam-demo-test.js.
   - Sees: a "Demo" check on each level and a "Build demo" button; the demo build holds only checked levels and uses the Demo App ID.
   - Original default, not built: first two levels checked; "Share saves with the full game" on, with the Shared Cloud App ID shown for the owner to copy into Steamworks.
   - Test: build a FoxCraft 2.0 demo offline; assert the bundle has no files used only by unchecked levels and `config.json` holds the demo ID.
3. **Server build links Steam**
   - Sees: approving a submission gives an exe that unlocks achievements.
   - Default: on when the SDK is on the server; the build log says plainly when it is not.
   - Test: read the built exe's import table for `steam_api64.dll`. DONE 25 Nov 2026 (SmokinGames 64651c5): always on; a build without the SDK stops with an error instead of making a no-Steam exe.
4. **Upload package; the owner presses upload**
   - Sees: a zip with exe, `steam_api64.dll` (shipped since 25 Nov; no `WebView2Loader.dll`, the MinGW exe has the loader built in), `config.json` and `site\`, plus generated app and depot build scripts using the typed Depot IDs, and a one-line steamcmd command for the owner.
   - Default: Depot ID empty (no plus-one guess); agents never upload.
   - Test: package check lists every required file; fails today (`BuildService.js:421` ships only the exe).
5. **Overlay measured, then both shells offered**
   - Sees: Publish > Steam > Desktop shell: "Windows web view (smaller)" or "Chromium (Steam overlay works)".
   - Rewritten 2 Nov: a community add-on (file 02, tauri-steam-overlay-surface, MIT) reports the overlay working over WebView2 by laying a transparent window with its own drawing surface on top. So the test now measures three things: today's web view, the web view with our own clean-room version of that top window, and Chromium.
   - Default: by the "undecided means both" rule build both shells; if the web view with the top window shows the overlay and still works after an alt-tab, the web view stays default and Chromium is the second choice. Otherwise recommend Chromium (Electron + steamworks.js, MIT, `in-process-gpu`, preload bridge with context isolation) if the owner's PC shows the overlay and level 2-2 frame time stays within 10% of the web view; otherwise the web view stays default.
   - Electron ships with its FFmpeg build without patented codecs until the legal check in file 02 is done.
   - Test: on the owner's PC with Steam running and App ID 480, press Shift+Tab and capture the window; the overlay check fails on today's shell. Repeat after an alt-tab. Frame times for both shells go in the nightly report. Close every test exe afterwards.
6. **Crash-safe saves with backup: page side DONE in v203; C++ side written, not compiled (open, being worked on)**
   - Sees: nothing unless a save is damaged; then the game loads the previous one and says "Loaded your previous save".
   - Default: on.
   - Test: fake bridge stops a write after the `.tmp`; restart; the save loads. Then corrupt the main file: `.bak` loads. Not yet run with a compiled shell.
7. **Achievement export for Steamworks**
   - Sees: Goals > Achievements > "Copy for Steamworks" gives API names, display names and descriptions, and a folder of 256x256 unlocked and gray pictures.
   - Default: API name made from the achievement name in capitals with underscores, editable.
   - Test: every achievement has a unique valid API name and two pictures; FoxCraft 2.0 now has 106 achievements, each with its own Steam name, and 212 pictures (6 Dec). Whether a "Copy for Steamworks" button exists was not checked.
8. **Next Fest checklist in the Dashboard**
   - Sees: dated steps (store page public, registered by 10 Jan, demo submitted by 18 Jan, final by 1 Feb) the owner ticks off.
   - Default: the Feb 2027 dates from file 04. Out of date (13 Dec 2026): that fest was canceled; the next runs 14-21 June 2027, with registration closing 25 April 2027 [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/ and https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027]. Take dates from [store-assets-and-demo](../../steam/store-assets-and-demo/README.md).
   - Test: a step past its date and not ticked shows "late". Fails today (no page).
9. **Steam Deck pass**
   - Sees: a "Steam Deck" graphics preset chosen automatically when `IsSteamRunningOnSteamDeck` is true (`SteamBridge.h:193`): 1280x800, 30 fps cap on Low. Note: Valve's page marks that call deprecated as of Steamworks SDK 1.65, and the 1.65 changelog says the Steam Deck check was removed, so updating the SDK means basing this step on `GetSteamHardwareDefaultConfig` instead (the changelog says `IsRunningOnSteamHardware` is for analytics and diagnostics, not for choosing behavior) [checked 13 Dec 2026 from a stored copy of 27 Oct 2026: https://partner.steamgames.com/doc/api/ISteamUtils; changelog: https://gamingonlinux.com/2026/07/valves-steamworks-sdk-v1-65-brings-changes-for-steam-machine-steam-frame-and-steam-deck].
   - Default: automatic, changeable in Player settings.
   - Test: fake bridge reports a Deck; render size reads 1280x800 and the frame cap 30. Fails today. Real check on a Deck by the owner (Linux shell, or Electron fallback under Proton; WebView2 under Proton is not reliable, see steam/webview2-runtime).
10. **Trailer as MP4**
    - Sees: Capture store art also writes an MP4.
    - Default: on, using the browser's own H.264 encoder (WebCodecs), so nothing has to be installed or bought. Valve lists .mov, .wmv and .mp4 with H.264 and AAC preferred, 1920x1080 at most, 30 or 60 fps (file 04, read 2 Nov).
    - Legal check: whether encoding H.264 in the browser for our own trailer needs a patent license (the browser maker normally holds it; confirm).
    - Test: the output starts with an MP4 `ftyp` box; fails today (WebM only).

Owner decisions this plan needs, in plain words:
- Which levels go in the Pastry Cats demo.
