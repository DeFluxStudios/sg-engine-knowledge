# Game UI and input: what to build for roadmap items 51 and 53

Written 8 October 2026. This page covers roadmap item 51, the game UI builder (`roadmap/ranked.md:77`), and item 53, input rebinding and gamepad prompts (`roadmap/ranked.md:79`). Outside claims carry a link. SmokinGames claims were first repeated from other pages in this repo; they were since checked against the code at commit 2d9c5a4 (engine v106), and the file:line references below point at the code. See the corrections section at the end.

A few words used below:
- **HUD** (heads-up display): the bars, counters and icons drawn on top of the game view.
- **Anchor**: a rule that pins a UI box to one edge or corner of the screen, so it stays in place when the screen changes shape, for example when a phone turns sideways.
- **Container**: a box that arranges its children for you (in a row, a column or a grid), so nobody types in pixel positions.
- **Action**: a named thing the player does, such as "Jump". Keys and buttons are *bound* to actions, and the game only asks "was Jump pressed?". **Rebinding** means letting the player change which key does which action.
- **Glyph**: a small picture of a button, such as the PlayStation cross or the Xbox "A", shown in a prompt like "Press [A] to open".

## Where SmokinGames stands

| Area | Today | Source |
|---|---|---|
| HUD widgets | About 21 kinds: bars, label, button, crosshair, counter, timer, portrait, minimap, inventory grid, loot window, death screen, settings, character select, start screen, lobby | `public/lib/sg-widget-manager.js:61-72`, `:519-536` |
| Layout | **Nine anchor presets exist** (corners, edge middles, center) with a pixel offset, and the Studio offers them as a picker. No containers, no themes, no safe-area margins | `sg-widget-manager.js:37-55`; `src/views/developer/studio.html:11597` |
| Input | Named actions with a keyboard key stored as `KeyboardEvent.code`, a mouse button and a standard gamepad button index, set by the game maker in the Studio's Input panel; gamepad polling; on-screen touch sticks and buttons. **No in-game screen where the player rebinds keys**, and no runtime call to change a binding | `public/lib/sg-input-manager.js:3-20`, `:312`, `:338`, `:358`, `:77-280`, `:417-440` |
| Localisation | None: no translation lookup in any engine file | search of `public/lib/sg-*.js` |
| Quest log | Needed by roadmap item 6, so item 51's basic layer should be built with it | `roadmap/ranked.md:77` |

So the widgets are there. What is missing is a **layout system** a game maker can click together, and a **prompt system** that shows the right button picture for each action.

---

## 1. How the big engines build game UI

