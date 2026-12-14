# Calling Steamworks from JavaScript

> Update 5 Nov 2026: the plan is now our own WebView2 shell, with Electron only as the fallback (see `../wrapper-choice/README.md`). Electron advice below applies to that fallback.

## Question
Which library lets CrumbWorld's JavaScript use Steamworks (Valve's kit for achievements, stats, cloud saves, rich presence, the overlay and lobbies), and which wrapper does each one work with? Copyleft (GPL-style) code is not allowed.

## Short answer
Fallback only (our shell bridges Steamworks in C++): if we use Electron, use steamworks.js (MIT); keep steamworks-ffi-node (MIT) as the backup if you need features it lacks or it stays unmaintained.

## Recommendation with reasons
**steamworks.js (license: MIT, [LICENSE](https://github.com/ceifa/steamworks.js/blob/main/LICENSE)).**
1. It covers every feature asked for. Its type file lists achievements, stats (`getInt`/`setInt`/`store`), cloud files (`readFile`/`writeFile`), `setRichPresence`, overlay dialogs, and lobbies (`createLobby`, `joinLobby`, lobby data) ([client.d.ts](https://raw.githubusercontent.com/ceifa/steamworks.js/main/client.d.ts), read 2026-11-04).
2. It names Electron and NW.js, and has a documented Electron overlay call, `electronEnableSteamOverlay()` ([README](https://github.com/ceifa/steamworks.js), read 2026-11-04).
3. It ships prebuilt binaries (built by Rust), so you don't compile C++.

Its weakness is age: last npm release 0.4.0 on 2024-08-06 ([npm](https://registry.npmjs.org/steamworks.js), read 2026-11-04), last commit on main 2025-09-07 ([commits](https://github.com/ceifa/steamworks.js/commits/main), read 2026-11-04). Its stats API only shows integer stats (no float stats seen).

### Comparison
| Library | License | Last release | Last commit | Works with | Notes |
|---|---|---|---|---|---|
| steamworks.js | MIT ([LICENSE](https://github.com/ceifa/steamworks.js/blob/main/LICENSE)) | 0.4.0, 2024-08-06 ([npm](https://registry.npmjs.org/steamworks.js)) | 2025-09-07 | Node.js, Electron, NW.js | All six features; overlay helper for Electron. |
| steamworks-ffi-node | MIT ([LICENSE](https://github.com/ArtyProf/steamworks-ffi-node/blob/main/LICENSE)) | 0.11.3, 2026-09-24 ([npm](https://registry.npmjs.org/steamworks-ffi-node)); now 0.12.0, 2026-12-02, still MIT, depends on koffi ^3.1.6 [checked 13 Dec 2026: https://registry.npmjs.org/steamworks-ffi-node] | not confirmed | Node.js 18+, Electron (main process) | Uses Koffi FFI (a way for JS to call a C library directly). Much wider API: 20 achievement, 14 stats, cloud, 6 rich-presence, 7 overlay, 30+ lobby functions. Needs ASAR unpacking (ASAR is Electron's app archive). Its own drawn "native overlay" is experimental ([README](https://github.com/ArtyProf/steamworks-ffi-node), read 2026-11-04). Version below 1.0. |
| greenworks | MIT ([LICENSE](https://github.com/greenheartgames/greenworks/blob/master/LICENSE)) | npm 0.1.0, 2016-11-09 ([npm](https://registry.npmjs.org/greenworks)); builds come from GitHub | not confirmed | NW.js, Electron, Node.js | "best-effort" upkeep; lists Steam SDK v1.62 ([README](https://github.com/greenheartgames/greenworks), read 2026-11-04). You compile it per Electron version. |
| steamworks-ts | MIT ([npm](https://registry.npmjs.org/steamworks-ts)) | 0.0.32, 2025-04-29 | not confirmed | not confirmed | Early version; not reviewed. |

Tauri: none of these run in Tauri's web view; you would call Steamworks from Rust instead (not reviewed here). The Steamworks SDK itself is under Valve's own SDK license, not an open-source one (**not confirmed**: terms page not opened).

License check (read 2026-11-05): steamworks.js LICENSE is MIT ([raw](https://raw.githubusercontent.com/ceifa/steamworks.js/main/LICENSE)). steamworks-ffi-node LICENSE is MIT ([raw](https://raw.githubusercontent.com/ArtyProf/steamworks-ffi-node/main/LICENSE)). greenworks and steamworks-ts LICENSE files were not reopened; those come from README or npm, read 2026-11-04.

**Koffi** (the FFI library steamworks-ffi-node depends on, `^3.1.5`; `^3.1.6` from 0.12.0): MIT. The main copy of Koffi's license history is [license-audit-method](../../licenses/license-audit-method/README.md); latest Koffi is now 3.5.0 (2026-12-09), still MIT [checked 13 Dec 2026: https://registry.npmjs.org/koffi]. Its LICENSE file says MIT ([raw](https://raw.githubusercontent.com/Koromix/koffi/master/LICENSE.txt), read 2026-11-05), and npm's latest version (3.3.6) says MIT ([npm](https://registry.npmjs.org/koffi/latest), read 2026-11-05). Old releases were not MIT. The [npm registry entry](https://registry.npmjs.org/koffi) (read 2026-11-05) lists AGPL-3.0 from 0.9.0, LGPL-3.0 from 2.2.5, and MIT from 2.3.9 on. The review said npm's top-level license field still shows AGPL-3.0; that was not confirmed: on 2026-11-05 the top-level field read MIT (latest 3.3.6, published 2026-10-31). Rule: keep Koffi on 3.x (as `^3.1.5` does) and never pin a release below 2.3.9.

**Not yet tested on current Electron.** steamworks.js has not been shown to work on Electron 45.2.3 (note 13 Dec 2026: the latest 45.x patch is 45.7.0, so pin the latest 45.x patch at build time [checked 13 Dec 2026: https://registry.npmjs.org/electron]). Its newest overlay reports are about Electron 25-26 (see `../steam-overlay-webgl/README.md`). So the first build task is a smoke test on the pinned Electron version: start, unlock one achievement, open the overlay. If it fails, use steamworks-ffi-node.

### Open steamworks.js issues to know (each page opened 2026-11-05)
- [#160 "Overlay not working"](https://github.com/ceifa/steamworks.js/issues/160): open since Aug 26, 2024. No overlay on macOS or Steam Deck with Electron 30.1.1. No fix.
- [#50](https://github.com/ceifa/steamworks.js/issues/50): no overlay on Mac. Open since Nov 1, 2022; last activity Mar 2, 2026. No fix.
- [#95](https://github.com/ceifa/steamworks.js/issues/95): alt-tab leaves blank "ghost" windows on Windows 11. Open; last activity Oct 27, 2026 (now Nov 26, 2026 [checked 13 Dec 2026: https://github.com/ceifa/steamworks.js/issues/95]). Reporters blame the `disable-direct-composition` switch. No fix.
- [#75](https://github.com/ceifa/steamworks.js/issues/75): binaries not found on Windows with electron-forge (a packaging tool). Open; last activity Mar 17, 2026. Users fixed it by unpacking `.node` and `.dll` files from the ASAR archive or copying `steam_api64.dll`. We plan electron-builder, but the same ASAR rule applies.

## Steps
1. `npm install steamworks.js` in the Electron app.
2. In the main process call `init(appId)`; during testing put `steam_appid.txt` next to the app.
3. Set `contextIsolation: false` and `nodeIntegration: true`, or (safer) expose a few calls through a preload script; call `electronEnableSteamOverlay()` ([README](https://github.com/ceifa/steamworks.js)).
4. Copy the files from `sdk/redistributable_bin/<platform>` into the build root (README).
5. Add a small `steam` module in SmokinGames that does nothing in the browser, so the web build still runs.
6. Test achievements, cloud save and the overlay with the Steam client running.

## Costs
- Free (MIT). Time: about 1–2 days for the six features (estimate, not sourced).

## Risks
- steamworks.js has had no npm release since 2024-08-06; a new Electron or Steam SDK may break it. Fallback: steamworks-ffi-node.
- `nodeIntegration: true` gives page code full computer access; only load your own local files.
- Lobbies are optional. Our own multiplayer server stays the game host; Steam lobbies would only help with invites.
- Float stats and leaderboards are not shown in steamworks.js types (check before relying on them). Steam Input is there: the current client.d.ts has an `input` namespace with action sets, digital and analog actions and controller type (this line said otherwise until 13 Dec 2026) [checked 13 Dec 2026: https://raw.githubusercontent.com/ceifa/steamworks.js/main/client.d.ts].

## Sources
- steamworks.js README, https://github.com/ceifa/steamworks.js, read 2026-11-04.
- steamworks.js client.d.ts, https://raw.githubusercontent.com/ceifa/steamworks.js/main/client.d.ts, read 2026-11-04.
- steamworks.js commits, https://github.com/ceifa/steamworks.js/commits/main, read 2026-11-04.
- steamworks-ffi-node README, https://github.com/ArtyProf/steamworks-ffi-node, read 2026-11-04.
- greenworks README, https://github.com/greenheartgames/greenworks, read 2026-11-04.
- LICENSE files for steamworks.js, steamworks-ffi-node and Koffi, and the npm entries for Koffi (links above), read 2026-11-05.
- steamworks.js issues #160, #50, #95, #75 (links above), read 2026-11-05.
- npm registry entries for steamworks.js, steamworks-ffi-node, greenworks, steamworks-ts, read 2026-11-04.
