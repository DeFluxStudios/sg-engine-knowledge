# Steam Deck Verified for a browser-engine game

> Update 5 Nov 2026: the plan is now our own WebView2 shell, with Electron only as the fallback (see `../wrapper-choice/README.md`). Electron advice below applies to that fallback.

## Question

What does Valve require for the "Deck Verified" badge? What does that mean for CrumbWorld, a three.js (WebGL2) game wrapped in our WebView2 shell (Electron as fallback)?

Terms used once here:
- **Deck Verified**: Valve's top Steam Deck rating. Lower ratings are Playable and Unsupported.
- **Proton**: Valve's layer that runs Windows games on Linux, which is what the Deck runs.
- **Glyphs**: the button pictures shown in the game (for example "A" or a Deck button).
- **Launcher**: a separate window that opens before the game.

## Short answer

Deck Verified needs full controller play by default with matching button glyphs, an on-screen keyboard for any text entry, text at least 9 px tall at 1280x800, 30 fps at 800p, no launcher or warnings, and no blocking Proton bugs; a WebGL/Electron game can meet all of this, but glyphs and the keyboard need Steamworks calls.

## Recommendation

Aim for Verified, and accept Playable for the Next Fest demo if glyphs slip (the February 2027 fest was canceled; the next is 14-21 June 2027 [checked 13 Dec 2026: https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/]). Reasons, from Valve's checklist ([Deck compatibility review](https://partner.steamgames.com/doc/steamdeck/compat), read 2026-11-04):

- **Controls:** the default setup must reach all content. Players must not change settings to turn on the controller.
- **Glyphs:** must match the active device. No mouse/keyboard glyphs while a controller is in use. Valve "strongly recommends" the Steam Input API for this. The browser Gamepad API (the web standard for reading controllers) cannot tell a Deck from an Xbox pad by itself (Valve: Steam Input shows pads as Xbox controllers; see ../steam-input-webview2/README.md). So plan to call Steam Input, or show generic glyphs and risk Playable.
- **Text input:** use a Steamworks text API to open the on-screen keyboard, or build a keyboard that works with only a controller. Valve names `ShowFloatingGamepadTextInput` and `ShowGamepadTextInput` ([Deck recommendations](https://partner.steamgames.com/doc/steamdeck/recommendations), read 2026-11-04). steamworks.js has a PR that adds `utils.showFloatingGamepadTextInput()` ([PR #113](https://github.com/ceifa/steamworks.js/pull/113), title seen in the issue list only, not opened). steamworks.js is MIT ([LICENSE](https://github.com/ceifa/steamworks.js/blob/main/LICENSE), read 2026-11-04).
- **Display:** run at a Deck resolution. 1280x800 (16:10) is preferred, 1280x720 is OK. A WebGL canvas can size itself to the window, so this is easy. Valve also asks for support of many aspect ratios.
- **Text size:** readable at 30 cm. The smallest text must be at least 9 px tall at 1280x800. Valve recommends 12 px and a text-size setting.
- **Performance:** 30 fps at 800p in the default settings.
- **Seamless:** no "unsupported OS/GPU" warnings. Avoid a launcher. If one exists, it must work fully with a controller.
- **Proton vs native Linux:** games without a Linux build run through Proton. Blocking bugs under Proton mean Unsupported. WebView2 is not reliable under Proton (see ../webview2-runtime/README.md), so our shell's Windows build is not the Deck plan. Use the native Linux shell, or, for the Electron fallback only, the Windows build under Proton. One issue report says the Steam overlay fails in native Linux Electron builds (issue post, [steamworks.js #195](https://github.com/ceifa/steamworks.js/issues/195), read 2026-11-04). See `../steam-overlay-webgl/README.md`.
- **Offline:** the checklist page does not cover it. The recommendations page says to make all single-player content work without internet. Valve lists this as a recommendation, not a Verified rule. Do not load anything from the web at runtime; pack all files in the app.
- **Cloud saves:** recommended (Steam Cloud). Keep graphics settings out of synced saves.

## Steps

1. Make every menu and gameplay action work with a gamepad from the first launch.
2. Add glyph sets (Xbox, Deck, keyboard) and switch on the last-used device.
3. Call the floating gamepad text input for any name/text field.
4. Set the smallest UI text to 12 px at 1280x800. Add a text-size option.
5. Default to 1280x800 fullscreen. Lay out the UI for 16:10 and 16:9.
6. Profile on a Deck. Hold 30 fps or better at 800p with default settings.
7. No launcher, no OS warnings, no runtime downloads.
8. Test the native Linux shell (or the Electron fallback under Proton) on a Deck. Then request a review in Steamworks.

## Costs

- The review is done by Valve. A fee was not seen on the pages read (**not confirmed**).
- A Steam Deck for testing: price not checked here (**not confirmed**).
- Work: glyphs, on-screen keyboard hook, UI scaling, and Deck profiling. Estimate one to two weeks. This is a guess, not a sourced figure.

## Risks

- Generic glyphs only: likely Playable, not Verified.
- Electron + Proton bugs can appear with Electron upgrades. Retest each time.
- Overlay problems in Electron (see the overlay note) can hurt the Deck experience.
- Forced 60 fps redraw for the overlay costs battery.

## Container test results (5 Nov 2026)

In a throwaway Linux container with software graphics (two runs, 4 Nov 2026), our native WebKitGTK Linux shell drew the level with 12/12 models. Our Windows shell under Wine and GE-Proton never drew, even with WebView2 installed under Wine. Electron did not get a fair run. All 22 sound files decode; the 5 sounds once missing from the offline bundle were added by 6 Dec 2026 (see deck-linux-tests and our-shell-tests). Limits: no GPU, not a Deck. Open: what the WebKitGTK LGPL license requires of us. Details: [deck-linux-tests](../deck-linux-tests/README.md).

## Sources

All read 2026-11-04.

- Valve, Steam Deck compatibility review: https://partner.steamgames.com/doc/steamdeck/compat
- Valve, Steam Deck recommendations: https://partner.steamgames.com/doc/steamdeck/recommendations
- steamworks.js LICENSE (MIT): https://github.com/ceifa/steamworks.js/blob/main/LICENSE
- Issue post, steamworks.js #195: https://github.com/ceifa/steamworks.js/issues/195
- steamworks.js issue list (titles only, for PR #113): https://github.com/ceifa/steamworks.js/issues?q=overlay
