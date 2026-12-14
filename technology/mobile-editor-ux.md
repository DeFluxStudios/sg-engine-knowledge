# Creative tools on phones and tablets: patterns for a browser game editor

Research notes, checked 9 Oct 2026. Touch input basics, on-screen game controls and the phone "safe area" (the part of the screen not covered by a notch or rounded corners) are already in [ui-and-input.md](ui-and-input.md), sections 2 and 4. This file does not repeat them.

Terms used once and then assumed:
- **Touch target / hit size**: the area you can tap to trigger a control. It can be bigger than the drawn icon.
- **Inspector**: the panel that lists the settings of the selected object.
- **Node graph**: a picture of boxes joined by wires, used for visual scripting or materials.
- **Long-press**: touching and holding a finger still for a moment, usually to open a menu (the touch version of right-click).
- **Pointer Events**: the browser feature that reports mouse, pen and finger input through one set of events.
- **Search copy only**: the original page would not load here (blocked or needs JavaScript); the claim was checked from a search result summary.

## Where SmokinGames stands

Checked against SmokinGames HEAD `2d9c5a4` (8 Oct 2026). Paths are in the smokingames repo. The Studio got a phone and tablet layout in that commit: below 1200 px the top bar folds into a Menu, below 900 px one area shows at a time (Panels, Code, Preview), and touch-sized controls apply on touch screens (`public/studio-ui/sg-studio-mobile.css:36`, `:53`, `:99`; `public/studio-ui/sg-studio-layout.js:40`, `:78`). Undo and Redo are on-screen buttons (`src/views/developer/studio.html:2730-2733`). Section 5 has the item-by-item verdicts.

## 1. What each tool does on touch

