# Web-tech games on Steam: which wrapper they used

> Update 5 Nov 2026: the plan is now our own WebView2 shell, with Electron only as the fallback (see `../wrapper-choice/README.md`). Electron advice below applies to that fallback.

## Question
CrumbWorld is built in SmokinGames (JavaScript + three.js). It will ship on Steam, with a demo for Next Fest in February 2027 (that fest was canceled; the next is 14-21 June 2027, registration closes 25 April 2027 [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/]; see `../store-assets-and-demo/README.md`). Which desktop "wrapper" did shipped web-tech Steam games use, and what did their teams learn? A wrapper is a program that bundles a browser engine with your game so it runs as a normal desktop app. The owner will not build on GPL or other copyleft code. Copyleft means licenses that make you share your own source code if you ship theirs.

## Short answer
If we fall back from our WebView2 shell, use Electron (MIT): it is the best-checked wrapper among shipped web games (Bitburner, early Vampire Survivors). Watch memory and audio, and test on weak PCs and Linux early.

Every wrapper and engine checked here uses a permissive license, not copyleft. Bitburner's own *game code* is not fine to reuse, because the Commons Clause forbids selling it. That does not matter for CrumbWorld, which reuses none of it.

## Table

| Game | Engine / library | Wrapper | Steam link | Source for wrapper | Lessons |
|---|---|---|---|---|---|
| Bitburner | Custom JS/React (not confirmed further) | Electron, with `@catloversg/steamworks.js` 0.0.3 for Steam features | [store page](https://store.steampowered.com/app/1812820/Bitburner/) (read 2026-11-04) | [electron/package.json](https://raw.githubusercontent.com/bitburner-official/bitburner-src/dev/electron/package.json) (read 2026-11-04) | It shows the plumbing works. Steam achievements etc. come through a Node add-on (steamworks.js). |
| Vampire Survivors (before v1.6) | Phaser | Electron | Not opened (not confirmed) | [GamingOnLinux, 2022](https://www.gamingonlinux.com/2022/09/vampire-survivors-10-coming-october-20th-seems-a-linux-port-is-still-planned) (read 2026-11-04); Phaser engine: [Phaser news](https://phaser.io/news/2024/02/vampire-survivors-space-54) (read 2026-11-04) | "Some people are unable to run it due to various issues with Electron." The team moved to Unity for performance and to reach more platforms. |
| CrossCode | Custom JS engine (not confirmed) | NW.js | Not opened (not confirmed) | [Radical Fish devlog](https://radicalfishgames.itch.io/crosscode/devlog/52057/crosscode-is-out-versions-updated-on-itch-as-well) (read 2026-11-04) | Crashes when the audio rate was over 100kHz. They called Web Audio "extremely wasteful with memory." Fixes: a 64-bit Windows build and leaner music loading. |
| A Dark Room | Plain JS | Not confirmed | [app 2460660](https://store.steampowered.com/app/2460660) (link from repo README, store page not opened) | [repo](https://github.com/doublespeakgames/adarkroom) (read 2026-11-04): no wrapper named | None found. |
| Cookie Clicker | Plain JS (not confirmed) | Not confirmed (often said to be Electron; I could not check it) | [store page](https://store.steampowered.com/app/1454400/Cookie_Clicker/) (read 2026-11-04) | None opened | The store page names no tech. |
| Construct / GDevelop exports | Construct (closed, paid); GDevelop (MIT) | Not confirmed (Construct page returned 403) | n/a | n/a | n/a |

Babylon.js and PixiJS games: no shipped Steam example checked (not confirmed).

## Licenses (each LICENSE file read 2026-11-04)
- three.js: MIT. [LICENSE](https://github.com/mrdoob/three.js/blob/dev/LICENSE)
- Phaser: MIT. [LICENSE.md](https://github.com/phaserjs/phaser/blob/master/LICENSE.md)
- GDevelop (engine and editor): MIT; the name and logo are reserved. [LICENSE.md](https://github.com/4ian/GDevelop/blob/master/LICENSE.md)
- Electron: MIT. [LICENSE](https://github.com/electron/electron/blob/main/LICENSE)
- NW.js: MIT-style. [LICENSE](https://github.com/nwjs/nw.js/blob/nw18/LICENSE)
- Tauri: MIT or Apache-2.0; the logo is CC-BY-NC-ND. [repo](https://github.com/tauri-apps/tauri)
- A Dark Room: MPL-2.0. This is weak, file-level copyleft. Do not copy its code. [repo](https://github.com/doublespeakgames/adarkroom)
- Bitburner: Apache-2.0 + Commons Clause, so no selling it. [license.txt](https://raw.githubusercontent.com/bitburner-official/bitburner-src/dev/license.txt)
- Construct, Babylon.js, PixiJS, Capacitor: not opened (not confirmed).

## Recommendation
For the fallback, Electron, for four reasons:
1. It is MIT licensed.
2. It bundles Chromium, so every player's PC runs the same browser engine. Chromium is the open-source core of Chrome.
3. A shipped Steam game (Bitburner) shows working Steam integration with steamworks.js.
4. NW.js also works, as CrossCode shows. But it has fewer current examples here.

Tauri uses the system's own web view, the browser part of the operating system. That web view differs per OS, which is a risk for WebGL (the browser's 3D graphics) and audio. No shipped Tauri Steam game was confirmed here.

## Steps
1. Wrap the build in Electron. Load the game from local files.
2. Add steamworks.js for achievements and overlay. Test the Steam overlay early.
3. Build 64-bit Windows, Linux, and macOS versions.
4. Profile memory, and stream or unload music. This follows the CrossCode lesson.
5. Test on low-end PCs and on Linux/Steam Deck before the Next Fest demo.

## Costs
- Electron and steamworks.js: free.
- Steam Direct fee: $100 per app (not checked here; see Steamworks docs).
- Install size: about 100+ MB for bundled Chromium (not confirmed here).

## Risks
- Memory use and audio bugs (CrossCode).
- Launch failures on some PCs (Vampire Survivors).
- steamworks.js is a small community package (Bitburner pins 0.0.3).
- Several rows above are "not confirmed".

## Sources
All links above were opened on 2026-11-04 unless marked "not opened". No search snippets are cited.
