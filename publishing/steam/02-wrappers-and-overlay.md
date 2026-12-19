# 2. Wrappers and the Steam overlay

A three.js game is HTML, JavaScript and asset files. Steam launches a native program. Every route puts a browser engine inside a desktop program (the "wrapper" or "shell") and adds a bridge between the page's JavaScript and Valve's Steamworks library (`steam_api64.dll` on Windows, `libsteam_api.so` on Linux, `libsteam_api.dylib` on Mac).

## Compared
> For wrapper licenses, the table in [wrapper-choice](../../steam/wrapper-choice/README.md) is the one kept up to date; the [recall] licenses below were later confirmed there (NW.js MIT, Tauri Apache-2.0 OR MIT).


| Wrapper | Browser engine | Steam bridge | License | Notes |
|---|---|---|---|---|
| Electron | Chromium shipped inside | steamworks.js (Node add-on) | MIT (steamworks.js LICENSE read 2 Nov) | Overlay works with `in-process-gpu` (reported); same browser family our engine is tested in |
| NW.js | Chromium shipped inside | Greenworks or steamworks.js | MIT [recall] | Overlay reports mixed; Greenworks pinned to certain NW.js versions |
| Tauri 2 | System web view: WebView2 (Windows), WebKitGTK (Linux), WKWebView (Mac) | steamworks-rs in Rust | steamworks-rs: MIT or Apache-2.0, except its bundled Steam SDK files [read 2 Nov, README of github.com/Noxime/steamworks-rs]; Tauri itself MIT or Apache-2.0 [recall] | Small download, no Node; overlay broken on Windows without an add-on (see below); slow WebGL on Linux |
| Construct 3 export | WebView2 (Windows), CEF (Linux) | Scirra's own plugin | Commercial | Closest model for Studio settings |
| Our shell (`tools/webview-win`) | WebView2 | Our `SteamBridge.h` (C++) | Ours; cJSON MIT | Exists today; same overlay wall as Construct and Tauri (superseded: since 4 Nov 2026 the shell has its own see-through overlay window for Steam to draw in, still untested; see steam/our-shell-tests/README.md) |

