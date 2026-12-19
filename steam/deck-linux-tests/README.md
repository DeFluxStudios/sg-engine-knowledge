# Deck build tests in a throwaway Linux container (runs 4 Nov 2026)

## Update 6 Dec 2026 (SmokinGames 1f8cf6e, engine v203)

- **Linux build fixes:** the shell is packed runnable (Unix mode 0755; before, it unpacked as a file Steam could not start) and opens at 1280x800 (`src/services/PublishingService.js:443`, `:488`). The shell's file server answers 404 for a folder, where it used to promise a body and send none (`tools/webview-linux/main.c`, `handle_client`).
- **Checked:** tools/steam-linux-build-test.js packs FoxCraft 2.0 and, in a container with no network, serves every game file through the file server compiled from `main.c`. Green in the nightly run of 6 Dec.
- **Open:** the shell program in the repo (`tools/webview-linux/gameshell`) is from 17 Sep 2026, so it lacks the folder fix until it is rebuilt on Linux.
- **Open, being worked on 6 Dec:** running the Linux build in a real window in a container. No result yet.
- **Open:** the Linux shell has no Steam bridge, so no achievements, Cloud saves, invites or Steam Input on the Deck. Whether SteamOS has `libgtk-4.so.1` and `libwebkitgtk-6.0.so.4` is not checked. Nothing has run on a Deck.
- **Closed since November:** the offline bundle was missing 5 sounds and two scripts; steam-offline-bundle-test is green (6 Dec).

The rest of this page is the 4 Nov 2026 test.

## Question

Which Deck build draws our game on Linux: our native Linux shell (WebKitGTK), our Windows shell (GameShell.exe, WebView2) under Wine or GE-Proton, or Electron? Do our sounds decode on Linux?

## Short answer

- Our WebKitGTK Linux shell drew the level with all 12 of 12 models, in both runs.
- The Windows shell under Wine and under GE-Proton never drew the page. In run 2, WebView2 was installed under Wine (msedgewebview2.exe was on disk), and it still did not draw.
- The "fixed runtime" runs (WebView2 Fixed Version) did not really run: no Fixed Version runtime made it into the image.
- Electron did not get a fair run in either attempt.
- All 22 sound files we checked decode on Linux. The sound errors in the game came from 5 sounds missing from the offline bundle, not from the file format.

Limits: software graphics only (no GPU), one CPU core, a container, not a Steam Deck. Frame times only compare the runs with each other.

## What we measured

Setup (F:/sg-temp/linux-shell-test/ctx/Dockerfile and ctx/inside.sh, read 5 Nov 2026):
- Image: Debian trixie-slim with WebKitGTK 6.0, GStreamer plugins, Wine 64 and 32 bit, GE-Proton9-20, Electron 33.2.1 and the WebView2 Evergreen standalone installer. Image size 5.30 GB (out2/image-size.txt).
- Graphics: a virtual screen (Xvfb, a fake X display) with Mesa llvmpipe, a software renderer. glxinfo says "Device: llvmpipe (LLVM 19.1.7)" and "Accelerated: no" (out/glxinfo.txt). inside.sh:5 forces software GL.
- Each run starts one shell, waits, takes screenshots, and a probe in the page reports load progress and frame times (inside.sh, probe.js).

Results: run 1 (F:/sg-temp/linux-shell-test/out/table.md, 4 Nov 2026) and run 2 (out2/table.md, 4 Nov 2026).

| run | page ran | level loaded | frames in 60 s | median frame ms | end screenshot |
|---|---|---|---|---|---|
| WebKitGTK shell, run 1 | yes | yes, 12/12 models, 2 s | 11 | 6456 | drawn picture |
| WebKitGTK shell, run 2 | yes | yes, 12/12 models, 2 s | 10 | 6547 | drawn picture |
| Electron, runs 1 and 2 | no | no | - | - | black |
| Wine, runs 1 and 2 | no | no | - | - | page never reported |
| Wine with fixed runtime, run 2 | no | no | - | - | not run |
| GE-Proton, runs 1 and 2 | no | no | - | - | page never reported |
| GE-Proton with fixed runtime, run 2 | no | no | - | - | not run |

