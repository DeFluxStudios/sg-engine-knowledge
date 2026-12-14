# Blender modeling and sculpting vs the Character Forge

Measured 10 Oct 2026 against SmokinGames commit `481b2a2` (engine v109). This was a read-only look at the code; nothing was changed.

Sources:
- Forge code: `public/forge/tissue-forge-manager.js` (called TFM below), `public/forge/forge-ui.js`, `src/views/developer/forge.html`.
- Blender claims link to the Blender manual (docs.blender.org/manual/en/latest, which is the 4.x/5.x manual). The links were not fetched in this session. They were written from the manual's known page layout, so check a link before quoting it in public. A later review fetched all of these links on 10 Oct 2026, replaced 5 that returned 404 at the time (two of them, Rigify and glTF, work again; see review-notes.md) and read 8 claims against the page text; see [review-notes.md](review-notes.md).

## Words used here

| Word | Meaning |
|---|---|
| Vertex, edge, face | A point, a line between two points, and a filled surface between three or more lines. Every 3D model is made of these. |
| Edit mode | Blender's mode for picking and changing single points, lines and faces by hand. |
| Sculpting | Shaping a model like clay with a brush, without picking points one by one. |
| Modifier | A change stacked on a model that can be turned off or removed later without losing the original. |
| Topology | How the points and faces connect. Good topology bends cleanly when animated. |
| Normal map | A picture that fakes fine surface detail on a light model. |
| Progressive disclosure | Show the few common controls first; reveal the rest only when asked ("More..."). |

## What the Forge has today

The Forge has two stages, "1. Sculpt" and "2. Assemble" (`src/views/developer/forge.html:30-31`).

- **Sculpt** has six brushes: Pull, Push, Inflate, Smooth, Grab and Slice (TFM:9138-9145). It also has three ways to add clay: Clay Ball, Draw Shape and Stamp Face (TFM:9122-9126). There is a brush size, a strength, and a Symmetry tick box that is on by default (TFM:52-58, 9170-9178).
- **Brush behavior:** strength fades smoothly from the center of the brush (TFM:7955). With Symmetry on, each stroke is repeated on the other side (TFM:8004-8012).
- **Assemble** places catalog parts on a body, snapping them to the surface or to a joint (TFM:1411-1478, `forge-ui.js:21`). It also has Mirror (TFM:1953), Close the rim (TFM:2501), Remove region (TFM:2311), and Undo Placement on Ctrl+Z (TFM:369-373, 2815).
- **Missing:** there is no editing of single points, lines or faces. Sculpt strokes cannot be undone, because the undo list only holds placements and rim closes (TFM:2626-2627, 2815-2830).

## Gap table

Effort: S = days, M = one to two weeks, L = a month or more. This page's estimates use its own scale; [forge-roadmap.md](forge-roadmap.md) holds the one estimate to plan by.

