# Desktop wrapper for CrumbWorld on Steam

## Question
Which desktop "wrapper" should carry CrumbWorld (SmokinGames: JavaScript + three.js on WebGL2) to Steam for the Next Fest demo on 22 Feb 2027 (registration closes 10 Jan 2027, 11:59pm PST)? (Out of date, 13 Dec 2026: that fest was canceled; the next one is 14-21 June 2027, registration closes 25 April 2027; see `../store-assets-and-demo/README.md`.) A wrapper (also called a shell) is a program that packs a web page into a normal desktop app with its own window. Options: our own WebView2 shell, Electron, Tauri, NW.js, Neutralinojs, CEF used directly. The owner will not build on GPL or other copyleft code (licenses that force you to publish your own source).

## Short answer
Use our own WebView2 shell (GameShell.exe), which SmokinGames already has. Keep Electron (MIT) only as the fallback if the Steam overlay cannot be made to draw over the WebView2 window. That is not yet proven: the 4 Nov 2026 test could not run because Steam was never logged in on the test PC (see `../our-shell-tests/README.md`).

## Recommendation with reasons
**Our own shell, GameShell.exe.** Facts in this list come from the 4 Nov 2026 owner handoff; the shell code is not in this repo. File:line citations for the shell, and the test results, are in `../our-shell-tests/README.md`.
- Windows: GameShell.exe, written in C++ on WebView2 (Microsoft's Chromium-based web view that Windows apps can embed), SDK package Microsoft.Web.WebView2 1.0.2849.39. Built 21 Oct 2026. That SDK is old: the latest stable is 1.0.4370.26 (21 Nov 2026), so either say it is pinned on purpose or update it; it matters for WebView2Feedback #5406, a bug reported with SDK 1.0.3351.48 and later [checked 13 Dec 2026: https://nuget.org/packages/Microsoft.Web.WebView2].
- A Steamworks bridge (Steamworks SDK 1.63; the current SDK is 1.65, reported 24 Jul 2026, and whether we stay on 1.63 is not decided [checked 13 Dec 2026: https://gamingonlinux.com/2026/07/valves-steamworks-sdk-v1-65-brings-changes-for-steam-machine-steam-frame-and-steam-deck]) gives the page achievements, stats, Steam Cloud saves through `ISteamRemoteStorage` (the Cloud API, not Auto-Cloud), overlay calls and events, rich presence, the on-screen keyboard, language, and relaunch through Steam.
- Online mode loads the live game; offline mode serves a copy inside the build from the shell's own local file server.
- Saves and WebView2 data go in fixed folders under `%LOCALAPPDATA%`.
- Android has a WebView shell with a JavaScript bridge; Linux has a shell too.
- One page script gives every shell the same `SG.steam` and `SG.save` API, so game code does not care which shell it runs in.
- Added on branch fix/gameshell-overlay (4 Nov 2026): GPU browser settings passed to WebView2, a fix for a read-only `window.SG` that broke saves and achievements, its own see-through overlay window for Steam to draw in, a Steam Input bridge, and a `browserExecutableFolder` setting for a Fixed Version runtime (see `../our-shell-tests/README.md`).
- Speed, 4 Nov 2026: 60 fps at the median at 1280x800, the same as Chrome, with one unexplained 8-10 second freeze per run (see `../our-shell-tests/README.md`).

Why this beats Electron for us:
1. **It already exists** and covers every Steam feature the demo needs. Electron would be new work.
2. **Steamworks is bridged in C++**, so the Node.js libraries steamworks.js and steamworks-ffi-node are no longer needed. They become fallback-only, used only if we switch to Electron (see `../steamworks-from-js/README.md`).
3. **Smaller build**: WebView2 uses a runtime Windows already ships or can install, instead of bundling Chromium (size and runtime choice: see `../webview2-runtime/README.md`).
4. **One API across Windows, Android and Linux** through `SG.steam` / `SG.save`.

**The open risk: the Steam overlay.** The overlay (Shift+Tab Steam panel) must draw over the WebView2 window. This is not yet proven. The 4 Nov 2026 test did not run: Steam stopped during its first update and no account logged in (see `../our-shell-tests/README.md`). Ways to make it work are collected in `../webview2-overlay/README.md`. If none works by the go/no-go call (about Jan 7, now void with the February fest), switch to Electron with steamworks.js `electronEnableSteamOverlay()` ([steamworks.js README](https://github.com/ceifa/steamworks.js), read 2026-11-04). Under Proton on Steam Deck, WebView2 behavior is also still to check (see `../webview2-runtime/README.md`).

### Comparison
| Wrapper | License | Latest release seen | Engine | Notes |
|---|---|---|---|---|
| Our shell (GameShell.exe) | Our own code. WebView2 SDK: Microsoft license allowing redistribution in source and binary form with notice kept ([NuGet license, 1.0.2849.39](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2849.39/License), read 2026-11-05) | SDK 1.0.2849.39 (per 4 Nov 2026 owner handoff) | WebView2 (Chromium) | **Chosen.** 60 fps like Chrome in our test; overlay not yet proven. |
| Electron | MIT ([LICENSE](https://github.com/electron/electron/blob/main/LICENSE)) | 45.2.3, 2026-11-04 ([npm](https://registry.npmjs.org/electron)); now 45.7.0, 2026-12-09, with 46.0.0 in beta [checked 13 Dec 2026: https://registry.npmjs.org/electron] | Bundled Chromium | **Fallback** if the overlay fails. Large download (size **not confirmed**; commonly ~100 MB+). |
| NW.js | MIT ([LICENSE](https://github.com/nwjs/nw.js/blob/nw-master/LICENSE)); GitHub reports the core repo nwjs/nw.js as MIT [checked 13 Dec 2026: https://github.com/nwjs/nw.js] | 0.119.2, 2026-10-23; now 0.121.0, 2026-11-29 [checked 13 Dec 2026: https://registry.npmjs.org/nw] | Bundled Chromium | greenworks and steamworks.js support it. |
| Tauri | Apache-2.0 OR MIT ([LICENSE_MIT](https://github.com/tauri-apps/tauri/blob/dev/LICENSE_MIT), [LICENSE_APACHE-2.0](https://github.com/tauri-apps/tauri/blob/dev/LICENSE_APACHE-2.0)) | CLI 2.12.4, 2026-10-21; now 2.13.1 [checked 13 Dec 2026: https://registry.npmjs.org/@tauri-apps/cli] | System web view | WebGL varies by OS; its WebKitGTK on Linux is LGPL (weak copyleft) and its WebGL support is not documented. The [Tauri webview versions](https://v2.tauri.app/reference/webview-versions/) page does not state that license (it lists webkitgtk 2.36 for Ubuntu 22.04 and similar), so the LGPL point still needs WebKitGTK's own license as its source [checked 13 Dec 2026: https://v2.tauri.app/reference/webview-versions/]. |
| Neutralinojs | MIT ([LICENSE](https://github.com/neutralinojs/neutralinojs/blob/main/LICENSE)) | CLI 11.8.0, 2026-10-06 ([npm](https://registry.npmjs.org/@neutralinojs/neu)) | System web view | No Node.js, so no Steamworks JS library found. |
| CEF direct | BSD-3-Clause ([LICENSE.txt](https://github.com/chromiumembedded/cef/blob/master/LICENSE.txt), **not confirmed**: page not opened) | not checked | Bundled Chromium | A C++ shell like ours, but on a bundled Chromium; no reason to rebuild. |

License check: the Electron LICENSE file says MIT ([raw LICENSE](https://raw.githubusercontent.com/electron/electron/main/LICENSE), read 2026-11-05). The electron-builder LICENSE file says MIT ([raw LICENSE](https://raw.githubusercontent.com/electron-userland/electron-builder/master/LICENSE), read 2026-11-05). The WebView2 SDK license page names no standard license; it permits "Redistribution and use in source and binary forms, with or without modification", keeps the notice and disclaimer, and bars using Microsoft's name to promote derived products ([NuGet license page](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2849.39/License), read 2026-11-05). This covers the SDK package only; the license for shipping the WebView2 runtime itself is in `../webview2-runtime/README.md`. The other LICENSE links in the table were not reopened; those licenses come from the npm registry entries, read 2026-11-04.

## Steps
1. Build GameShell.exe in offline mode with the demo's game copy inside (see `../store-assets-and-demo/README.md`).
2. Finish the overlay test: Shift+Tab, F12 screenshot, and an overlay web page call over the WebView2 window, on Windows 10/11 and Steam Deck. Record the WebView2 runtime version that works.
3. Smoke test the bridge: unlock one achievement, write and read one cloud save, open the on-screen keyboard.
4. Upload with SteamPipe (Valve's upload tool) to a private branch; test on a real Deck.
5. **Only if step 2 fails:** build the Electron fallback: pin Electron 45.2.3 (note 13 Dec 2026: pin the latest 45.x patch at build time instead, 45.7.0 on 9 Dec 2026, since older patches lack security fixes), add steamworks.js (fallback library steamworks-ffi-node), set the GPU switches (`../steam-overlay-webgl/README.md`, step 2), and expose the same `SG.steam` / `SG.save` API so the game code does not change.

## Costs
- Money: WebView2 SDK and Electron are free. Steam's app fee is separate.
- Time: the shell exists; remaining work is the overlay test and demo build (estimate not sourced). The Electron fallback would add about 1–3 days (estimate, not sourced).

## Risks
- Overlay may not draw over WebView2 (**not proven**; being tested).
- WebView2 under Proton is not reliable (black/white window, first-frame-only bug #5720) (see `../webview2-runtime/README.md`).
- If we fall back to Electron, its own overlay bugs apply (`../steam-overlay-webgl/README.md`).

## Sources
- `../our-shell-tests/README.md`: our shell's code and the 4 Nov 2026 test results on this PC.
- Owner handoff, 4 Nov 2026: facts about GameShell.exe, Android and Linux shells, `SG.steam` / `SG.save` (code not in this repo).
- NuGet, Microsoft.Web.WebView2 1.0.2849.39 license, https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2849.39/License, read 2026-11-05.
- npm registry entries for electron, nw, @tauri-apps/cli, @neutralinojs/neu (license, latest version, date), read 2026-11-04.
- Electron and electron-builder LICENSE files (links above), read 2026-11-05.
- Tauri, "Webview Versions", https://v2.tauri.app/reference/webview-versions/, read 2026-11-04.
- steamworks.js README, https://github.com/ceifa/steamworks.js, read 2026-11-04.
