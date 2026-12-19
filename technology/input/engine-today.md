# SmokinGames input today (smokingames commit b292ced, engine v148)

> **Out of date (13 Dec 2026):** this describes engine v148; since then the Steam Input bridge was added to the Windows shell and the touch code changed in v174 and v175. See [phone-play.md](phone-play.md) and [steam/our-shell-tests](../../steam/our-shell-tests/README.md).

All [checked in code].

- A controller works only as a keyboard stand-in. `_pollGamepads` reads every pad each frame (`public/lib/sg-input-manager.js:509-536`).
  - A button is down when `pressed` or `value > 0.5`, so triggers are on/off past half (:513).
  - Left stick is digital: past 0.5 it holds forward, backward, left or right, no dead zone (:524).
  - All pads feed one shared set of held actions.
  - Each change also fires `sg:padButton` with the pad index (:514).
- Polling starts only on `gamepadconnected` (:539-543).
- `_justPressed` and `_justRaw` are cleared at the end of `_pollGamepads` (:533-534) and again in `_frameClear` (:546-548). Two loops clearing the same one-frame sets can drop a one-frame press, from keys as well as pads.
- A raw pad is returned by index at :603-604.
- Never used: right stick, rumble (`vibrationActuator`), WebHID.
- Only the settings menu is controller-driven, and it reads the first pad only (`public/lib/sg-settings.js:225-226`, block 207-230).
- The Studio button list covers buttons 0-15; button 16 (Home / PS) is missing (`src/views/developer/studio.html:16918-16923`).