| Engine | Tool | How layout works | Source |
|---|---|---|---|
| Unreal | UMG (Unreal Motion Graphics) designer | Drag widgets onto a canvas in a visual editor | [UMG docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-for-unreal-engine) |
| Unreal | Common UI plugin | A library of ready widgets, shared "style data", and cross-platform support "such as those found in Fortnite" | UE 5.9 came out about 11 Dec 2026, not re-checked [checked 13 Dec 2026: https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license/]; [Common UI docs (5.8)](https://dev.epicgames.com/documentation/en-us/unreal-engine/common-ui-plugin-for-advanced-user-interfaces-in-unreal-engine) |
| Godot | Control nodes | Each Control has anchors and offsets; Containers arrange children; anchor presets (corners, center, full rect) are one click | [Size and anchors](https://docs.godotengine.org/en/stable/tutorials/ui/size_and_anchors.html), [Containers](https://docs.godotengine.org/en/stable/tutorials/ui/gui_containers.html) |
| Godot | Themes | One theme resource sets fonts, colors and box styles for every control | [GUI skinning](https://docs.godotengine.org/en/stable/tutorials/ui/gui_skinning.html) |
| Unity | UI Toolkit | Structure in UXML (an HTML-like file), style in USS (a CSS-like file), edited visually in UI Builder | [UI Toolkit manual](https://docs.unity3d.com/Manual/UIElements.html) |

The common pattern is clear. All three keep **structure**, **style** and **behavior** apart, and all three give a visual editor that saves a plain file. Unity's choice is the telling one: it copied the web's own split (HTML for structure, CSS for style).

**For SmokinGames:** the browser already has the best layout engine of all three: CSS, with flexbox and grid. A HUD built from ordinary HTML elements laid over the canvas gets anchors, containers, themes, text wrapping, right-to-left text and screen-reader support for free. The Studio only needs a visual editor that writes a small JSON layout (box, anchor preset, container type, theme name), which the game turns into HTML.

## 2. Browser options: HTML overlay or UI drawn inside the 3D scene

| Option | What it is | Good for | Weak at | Source |
|---|---|---|---|---|
| HTML/CSS overlay | Normal page elements placed over the `<canvas>` | Menus, HUD, inventory, quest log, settings; text and accessibility | Cannot appear inside a VR headset or on a 3D object | [MDN CSS flexbox](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox) |
| three-mesh-ui | UI panels built as three.js meshes | Panels in VR or floating over objects | Last npm release 6.5.4 on 24 March 2023, so it looks unmaintained | [npm registry](https://registry.npmjs.org/three-mesh-ui), [README](https://raw.githubusercontent.com/felixmariotto/three-mesh-ui/master/README.md) |
| pmndrs/uikit | "Build performant 3D user interfaces for threejs" | In-world and VR UI, actively released | Another dependency to track per three.js version | [README](https://raw.githubusercontent.com/pmndrs/uikit/main/README.md); `@pmndrs/uikit` 1.0.76 published 1 Sept 2026 ([npm](https://registry.npmjs.org/@pmndrs/uikit)); now 1.0.78, and its license field reads "SEE LICENSE IN LICENSE", which was not checked (13 Dec 2026) |

**For SmokinGames:** use the HTML overlay for everything flat on the screen (all of item 51). Keep in-world panels (a sign over a shop, a VR wrist menu) as a later, separate option, and if it comes, prefer uikit, because three-mesh-ui has had no release for three and a half years. Note that three.js itself is now at 0.187.0 (was 0.186.1 when written) [checked 13 Dec 2026: https://registry.npmjs.org/three/latest], while SmokinGames serves its own r184 copy (the npm copy is 0.182; see [captured-scenery.md](captured-scenery.md)), so any in-scene UI library must be checked against the served version.

**Phones.** CSS anchors only work on phones if the layout respects the notch and rounded corners. The CSS `env(safe-area-inset-*)` values give those margins ([MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env)). Each anchor preset in the Studio should add the safe-area margin automatically.

---

## 3. How the big engines do input actions and rebinding

> For input (sections 3 to 5 and the input ranks below), the newer [input/ folder](input/README.md) (30 Oct 2026, engine v148) is the one kept up to date; its 12-step [plan](input/plan.md) wins over the rebinding and prompt ranks here, and its [engine-today](input/engine-today.md) has newer line numbers for `sg-input-manager.js`. Note added 13 Dec 2026.

| Engine | System | Key idea | Rebinding | Source |
|---|---|---|---|---|
| Unreal | Enhanced Input | Input Actions plus **Mapping Contexts**: sets of bindings that can be added and removed at runtime. Their example: CTRL means crouch while walking, slide while sprinting | Swap or edit mapping contexts per player | [Enhanced Input docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine) |
| Godot | InputMap | Actions set in Project Settings > Input Map, changed in code with `action_add_event()` and `action_erase_event()` | Erase the old event, add the one the player just pressed | [InputMap class](https://docs.godotengine.org/en/stable/classes/class_inputmap.html) |
| Unity | Input System 1.11 | Actions with bindings; composite bindings for things like WASD as one 2D direction | `PerformInteractiveRebinding()` waits for the next matching input from any device and stores it as the new binding | [Input Bindings manual](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/ActionBindings.html) |

The shared idea: **game code never names a key.** It names an action. A settings screen lists actions, and "press a key now" listens once and writes the answer. Unreal adds the useful extra step of **contexts**: driving a car, walking and a menu each switch on their own set of bindings.

**For SmokinGames:** actions with game-maker defaults already exist (`sg-input-manager.js:3-20`), but the player cannot rebind them in the game. The gaps worth closing are a player rebinding screen, contexts (a "menu" context that turns movement off while the inventory is open) and a Studio list where the game maker names the actions and their default keys, buttons and touch controls.

## 4. Browser input facts that matter

> The deeper, newer notes on the Gamepad API (mappings, browser support, polling) are in [input/browser-gamepad-api.md](input/browser-gamepad-api.md) (pointer added 13 Dec 2026). This table keeps the short version.

| Topic | What the source says | For SmokinGames | Source |
|---|---|---|---|
| `KeyboardEvent.code` vs `key` | `code` "represents a physical key on the keyboard (as opposed to the character generated by pressing the key)" and "isn't altered by keyboard layout" | Store bindings by `code`, so WASD stays in the same place on a French AZERTY keyboard. Show the *label* using `key` or the keyboard layout lookup. | [MDN KeyboardEvent.code](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code) |
| Keyboard layout lookup | `navigator.keyboard.getLayoutMap()` turns a `code` into the letter printed on that player's key; MDN marks it experimental and not in every browser | Use it when present, fall back to the code name | [MDN Keyboard.getLayoutMap](https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/getLayoutMap) |
| Gamepad API | Published as a W3C **Working Draft**, now dated 19 November 2026 (was 10 July 2025) [checked 13 Dec 2026: https://www.w3.org/TR/gamepad/] | Poll `navigator.getGamepads()` each frame | [W3C Gamepad](https://www.w3.org/TR/gamepad/), [MDN Using the Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API) |
| Standard mapping | When `gamepad.mapping` is `"standard"`, button 0 is the bottom face button, 1 the right one, and so on, whatever the brand | Bind actions to standard button numbers; only offer raw numbers when mapping is empty | [W3C Gamepad, Remapping section](https://www.w3.org/TR/gamepad/#remapping) |
| Pointer Lock | `requestPointerLock()` hides the cursor and gives raw mouse movement for camera control; it must follow a user gesture such as a click | Ask for it on the first click into the game; release it when a menu opens | [MDN Pointer Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API) |
| Touch | Pointer Events treat mouse, pen and touch the same way | Draw on-screen sticks and buttons as HTML in the same overlay as the HUD, bound to the same actions | [MDN Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) |

The gamepad cannot tell the page what brand it is in a reliable field; the `id` text is up to the browser ([MDN Gamepad.id](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/id)). So prompt pictures should guess the brand from `id`, default to a generic set, and let the player choose in settings.

## 5. Button-prompt glyphs

[Kenney Input Prompts](https://kenney.nl/assets/input-prompts) is licensed **Creative Commons CC0** (free for any use, no credit required). It has about 1,500 files at 64 x 64 and covers Xbox 360 to Series, PlayStation 1-5, Steam Deck, Nintendo Switch and Switch 2, Meta Quest 1-3, keyboard and mouse, touch gestures and generic controls. The page lists version 1.5a ("Fixed fonts, improved vectors").

**For SmokinGames:** ship the Kenney set inside the engine release folder. A prompt widget takes an action name ("Interact") and shows the glyph for whatever device the player touched last: keyboard key, gamepad brand, or a touch icon. Unreal's Common UI follows the same idea of cross-platform widgets ([Common UI docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/common-ui-plugin-for-advanced-user-interfaces-in-unreal-engine)).

---

## 6. Proposed shape

1. **Layout file.** Each screen (HUD, pause, inventory, quest log) is JSON: boxes with an anchor preset (9 corners/edges plus "stretch"), a container type (row, column, grid, free), a theme name and a list of existing widget kinds.
2. **Renderer.** The browser turns that JSON into HTML over the canvas, using CSS flexbox and grid, with safe-area margins added.
3. **Studio editor.** Drag widgets into boxes, pick anchors from a 3 x 3 picker like Godot's presets, and preview at phone, tablet and desktop sizes side by side.
4. **Action list.** The game maker names actions with default key (`code`), standard gamepad button and touch control, grouped in contexts (play, vehicle, menu).
5. **Settings screen.** A ready widget lists actions, listens for one press to rebind, saves the choice per player, and shows Kenney glyphs.

## Ranked upgrades

> For input (sections 3 to 5 and the input ranks below), the newer [input/ folder](input/README.md) (30 Oct 2026, engine v148) is the one kept up to date; its 12-step [plan](input/plan.md) wins over the rebinding and prompt ranks here, and its [engine-today](input/engine-today.md) has newer line numbers for `sg-input-manager.js`. Note added 13 Dec 2026.

| Rank | Upgrade | Why | Effort | Source |
|---|---|---|---|---|
| 1 | Safe-area margins on the existing anchor presets (the presets already exist, `sg-widget-manager.js:37-55`) | Makes today's 21 widget kinds work on notched phones without new widgets | S | [Godot anchors](https://docs.godotengine.org/en/stable/tutorials/ui/size_and_anchors.html), [MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env) |
| 2 | Action-based prompt widget with Kenney CC0 glyphs | "Press [A]" shows the right picture per device; small, visible win for item 53 | S | [Kenney](https://kenney.nl/assets/input-prompts), [W3C standard mapping](https://www.w3.org/TR/gamepad/#remapping) |
| 3 | Labels from the keyboard layout map (bindings are already stored by `KeyboardEvent.code`, `sg-input-manager.js:8`, `:338`), plus a player rebinding screen | Prompts show the right letter on non-English keyboards; players can change keys | S | [MDN code](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code) |
| 4 | Input contexts (play / vehicle / menu) | Menus stop moving the player; one key can mean different things | S-M | [Enhanced Input](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine) |
| 5 | Containers (row, column, grid) and themes in a JSON layout file | Inventory and quest log lay themselves out; one theme restyles a whole game | M | [Godot containers](https://docs.godotengine.org/en/stable/tutorials/ui/gui_containers.html), [Unity UI Toolkit](https://docs.unity3d.com/Manual/UIElements.html) |
| 6 | Studio UI editor with phone/tablet/desktop preview | The click-to-build part of item 51; build its basic layer with the quest log (item 6) | M-L | [UMG](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-for-unreal-engine) |
| 7 | In-world and VR panels with pmndrs/uikit | Signs and wrist menus inside the 3D scene; only after the overlay is done | M | [uikit README](https://raw.githubusercontent.com/pmndrs/uikit/main/README.md) |

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Anchors already exist.** The page said no anchors were documented. `sg-widget-manager.js:37-55` places every widget by one of nine anchor presets plus an offset, and the Studio shows them as a picker (`studio.html:11597`). Rank 1 is now only the safe-area margins.
- **Bindings are already stored by `KeyboardEvent.code`** (`sg-input-manager.js:8`, matched at `:338`) and gamepad buttons by standard index (`:10`). Rank 3 is now only the layout-map labels and a rebinding screen.
- **"Rebinding exists" was wrong for players.** The game maker sets each action's key in the Studio; the runtime API only reads input (`sg-input-manager.js:417-440`), and there is no player-facing rebinding screen.
- **References now point at the code** instead of `smokingames/engine-today.md:122` and `:127`, which have moved in that page.
- **Studio on phones** (commit 2d9c5a4) is the editor's own layout, not the game HUD; it does not change anything on this page.
