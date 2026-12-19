# WebView2 runtime for a Steam game: Evergreen or Fixed Version?

## Question

The game ships on Steam inside its own C++ WebView2 shell (Microsoft.Web.WebView2 SDK 1.0.2849.39, Steamworks SDK 1.63). (Note 13 Dec 2026: both are behind; the current Steamworks SDK is 1.65 and the latest stable WebView2 SDK is 1.0.4370.26; see `../wrapper-choice/README.md`.) The earlier Steam Deck plan was to run the Windows build under Proton; this note tests that plan. Which WebView2 runtime should it use, and does either one work under Proton?

Terms used once:
- **WebView2 runtime**: the Microsoft Edge (Chromium) engine that draws the game's web page inside the shell.
- **Evergreen**: one shared runtime on the PC that Microsoft updates by itself.
- **Fixed Version**: a copy of one exact runtime build that you ship inside your game folder. It never updates unless you ship a new one.
- **Proton / Wine**: the layer that lets Windows games run on Linux, including the Steam Deck. Proton is Valve's build of Wine.

## Short answer

Use Evergreen on Windows (with a fallback installer); do not count on WebView2 working on Steam Deck under Proton with either runtime.

## Recommendation

Use **Evergreen** for the Windows build. Reasons:
1. Size. The Evergreen bootstrapper is "approximately 2 MB"; Fixed Version binaries "are over 250 MB and will make your app package larger by that amount" ([MS distribution docs](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution)).
2. Security fixes arrive without a game patch. Evergreen "updates automatically without requiring any action from you" (same page).
3. Most PCs already have it. Microsoft says it is part of Windows 11 and "the vast majority of Windows 10 devices" have it (same page).
4. Fixed Version does not fix Proton. A forum post reports the Proton rendering failure "also happens with the Fixed Version" ([WebView2Feedback discussion #5756](https://github.com/MicrosoftEdge/WebView2Feedback/discussions/5756), forum post).

For Steam Deck: treat the Proton build as **unsupported until tested on real hardware**. Plan a fallback (a native Linux build, or a clear error screen). Do not mark the game "Deck Verified" based on hope.

Pick Fixed Version only if you must freeze the engine (for example a known Evergreen update breaks the game) and accept the 250 MB cost and the duty to ship security updates yourself.

## Comparison

| | Evergreen | Fixed Version |
|---|---|---|
| Download size | ~2 MB bootstrapper (online), or full standalone installer (offline) | Over 250 MB added to your package |
| Who updates it | Microsoft, automatically | You, by shipping a new build |
| Offline install | Yes, with the Evergreen Standalone Installer | Yes, it is already in your files |
| Version control | None. Must feature-detect new APIs | Full. One exact build |
| Extra setup | Check registry key, run installer if missing | Point `browserExecutableFolder` at the folder; on Windows 10 run two `icacls` commands (v120+) |
| Steam Deck / Proton | Not working reliably (see Risks) | Not working reliably (see Risks) |

All rows from [MS distribution docs](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution) except the Proton row.

## Steps (Evergreen)

1. At startup, before creating the WebView, call `GetAvailableCoreWebView2BrowserVersionString`. If it returns null, the runtime is missing ([MS distribution docs](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution)).
2. If missing, run `MicrosoftEdgeWebview2Setup.exe /silent /install` (online) or bundle the Evergreen Standalone Installer and run `MicrosoftEdgeWebView2RuntimeInstaller{X64/X86/ARM64}.exe /silent /install` (offline) (same page). On Steam, this can go in an install script (inferred; Steam install scripts not checked here).
3. Feature-detect newer APIs with `QueryInterface`, because a PC may have an older runtime if updates are off (same page).
4. Handle `add_NewBrowserVersionAvailable` to ask the player to restart after an update (same page).
5. Ship `WebView2Loader.dll` or statically link `WebView2Loader.lib` (same page).
6. Test against Edge Canary for upcoming breakage (same page).
7. If the WebView fails to start, show a plain native error, not a blank window (suggested in [discussion #5756](https://github.com/MicrosoftEdge/WebView2Feedback/discussions/5756), forum post).

If you choose Fixed Version instead: download from the [WebView2 download page](https://developer.microsoft.com/en-us/microsoft-edge/webview2/), unpack with `expand {package} -F:* {dest}` (not File Explorer), pass the folder as `browserExecutableFolder`, and on Windows 10 grant `icacls {path} /grant *S-1-15-2-2:(OI)(CI)(RX)` and `*S-1-15-2-1:(OI)(CI)(RX)`. Keep your own archive copy, since only the latest two major versions stay on the site. It cannot run from a network or UNC path ([MS distribution docs](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution)).

## Steam Deck under Proton: what was found

- Proton does not include the WebView2 runtime. The default result is "Could not find the WebView2 Runtime." Installing it with `protontricks <appid> webview2` can work, but many reports end in a black or white window ([discussion #5756](https://github.com/MicrosoftEdge/WebView2Feedback/discussions/5756), forum post, Oct-Nov 2026, no Microsoft reply).
- Open bug: under Wine the runtime adds a removed flag (`--use-gl=swiftshader`), graphics setup aborts, and "the WebView paints only its first frame." The software fallback needs WARP and DirectComposition, which Wine lacks. Opened 2026-09-18, still open, no Microsoft written reply. Many flag workarounds were tried and none worked. One commenter says it renders under Wine's X11 driver on Linux ([WebView2Feedback #5720](https://github.com/MicrosoftEdge/WebView2Feedback/issues/5720), issue post).
- Valve's ValveSoftware/Proton issue tracker, ProtonDB game reports, and Wine bug 58921: **not confirmed**. I could not open the Wine bug page (HTTP 404) and did not open Proton issues or ProtonDB pages.
- Microsoft does not state Wine/Proton support anywhere on the pages I read (inferred: unsupported).

## Costs

- Evergreen: ~2 MB if bundling the bootstrapper; a full standalone installer if offline (size not stated on the page read). Some test time each Edge release.
- Fixed Version: over 250 MB per architecture in every download and patch, plus your own security update work.
- Steam Deck: real-device testing time; a native Linux build if Proton fails (large, not estimated).

## Risks

- Evergreen can change under you. A runtime update could break the game with no warning. Mitigation: Canary testing.
- Fixed Version goes stale. Old Chromium builds carry known security holes; the docs warn this matters most for untrusted content.
- Proton: high risk the page draws one frame and freezes, with either runtime ([#5720](https://github.com/MicrosoftEdge/WebView2Feedback/issues/5720)).
- License: Fixed Version redistribution has conditions (below). Breaking them is a legal risk.
- The download page names a Fixed Version build "156.0.4314.58" as an example; the build current today was not separately checked.

## License terms for redistributing the runtime

Source: "MICROSOFT SOFTWARE LICENSE TERMS – MICROSOFT EDGE WEBVIEW2 RUNTIME" at [developer.microsoft.com/microsoft-edge/api/eula/webview2](https://developer.microsoft.com/microsoft-edge/api/eula/webview2). The page shows no version or date. My fetch returned clauses in fragments, so quotes below are partial; read the full text before shipping.

- Section 2(a): "You may copy and distribute the object code of the software" and may let your distributors do the same.
- Section 2(b), you must: "add significant primary functionality to it in your applications"; "require distributors and external end users to agree to terms that protect it and Microsoft at least as much as this agreement"; acquire all code "directly from Microsoft, including a Microsoft download site"; and "indemnify, defend, and hold harmless Microsoft".
- Section 2(c), you may not: use Microsoft trademarks to suggest your app comes from Microsoft (inferred end of a cut-off sentence); put the code under a copyleft-style license; or "provide any Microsoft download sites or shortcuts that provides access to this software to a third party."
- Practical reading (inferred, not legal advice): a game is "significant primary functionality"; your Steam EULA must protect Microsoft at least as well; download the Fixed Version only from Microsoft. Have counsel confirm.
- An unanswered forum question asks whether the terms shown for one Fixed Version build apply to another ([WebView2Feedback discussion #5732](https://github.com/MicrosoftEdge/WebView2Feedback/discussions/5732), seen only in search results, **not opened**). Save a dated copy of the license with each build you ship.

## SmokinGames code

No SmokinGames code is in this repo, so no file:line claims are made. Check in the SmokinGames code where the shell calls `CreateCoreWebView2EnvironmentWithOptions` and whether it passes a `browserExecutableFolder` (not confirmed).

## Sources

All read 2026-11-05 unless marked.
- Microsoft, "Distribute your app and the WebView2 Runtime" (page updated 2026-10-02): https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution — read 2026-11-05
- Microsoft, WebView2 download page: https://developer.microsoft.com/en-us/microsoft-edge/webview2/ — read 2026-11-05
- Microsoft Edge WebView2 Runtime license terms: https://developer.microsoft.com/microsoft-edge/api/eula/webview2 — read 2026-11-05
- WebView2Feedback discussion #5756 (forum post): https://github.com/MicrosoftEdge/WebView2Feedback/discussions/5756 — read 2026-11-05
- WebView2Feedback issue #5720 (issue post): https://github.com/MicrosoftEdge/WebView2Feedback/issues/5720 — read 2026-11-05
- Not opened (search only, not relied on): WebView2Feedback discussion #5732; Wine bug 58921 (page returned 404); ProtonDB; ValveSoftware/Proton issues.