### steamworks.js [read 2 Nov] https://github.com/ceifa/steamworks.js (MIT License, Copyright (c) 2022 Gabriel Francisco Dos Santos, from its LICENSE file)
- Achievement unlock: `client.achievement.activate('ID')`.
- Overlay: call `electronEnableSteamOverlay()` at the end of main.js.
- The README example uses `nodeIntegration: true` and `contextIsolation: false`. That lets any loaded page run Node, so it is only safe when the game loads its own packaged files. The safer pattern is a preload bridge with `contextIsolation: true` [inference].
- Copy the `sdk/redistributable_bin/<platform>` files next to the exe by hand.
- electron-forge packaging has a known trap (issue #75). 52 open issues when fetched.
- Cloud, stats and input calls are listed in `client.d.ts`, not the README. It has an `input` namespace but no button-picture, rumble or per-frame call [ours] `docs/design/2026-10-30-controller-bridge.md:136-140`.

### Greenworks
- Older Node bridge, now in best-effort upkeep, so guides start new projects on steamworks.js. [read 2 Nov; vendor blog promoting its own product] https://www.summerengine.com/make-great-games/threejs-game-on-steam

### Tauri on Linux and Steam Deck
- WebKitGTK can draw WebGL through a slow path without reporting an error, and Tauri's docs advise a non-WebGL fallback and a player setting to switch renderers; WebKitGTK also hides the real graphics card name (it reports "Apple GPU"), so a game cannot detect the slow path. [read 2 Nov] https://v2.tauri.app/develop/debug/linux-graphics/ That rules Tauri out for a 3D game on Linux. Our controller report reached the same verdict [ours] `docs/design/2026-10-30-controller-bridge.md:125-131`.
- Our own Linux shell also uses WebKitGTK [ours] `docs/ARCHITECTURE.md:340-350`, so it carries the same risk. Steam Deck can instead run the Windows build through Proton (Valve's layer that runs Windows games on Linux); whether WebView2 runs under Proton is unproven [ours] `docs/games/foxcraft2/steam/steam-deck.md`. (Superseded: see steam/webview2-runtime; WebView2 under Proton is not reliable.)

## The overlay problem, in plain words
- The Steam overlay (friends list, achievement pop-ups, Shift+Tab menu) works by hooking the drawing calls of the game's main process.
- Chromium and WebView2 draw in a separate GPU process, so by default Steam never sees the frames and the overlay does not appear.
- Construct's team (blog of 14 Aug 2023) concluded the overlay cannot be made to work reliably over WebView2; their theory is that Steam only draws over the main process. They tried a transparent Direct3D surface on top and report it could not be made to work; their plugin now shows the overlay only over an opaque background. [search only; both construct.net pages returned HTTP 403 on 2 Nov] https://construct.net/en/blogs/ashleys-blog-2/trying-show-steam-overlay-1861 and https://construct.net/en/make-games/addons/1105/steamworks-webview2/documentation. Corrected 2 Nov: the earlier "washed out because of unpremultiplied alpha" detail is in no copy we could read; treat it as unconfirmed. (Superseded: steam/webview2-overlay/README.md cites that detail from a post in WebView2Feedback discussion #4019; follow that page.)
- Tauri on Windows hits the same wall. [read 2 Nov] https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019 (still unanswered; Construct's lead says `--in-process-gpu` did not help with WebView2). Tauri issue #6196 was closed as not planned on 7 Feb 2023 ("needs to be fixed by WebView2 or by Steam") [read 2 Nov] https://github.com/tauri-apps/tauri/issues/6196
- New on 2 Nov: a community add-on, https://github.com/PSG-Team/tauri-steam-overlay-surface (MIT License, Copyright (c) 2026 The Private Sector Group, LLC, from its LICENSE file) [read 2 Nov], lays a transparent click-through window with its own empty drawing surface over the WebView2 window, so Steam has frames to draw into. Its README reports it working on a real Steam-launched build on 24 Jul 2026 (Windows only; version 0.1, 13 stars; needs a key listener to pass Shift+Tab; one click needed after alt-tab). It is Rust for Tauri, but the idea is small enough to re-create in our C++ shell. Experimental: measure it on the owner's PC before relying on it. So the WebView2 overlay may not be a dead end.
- NW.js reports are mixed: one developer said the overlay did not work and moved to Electron; another said NW.js 0.33.3 with Greenworks worked. [first pass only; HTTP 403 on 2 Nov] https://construct.net/en/users/32974/headbang-games/forum-posts/page-17
- The Electron fix: the Chromium switch `--in-process-gpu` moves drawing into the main process: `app.commandLine.appendSwitch('in-process-gpu')` before the app is ready. [read 2 Nov; test repo, Windows 8 or later] https://www.github.com/Spacetech/electronsteamoverlaytest. That repo has no LICENSE file, so its code is all rights reserved: read it, never copy it.
- Costs and traps [search]: described as a hack with a possible frame-rate cost that nobody has measured publicly; one user reports `--force-device-scale-factor=1` together with `in-process-gpu` broke things; the overlay can look frozen if the canvas is not redrawn every frame.

Is the overlay required? [inference] Not for review, unless a ticked feature depends on it. Achievements still unlock without the overlay; the player just does not see Steam's pop-up. So the WebView2 shell is shippable, but players lose the Shift+Tab menu, a common complaint in player reviews.

## Running well inside a wrapper [inference unless marked]
- Steam Deck screen is 1280x800. Set the render size from the window size and the existing graphics presets, not from devicePixelRatio alone.
- Electron slows timers in background windows: set `backgroundThrottling: false`.
- Keep vsync on in release builds (no `--disable-gpu-vsync`): it causes tearing and battery drain on the Deck.
- Serve files through a custom protocol (`protocol.handle`) rather than `file://`, so fetch, ES modules and the KTX2 and Draco workers behave as on the web. Our shell already does the same with a local file server on 127.0.0.1 [ours] `tools/webview-win/STEAM.md`.

## Licenses for the shipped path
- Electron, steamworks.js, Greenworks, NW.js, electron-builder: MIT (steamworks.js read 2 Nov, the rest [recall]). Chromium: BSD-style [recall].
- Electron's bundled FFmpeg is LGPL-2.1-or-later, built as a separate shared library (`ffmpeg.dll`) so it can be shipped unchanged [search 2 Nov: Electron build file and Eclipse license reviews]. By default it is built with patented codecs such as H.264 turned on; Electron also publishes an FFmpeg build without them.
- Legal check: whether shipping H.264 inside Electron's FFmpeg (and encoding H.264 for the trailer, file 06 step 10) needs a patent license. Until checked, the plan ships Electron's FFmpeg build without the patented codecs (our games play no H.264 video).
- The Steamworks SDK is Valve's own license: not open source, but the redistributable library may be shipped with the game. Every Steam game ships it, so it does not break "own the code". Never commit the SDK [ours] `tools/webview-win/STEAM.md`.
- No GPL code is needed anywhere on this path.
