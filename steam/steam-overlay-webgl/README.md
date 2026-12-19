# Steam overlay and Steam Input over a Chromium/WebGL window

> Update 5 Nov 2026: the plan is now our own WebView2 shell, with Electron only as the fallback (see `../wrapper-choice/README.md`). Electron advice below applies to that fallback.

## Question

What goes wrong when you show the Steam overlay and use Steam Input over a Chromium window that draws with WebGL (Electron, NW.js, Tauri)? Which fixes work?

Terms used once here:
- **Steam overlay**: the Steam panel that opens over a game with Shift+Tab (friends, browser, store, screenshots).
- **Steam Input**: Steam's controller layer. It lets players remap any controller.
- **Electron**: a tool that packs a web page and the Chromium browser into a desktop app.
- **Dirty rects**: redrawing only the parts of the screen that changed.

## Short answer

For the Electron fallback only, use steamworks.js `electronEnableSteamOverlay()`, keep drawing every frame, and test the overlay early on Windows and on Steam Deck, because it can break (white overlay, no overlay with `<video>`, no overlay on native Linux) and no fix is confirmed for those cases.

## Recommendation

1. **Electron + steamworks.js** (both MIT). steamworks.js has a ready overlay helper. Reasons:
   - Valve says the overlay needs a game that "consistently render[s] frames". Browsers use dirty rects, so the overlay does not work in them directly ([Valve overlay doc](https://partner.steamgames.com/doc/features/overlay), read 2026-11-04).
   - `electronEnableSteamOverlay()` adds the Chromium switches `in-process-gpu` and `disable-direct-composition` and forces a repaint of each window about 60 times a second with `webContents.invalidate()` ([steamworks.js index.js](https://github.com/ceifa/steamworks.js/blob/main/index.js), read 2026-11-04).
2. **Ship the Windows build for Deck (run it under Proton)** before a native Linux build. (Electron fallback only: the main Deck plan is now our native Linux shell; see `../steam-deck-verified/README.md` and `../deck-linux-tests/README.md`.) An open issue says the overlay does not work in a native Linux Electron build. The reporter says Proton/Windows builds work (forum/issue post, [#195](https://github.com/ceifa/steamworks.js/issues/195), read 2026-11-04).
3. **Avoid `<video>` elements in the game page.** One report says they block the overlay on Electron 25 and newer (issue post, [#148](https://github.com/ceifa/steamworks.js/issues/148), read 2026-11-04). Draw video into the WebGL canvas, or skip video.
4. **Input (Electron fallback only; our own shell already reads controllers through `ISteamInput` in C++, see `../our-shell-tests/README.md`):** read controllers with the browser Gamepad API (the web standard for reading controllers). Valve says Steam Input passes input to the game "as regular Xbox controller input" ([Steam Input getting started](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs), read 2026-11-04). Whether Chromium's Gamepad API sees this as a normal Xbox pad is **not confirmed** from a source. Valve's page does not mention browsers. Test it on Deck. For correct button icons (needed for Verified), you would need the Steam Input API. steamworks.js has an open request to finish that API ([#166](https://github.com/ceifa/steamworks.js/issues/166), title seen in the issue list, not opened).
5. **NW.js and Tauri:** no overlay fix was checked for them. **Not confirmed.** Stay with Electron.

## Steps

1. Add `steamworks.js` and call `require('steamworks.js').electronEnableSteamOverlay()` at the end of `main.js` ([README](https://github.com/ceifa/steamworks.js), read 2026-11-04).
2. Set the engine's GPU switches. Per the 4 Nov 2026 review, our engine runs Chrome with `--use-angle=d3d11 --ignore-gpu-blocklist --force_high_performance_gpu` (the engine code is not in this repo). In Electron, add them in `main.js` before the app is ready: `app.commandLine.appendSwitch('use-angle', 'd3d11')`, `app.commandLine.appendSwitch('ignore-gpu-blocklist')`, `app.commandLine.appendSwitch('force_high_performance_gpu')`. Electron's docs say to append switches "in your app's main script before the ready event" and that `force_high_performance_gpu` will "Force using discrete GPU when there are multiple GPUs available" ([command line switches](https://www.electronjs.org/docs/latest/api/command-line-switches), read 2026-11-05; signature `commandLine.appendSwitch(switch[, value])` from [CommandLine](https://www.electronjs.org/docs/latest/api/command-line), read 2026-11-05). Those docs do not list `use-angle` or `ignore-gpu-blocklist`. Then check they still work with the overlay's `in-process-gpu` and `disable-direct-composition`: in `about://gpu`, the ANGLE backend should read D3D11 and the GPU should be the strong card. Test on a dual-GPU laptop, or it may pick the weak card.
3. If the game page calls steamworks.js, the README says to set `contextIsolation: false` and `nodeIntegration: true`. These settings weaken Electron's security. Only load your own local files.
4. Copy `sdk/redistributable_bin/<platform>` files into the build root (same README).
5. Keep `requestAnimationFrame` running every frame, even on menus and pause screens.
6. Test Shift+Tab, the screenshot key (F12), and `overlay.activateToWebPage()` on Windows 10/11 and Deck after every Electron upgrade. Note the Electron version that works.
7. If the overlay shows white, try resizing the window as a quick check. Reporters say this makes it draw, and two say Electron 24.x worked. No fix is confirmed (issue post, [#116](https://github.com/ceifa/steamworks.js/issues/116), read 2026-11-04).
8. Test controllers through the Gamepad API with Steam Input on and off.

## Costs

- Electron: free, MIT ([LICENSE](https://raw.githubusercontent.com/electron/electron/main/LICENSE), read 2026-11-05).
- steamworks.js: free, MIT ([LICENSE](https://raw.githubusercontent.com/ceifa/steamworks.js/main/LICENSE), read 2026-11-05).
- Steamworks SDK files: come with the Steam partner account. Their license terms were not checked here (**not confirmed**).
- Time: allow a few days of testing on Windows and Deck before Next Fest (22 Feb 2027; that fest was canceled, and the next is 14-21 June 2027 [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/]). This is an estimate.
- The forced 60 fps redraw uses more battery on Deck.

## Risks

- **White overlay** on Windows with Electron 25.3–26.2 per reporters. `disable-direct-composition` did not fix it for one reporter ([#116](https://github.com/ceifa/steamworks.js/issues/116)).
- **`<video>` blocks the overlay** on Electron 25+ ([#148](https://github.com/ceifa/steamworks.js/issues/148)).
- **No overlay on native Linux** Electron. `--in-process-gpu`, `--disable-direct-composition`, `--disable-transparency` and a repaint loop all failed for the reporter. The issue is open ([#195](https://github.com/ceifa/steamworks.js/issues/195)).
- **Alt-tab ghost windows** on Windows 11, blamed on `disable-direct-composition` ([#95](https://github.com/ceifa/steamworks.js/issues/95), page read 2026-11-05; last activity 2026-10-27, now 2026-11-26 [checked 13 Dec 2026: https://github.com/ceifa/steamworks.js/issues/95]). **No overlay on Mac** ([#50](https://github.com/ceifa/steamworks.js/issues/50), [#160](https://github.com/ceifa/steamworks.js/issues/160), opened 2026-11-05). The newest overlay reports are about Electron 25-26 (30 in #160); nothing confirms Electron 45.
- Downgrading to Electron 24 is not safe to ship. It is old and lacks security fixes.
- One reply in #195 points to another project (steamworks-ffi-node) with a "native window" approach. Its license and whether it works were **not checked**.
- If the overlay fails, Steam features that open in the overlay (store page links, purchases) fail too. (Issue [#99](https://github.com/ceifa/steamworks.js/issues/99), once cited here as a live risk, was closed on 2023-06-23 [checked 13 Dec 2026: https://github.com/ceifa/steamworks.js/issues/99].)

## Sources

All read 2026-11-04.

- Valve, Steam Overlay: https://partner.steamgames.com/doc/features/overlay
- Valve, Steam Input getting started: https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs
- steamworks.js README: https://github.com/ceifa/steamworks.js
- steamworks.js index.js (overlay helper code): https://github.com/ceifa/steamworks.js/blob/main/index.js
- steamworks.js LICENSE (MIT): https://github.com/ceifa/steamworks.js/blob/main/LICENSE
- Electron LICENSE (MIT): https://github.com/electron/electron/blob/main/LICENSE
- Issue post #116, white overlay: https://github.com/ceifa/steamworks.js/issues/116
- Issue post #148, video breaks overlay: https://github.com/ceifa/steamworks.js/issues/148
- Issue post #195, Linux overlay: https://github.com/ceifa/steamworks.js/issues/195
- Issue list search "overlay" (titles only): https://github.com/ceifa/steamworks.js/issues?q=overlay