Details:
- WebKitGTK reports WebGL2 as true. Its renderer name reads "Apple GPU". That is a masked name WebKit gives; the real renderer was llvmpipe (out2/webkit.jsonl, out/glxinfo.txt).
- WebKitGTK had 2 page errors per run: two scripts failed to load, sg-settings.js and sg-prop-joints.js (out2/webkit.jsonl). The level still loaded.
- Frame times of about 6.5 s come from software graphics on one core. They say nothing about the Deck.
- Wine, run 1: the WebView2 installer exited 0, then the shell crashed with "Unhandled page fault on read access to 0000000000000000" (out/wine-boot.log, out/wine.log).
- Wine, run 2: WebView2 was installed: "msedgewebview2.exe: .../EdgeWebView/Application/156.0.4314.58/msedgewebview2.exe" (out2/wine-boot.log:310). The page still never drew.
- GE-Proton, run 1: "could not load kernel32.dll, status c0000135", and the WebView2 installer timed out (exit 124) (out/ge.log, out/ge-boot.log).
- GE-Proton, run 2: the log says "msedgewebview2.exe: MISSING" (out2/ge-boot.log, last lines). WebView2 was not installed in that setup, so this path is not fully tested.
- Fixed runtime: the image build printed "NO fixed runtime found" (out2/build.log:6542), and both fixed runs logged "no Fixed Version runtime in the image" (out2/wine-fixed.log, out2/ge-fixed.log).
- Electron, run 1: "libgtk-3.so.0: cannot open shared object file" (out/electron.log). Run 2: "Cannot find module '/opt/electron-app/index.js'" (out2/electron.log), so the wrong start file was used.
- Sounds: 22 files (16 WAV, 6 Ogg Opus) all decode through GStreamer, marked "ok" (out2/sounds.md). The game's 5 decode errors were for achievement, fail, level-won, objective and capture. The local server answered "Not Found" (9 bytes) for each (out2/table.md, out2/webkit.jsonl), so those files are missing from the offline bundle.

## What it means

- The native Linux shell is the only Deck build we have seen draw the game. This supports the plan in steam/INDEX.md to use the native Linux shell for the Deck.
- WebView2 under Wine failed even with the runtime installed. This fits the webview2-runtime notes (WebView2 is not reliable under Proton).
- Electron is still untested on Linux. These runs tell us nothing about it.
- Sound format is not a problem on Linux. The offline bundle must include the 5 missing sounds.

## Open items

- WebKitGTK is LGPL (a weak copyleft license). What shipping it with our Linux shell requires of us is not checked. Open.
- Run on a real Steam Deck, with its GPU, before the about Jan 7 go/no-go call (that date is void: the February 2027 fest was canceled).
- Give Electron a fair run: point package.json "main" at our electron-main.js. Note: the image used Electron 33.2.1, not the pinned 45.x, which is one more reason the Electron run is no evidence.
- Get the Fixed Version runtime into the image, and get WebView2 installed under GE-Proton, if we still want that path.
- ~~Add the 5 missing sounds and the 2 failing scripts (sg-settings.js, sg-prop-joints.js) to the offline bundle.~~ See the update at the top.

## Sources

Test files on this PC (read 5 Nov 2026):
- F:/sg-temp/linux-shell-test/out/ (run 1, 4 Nov 2026): table.md, glxinfo.txt, electron.log, wine.log, wine-boot.log, ge.log, ge-boot.log.
- F:/sg-temp/linux-shell-test/out2/ (run 2, 4 Nov 2026): table.md, sounds.md, webkit.jsonl, wine-boot.log, ge-boot.log, wine-fixed.log, ge-fixed.log, electron.log, build.log, image-size.txt.
- F:/sg-temp/linux-shell-test/ctx/Dockerfile and ctx/inside.sh (the test image and script).
