# Browser Gamepad API: what each browser gives

An older, shorter overview of the Gamepad API, standard mapping and prompt pictures is in [ui-and-input.md](../ui-and-input.md); this folder is the newer, deeper copy.

## Support table

| | Chrome / Edge | Firefox | Safari macOS | Safari iOS / iPadOS |
|---|---|---|---|---|
| `navigator.getGamepads()` [checked, MDN compat data] | Chrome 35 (21 prefixed), Edge 12 | 29 (Android 32) | 10.1 | mirrors Safari |
| Standard layout: 17 buttons, 4 axes, analog triggers on buttons 6 and 7 [checked, spec] | yes | yes | yes | yes |
| DualSense, DualSense Edge, DualShock 4, Xbox, Switch Pro recognized | yes [unverified per device] | yes [unverified] | yes [unverified] | yes [unverified] |
| Rumble | see `rumble-and-haptics.md` | | | |
| Light bar, adaptive triggers, touchpad, motion | WebHID only | no | no | no |

Sources: https://w3c.github.io/gamepad/ and https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/Navigator.json

## Rules every browser applies

- A pad appears only after a button press or stick move on the focused page. A button held at load counts only after release and a new press. [checked, spec]
- Chromium fires `gamepadconnected` on that first press, so starting to poll on that event works. Any shim we write must fire `gamepadconnected` itself. [checked in code, see `engine-today.md`]
- No change events for buttons or sticks: read `getGamepads()` every frame. [checked, spec]
- A cross-site iframe needs `allow="gamepad"`; Firefox throws without it. [checked] https://hacks.mozilla.org/2020/07/securing-gamepad-api/
- Secure page (HTTPS):
  - Firefox: required since 2020; on HTTP `getGamepads()` returns an empty list; localhost is exempt. [checked] https://hacks.mozilla.org/2020/07/securing-gamepad-api/
  - Chrome: not enforced as of Feb 2024. A Chromium engineer wrote on 23 May 2023 "only Firefox has shipped this change"; Chrome shipped deprecation warnings and has a `chrome://flags/#restrict-gamepad-access` flag. The spec issue closed 22 Feb 2024. [checked] https://github.com/w3c/gamepad/issues/145. A Unity tracker entry says Chrome throws on insecure pages, likely with the flag on [search copy] https://issuetracker.unity3d.com/issues/navigator-dot-getgamepads-throws-an-exception-in-chrome-in-insecure-origins. Rule for us: always serve over HTTPS and wrap `getGamepads()` in try/catch. A 13 Dec 2026 search found no Chromium record newer than the Feb 2024 close. The older Chrome 103 "Restrict Gamepad usage" intent (2022) covers permissions policy only and leaves the secure-page rule to a separate intent [checked 13 Dec 2026: https://groups.google.com/a/chromium.org/g/blink-dev/c/B1QUuICApvc].
- A hidden page gets no input; rumble on it fails with `InvalidStateError`. [checked, spec]
- An unknown pad reports `mapping === ""` with buttons in any order, so a remap screen is needed. [checked, spec]
- DualSense touchpad: the touch extension (`GamepadTouch`) is a draft; no browser is known to fill it for the DualSense [unverified, test it]. Chrome exposes the touchpad click as an extra button past 16 with value 0 or 1 [search copy, WebKit bug] https://bugs.webkit.org/show_bug.cgi?id=266293 . Draft: https://github.com/bradleyneedham/gamepad/blob/multitouch-explainer/multitouch_explainer.md . The caniuse "Gamepad touch buttons" page is about the `touched` flag, not the touchpad: https://caniuse.com/wf-gamepad-touch

## Controller name strings [unverified per browser; the reader must handle all three]

- Chrome: `DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)` style
- Firefox: `54c-ce6-DualSense Wireless Controller` style
- Safari: the name only, no ids

## Vendor and product ids [checked against SDL usb_ids.h, facts only]

| Maker | Vendor | Product ids |
|---|---|---|
| Sony | 054c | DualSense 0ce6, DualSense Edge 0df2, DualShock 4 05c4 and 09cc |
| Microsoft | 045e | Xbox pads (many) |
| Nintendo | 057e | Switch Pro 2009, Switch 2 Pro 2069 [checked 13 Dec 2026 against a stored copy dated 29 Sep 2026: https://raw.githubusercontent.com/libsdl-org/SDL/main/src/joystick/usb_ids.h] |

Source: https://raw.githubusercontent.com/libsdl-org/SDL/main/src/joystick/usb_ids.h
