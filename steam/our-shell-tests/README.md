# Our WebView2 shell (GameShell.exe): what it does and what testing showed

## Question
What does our own Windows shell for Steam, GameShell.exe, do today, and what did testing it on the owner's PC show? A shell is a program that packs our web game into a normal desktop app with its own window.

## Short answer
- GameShell.exe is our own C++ program on WebView2 (Microsoft's Chromium-based web view). It builds with Steamworks SDK 1.63. (Note 13 Dec 2026: the current SDK is 1.65; see `../wrapper-choice/README.md`.) It opens the live game (online mode) or a copy inside the build (offline mode).
- On 4 Nov 2026 it held 60 frames per second at 1280x800, the same as Chrome. But it had one freeze of 8 to 10 seconds in each run. The cause is not known yet.
- Testing found a bug: the shell made `window.SG` read-only, so the achievements module crashed. Saves, level progress and achievements failed in every Steam build. It is fixed.
- The Steam overlay is **still unproven**. Steam was never logged in on this PC, so no overlay test ran.

## What the shell does (from our code)
- Two modes: `online` opens the live game; `offline` serves the copy inside the build from the shell's own local file server (tools/webview-win/STEAM.md:3-8).
- GPU browser settings: by default it passes `--use-angle=d3d11 --ignore-gpu-blocklist --force_high_performance_gpu` to WebView2, the same settings our Chrome runs with (tools/webview-win/main.cpp:178, :196). It sets them through the `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` variable before the window is made (tools/webview-win/main.cpp:327). config.json `browserArgs` replaces them (main.cpp:230). Added in commit 21154f7; before that the settings were missing.
- The SG fix: `window.SG` is now a getter with a setter that does nothing, so the engine's strict-mode line `window.SG = window.SG || {}` no longer throws, and the bridge's SG stays (tools/webview-win/sg-platform.js:473-477). Commit 21154f7. It works with the frozen v152 engine, so no new engine release was needed (F:/sg-temp/gameshell-test/result.md, 4 Nov 2026).
- Overlay window: a see-through window the shell owns, kept over the game. It uses a Direct3D 11 swap chain (the buffers a program draws frames into) shown through DirectComposition, and presents every 16 ms so Steam's hook has a frame to draw on. Clicks pass through to the game; it takes input only while the Steam overlay is open (tools/webview-win/OverlayWindow.h; F:/sg-temp/gameshell-test/overlay.md, 4 Nov 2026). config.json `steamOverlayWindow` is on by default (main.cpp:190, :232). The shell makes the window only when Steam started (main.cpp:350). Commit ec05cfb. It uses only Windows system libraries (d3d11, dxgi, dcomp), so no new license.
- Steam Input bridge: the shell builds Steam's controller action files from the game's own controls and reads every controller through `ISteamInput` on a 16 ms timer, then sends held buttons, sticks, triggers and Steam's button names to the page (tools/webview-win/STEAM.md:67-73; main.cpp:355; tools/webview-win/SteamBridge.h:383-385). The engine uses these while Steam has a controller and the browser Gamepad API otherwise (commit 17550ad message). Not tested with Steam running.
- `browserExecutableFolder`: a config.json setting that points WebView2 at a Fixed Version runtime (a copy of the runtime shipped with the game), relative to the exe or absolute (main.cpp:200, :230, :275-276). Commit 5ffce5d. Not tested with a real Fixed Version runtime.
- Windowed hosting only: the shell hosts WebView2 in a child window (an HWND controller). Visual hosting would need a rewrite of the host and was not built (F:/sg-temp/gameshell-test/overlay.md, 4 Nov 2026).

## What we measured (4 Nov 2026)
Offline FoxCraft 2.0, level fc2_w1_l1, 1280x800, 60 seconds each, one window at a time (F:/sg-temp/gameshell-test/result.md; raw numbers in perf-run1.json and perf.json, same folder, all dated 4 Nov 2026).

| Run | Program | Graphics card | Frames | Median ms | 95th pct ms | Worst ms |
|---|---|---|---|---|---|---|
| 1 | GameShell | RX 480 | 2771 | 16.68 | 16.77 | 8524 |
| 1 | Chrome | GTX 1050 | 3069 | 16.68 | 16.81 | 7273 |
| 2 (after the SG fix) | GameShell | RX 480 | 2557 | 16.69 | 33.48 | 10209 |
| 2 | Chrome | RX 480 | 3500 | 16.68 | 16.79 | 67 |

- Both hold 60 fps at the median (16.7 ms a frame, capped by the screen refresh).
- perf.json shows the shell drew with ANGLE on Direct3D 11 on the RX 480, with no page errors.
- The shell froze for 8 to 10 seconds once in each run. Chrome froze once in run 1 and not in run 2. Not explained: it could be the shell or other load on the PC.
- Tests (result.md): steam-bridge-test, steam-game-features-test and studio-steam-names-test GREEN. steam-offline-bundle-test RED, and already red before that day: release v152 lacks two engine files, several engine files, 5 sounds and one model are left out of the offline bundle, and online-only calls get 404 offline.
- Installed WebView2 Evergreen runtime: 156.0.4314.58 (result.md).

## Steam overlay: not tested
- First check: the Steam client was not installed (result.md).
- Second try: Steam was installed but stopped during its first update with "Steam needs to be online to update", and no account ever logged in (overlay.md).
- So none of these ran: launching from Steam, Shift+Tab in a window or full screen, the `--disable-direct-composition` and `--in-process-gpu` tries, an achievement with test app 480, and opening the overlay to a web page. `SG.steam.unlockAchievement` answered false, as designed when Steam is not running (result.md).

## What it means
- Speed is not a reason to drop the shell: it matches Chrome at the median.
- The SG fix matters most: without it, no Steam build could save or unlock achievements.
- The wrapper choice still hangs on the overlay test. Our overlay window is the fix the research reports as working (see `../webview2-overlay/README.md`), but it is unproven on our shell.

## Open items
1. Log in to Steam on this PC, add GameShell.exe as a non-Steam game, and test Shift+Tab with `steamOverlayWindow` on and off, in a window and full screen (overlay.md steps).
2. Unlock one achievement with app 480 and open the overlay to a web page.
3. Find the cause of the 8 to 10 second freeze.
4. ~~Make steam-offline-bundle-test green.~~ Green in the nightly run of 6 Dec 2026.
5. Test Steam Input with a real controller and `browserExecutableFolder` with a real Fixed Version runtime.

## Update 6 Dec 2026: invites and backup saves (SmokinGames 1f8cf6e, engine v203)

- **Invite test with Steam mocked:** tools/steam-invite-lobby-test.js. The game server, the page code and the shell's bridge are real; only Steam is played by the test. It covers a friend already in the game, a friend whose game Steam starts, two lobbies at once, and a foreign or damaged invite. The invite carries `+sg_room <code>` (`tools/webview-win/SteamBridge.h:74`, `:98`).
- **Result:** 7 of 7 passed on 5 Dec where it was written. **5 checks failed in the nightly run of 6 Dec on 1f8cf6e.** The test program on that machine (`tests/out/bridge-stub.exe`, not kept in git) is from 27 Nov, before the bridge gained the part the test drives. That is the likely cause; it is not confirmed until the program is compiled again.
- **Backup saves:** the shell keeps the save before as `<name>.bak` (`SteamBridge.h:511-525`). Not compiled yet.
- **Open, being worked on:** the C++ compile. It should settle both points above.
- **Not tested:** the real invite window, an accept in a running game, Steam starting a closed game, two real Steam accounts.

## Sources
- F:/sg-temp/gameshell-test/result.md, perf.json, perf-run1.json, overlay.md (files dated 2026-11-04), read 2026-11-05.
- Our code, SmokinGames workspace: tools/webview-win/STEAM.md, main.cpp, sg-platform.js, SteamBridge.h, OverlayWindow.h (lines above), read 2026-11-05.
- Commits on branch fix/gameshell-overlay: 21154f7 (GPU settings and SG fix), ec05cfb (overlay window), 17550ad (Steam Input bridge), 5ffce5d (browserExecutableFolder). The branch is merged into the working branch revert/server-authority-arc (merge 75077eb). Read with git log, 2026-11-05.
