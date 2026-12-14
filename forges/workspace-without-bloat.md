# A big toolset without a cluttered workspace: Blender's lessons for the Forges

Research notes, written 10 Oct 2026. SmokinGames claims are checked against the smokingames repo at commit `481b2a2` (engine v109); paths are in that repo. Phone and tablet patterns are already covered in [../technology/mobile-editor-ux.md](../technology/mobile-editor-ux.md); this file builds on it and does not repeat its tables.

**How the outside sources were checked.** The outside pages were not opened during this session. The links point to the official manual or release-note page where each fact is documented. Treat every outside claim here as **search copy only** (from memory of the page and its search summary, not a fresh read) until someone opens the link. Where no source exists, the text says it is a proposal. A later review fetched all of these links on 10 Oct 2026, replaced 5 that returned 404 at the time (two of them, Rigify and glTF, work again; see review-notes.md) and read 8 claims against the page text; see [review-notes.md](review-notes.md).

Terms used once and then assumed:
- **Workspace**: a saved screen arrangement for one job (for example "Sculpting" or "Shading").
- **Editor**: one panel type inside a workspace (3D view, outliner, properties and so on).
- **Progressive disclosure**: show the common controls first and reveal the rest only when asked.
- **Operator**: Blender's word for any action you can run (Extrude, Subdivide). This file says "action".
- **Pie menu**: a ring of choices that opens around the pointer on a key press.
- **Inspector**: the panel listing the settings of the selected thing.

## 1. How Blender organizes its features

