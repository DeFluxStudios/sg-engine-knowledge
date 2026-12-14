# Steam overlay over a WebView2 window

## Question

The game ships on Steam inside a custom C++ WebView2 shell (Microsoft.Web.WebView2 1.0.2849.39, Steamworks SDK 1.63). (Note 13 Dec 2026: both are behind; the current Steamworks SDK is 1.65 and the latest stable WebView2 SDK is 1.0.4370.26; see `../wrapper-choice/README.md`.) Can the Steam overlay draw over the WebView2 window? What are all known ways to make it work, and how proven is each?

Terms used once:
- **Steam overlay**: the Steam UI (friends, store, achievements popups) that Steam draws on top of a game when the player presses Shift+Tab.
- **Present**: the graphics call a program makes to show a finished frame. Steam's file `GameOverlayRenderer64.dll` hooks (intercepts) it.
- **Swap chain**: the set of frame buffers that Present shows.
- **WebView2**: Microsoft's embeddable Edge (Chromium) browser control. It draws in a separate process, `msedgewebview2.exe`.
- **DirectComposition (DComp)**: the Windows system that layers visuals from different processes into one window.

## Short answer

No browser flag makes the overlay hook WebView2; the only reported working method is a separate, transparent native swap chain window over the WebView2 window that Steam hooks (reported, not proven on WebView2 1.0.2849.39).

Details:
- Steam hooks rendering in the game's own process. Valve says the overlay "automatically hooks into any game launched from Steam," loads at `SteamAPI_Init`, should be initialized before the D3D/OpenGL device, supports DirectX 7-12, OpenGL, Metal and Vulkan, and needs the game to "consistently render frames" [V1].
- WebView2 creates no D3D device in the app process. A Microsoft maintainer said the app holds only a child window (HWND), with the real drawing in `msedgewebview2.exe` [W1, issue/discussion post]. So Steam has nothing to hook (inferred from [V1] and [W1]).
- `--in-process-gpu` works for Electron and NW.js because their GPU work then runs in the main process. It does not help WebView2, because WebView2 is still a separate process [W1, post by Ashley of Scirra, 2023-08-14].

## Approaches, with status

| # | Approach | Status | Versions |
|---|---|---|---|
| 1 | `--in-process-gpu` via `AdditionalBrowserArguments` / `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` | Reported not working for WebView2 [W1] | No WebView2 version given (2023) |
| 2 | `--in-process-gpu` + `--disable-direct-composition` + repaint ~60 times a second (Electron, steamworks.js) | Reported working for Electron, with side effects (ghost windows after alt-tab on Windows 11) [G1, G2] | Electron 23.1.3 (2023) through 38.1.2 (2025); still reported 2026 [G1] |
| 3 | `--disable-gpu-compositing` or other flags on WebView2 | Unconfirmed. No source found that tested it on WebView2. Inferred: it still renders in the browser process, so it should not help | none |
| 4 | Windowed hosting (`CreateCoreWebView2Controller`) | Reported not working: Tauri (uses this API) and Microsoft's WebView2APISample both showed no overlay [W1] | 2023, versions not given |
| 5 | Visual hosting (`CreateCoreWebView2CompositionController`) | Unconfirmed. Microsoft asked for a test with the WinComp sample; no result was posted [W1]. Inferred: frames are still drawn in the browser process | none |
| 6 | App-owned DirectComposition / D3D surface that Steam hooks, composited with WebView2 | Reported to show the overlay, but colors look washed out: Steam draws straight (unpremultiplied) alpha, DComp expects premultiplied alpha [W1, Ashley post] | 2023, versions not given; conflicts with the older note that Construct could not make it work (publishing/steam/02-wrappers-and-overlay.md:35); alpha detail from one forum post only |
| 7 | Separate transparent, click-through, borderless window over the game, with its own swap chain presenting empty frames at vsync; Steam hooks it; a `PrintWindow` snapshot is drawn behind the overlay while it is open | Reported working by its author on a Steam-launched build, verified 2026-07-24 [G3]. Not independently confirmed | tauri-steam-overlay-surface v0.1.x, wgpu (DX12/Vulkan/GL), Windows only; WebView2 version not stated [G3] |
| 8 | Fake overlay: catch Shift+Tab, open a DX11 window, re-send Shift+Tab | Reported partial: only pyautogui could send the keys [W1, post 2023-09-09] | none |
| 9 | Let Steam fall back (opens the Steam client window instead of the in-game overlay) | Not checked from a source I could open (Construct pages were blocked) | none |

