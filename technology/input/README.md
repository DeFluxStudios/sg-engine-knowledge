# Controllers: PlayStation and other gamepads in the browser and in native shells

Research gathered 30 Oct 2026 for the SmokinGames controller work. The working report in the SmokinGames workspace is `docs/design/2026-10-30-controller-bridge.md` (smokingames commit b292ced).

Evidence marks: **[checked]** = a primary source or the code confirms it. **[search copy]** = only seen in search results or a secondary page. **[unverified]** = still needs a source or a test on a real controller.

| File | What it holds |
|---|---|
| `browser-gamepad-api.md` | What every browser gives through the Gamepad API, the rules all browsers apply, controller name strings and vendor/product ids |
| `rumble-and-haptics.md` | Rumble support per browser, trigger rumble, the `effects` list, safe calling pattern |
| `webhid-playstation.md` | WebHID permission rules, DualSense and DualShock 4 report sizes, the Bluetooth checksum |
| `native-shells-and-steam.md` | Electron, Tauri, NW.js and CEF; Steam Input; SDL3; the one-input-shape bridge design. Shell choice and Steam Input advice superseded, see [steam/steam-input-webview2](../../steam/steam-input-webview2/README.md) |
| `phone-play.md` | Touch play on a phone: portrait lag causes and fixes, main buttons, More menu, drag to look (engine v174, v175) |
| `licenses.md` | What we may use, read only, or take facts from |
| `engine-today.md` | SmokinGames input code at commit b292ced, with file:line |
| `plan.md` | The 12 shippable steps with Studio UI, defaults and tests; owner decisions. Step 12 and decisions 1-2 superseded by the WebView2 shell (see the banner in the file) |

## Items resolved on 30 Oct (were [unverified] in the report)

- Chrome secure-page rule: Chrome had not enforced it as of Feb 2024; only warnings shipped (see `browser-gamepad-api.md`). A 13 Dec 2026 search found no browser change newer than Feb 2024.
- Firefox rumble: no `playEffect`; only the old `pulse` (Firefox 55+), per MDN compat data.
- Electron WebHID grants: last for the WebContents lifetime only; saving them is the app's job.
- Steamworks per-controller-type Steam Input opt-in exists (Application > Steam Input); the game then sees an Xbox controller.
- SDL3 Node binding: `@kmamal/sdl` 1.0.0 moved to SDL3 (MIT).
- Bluetooth checksum: standard CRC-32 (start 0xFFFFFFFF, final invert) over the seed byte then the data; stored little-endian in the last 4 bytes.

Still open: DualSense touchpad through `gp.touches`, the exact output CRC call (struct position known, call not read), browser name-string formats per device, Tauri on Steam Deck.