| Blender tool | What it gives an artist | Forge today (file:line) | Plain-labeled Forge version | Effort | Value |
|---|---|---|---|---|---|
| Undo history ([manual](https://docs.blender.org/manual/en/latest/interface/undo_redo.html)) | Every change, including every brush stroke, can be undone and redone. A list shows the past steps. | Only placements and rim closes can be undone (TFM:2815). A sculpt stroke is permanent. | One "Undo" and "Redo" pair above the view that covers everything. Each stroke saves only the points it moved. A "History" list sits under "More...", with each step named in words ("Pull stroke", "Placed Left arm"). | S-M | Highest: without it every sculpt tool is risky |
| Edit mode: pick points, lines or faces ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/selecting/introduction.html)) | Pick exact points, lines or faces to move or change. | None. The Forge only works on whole parts or with brushes. | A third stage, "Shape by hand", hidden behind "More...". Three word buttons: "Points / Lines / Faces". Click to pick, Shift-click to add more, and a "Pick all" button. Moving uses the existing Move/Rotate/Scale gizmo (`forge-ui.js:51-53`). | L | High: opens the door to every row below |
| Extrude ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/face/extrude_faces.html)) | Pulls a new piece out of a face: a snout, a horn, a finger. | Nothing works on faces. Draw Shape adds new clay instead (TFM:9123). | In "Shape by hand", once faces are picked: one button, "Pull out new faces", then drag. The button only shows when faces are picked. | M (after edit mode) | High |
| Inset ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/face/inset_faces.html)) | Makes a smaller face inside a face, for eye sockets, panels and buttons. | None. | A "Shrink a border inside" button; drag to set the width. It only shows when faces are picked. | S (after edit mode) | Medium |
| Bevel ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/edge/bevel.html)) | Rounds or cuts off a sharp edge so it catches the light. | None. | "Round the edge", with one number, "Width". "Steps" sits under "More...". | M | Medium (props more than characters) |
| Loop cut ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/tools/loop.html)) | Adds a ring of lines around a limb so it bends cleanly at a knee or elbow. | None. | An "Add a ring" mode: hovering shows the ring in color, a click adds it, and a drag slides it. On parts with their own bones, a plain warning says the bone weights will be refitted. | M | High for animated characters |
| Knife ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/knife_topology_tool.html)) | Draws new lines across faces by hand. | Slice cuts a whole model along a flat plane (TFM:7409; plane controls TFM:9147-9168). It can only cut flat, not along a drawn line. | Keep Slice as it is; it already uses words ("Across, Sideways, Front, Camera"). Add "Draw a cut" next to it: click points on the surface, Enter to finish, Esc to cancel. | M | Medium |
| Bridge edge loops ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/edge/bridge_edge_loops.html)) | Joins two open holes with a tube of faces. | Close the rim moves a part's open rim onto the body (`forge-ui.js:128`, TFM:2501). This is the nearest match for joining parts. | Keep "Close the rim". Add "Join two openings" under "More..." in Shape by hand: pick two rims, then press one button. | M | Medium |
| Mirror modifier ([manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/mirror.html)) | You model one half, and the other half follows as you work. | Sculpt Symmetry repeats strokes (TFM:8008). In Assemble, Mirror copies a part once and refuses parts with their own bones (TFM:1953-1956). | Already plain. Add a "Keep mirrored" tick box to Mirror, so later edits to one side also change the copy. | M | Medium |
| Other modifiers and the modifier stack ([manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/introduction.html)) | Changes (decimate, solidify, smooth) that can be switched off or removed later. | None. Every change is final. | A short list, "Changes on this part", in the selected-part pane. Each line has an on/off box and a Remove button. The list only shows once a part has a change on it. No stack icons. | L | Medium |
| Subdivision surface ([manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/subdivision_surface.html)) | Makes a blocky model smooth and adds more points to sculpt into. | Two fixed starting bodies, "Generate Low-Poly Base" and "Generate Detailed Base" (TFM:9128-9134). There is no way to add detail to a model you already have. | One "Add detail" button with a counter ("Detail: 2 of 4"). Next to it, the point count in words: "about 40,000 points; phones may slow above 100,000". | M | High |
| Remesh ([modifier](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/remesh.html), [sculpt remesh](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/tool_settings/remesh.html)) | Rebuilds the whole surface with evenly spaced points after heavy pulling, so stretched areas sculpt cleanly again. | None. "Bake Flesh" merges the staged bodies into one (TFM:6724) but does not even out the surface. | An "Even out the surface" button with one slider, "Detail size". A plain warning says a part with bones will have its weights refitted. | L | High for clay sculpting |
| Sculpt brushes ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/tools/index.html)) | About 20 brushes, including Draw, Clay Strips, Crease, Flatten, Pinch, Snake Hook and Scrape. | Six brushes (TFM:9138-9145). A code comment lists "flatten", but there is no Flatten button (TFM:53). | Keep the six on show. Put Flatten, "Sharp line" (crease) and Pinch under "More brushes". Every brush is a word button, never an icon grid. The mouse wheel already sizes the brush (TFM:9171-9172). | S each | High |
| Brush edge and pen pressure ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/brush/falloff.html)) | Sets how soft the edge of the brush is. Pen pressure changes the strength. | One fixed soft edge (TFM:7955). No pen pressure. | "Edge: Soft / Medium / Hard" as three buttons under "More...". Pen pressure is on by default when a pen is used, with a tick box to turn it off. | S | Medium |
| Dynamic topology, "dyntopo" ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/tool_settings/dyntopo.html)) | Adds points under the brush as you sculpt, so you never run out of detail. | None. Strokes can only move points that already exist. | A tick box, "Add detail where I brush", with "Fine / Medium / Coarse". Off by default, because the part then needs new bone weights before it can move. | L | Medium |
| Multiresolution ([manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/multiresolution.html)) | Sculpt fine detail on a heavy copy while the game uses a light one. | None for sculpting. The engine already makes lighter copies for distance viewing (LOD, engine v89/v90), but not from a sculpt. | Do not copy Blender's version. Instead, add "Sculpt in high detail" behind "More...". It keeps a light copy for the game and moves the fine detail into a normal map. | L | Medium |
| Symmetry options ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/tool_settings/symmetry.html)) | Mirrors strokes across any of the three directions. Can also even out a model that is slightly lopsided. | Mirrors left to right only, on by default (TFM:57, 8008). | Keep the one tick box. Under "More...", add "Make both sides match", which copies the left half onto the right. Leave out up/down and front/back mirroring: creatures rarely need them. | S | Medium |
| Masking ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/editing/mask.html)) | Paint areas the brush must not touch, for example to protect the face while shaping the head. | None. | A "Protect" brush that paints a visible gray, plus "Clear protection" and "Flip protection" buttons. | M | High |
| Face sets ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/sculpting/editing/face_sets.html)) | Named, colored regions that can be hidden, shown or protected in one click. | Remove region already names body regions in words (`forge-ui.js:67-70`, TFM:2311). | Reuse those regions as one drop-down: "Only sculpt on: [Whole body / Head / Left arm ...]". No colors to learn. | S-M | High (cheap, reuses existing names) |
| Snapping ([manual](https://docs.blender.org/manual/en/latest/editors/3dview/controls/snapping.html)) | Drops things exactly onto a surface, a point or a grid. | Already strong. Surface, Joint and Free, plus Grid and "Align to surface" (TFM:1411-1478, `forge-ui.js:21-35`), with a snap marker and a plain message (TFM:1570). | Already the example to follow. Only add "Snap to point" once edit mode exists. | S | Low (mostly done) |
| Proportional editing ([manual](https://docs.blender.org/manual/en/latest/editors/3dview/controls/proportional_editing.html)) | Moving one point drags its neighbors along, fading with distance. | The Grab brush does this when sculpting (TFM:7809, 7822; soft fade at 7850). There is nothing like it for picked points. | In Shape by hand: a tick box, "Move nearby points too", with a "Reach" number. It reuses the Grab brush's fade. | S (after edit mode) | Medium |

## What to do, in order

1. **Undo for every stroke.** This is the gap that makes the existing tools unsafe. Each stroke stores only the points it moved.
2. **Three more brushes and a choice of brush edge**: Flatten, Sharp line and Pinch, and Soft/Medium/Hard. Small work, high value, and it fits the existing rows of buttons.
3. **A Protect brush and the "Only sculpt on" region list.** The list reuses the names from Remove region.
4. **Add detail, and Even out the surface.** These let clay models get finer without starting again from a new base.
5. **The Shape by hand stage**: points, lines and faces, then Pull out, Add a ring, Round the edge and Draw a cut. Large work, and kept behind "More..." so beginners never see it.
6. **Last: the "Changes on this part" list and high-detail sculpting.**

## Rules against clutter for all of the above

- Every control has a word label. No buttons that are only an icon; the Sculpt panel already follows this (TFM:9138).
- A tool's settings show only while that tool is chosen, as Slice already does (TFM:9146).
- Defaults suit the common case: Symmetry on, soft brush edge, Detail 1.
- Anything advanced sits under one "More..." in each pane, never in an extra toolbar.
- Before any change that moves its points, a part with its own bones gets a plain warning, as Mirror already gives (TFM:1956).