"Continuous redraw": Valve requires steady frames [V1]. steamworks.js forces a repaint about 60 times a second for Electron unless `disableEachFrameInvalidation` is set [G2]. For approach 7 the overlay window itself presents every vsync [G3].

## Recommendation

Build approach 7 in C++ inside the owner's shell. Reasons: it is the only approach with a working report; it does not depend on WebView2 internals, so WebView2 updates should not break it (inferred); flags (approaches 1-3) cannot move WebView2 drawing into the game process [W1].

Ordered test plan on the owner's PC (launch from Steam each time, so the overlay is injected):
1. Baseline: current shell, press Shift+Tab. Record result. Check `ISteamUtils::IsOverlayEnabled` after a few seconds (it is false while loading [V1]).
2. Quick flag test (cheap, expected to fail): set `--in-process-gpu --disable-direct-composition` through `AdditionalBrowserArguments`. Record.
3. Overlay window test: create a borderless, transparent, click-through (`WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_NOACTIVATE`, inferred style choice) top-level window owned by the game window, same size and position. Create a D3D11 flip-model swap chain on it with alpha (e.g., via `CreateSwapChainForComposition` + DComp, or a premultiplied-alpha path). Call `SteamAPI_Init` before creating the device. Clear to transparent and Present every vsync.
4. Check colors. If washed out (straight vs premultiplied alpha [W1]), copy approach 7: draw a `PrintWindow(PW_RENDERFULLCONTENT)` snapshot of the game behind the overlay while it is open [G3]. Use `GameOverlayActivated_t` to know when it opens (Steamworks callback; not checked against a source here).
5. Test alt-tab, fullscreen/windowed switch, resolution changes, multiple monitors, input focus (known issue: one click needed before Shift+Tab works again [G3]), Steam screenshots (F12).
6. Test on Windows 10 and Windows 11 (ghost-window bugs differed by OS in [G1]).

## Steps

1. Add the overlay window and swap chain code in the shell (one C++ module).
2. Move/resize it with the game window (`WM_MOVE`, `WM_SIZE`).
3. Present an empty transparent frame every vsync.
4. On overlay open: snapshot and draw backdrop; on close: clear.
5. Ship behind a setting so it can be turned off.

## Costs

- About 300-800 lines of C++ (inferred estimate).
- A small constant GPU cost for presenting empty frames at vsync (inferred).
- Test time on two OS versions and several monitors.

## Risks

- Washed-out overlay colors from the alpha mismatch [W1].
- Focus and input issues after alt-tab [G3].
- Ghost windows on Windows 11, seen with the Electron flag approach [G1]; may also affect any extra window (inferred).
- Overlay injection can expose memory bugs in render code [V1].
- Approach 7 has one author's report only [G3].

## Libraries named

- steamworks.js: MIT license, https://github.com/ceifa/steamworks.js (read 2026-11-05).
- tauri-steam-overlay-surface: MIT license, https://github.com/PSG-Team/tauri-steam-overlay-surface (read 2026-11-05). Reference only; write own code.

## Sources

- [V1] Valve, Steam Overlay docs, https://partner.steamgames.com/doc/features/overlay (read 2026-11-05).
- [W1] GitHub discussion (issue/forum posts), MicrosoftEdge/WebView2Feedback #4019 "WebView2-based app and Steam Overlay", https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019 (read 2026-11-05).
- [G1] GitHub issue (forum-style posts), ceifa/steamworks.js #95, https://github.com/ceifa/steamworks.js/issues/95 (read 2026-11-05).
- [G2] steamworks.js source, https://raw.githubusercontent.com/ceifa/steamworks.js/main/index.js (read 2026-11-05).
- [G3] PSG-Team/tauri-steam-overlay-surface README, https://github.com/PSG-Team/tauri-steam-overlay-surface (read 2026-11-05).
- Not usable: Ashley's (Scirra) blog "Trying to show the Steam Overlay over WebView2", https://www.construct.net/en/blogs/ashleys-blog-2/trying-show-steam-overlay-1861, and the Valve developer wiki, both returned 403 on 2026-11-05. The blog's points are cited only through the author's own post in [W1].
- No CEF forum or steamcommunity thread was opened, so none is cited.
