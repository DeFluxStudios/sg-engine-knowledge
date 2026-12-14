# Steam Input and the Gamepad API in a WebView2 game

## Question

The game runs inside a C++ WebView2 shell on Steam (SDK 1.0.2849.39, Steamworks 1.63). (Note 13 Dec 2026: both are behind; the current Steamworks SDK is 1.65 and the latest stable WebView2 SDK is 1.0.4370.26; see `../wrapper-choice/README.md`.) Does the web page see the controller? Does Steam Input change it? What happens on Steam Deck, with focus, and with the Steam Overlay? What is the safest fix?

Terms used once:
- **Gamepad API**: the browser feature (`navigator.getGamepads()`) a web page uses to read controllers.
- **"standard" mapping**: a fixed button layout the browser reports when it can match the pad to it (17 buttons, 4 axes).
- **XInput**: the Windows API for Xbox-style controllers.
- **Steam Input**: Steam's controller layer. It can remap any pad and show it to the game as an Xbox pad.
- **Steam Overlay**: the Steam menu drawn on top of a game (Shift+Tab).
- **AllowHostInputProcessing**: a WebView2 option that lets the C++ host see input before the page. Construct uses it so the Steam Overlay works.

## Short answer

Read the controller natively with the Steam Input API in C++ and send it to the page; the Gamepad API inside WebView2 is breaks with AllowHostInputProcessing (used for the overlay in some setups) and in visual hosting.

## Recommendation

Read input in the C++ shell with `ISteamInput` and post it to the page each frame (for example with `PostWebMessageAsJson`, inferred; not checked here). Keep the Gamepad API only as a fallback for non-Steam runs. Reasons:

1. Known open bug: with `AllowHostInputProcessing` on, "the Gamepad API" stops working; the reporters say they need it for the Steam Overlay (not confirmed for our shell). Open since 2025-10-27, labeled "tracked," no fix posted ([WebView2Feedback #5406](https://github.com/MicrosoftEdge/WebView2Feedback/issues/5406), issue post). A Microsoft engineer replied that the option routes input to the host, so the host must forward gamepad input to the page (same issue).
2. Same symptom reported as "Gamepad input stops working when Steam Overlay is enabled in WebView2 apps," marked a duplicate of #5406 ([#5507](https://github.com/MicrosoftEdge/WebView2Feedback/issues/5507), issue post).
3. Gamepad API also does not work in visual or "Window to visual" hosting modes. Open since 2024-12-04 ([#4968](https://github.com/MicrosoftEdge/WebView2Feedback/issues/4968), issue post).
4. Steam Input already hides the real pad type from XInput ("it will appear in your game as regular Xbox controller input"), so you need the Steam API anyway to show the right button icons ([Valve getting started](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs)). `GetInputTypeForHandle` returns the model, including Steam Deck ([ISteamInput](https://partner.steamgames.com/doc/api/ISteamInput)).
5. The native path does not depend on the WebView having focus or a user gesture (inferred).

## What the page sees today

- **Does the page see the pad?** In Edge and Chrome, yes. In WebView2 desktop, reports are mixed. A long-open bug shows an Xbox pad giving no input, or only the Xbox button, unless DevTools is open and focused ([#4366](https://github.com/MicrosoftEdge/WebView2Feedback/issues/4366), issue post; reproduced by Microsoft in 2024, still open). That bug started in UWP; later reports include WinUI 3 and MAUI. Whether it hits a plain Win32 C++ windowed host: **not confirmed**.
- **Xbox mapping.** When Steam Input is on, Steam shows the pad as an Xbox controller ([Valve](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs)). The browser reports `mapping === "standard"` only if it can match the layout ([W3C Gamepad](https://w3c.github.io/gamepad/); [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API)). That an emulated Xbox pad gets "standard" in WebView2 is inferred, not tested.
- **User gesture.** "getGamepads() returns an empty list before a gamepad user gesture has been seen." A gesture only counts when the document has user attention ([W3C Gamepad](https://w3c.github.io/gamepad/)). So the page sees nothing until a button is pressed while the window is focused.
- **Permissions policy.** If the `gamepad` policy is disabled, `getGamepads()` throws `SecurityError` ([W3C Gamepad](https://w3c.github.io/gamepad/)). Check iframes.
- **Polling.** Call `navigator.getGamepads()` every frame; do not keep old objects ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API)).
- **Focus.** Steam picks the controller layout by the foreground window. Use `steam://forceinputappid/` or `-forcecontrollerappid` when debugging ([Valve](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs)). WebView2 runs its browser in separate processes (general knowledge); whether Steam ties them to your App ID is **not confirmed**.
- **Steam Deck.** Under Proton the WebView itself may not render ([see ../webview2-runtime/README.md](../webview2-runtime/README.md)). Deck controls go through Steam Input, so the native path covers them. Gamepad API behavior in WebView2 on Deck: **not confirmed**.
- **Does SDK 1.0.2849.39 have AllowHostInputProcessing?** Not confirmed. #5406 says the bug shows with SDK 1.0.3351.48 and later. Check in the SmokinGames code whether the shell sets it (no SmokinGames code here, so no file:line).

## Steps

1. Create an in-game actions file (action sets like "menu" and "gameplay") and publish a default config for each pad type on the Steamworks partner site, so Steam does not ask players to pick one ([Valve](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs)).
2. In C++: call `SteamInput()->Init(false)` after `SteamAPI_Init`. `SteamAPI_RunCallbacks` then runs `RunFrame` for you ([ISteamInput](https://partner.steamgames.com/doc/api/ISteamInput)).
3. At startup get handles with `GetActionSetHandle` / `GetDigitalActionHandle` / `GetAnalogActionHandle` and store them (same page).
4. Each frame: `GetConnectedControllers`, `ActivateActionSet`, then `GetDigitalActionData` / `GetAnalogActionData` (same page).
5. Send a small JSON message with the action states to the page. In JS, merge it with keyboard input.
6. Send the pad type from `GetInputTypeForHandle` so the page shows correct glyphs (same page).
7. Offer a "controls" button that calls `ShowBindingPanel` (same page).
8. Keep the Steam Overlay working (`AllowHostInputProcessing` on, if you use it) since the page no longer needs the Gamepad API.
9. Fallback: when Steam is not running, poll `navigator.getGamepads()` and use `standard` mapping only.
10. Test: overlay on/off, Xbox, PlayStation, Steam Deck, focus lost and regained.

## Costs

- C++ glue and an actions file: small to medium (a few days, inferred).
- One frame of extra input delay is possible from message passing (inferred, not measured).
- Steamworks config work for each controller type.

## Risks

- WebView2 gamepad bugs (#5406, #4366, #4968) are open with no date. A fix could change behavior later.
- If both paths run at once, the page may get double input. Gate the Gamepad API when native input is active.
- XInput and Steam Input paths together: Valve says "make sure you can either accept input from both paths at the same time or opt all controller into Steam Input" ([Valve](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs)).
- Steam Deck under Proton may fail before input matters (WebView rendering).

## Sources

All read 2026-11-05.
- Valve, Steam Input getting started for developers: https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs
- Valve, ISteamInput API reference (first half of page read): https://partner.steamgames.com/doc/api/ISteamInput
- W3C, Gamepad specification (editor's draft): https://w3c.github.io/gamepad/
- MDN, Using the Gamepad API: https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API
- WebView2Feedback #5406 (issue post): https://github.com/MicrosoftEdge/WebView2Feedback/issues/5406
- WebView2Feedback #5507 (issue post): https://github.com/MicrosoftEdge/WebView2Feedback/issues/5507
- WebView2Feedback #4968 (issue post): https://github.com/MicrosoftEdge/WebView2Feedback/issues/4968
- WebView2Feedback #4366 (issue post): https://github.com/MicrosoftEdge/WebView2Feedback/issues/4366

Licenses: these are documentation and issue pages, not code you ship. Steamworks SDK use is under Valve's Steamworks SDK Access Agreement (not opened; not confirmed).
