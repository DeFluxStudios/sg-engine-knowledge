# Native shells, Steam Input and the bridge design

## Shell choice

Superseded 5 Nov 2026: the plan is our own WebView2 shell, with Electron (MIT) only as the fallback (steam/wrapper-choice/README.md). Electron notes below apply to that fallback. Only Electron would give one Chromium on Windows, macOS and Steam Deck, so that the Gamepad API and WebHID behave as in Chrome. The chosen shells do not: inside WebView2 the Gamepad API stops working when AllowHostInputProcessing is on, so the Windows shell reads pads through Steam Input instead, and the Deck build uses a Linux WebKitGTK shell with no Steam bridge yet (see [steam/steam-input-webview2](../../steam/steam-input-webview2/README.md) and [steam/deck-linux-tests](../../steam/deck-linux-tests/README.md)).

WebHID in Electron [checked] https://www.electronjs.org/docs/latest/tutorial/devices
- No browser prompt; the app picks the device or shows its own picker in the session `select-hid-device` event.
- `hid-device-added` and `hid-device-removed` fire only until the `select-hid-device` callback is called.
- `setDevicePermissionHandler` grants devices without asking first; `setPermissionCheckHandler` can switch HID off per origin.
- Persistence (resolved): by default grants last only "through the lifetime of the corresponding WebContents". To keep them across restarts the app stores granted devices itself and answers from that store in `setDevicePermissionHandler`.
- `disable-hid-blocklist` is set with `app.commandLine.appendSwitch` (from the report).
- Shell size about 80-120 MB [unverified]. Load the game from https or a custom secure scheme, never `file://` [unverified, follows from the secure-page rules].

Tauri 2: much smaller, but on Linux and Steam Deck its web engine is WebKitGTK (https://v2.tauri.app/reference/webview-versions/); gamepad support there depends on the distro build [unverified]; no WebHID. It would always need the native bridge on Deck. Not recommended.

NW.js and CEF would work but are bigger with no extra benefit.

## Steam Input (resolved 30 Oct)

> **Out of date (13 Dec 2026):** for the Steamworks settings, follow [steam/steam-input-webview2](../../steam/steam-input-webview2/README.md), which reads every pad through `ISteamInput` in the C++ shell, keeps the Gamepad API only for runs outside Steam, and quotes Valve's advice to "opt all controller into Steam Input". What that costs: the page loses the light bar (see the choice below); it keeps button names only because the shell passes Steam's button names to the page ([our-shell-tests](../../steam/our-shell-tests/README.md)). The notes below are kept as a record.

[checked] https://partner.steamgames.com/doc/features/steam_controller/steam_input_gamepad_emulation_bestpractices
- With Steam Input on, "the controller will show up in your game as an Xbox controller". PlayStation names and extras are lost to the page, and extra inputs are folded (touchpad click and Options both become Start).
- Per-controller-type opt-in exists: Steamworks, Application > Steam Input, "Opt-in" section, one checkbox per controller type. Valve's advice for a game with Xbox support: check every box except Xbox.
- The store questionnaire for Xbox, DualShock and DualSense support (full or partial) drives the player's "PlayStation Controller Support" client setting [search copy] https://steamcommunity.com/groups/SteamClientBeta/discussions/3/3934517363283627791
- So the shell's choice is: opt PlayStation in (the player's Steam layouts work, Xbox names) or leave it out and read the pad ourselves (PlayStation names, light bar).

steamworks.js (MIT, main process only) has an `input` namespace: action sets, digital and analog actions, controller type. No button-picture call, no rumble call, no `runFrame`. [checked] https://raw.githubusercontent.com/ceifa/steamworks.js/main/client.d.ts

## SDL3 from Node (resolved 30 Oct)

- `@kmamal/sdl` (MIT): "Version 1.0.0 has migrated from SDL2 to SDL3"; lists gamepads and joysticks. Rumble is not mentioned in the README [unverified]. [checked] https://raw.githubusercontent.com/kmamal/node-sdl/master/README.md
- SDL3 is zlib: https://raw.githubusercontent.com/libsdl-org/SDL/main/LICENSE.txt . DualSense trigger effects go as raw packets through `SDL_SendGamepadEffect`: https://wiki.libsdl.org/SDL3/SDL_SendGamepadEffect
- Choice: use `@kmamal/sdl` 1.x (MIT is allowed), or our own small add-on if it lacks rumble and effects.

## Bridge design: one input shape

The engine keeps reading `navigator.getGamepads()`. Every source becomes that shape:
- `id`, `index`, `connected`, `timestamp`, `mapping:"standard"`, 17 buttons `{pressed, touched, value}`, 4 axes, a `vibrationActuator`
- an extra `sg` field: motion, touchpad, button-name set (`ps`, `xbox`, `nintendo`, `deck`, `generic`), battery, Steam action state

Sources:
1. Browser Gamepad API (default everywhere).
2. Our WebHID module for PlayStation pads, merged into the same pad by vendor and product id.
3. Native bridge in the Electron main process: Steam Input under Steam, otherwise SDL3. About 250 Hz, changed state through a `contextBridge` preload over a MessagePort. Superseded: the WebView2 shell reads `ISteamInput` on a 16 ms timer (about 60 Hz) and posts the state to the page ([our-shell-tests](../../steam/our-shell-tests/README.md)).

New page file `public/lib/sg-native-gamepad.js`, loaded before the input manager: with a bridge it wraps `getGamepads`, fires `gamepadconnected` and `gamepaddisconnected`, and sends rumble back; with no bridge it does nothing. Two sources reporting the same pad count once.
