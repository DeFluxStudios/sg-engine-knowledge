# Rigging and animation: Blender against the Forge

Date: 10 Oct 2026. SmokinGames commit `481b2a2` (engine v109). Read-only survey; nothing in smokingames or mmobuilder was changed.

Sources: SmokinGames claims cite `file:line` at `481b2a2`. Blender claims link the Blender manual (docs.blender.org, `latest` = the 4.x/5.x line). The manual pages were not fetched in this session; the links follow the manual's known layout and should be opened to confirm wording. A later review fetched all of these links on 10 Oct 2026, replaced 5 that returned 404 at the time (two of them, Rigify and glTF, work again; see review-notes.md) and read 8 claims against the page text; see [review-notes.md](review-notes.md). Two rows (retargeting add-ons, root motion) rest on general knowledge, not the manual, and are marked "search copy". mmobuilder has no rigging or animation code of its own outside `depreciated/` (only a copy of three.js `SkeletonUtils.js` at `mmobuilder/public/libs/three/examples/jsm/utils/SkeletonUtils.js`), so it adds nothing in this area.

## Words used once

| Word | Plain meaning |
|---|---|
| Skeleton (Blender: armature) | The invisible bones inside a character that move its body. |
| Weight | How strongly a bone pulls one point of the skin, 0 to 1. |
| Vertex group | A named set of skin points, each with a weight; one set per bone. |
| Constraint | A rule on a bone, such as "always point at that target". |
| IK (inverse kinematics) | Move the hand or foot, and the elbow or knee bends by itself. |
| Keyframe | A pose stored at one moment; the computer fills in the frames between. |
| Clip (Blender: action) | One named animation, such as Walk. |
| Retarget | Play a clip made for one skeleton on a different skeleton. |
| Root motion | The clip itself moves the character forward, instead of the game code. |
| Shape key | A stored change of the skin's shape (a smile, a blink), mixed in with a slider. |

## What the Forge has today

| Stage | What it does | Where |
|---|---|---|
| Stages | Sculpt, Assemble, Skeleton, Skin, Animate; the path depends on the start (Creature, Edit a base, Sculpt, Import, Animal rig) | `public/forge/tissue-forge-manager.js:8107-8112` |
| Skeleton | Fixed 21-joint humanoid with named bones and parents, fitted to the body automatically | `public/forge/forge-rig.js:19-34`; `tissue-forge-manager.js:947` (`applyHumanoidRig`), `:5120` (`refineHumanoidRig`) |
| Skeleton | Joints and bones by clicking (spine tool), an animal-rig start, detail bones | `tissue-forge-manager.js:7072`, `:7091`, `:8210`, `:1151` |
| Skin | Automatic weights from each bone's position and direction, softness from "Skin influence"; refuses to overwrite an imported rig's weights | `tissue-forge-manager.js:10073-10101`, `:60` |
| Skin | Weight brush: pick a bone from a list, Brush size, Strength; a left/right bone lookup by `.L`/`.R` names exists | `tissue-forge-manager.js:6287-6314`, `:6401` |
| Animate (Forge-built rig) | Procedural motion by "muscle groups" (speed, amplitude, wavelength), baked to clips at 20 frames a second for 2 seconds | `tissue-forge-manager.js:10628-10640`, `:10718` |
| Animate (imported rig) | Play the model's own clips plus the shared library, Stop, Speed | `tissue-forge-manager.js:9226-9255` |
| Engine | Shared CC0 clip library retargeted at load, rotation only, plus hip height carried as a share of hip height | `public/lib/sg-scene-manager.js:470-480`, `:530-540`, `:674` |

Searched and not found in the Forge: keyframe posing on a timeline, IK, bone constraints, shape keys, a pose library, clip layering, curve editing, root motion.

## Gap table

The effort figures here are this page's own guesses on its own scale; [forge-roadmap.md](forge-roadmap.md) holds the one estimate to plan by.

