# Shipping a browser-engine game on Steam (read 4 Nov 2026; updated 5 Nov 2026)

Each folder has a README with the question, short answer, recommendation, steps, costs, risks and sources.

| Topic | One-line answer |
|---|---|
| [wrapper-choice](wrapper-choice/README.md) | Use our own WebView2 shell (GameShell.exe, per 4 Nov 2026 owner handoff; code not in this repo); Electron (MIT) only as the fallback if the Steam overlay cannot draw over WebView2 (still unproven: Steam was never logged in on the test PC; see our-shell-tests). |
| [our-shell-tests](our-shell-tests/README.md) | Tested 4 Nov 2026: GameShell.exe holds 60 fps like Chrome at 1280x800 but froze 8-10 s once per run; a read-only `window.SG` broke saves and achievements (fixed); it now has GPU browser settings, its own overlay window, a Steam Input bridge and `browserExecutableFolder`. Overlay not tested. |
| [steamworks-from-js](steamworks-from-js/README.md) | Fallback only: our shell bridges Steamworks in C++. If we fall back to Electron, use steamworks.js (MIT), with steamworks-ffi-node (MIT) as backup. |
| [steam-overlay-webgl](steam-overlay-webgl/README.md) | Electron-fallback notes. Call steamworks.js `electronEnableSteamOverlay()`, keep drawing every frame, and test the overlay early on Windows and Steam Deck; white overlay, `<video>` blocking and native-Linux failures have no confirmed fix. |
| [steam-deck-verified](steam-deck-verified/README.md) | Full controller play with matching glyphs, an on-screen keyboard for text entry, text at least 9 px at 1280x800, no launcher, no blocking Proton bugs. Deck build: the native Linux shell, or the Electron fallback under Proton, after a test on a Deck (WebView2 is not reliable under Proton; see webview2-runtime). |
| [offline-and-saves](offline-and-saves/README.md) | Make single-player work with no internet: save local files in fixed `%LOCALAPPDATA%` folders, sync them with the Steam Cloud API (`ISteamRemoteStorage`), and sync to our server only when online. |
| [store-assets-and-demo](store-assets-and-demo/README.md) | (February 2027 dates void, see market-2026-12) Store page submitted about Dec 29, demo build about Jan 7 (go/no-go call then), register with the page public by Jan 10, 2027 11:59pm PST; $100 fee plus a 21-day wait; public store page plus a separate demo app with all capsules, 5+ 1920x1080 screenshots, trailer and content survey, submitted by Jan 18 (press preview) or Feb 1 at the latest. |
| [webview2-overlay](webview2-overlay/README.md) | No browser flag gets Steam to hook WebView2 (it draws in a separate process); the only working report is a transparent click-through overlay window with its own swap chain over the game, unconfirmed on WebView2 1.0.2849.39. Visual hosting is untested. |
| [webview2-runtime](webview2-runtime/README.md) | Use Evergreen on Windows (about 2 MB bootstrapper, with a fallback installer; Fixed Version adds 250+ MB). Do not count on WebView2 under Proton with either runtime: reports show black/white windows and a first-frame-only bug with no fix (WebView2Feedback #5720, #5756). |
| [steam-input-webview2](steam-input-webview2/README.md) | Read the controller natively with the Steam Input API in C++ and pass it to the page; the Gamepad API in WebView2 breaks with AllowHostInputProcessing (needed for the overlay in some setups) and in visual hosting (#5406, #4968). |
| [deck-linux-tests](deck-linux-tests/README.md) | In a container with software graphics (4 Nov 2026, 2 runs), only our WebKitGTK Linux shell drew the level (12/12 models); the Windows shell under Wine and GE-Proton never drew; Electron had no fair run; all 22 sound files decode. Not yet run on a Deck or a GPU. |
| [examples](examples/README.md) | For the Electron fallback: Electron is the best-proven wrapper among shipped web games on Steam (Bitburner, early Vampire Survivors); plan for memory and audio problems and test weak PCs and Linux early. |
| [steam-keys](steam-keys/README.md) | Read 5 Nov 2026: only Default Release keys may be sold off Steam, never a better deal than Steam for long; up to 5,000 keys per game at launch, then judged against Steam sales; free giveaways under 100; Valve may refuse a "sole business" key seller; Valve's share is in the private Distribution Agreement. |

## Final recommendation

**Our own WebView2 shell, GameShell.exe** (C++, WebView2 SDK 1.0.2849.39, Steamworks SDK 1.63 bridge with `ISteamRemoteStorage` cloud saves, offline mode from its own local file server, Android and Linux shells, one shared `SG.steam` / `SG.save` page API). These facts are per the 4 Nov 2026 owner handoff and our code (see our-shell-tests for file:line); the code is not in this repo. The shell now also has its own see-through overlay window for Steam to draw in (config `steamOverlayWindow`, on by default), a Steam Input bridge through `ISteamInput`, and GPU browser settings. First task: prove the Steam overlay draws over the window. Not done yet: Steam was never logged in on the test PC (see our-shell-tests).

**Fallback, only if the overlay cannot be made to work:** Electron 45.2.3 (MIT) + steamworks.js (MIT), with steamworks-ffi-node (MIT) as the backup library. Since the shell bridges Steamworks in C++, these Node.js libraries are fallback-only.

Steam lobbies are optional; our own multiplayer server stays the game host.

Licenses (LICENSE files read 2026-11-05): Electron, steamworks.js, steamworks-ffi-node, electron-builder and Koffi 3.x are all MIT. Old Koffi releases were AGPL-3.0 or LGPL-3.0, so never pin Koffi below 2.3.9 (stay on 3.x). The WebView2 SDK package license permits redistribution in source and binary form with the notice kept ([NuGet license page](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2849.39/License), read 2026-11-05). Links in steamworks-from-js and wrapper-choice.

## Older Steam notes in this repo

This `steam/` folder (4-5 Nov 2026) is current. Where the older notes disagree, follow this folder.
- [publishing/steam/](../publishing/steam/README.md) (2 Nov 2026): [01 setup and review](../publishing/steam/01-steamworks-setup-and-review.md), [02 wrappers and overlay](../publishing/steam/02-wrappers-and-overlay.md), [03 achievements and cloud](../publishing/steam/03-achievements-and-cloud.md), [04 store page and Next Fest](../publishing/steam/04-store-page-and-next-fest.md), [05 engine today](../publishing/steam/05-engine-today.md), [06 build plan](../publishing/steam/06-build-plan.md), [sources](../publishing/steam/sources.md).
- [technology/input/native-shells-and-steam.md](../technology/input/native-shells-and-steam.md): controller input in desktop shells.

Disagreements seen:
- Wait after fee: older notes say 30 days [recall] (publishing/steam/01-steamworks-setup-and-review.md:29); current notes say 21 days from Valve's onboarding page.
- Linux shell: the older notes say our Linux shell uses WebKitGTK (publishing/steam/02-wrappers-and-overlay.md:28), so a native Linux Deck build carries the WebKitGTK risks (LGPL license, undocumented WebGL) noted in wrapper-choice.
- Dates: the older notes say finish and submit the store page by about Dec 15 and pay the fee by Dec 1 (publishing/steam/01-steamworks-setup-and-review.md:30, publishing/steam/04-store-page-and-next-fest.md:30-33). This folder says store page about Dec 29, demo build and go/no-go about Jan 7.
- Wrapper: the older build plan builds both our WebView2 shell and Electron, with the web view as default if a top-window overlay add-on works (publishing/steam/06-build-plan.md:23-24). This folder now also picks the WebView2 shell with Electron as fallback, so the two match.
- Licenses: the older notes list electron-builder, Electron, NW.js and Greenworks as MIT from memory (publishing/steam/02-wrappers-and-overlay.md:49). Electron and electron-builder are now confirmed MIT from their LICENSE files; Koffi is new here.
- Issue #75 is in both (publishing/steam/02-wrappers-and-overlay.md:20); this folder adds #50, #95 and #160.

## Steam Deck plan: conflict found 5 Nov 2026

The earlier Deck plan was "the Windows build under Proton". The webview2-runtime research shows WebView2 is not reliable under Proton (see that README). With our own shell, the Deck build should instead be the native Linux shell (per the 4 Nov 2026 owner handoff, a Linux shell exists; not checked here), or the Electron fallback under Proton. This needs a test on a Deck before the about Jan 7 go/no-go call.

Update 5 Nov 2026: container tests support the native Linux shell. It drew the level; the Windows shell under Wine and GE-Proton did not. Electron is still untested. No GPU, no Deck. The WebKitGTK LGPL license question is open. See [deck-linux-tests](deck-linux-tests/README.md).