| Mechanism | What it does | Why it helps | What it costs | Source |
|---|---|---|---|---|
| Workspaces (tabs along the top) | Each tab is a ready-made layout for one job, and can switch the object's mode | You only see the editors that job needs | About ten tabs on first launch; new users do not know which to start in | [Manual: Workspaces](https://docs.blender.org/manual/en/latest/interface/window_system/workspaces.html) |
| Editors in split areas | Any area can become any editor; areas split and join | One window serves every job | Easy to wreck a layout by accident; the editor-type menu is a small corner icon | [Manual: Areas](https://docs.blender.org/manual/en/latest/interface/window_system/areas.html) |
| Toolbar (left, key T) | Tools that stay active until you pick another (Select, Move, Knife) | Since 2.80 the main tools are visible and clickable, not only keys | Icons only by default; names appear on hover or if you widen the bar | [Manual: Tool system](https://docs.blender.org/manual/en/latest/interface/tool_system.html) |
| Adjust Last Operation | A small panel to change the action you just ran (for example the number of cuts) | Fix an action afterwards instead of guessing settings first | Collapsed in a corner; easy to miss | [Manual: Undo and Redo](https://docs.blender.org/manual/en/latest/interface/undo_redo.html) |
| Properties editor tabs | A column of icon tabs: Render, Output, Scene, Object, Modifiers, Material and more | Groups hundreds of settings by what they belong to | Tabs are icons only, and which tabs show depends on the selection, so they appear and vanish | [Manual: Properties editor](https://docs.blender.org/manual/en/latest/editors/properties_editor.html) |
| Menu Search (F3) | Type part of an action's name and run it; also shows which menu it lives in | Every action is reachable by name | Unproven: this page said it lists only actions valid in the current mode, but the cited page covers Operator Search (a developer option that searches all actions) and does not mention F3 Menu Search, and the review could not confirm it either ([review-notes.md](review-notes.md)) [checked 13 Dec 2026: https://docs.blender.org/manual/en/4.1/interface/controls/templates/operator_search.html] | [Manual: Menu Search](https://docs.blender.org/manual/en/4.1/interface/controls/templates/operator_search.html) |
| Pie menus | A ring of up to 8 choices around the pointer (Z for shading, Tab for modes) | Fast for experts: direction becomes habit | Invisible until you know the key | [Manual: Menus](https://docs.blender.org/manual/en/latest/interface/controls/buttons/menus.html) |
| Quick Favorites (key Q) | Right-click any button, "Add to Quick Favorites"; Q then opens your own short menu | The user builds a personal short list | Starts empty; many users never find it | [Manual: Menus](https://docs.blender.org/manual/en/latest/interface/controls/buttons/menus.html) |
| Tooltips | A sentence plus the internal Python name of the action | Helps people who script | The internal name is jargon for everyone else | [Manual: Buttons](https://docs.blender.org/manual/en/latest/interface/controls/buttons/buttons.html) |
| Add-ons off by default | Before Blender 4.2, many features shipped disabled and were switched on in Preferences. Since 4.2 most add-ons no longer ship at all: they are downloaded as extensions from extensions.blender.org, and only a small core set stays bundled; the linked issue lists that core set, Rigify among them [checked 13 Dec 2026: https://projects.blender.org/blender/blender/issues/121830]. Sapling Tree Gen, for example, is now an extension for 4.2 and later [checked 13 Dec 2026: https://extensions.blender.org/add-ons/sapling-tree-gen/] | Smaller first screen and download | Features that exist but are off, or not installed, cannot be found | [Manual: Add-ons](https://docs.blender.org/manual/en/latest/editors/preferences/addons.html) |

## 2. Where users find Blender overwhelming

| Complaint | What the source says | Source |
|---|---|---|
| Before 2.80, controls were hidden behind keys and right-click select | The 2.80 redesign made left-click select the default and added the visible toolbar, top-bar workspaces and a new theme, to make Blender easier to learn and to use with a pen | [2.80 release notes: User Interface](https://developer.blender.org/docs/release_notes/2.80/ui/) (moved from wiki.blender.org) |
| Many small rough edges, not one big problem | A long community thread collected hundreds of small annoyances ("paper cuts") for the UI team | [devtalk: Blender UI paper cuts](https://devtalk.blender.org/t/blender-ui-paper-cuts/2596) |
| Icons with no words | Properties tabs and toolbar are icon-only; Blender's own interface guidelines ask that controls be understandable from their label and tooltip. Search copy only: the guidelines overview page says neither this nor anything against jargon, and a subpage was not opened [checked 13 Dec 2026: https://developer.blender.org/docs/features/interface/human_interface_guidelines/] | [Blender human interface guidelines](https://developer.blender.org/docs/features/interface/human_interface_guidelines/) |
| Search depends on mode (unproven) | This page said F3 lists only actions valid now, so a user in Object mode cannot find an Edit-mode action. The cited page does not say this; it covers Operator Search, not Menu Search [checked 13 Dec 2026: https://docs.blender.org/manual/en/4.1/interface/controls/templates/operator_search.html] | [Manual: Menu Search](https://docs.blender.org/manual/en/4.1/interface/controls/templates/operator_search.html) |
| Everything is a key | Pie menus and typed transforms (G, R, S then a number) have no on-screen hint | [Manual: Keymap](https://docs.blender.org/manual/en/latest/interface/keymap/index.html) |

Lesson: Blender's depth is not the problem. The problems are (1) things you cannot see until you know they exist (keys, pies, the last-action panel), (2) icons without words, and (3) a search that hides results instead of explaining them. All three can be fixed without removing a feature.

## 3. How simpler tools keep depth without clutter

| Tool | What it does well | Rule it teaches | Source |
|---|---|---|---|
| Nomad Sculpt (phone and tablet sculpting) | Short bottom toolbar you choose and reorder; each tool's settings in one pop-up; two-finger tap undo | A small toolbar plus one settings sheet for the current tool | [Nomad manual: interface](https://nomadsculpt.com/manual/interface.html) |
| Womp (browser 3D) | Shapes blend as soft "goop"; few tools; settings appear only for the selected shape | Settings follow the selection | [womp.com](https://womp.com) (search copy only) |
| Spline (browser 3D design) | Figma-like layout: layers left, the selection's settings right in collapsible groups | A familiar two-column layout, groups closed until opened | [Spline docs](https://docs.spline.design) (search copy only) |
| Tinkercad (beginner CAD) | Shapes dragged from a catalog with pictures and names; a hole is just a shape marked "Hole" | Picture-plus-name catalog; one idea instead of many tools | [Tinkercad help](https://www.tinkercad.com/help) (search copy only) |
| SketchUp | A few tools; the Measurements box takes a typed exact number mid-action; snapping hints are shown in words ("On Edge", "Midpoint") | Exact typed values during an action; hints in words | [SketchUp help](https://help.sketchup.com/en/sketchup/introducing-drawing-basics-and-concepts) (search copy only) |

## 4. Where the Forges stand today

| Thing | Today | Evidence |
|---|---|---|
| Steps instead of workspaces | Character Forge: 1. Sculpt to 5. Animate with Next Stage; Flora Forge: 1. Source to 6. Add | `src/views/developer/forge.html:30-36`; `src/views/developer/flora-forge.html:27-32` |
| Words, not icons, in the top bar | All top-bar controls are word buttons (Save as Character, Download GLB) | `src/views/developer/forge.html:38-45` |
| Progressive disclosure | A "Show all tools" tick box reveals controls marked `data-advanced` | `src/views/developer/forge.html:44`; `public/forge/tissue-forge.css:421-424`; `public/forge/tissue-forge-manager.js:8289-8293` |
| Catalog drawer plus inspector | Parts drawer (Full screen, Hide) and an inspector for the previewed or selected part | `src/views/developer/forge.html:50-66`; `public/forge/forge-ui.js:91`, `:116` |
| Phone layout | Below 900 px one area at a time (Model, Parts, Tools) from a bottom bar; end-of-work buttons move into a Menu | `public/studio-ui/sg-forge-layout.js:1-16`; `src/views/developer/forge.html:281-290` |
| Search for an action | None. The only search box is the Flora Forge model search, which finds models, not actions | `public/flora-forge/flora-forge.js:72-76` |
| Undo | Only for placements (Ctrl+Z, Undo Placement); no general undo of sculpt or rig edits was found | `public/forge/tissue-forge-manager.js:369-373`, `:2008-2009` |
| Exact numbers | Number fields you drag sideways or type into | `public/forge/forge-ui.js:125` |

The Forges already avoid Blender's worst traps (icons only, hidden keys). What they lack is Blender's safety nets: a search for every action, a general undo, and a way to adjust the last action.

## 5. Rules for the Forges

Each rule says what it looks like in a plain-labeled Forge.

| # | Rule | What it looks like | Taken from |
|---|---|---|---|
| 1 | Every action has a name, and one search box finds it | A "Find an action" box at the top of the Tools area (Ctrl+K on desktop). Typing "mirror" lists "Mirror sculpt (Sculpt step)". An action from another step still shows, grayed, with "Go to Skeleton step" one click away | Blender F3, without its mode-hiding problem |
| 2 | Words first, icons optional | Buttons keep their words. An icon may sit beside a word, never replace it. No control relies on a tooltip, and internal names never show | Blender complaints, Tinkercad |
| 3 | Three layers of depth, no more | Layer 1: controls for the current step. Layer 2: a "More settings" fold under each group, closed by default. Layer 3: "Show all tools" for legacy and specialist controls (exists today) | Blender panels, Spline groups |
| 4 | The panel follows the selection | Selecting a part shows only its settings; nothing selected shows the step's tools. No tabs that appear and vanish | Womp, Spline, Nomad |
| 5 | Change the last action afterwards | After Smooth or Mirror, a strip above the view reads "Smooth: strength 0.5, passes 3" with editable fields until the next action; editing redoes it | Blender Adjust Last Operation, made visible |
| 6 | Defaults that already work | Every action gives a good result with no settings touched; a changed setting shows "Reset" | Owner rule "developer option, not hardcoded" |
| 7 | A personal short list instead of a longer toolbar | Right-click or long-press any button: "Add to My tools". A "My tools" group at the top of Tools, hidden until something is added | Blender Quick Favorites, Nomad custom toolbar |
| 8 | Steps, not workspaces | Keep the numbered steps; a step changes which tools show, not the window layout. No user-split areas | Blender workspaces, without layout breakage |
| 9 | Nothing reachable only by key | Every shortcut is also a button or a search result, and the result shows its key ("Ctrl+Z") so people learn it | Blender pies and keys |
| 10 | One undo for everything | Undo and Redo in the top bar for all Forge edits, not just placement, naming what was undone ("Undid: Smooth") | Blender undo; mobile-editor-ux.md patterns 1 and 14 |
| 11 | Type exact numbers mid-action | While dragging a part, typing 0.5 sets the distance, shown in a small field by the pointer | SketchUp Measurements box |
| 12 | Phone: one area, one sheet | Keep the existing bottom bar; the find box and My tools at the top of Tools; long-press does what right-click does; 44 px targets | mobile-editor-ux.md patterns 2, 3, 6, 7 |

## 6. Gaps ranked

| Gap | Effort | Value | Note |
|---|---|---|---|
| Action search (rule 1) | Medium: each action registered once with name, step and handler | High | The same list can feed menus, the phone Menu and help |
| General undo (rule 10) | High: sculpt and rig edits need snapshots (see [forge-roadmap.md](forge-roadmap.md) for the one estimate to plan by; undo shipped by v203, see [forges-today.md](forges-today.md)) | High | Placement undo shows the pattern (`public/forge/tissue-forge-manager.js:2008`) |
| Adjust last action (rule 5) | Medium, once undo exists | Medium | Depends on undo |
| More settings folds (rule 3) | Low | Medium | Same marking idea as `data-advanced` |
| My tools (rule 7) | Low to medium | Medium | A per-viewer list in browser storage is enough |
| Long-press menu on phone (rule 12) | Low | Medium | No long-press handler exists yet (mobile-editor-ux.md section 5) |
