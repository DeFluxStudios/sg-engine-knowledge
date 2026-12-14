# Controller plan: 12 shippable steps

> **Out of date (13 Dec 2026):** step 12 and owner decisions 1 and 2 assumed an Electron shell; the Windows Steam build now uses the studio's own C++ WebView2 shell, which reads every pad through Steam Input (`ISteamInput`) on a 16 ms timer and posts the state to the page, and the Steam Deck build uses a Linux WebKitGTK shell with, so far, no Steam bridge ([deck-linux-tests](../../steam/deck-linux-tests/README.md)). See [the Steam Input notes](../../steam/steam-input-webview2/README.md) and [the shell choice](../../steam/wrapper-choice/README.md). This page describes engine v148; later engine versions changed the touch code ([phone-play.md](phone-play.md)) and added the Steam Input bridge to the Windows shell, and the table does not yet mark which steps shipped.

Each step ships as one engine version, is a Studio option with a default, and has a test shown failing on the old engine first. Steps 1-9 need no native shell.

Testing without a pad: a fake pad script injected before load replaces `navigator.getGamepads`, fires `gamepadconnected`, and plays recorded states frame by frame. With a pad: owner check on the deployed game (DualSense and DualShock 4 over USB and Bluetooth, Xbox, Switch Pro; Windows, macOS, Deck).

| # | Step | Studio UI and default | Test, then real-pad check |
|---|---|---|---|
| 1 | Fix the double clear of `_justPressed`; name button 16 (Home/PS); fire a "controller connected" event | Home/PS in the Gamepad dropdown | One-frame press read on every frame order. Tap jump 20 times, count 20 |
| 2 | Analog movement with dead zone and response curve | Controls: Dead zone (drag-or-type, 0.15, no max), Curve (Linear / Smooth, Smooth); same in player settings | Half stick gives half speed; inside the dead zone none |
| 3 | Right-stick camera in first and third person; analog trigger zoom | Camera: Right stick look (on), Sensitivity (1), Invert up/down (off); player setting too | Expected angle per second; invert flips it |
| 4 | Per-pad bindings: axis or trigger level, several buttons per action, press-to-capture | Controls: "Press a button" capture, Add per action, axis and trigger choices | Captured button saved to `inputBindings` and fires |
| 5 | Button names by controller from all three id formats | Button names: Auto / PlayStation / Xbox / Nintendo / Generic (Auto); prompts follow the last device; touch buttons hide while a pad is used | Each sample id gives the right set. DualSense shows "Cross", Xbox "A" |
| 6 | Remap screen for unknown pads (`mapping ""`) | Controls: Remap a controller, saved per controller type; default standard layout | Scrambled fake pad works after remap |
| 7 | Controller navigation on every screen with one shared focus system and focus ring | Menus: Confirm/back layout (bottom confirms, right goes back; swap option), Focus ring color | Full session with the fake pad only, no mouse events. Steam Deck blocker |
| 8 | "Press any button" prompt; pause when hidden or unplugged | Prompt text ("Press any button"), Pause when hidden (on), Pause when controller unplugged (on) | Hidden or unplugged pauses; hidden presses ignored |
| 9 | Rumble When/If/Do action (strong, weak, duration, trigger rumble); uses `effects` when present, else tries and catches, Firefox `pulse` fallback | Rumble action; game setting Rumble (on), Strength (1); player on/off | Fake actuator gets the expected values; an unsupported browser does not break |
| 10 | Local seats: pad N is seat N, own held actions, join and leave screen | Players: Local players (1), Join prompt, Camera: Shared / Split screen (Shared; both built) | Two fake pads move two players. Needed for FoxCraft 2.0 co-op |
| 11 | Own WebHID module (about 400 lines, no dependencies): DualSense and DualShock 4, USB and Bluetooth, CRC, input merged, light bar, player lights, motors, trigger effects | Controls: PlayStation features (off on web, on native; a native shell without WebHID, such as the Linux WebKitGTK shell, cannot use them), Connect controller button, light bar color per seat, player lights (on), trigger effect presets (Off / Resist / Click, Off), gyro aim (off) | Recorded bytes decode to known values; CRC matches a captured report |
| 12 | `sg-native-gamepad.js` plus the Electron bridge (Steam Input first, then SDL3). Superseded: done differently, as a Steam Input bridge in the C++ WebView2 shell (see the banner above) | Controller source: Automatic / Browser only / Native only (Automatic); PlayStation pads through Steam Input (on) | A fake bridge gives the same engine state as the browser API |

## Owner decisions

1. Electron (recommended) or Tauri for the Steam build. Superseded: the studio chose its own WebView2 shell, with Electron only as a fallback (see [the shell choice](../../steam/wrapper-choice/README.md)).
2. PlayStation pads through Steam Input by default (recommended), with direct reading as a Studio choice. This is a Steamworks Opt-in checkbox per controller type. Superseded: the Steam notes read every pad through `ISteamInput` and follow Valve's advice to opt all controllers into Steam Input (see [the Steam Input notes](../../steam/steam-input-webview2/README.md)).
3. Website PlayStation features behind "Connect controller", off by default (recommended).
4. Co-op camera: both built, Shared default.
5. Owner hardware checks as listed above.