| Tool | Edits on touch? | What stands out | Source |
|---|---|---|---|
| Roblox Studio | No. Studio is "a free application available on Windows and Mac"; no phone or tablet version is listed | Mobile is a play target, not an editing one | [Roblox Studio setup](https://create.roblox.com/docs/studio/setup) |
| PlayCanvas Editor (browser) | Not properly. Staff on the forum, March 2021: "only mouse input is officially supported in the Editor on iPad" | A browser editor does not get touch for free; moving objects and the camera were what broke | [PlayCanvas forum](https://forum.playcanvas.com/t/using-the-editor-on-ipad/14577) |
| Figma mobile | View, comment, present and test prototypes; "It's not possible to edit Figma Design files ... using the mobile app" | A deliberate cut: phones get review jobs, not full editing. "Mirror" shows the desktop frame live on the phone | [Figma help](https://help.figma.com/hc/en-us/articles/1500007537281-Guide-to-the-Figma-mobile-app) |
| Procreate (iPad) | Yes, touch-first | Two-finger tap undoes, three-finger tap redoes, holding two fingers undoes repeatedly; up to 250 undo steps, cleared when you leave the canvas; an optional floating "Single Touch Gestures Companion" with Undo, Redo, Zoom, Move and Fit buttons for people who cannot do multi-finger gestures; touch-and-hold shortcuts have an adjustable delay | [Procreate gestures](https://help.procreate.com/procreate/handbook/interface-gestures/gestures) |
| Nomad Sculpt (3D sculpting on tablets and phones) | Yes, touch-first | Customisable bottom toolbar with Undo and Redo by default ("long press then drag to reorder"); two-finger tap undo, three-finger tap redo; finger and stylus can be given different jobs (for example finger moves the camera, pen sculpts); tap versus long press can trigger different things | [Nomad interface manual](https://nomadsculpt.com/manual/interface.html) |
| Godot Android editor | Yes, "early access" | Runs on tablets, foldables, large phones and Chromebooks; still recommends a Bluetooth keyboard and mouse "for the best experience"; has a setting `increase_scrollbar_touch_area` for fatter scrollbars; picture-in-picture to flip between editor and running game on small screens | [Godot Android editor docs](https://docs.godotengine.org/en/stable/tutorials/editor/using_the_android_editor.html) |
| Godot web editor | Yes, but "not recommended for production work" | "Mobile browsers are supported, but won't provide an ideal experience due to performance and input limitations"; it "won't warn you when closing the tab with unsaved changes" | [Godot web editor docs](https://docs.godotengine.org/en/stable/tutorials/editor/using_the_web_editor.html), [live editor](https://editor.godotengine.org/releases/latest/) |
| Unity Remote | No editing; it is a test link | A phone app that streams touch, stylus, tilt sensors, camera and GPS back to the desktop editor while the game runs there | [Unity Remote manual](https://docs.unity3d.com/Manual/UnityRemote5.html) |
| GDevelop mobile | Yes | Claims the app "is as powerful as the full GDevelop desktop version"; worked to stay usable "even on small screens"; same cloud projects open on phone and desktop | [GDevelop iOS blog](https://gdevelop.io/blog/gdevelop-ios-no-code-open-source-game-engine-mobile) |
| Construct 3 (browser) | Yes | Manual: where it says right-click, "tap and hold on the item"; double-tap replaces double-click; a separate mobile layout hides panels, and a setting switches back to the desktop layout when a mouse is attached | [Construct on mobile](https://www.construct.net/en/make-games/manuals/construct-3/getting-started/construct-on-mobile) (search copy only), [Construct blog](https://www.construct.net/en/blogs/construct-official-blog-1/construct-mobile-866) (search copy only) |

Lesson: the tools built for touch from day one (Procreate, Nomad) design around gestures and one big canvas. The desktop editors that came to touch later (Godot, Construct, GDevelop) mostly keep their layout and add a long-press for right-click, a mobile layout and bigger targets. The two that skipped touch (Roblox, Figma editing) show that "review and test on the phone, edit on desktop" is an accepted choice.

## 2. Platform rules for touch target size

| Rule | Size | Source |
|---|---|---|
| WCAG 2.2, criterion 2.5.8 Target Size (Minimum), level AA | "at least 24 by 24 CSS pixels", or smaller targets with enough spacing so 24 px circles around them do not overlap | [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| Android / Material Design | "at least 48dp x 48dp" (dp is a size unit that stays the same physical size across screens) | [Android: make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps); [Material 3 accessibility](https://m3.material.io/foundations/designing/structure) (page needs JavaScript; search copy only) |
| Apple Human Interface Guidelines | 44 by 44 points minimum hit area | [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) (page needs JavaScript; search copy only, via [Deque summary](https://dequeuniversity.com/rules/attest-ios/1.0/touch-target-size)) |

For a browser editor: treat 24 CSS px as the legal floor and about 44 to 48 CSS px as the touch goal. A small icon can keep its look while padding grows its tap area.

## 3. Browser facts the patterns rely on

- Pointer Events give one code path for mouse, pen and finger, and report `pointercancel` when the browser takes over a touch (for example for scrolling) ([MDN Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)).
- The CSS `touch-action` property tells the browser which gestures it may handle itself (`none`, `pan-x`, `pinch-zoom`, `manipulation` and others), so a canvas can keep pinch and drag for the editor ([MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)).

## 4. Fifteen patterns, ranked by value for a browser game editor

Rank weighs how much it helps against how hard it is. "Seen in" names the tools that show it.

| # | Pattern | What it means | Seen in |
|---|---|---|---|
| 1 | Always-visible Undo and Redo buttons | On touch there is no Ctrl+Z, so put Undo/Redo on screen, plus optional two-finger tap undo and three-finger tap redo | Procreate, Nomad ([Procreate](https://help.procreate.com/procreate/handbook/interface-gestures/gestures), [Nomad](https://nomadsculpt.com/manual/interface.html)) |
| 2 | Hit targets of 44 to 48 px, never under 24 px | Pad small icons; space crowded rows such as inspector fields and gizmo handles | [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Android](https://developer.android.com/guide/topics/ui/accessibility/apps), Godot's fatter scrollbars ([Godot](https://docs.godotengine.org/en/stable/tutorials/editor/using_the_android_editor.html)) |
| 3 | Long-press opens the context menu | Every right-click menu also opens on touch-and-hold; double-tap stands in for double-click | Construct ([manual](https://www.construct.net/en/make-games/manuals/construct-3/getting-started/construct-on-mobile), search copy only), Nomad |
| 4 | Camera gestures on the viewport, edits by one finger | Two fingers pan/zoom/orbit, one finger selects or drags; set `touch-action` on the canvas so the page does not scroll | Procreate, Nomad, [MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action) |
| 5 | One input path through Pointer Events | Handle mouse, pen and touch together, and treat `pointercancel` as "abort this drag" so no half-finished edit is left | [MDN Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events); PlayCanvas shows the cost of mouse-only code ([forum](https://forum.playcanvas.com/t/using-the-editor-on-ipad/14577)) |
| 6 | Separate mobile layout, switchable | Panels collapse into drawers or tabs; a setting forces the desktop layout when a keyboard and mouse are attached | Construct (search copy only), Godot recommends keyboard and mouse |
| 7 | Inspector as a bottom sheet | On a phone the inspector slides up from the bottom over the viewport instead of a side column; big steppers and sliders rather than tiny number fields | Nomad bottom toolbar ([Nomad](https://nomadsculpt.com/manual/interface.html)); general pattern. SmokinGames check: Wrong as a description of today. Below 900 px the panels become a whole area of their own rather than a bottom sheet over the viewport (`public/studio-ui/sg-studio-mobile.css:99`, `public/studio-ui/sg-studio-layout.js:40`) |
| 8 | Floating helper buttons for multi-finger actions | A small movable bar with Undo, Redo, Zoom, Fit for people who cannot do multi-finger gestures (an accessibility win) | Procreate Single Touch Gestures Companion |
| 9 | Customisable toolbar | Let users choose and reorder a short toolbar (long press then drag) instead of showing every tool | Nomad; Roblox Studio custom tabs on desktop ([Roblox](https://create.roblox.com/docs/studio/setup)) |
| 10 | Finger and pen do different jobs | Optional rule: pen edits, finger moves the camera, so palms and fingers do not cause stray edits | Nomad |
| 11 | Test on the phone while editing on desktop | Open the running game on a phone via a link or QR code, or mirror a view live | Unity Remote ([manual](https://docs.unity3d.com/Manual/UnityRemote5.html)), Figma mirror ([Figma](https://help.figma.com/hc/en-us/articles/1500007537281-Guide-to-the-Figma-mobile-app)), PlayCanvas launch link workaround |
| 12 | Phone as review device: view and comment | If full phone editing is too costly, allow viewing, playing and commenting first | Figma |
| 13 | Same project everywhere, autosave, warn before closing | Cloud project opens on phone and desktop; protect against lost work when a mobile tab is closed | GDevelop ([blog](https://gdevelop.io/blog/gdevelop-ios-no-code-open-source-game-engine-mobile)); Godot web editor lacks the warning ([docs](https://docs.godotengine.org/en/stable/tutorials/editor/using_the_web_editor.html)). The SmokinGames warning was built by 21 Nov, see [creator-usability-rules.md](creator-usability-rules.md) |
| 14 | Undo history you can see | Show which action an undo reverted (Procreate prints it at the top), and say when history is cleared | Procreate |
| 15 | Node graphs and timelines: zoom-to-fit plus larger handles | Wire ends and keyframes need the same 44 to 48 px targets; offer pinch zoom and a "fit" button; drag a wire from a big port, drop on a highlighted target | General extension of patterns 2, 4 and 8; no tool above documents a touch node graph, so this is a proposal, not a sourced finding |

## 5. SmokinGames check

Checked against SmokinGames HEAD `2d9c5a4` (8 Oct 2026). Paths are in the smokingames repo.

- **Loads and works on a phone or tablet:** Confirmed for layout. Below 1200 px the top bar folds into a Menu, below 900 px one area at a time (`public/studio-ui/sg-studio-layout.js:78`, `:40`; `public/studio-ui/sg-studio-mobile.css:36`, `:99`), with a 358-check test (`tools/studio-mobile-test.js`). The game view itself is not tuned for touch editing (next item).
- **Pointer Events or mouse-only:** Partly. The new drag bars and panel title bars use `pointerdown` with `pointercancel` and `touch-action: none` (`src/views/developer/studio.html:17546`, `:17574`; `public/studio-ui/sg-studio-mobile.css:15`, `:20`). The viewport picks with `pointerdown` (`public/lib/sg-scene-manager.js:2772`, `:3154`) but has no `pointercancel` or `touch-action`, and older Studio code still uses `mousedown` (`src/views/developer/studio.html:8089`, `:13548`).
- **Hit sizes:** Partly. On touch screens or below 900 px, top bar and panel buttons get at least 40 px and title bars and editor tabs 44 px (`public/studio-ui/sg-studio-mobile.css:53-66`). That is above 24 px but under the 44 to 48 px advice for buttons. On desktop, buttons stay small (for example Undo is font 12 px, padding 4 px 10 px, `src/views/developer/studio.html:2730`).
- **Undo and Redo:** Confirmed, with limits. On-screen buttons (`src/views/developer/studio.html:2730-2733`), Ctrl+Z / Ctrl+Shift+Z (`:5687-5690`), 200 steps or 24 MB (`:5389-5390`), and gizmo drags merged into one step (`:5396-5399`). It covers the game settings listed at `:5377-5380` but not `world` or `serverAuthority` (`:5381-5383`); the code window keeps its own undo (`:5668`). No two-finger tap undo.
- **Context menus and long-press:** Partly. A right-click menu exists on cards and on the viewport (`src/views/developer/studio.html:10568`, `:11234`; `public/lib/sg-scene-manager.js:2387`, `:2430`). No long-press handler anywhere in the Studio, so touch users rely on the browser turning a long press into `contextmenu`.
- **Panels that could collapse into a mobile layout:** Confirmed, and already done: Hide panels, Show code, close and reopen preview, sizes remembered per viewer (`src/views/developer/studio.html:2734-2735`; `public/studio-ui/sg-studio-layout.js:14`, `:25-26`).
- **Node graphs or timelines:** Wrong to expect one. No node-graph canvas or timeline was found in `src/views/developer/studio.html`; dialogue trees and story rules are edited as forms.
- **Autosave and close warning:** Partly. Autosave to the server 2.5 s after an edit when a named game is open, one save at a time, with a conflict banner (`src/views/developer/studio.html:8576-8592`). No `beforeunload` warning exists in the Studio (as of 8 Oct). Update 13 Dec 2026: a warn-on-leave was built later for the Studio and the Creators, see [creator-usability-rules.md](creator-usability-rules.md) (21 Nov).
- **Open the running game on a phone by link or QR code:** Wrong (not present). No QR code or "open on phone" control in the Studio or `public/`.
