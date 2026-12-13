# Playing on a phone: portrait lag and the on-screen buttons

What was found and built on 16 Nov 2026 (engine v174 and v175). Paths are in the smokingames repo at commit `795304c`. Nothing here comes from an outside source; it is from reading and testing our own code.

## What the owner saw

- Portrait (phone held upright) was unplayably slow; landscape (phone on its side) was far better.
- The on-screen buttons covered most of the screen.

Both were in the shared engine, so they affected FoxCraft 2.0 and every Studio game.

## Why portrait was slow

**Not measured on a real phone.** The cause below comes from the code and from a phone-sized test browser; the owner's own phone is the real check.

1. **The picture was rebuilt on every "window changed size" event.** A phone browser in portrait slides its address bar in and out as you touch and drag, and sends a burst of these events. The engine answered each one by resizing the 3D view and every extra layer of the Look chain (glow, shading, edge smoothing), even when the size had not changed. In a test, 30 events at the same size caused 30 rebuilds. Now it rebuilds at most once per frame and only on a real size change (`public/lib/sg-scene-manager.js:109`).
2. **Touches could scroll the page**, which is what moves the address bar. The game view now takes every touch itself and the page cannot overscroll (`public/lib/sg-scene-manager.js:126`).
3. **Blurred panels.** Several HUD panels blur the 3D picture behind them (`backdrop-filter`, a CSS effect). On a phone that blur is redone every frame. It is now off on touch devices by default, with a Studio choice to keep it (`public/lib/sg-input-manager.js:482`).

It was not the 3D scene: the camera keeps the same up-and-down field of view in portrait, so it draws less of the world there, not more.

## Why the buttons filled the screen

Every action got its own round button, stacked in two columns above the right stick. With ten or more actions the stack covered about two thirds of the screen height in portrait, and on a sideways phone ten of eighteen buttons were off the screen.

## The layout now

- **Main buttons** sit round the thumb in the bottom corner, with Jump the biggest. By default Jump and the next three actions are main (`public/lib/sg-input-manager.js:323`).
- **More** is a word button in the top corner. It opens a list of the remaining actions; tapping one presses it and shuts the list.
- **Look** is a drag anywhere on the buttons' side, with no second stick. The player controller reads the finger's movement in pixels, like a mouse drag (`public/lib/sg-input-manager.js:594`, `public/lib/sg-player-controller.js:2071`, `:2126`).
- **Placement** tries each spot in rings round the corner and takes the first one that touches no other button, no stick and no screen edge (`public/lib/sg-input-manager.js:417`).

Studio > Touch controls now has, per action, Default / Main / In More / Hidden, plus Look: Drag / Stick and Panel blur on phones: Off / On (`src/views/developer/studio.html:3870`, `:3877`, `:22416`). All are stored on `player.touch`. The older `player.touch.hide` list still hides.

## Traps

- **The `hidden` attribute loses to an inline `display`.** The shut More menu had `display:flex` in its own style, so it stayed on screen, invisible, and took the touches meant for looking. Open and shut it by setting `display` itself (`public/lib/sg-input-manager.js:718`). The same bug hit the slimequest join window earlier.
- **A test gesture can land on a button.** After a layout change, check that scripted touches still start on empty screen.
- **Published games** pin to the engine release they were published with, so they get these changes at their next Publish.

## Checks

- `tools/mobile-lag-test.js` M1-M7: the resize burst, no page scroll, blur default and choice, portrait and sideways layout, drag to look, the More menu, the developer's choices. Every check fails on the engine files at `141e347`.
- `tools/camera-switch-test.js` and `tools/stand-in-studio-test.js` follow the new layout and pass.
- `tools/controller-test.js` fails three checks (C20, C21, a page error about `_sgGameHasHerd`) on the Studio page from before this work too. Open.

## A side finding: slow server start

Loading Square's payment library took 75 of 83 seconds of a server start when its files were not in memory: it is thousands of small files, and the worktree's libraries sit on the slow C: drive. It now loads on the first payment call (`src/services/PaymentService.js:15`). Warm, the server answers in about 4 seconds.

## Still open

- Confirm on the owner's phone that portrait is now playable.
- Safe-area margins (the notch) are applied to More and its list only, not to the sticks and main buttons.