| Blender feature | Forge today | Gap | Plain-Forge design | Effort | Value |
|---|---|---|---|---|---|
| [Armature editing: extrude, subdivide, symmetrize, roll](https://docs.blender.org/manual/en/latest/animation/armatures/bones/editing/index.html) | Auto humanoid fit; click joints; no split, no copy-to-other-side, no roll control | Medium | In Skeleton, select a bone and three buttons appear: "Split bone", "Add bone after", "Copy to other side". Roll stays hidden; the Forge sets it by the clip library's rule (`forge-rig.js:11-14`) | 3-4 days | High for animals and tails |
| [Automatic weights (bone heat)](https://docs.blender.org/manual/en/latest/animation/armatures/skinning/parenting.html) | Distance-and-direction weights | Small to medium; straight-line distance can pull the wrong limb (comment at `tissue-forge-manager.js:10010`) | Keep the one button "Weight automatically". Add one tick "Smoother bends", default on, which spreads weight over the skin surface (heat-style) instead of straight-line distance | 4-6 days | High |
| [Weight painting](https://docs.blender.org/manual/en/latest/sculpt_paint/weight_paint/index.html): add, subtract, blur, gradient, mirror | One brush that only adds toward a bone | Medium | Keep the bone list. Add word buttons "Add", "Remove", "Smooth". One tick "Paint both sides" (default on, uses the existing `_mirrorBoneIndex`). Picking a bone colors what it moves on the body (red full, blue none) | 3 days | High |
| [Vertex groups](https://docs.blender.org/manual/en/latest/modeling/meshes/properties/vertex_groups/index.html) | Stored as raw skin index/weight data; not shown | Low (people need the effect, not the list) | No separate panel; "show what this bone moves" above covers it | 0.5 day | Low |
| [Bone constraints](https://docs.blender.org/manual/en/latest/animation/constraints/index.html): IK, Damped Track, Copy Rotation | None | Large | In Animate, a section "Helpers", closed by default. Each helper is a sentence: "Hand.L reaches for [target]", "Head looks at [target]", "Tail follows Spine, half as much". No stack of constraint names. Feet-on-ground and look-at also become engine Studio options with defaults | 1-2 weeks | High: feet on slopes, NPCs looking at the player |
| [IK solver](https://docs.blender.org/manual/en/latest/animation/constraints/tracking/ik_solver.html) for posing | None | Large | While posing, dragging a hand or foot moves the whole arm or leg (two-bone solve). A tick "Move one bone only" keeps the old way | 1 week | High |
| [Rigify](https://docs.blender.org/manual/en/4.1/addons/rigging/rigify/index.html) templates and generated controls | The humanoid and animal starts already do the "pick a template, fit it" half | Small for templates; large for generated control rigs | Do not copy control rigs. Offer named templates ("Person", "Four legs", "Bird", "Snake") that fit to the body the way the humanoid one does now | 1-2 weeks per template | Medium |
| [Keyframes](https://docs.blender.org/manual/en/latest/animation/keyframes/introduction.html) and pose mode | Procedural sliders on Forge rigs only; nothing to author on imported rigs | Largest gap | A plain timeline strip under the view. Rotate bones, press "Save pose here" and a mark appears on the strip. Play, a "Loop" tick, length in seconds. Defaults: 1 second, looping | 2-3 weeks | Very high: custom attacks, emotes |
| [Dope Sheet](https://docs.blender.org/manual/en/latest/editors/dope_sheet/introduction.html) | None | Large | The same strip, opened by "Show each bone" (closed by default): one row per bone, marks you can drag | +3 days on the timeline | Medium |
| [Graph Editor](https://docs.blender.org/manual/en/latest/editors/graph_editor/introduction.html) (curves, easing) | None | Large | No curve editor. Each saved pose gets one word choice for how it is reached: "Smooth", "Steady", "Snap", "Bounce" | 2 days | Medium |
| [Pose Library](https://docs.blender.org/manual/en/latest/animation/armatures/posing/editing/pose_library.html) | None | Medium | A "Poses" drawer with pictures: "Save this pose", click one to apply; hand poses (fist, open) included | 3 days | Medium |
| [Action Editor](https://docs.blender.org/manual/en/latest/editors/dope_sheet/modes/action.html) (named clips) | Clips have names and a tray (`addToTray`, `tissue-forge-manager.js:9446`); new ones are named "My animation N" (`:10720`) | Small | Keep the tray; add Rename, Copy, Delete on each clip | 1 day | Medium |
| [NLA editor](https://docs.blender.org/manual/en/latest/editors/nla/introduction.html) (layer and mix clips) | One clip at a time | Large | In the Studio, not the Forge: a sentence rule "Upper body plays [clip] while legs play [clip]", default off. Covers waving or swinging while walking | 1-2 weeks | High for combat and emotes |
| [Shape keys](https://docs.blender.org/manual/en/latest/animation/shape_keys/introduction.html) | None in the Forge | Large | In Skin, a section "Expressions", closed by default: "New expression", sculpt the change, slider 0-100%. Usable on the timeline and from dialogue ("smile while talking", fits the v109 dialogue work) | 2 weeks | Medium-high |
| Retargeting add-ons such as Rokoko or Auto-Rig Pro (search copy, not the manual) | Engine retargets the shared library at load, rotation only plus hip height (`sg-scene-manager.js:530-540`, `:674`) | Small for people-shaped rigs; large for everything else (one 21-joint biped only) | "Bring in animation" in Animate: drop a clip file, see it play on your character, with a line "Bones matched: 19 of 21" and each unmatched bone listed by name with a dropdown to pick its partner | 1 week | High |
| Root motion (no single Blender feature; game exporters handle it; search copy) | Not used on purpose: the controller moves the body, never the clip (`sg-scene-manager.js:476-480`) | A design choice, not a defect | Per clip, a tick "This clip moves the character", default off, for lunges and climbs. The server must honor it, so it waits on server-side movement | 1 week plus server work | Medium |

## How the workspace stays uncluttered

1. One stage, one job. New tools go inside the existing Skeleton, Skin and Animate stages; no new stages.
2. Closed by default: Helpers, Show each bone, Expressions. A first-time user sees today's screen plus one timeline strip.
3. Words on every button ("Split bone", "Paint both sides"); no icon-only buttons; no Blender names in the UI (no "NLA", "Dope Sheet", "F-curve", "Rigify").
4. Defaults that work: smoother automatic weights on, painting both sides on, looping on, clip-moves-character off.
5. Rules are sentence builders, matching the Studio's open-ended When/If/Do style, never a short fixed dropdown.

## Suggested order

1. Timeline posing with keyframes and the four easing words (the largest gap; the rest builds on it).
2. Two-bone IK for posing, then feet-on-ground and look-at helpers in the engine.
3. Weight brush Add/Remove/Smooth, both-sides painting, bone color view; smoother automatic weights.
4. Bring in animation, with the bones-matched report.
5. Upper/lower body layering in the Studio; expressions; pose drawer; non-humanoid templates.
