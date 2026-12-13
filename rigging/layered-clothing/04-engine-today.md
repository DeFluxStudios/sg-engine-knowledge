# Our engine today (smokingames e0b704b, read only)

Clothing keeps a gap from the body at rest and in some poses, but nothing corrects it once the body moves. All of this is [measured] or read from code.

## What exists
- Built in `public/lib/sg-person-outfit.js` (645 lines), loaded at `public/lib/sg-person-maker.js:59`, called at `sg-person-maker.js:822` (`OF.dress`).
- Each layer is a closed shell (outer surface, inner surface, hem) grown from the body's torso, arm and leg rings (`sg-person-outfit.js:11-14`, `488-546`). Kinds shirt, shorts, pants (`:49`); fields Looseness, Hem, Sleeve, Collar, Color, Print (`:133`).
- Spacing (`:496-501`): thickness 4 mm, first layer 2 mm out, inner surface = below + looseness, outer = inner + 4 mm, next layer 3 mm beyond.
- Sleeves (`:529-544`) start where the arm leaves the torso (15 mm counted as inside), flare up to 25%; short-sleeve hem weights move to the upper arm (`:539`).
- A shirt point within 4 cm of an arm blends torso weights toward arm weights (`:516-528`).
- Push-out `pushFrom` (`:289-305`, used at `:318-323`): within 2 mm (4 mm for clothing, `:495`) counts as inside; moves out by the piece's own way out or by 1 mm steps up to 150. **Runs once, at build time, in rest pose only.**
- Weights: each clothing point copies the skin under it (`:245`); the blob method uses the nearest blob vertex (`sg-person-maker.js:764-773`); at most 4 bones (`:829-839`).
- Dual quaternion skinning is the default, linear the other choice (`sg-person-maker.js:32`, `65`, `893-898`).
- Hair and beard use the same push-out against the head (`sg-person-outfit.js:391-396`).
- Studio: `public/creators/creature/person-mode.js:23-37` (Layer kind, Looseness in meters with no max, Hem, Sleeve length, Collar, Color, Print, Remove layer) and `:86-90` (Add layer, Cloth detail). No clothing tools in `person-tools-mode.js`.
- Tests: `tools/person-outfit-test.js` uses a winding number inside test (Jacobson 2013, `:36-47`). L1 shirt not in body, L2 shirt not in shorts, for rest, head turn 40, elbows 90, lean 20, step 30, **Island Dad only**. Arm swings print KNOWN, not pass/fail (`:116-121`), because arm and torso are separate overlapping pieces; the welded body is "plan step 3", not built (`docs/open-tasks/2026-10-30-handoff.md:94`); no step-3 plan file was found under `docs/design`. Run on 2 Nov: PASS; KNOWN arms forward 30 = 42/3960, arms back 20 = 14/3960.

## Measured clipping (shirt points inside the body, template method)
Every 2nd shirt or sleeve point tested against the torso, neck, arm and leg pieces with the test's own inside counter.

| preset | rest | elbows 90 | arms fwd 30 | arms fwd 60 | upper arms turned 20 sideways* | lean 20 | bend 40 |
|---|---|---|---|---|---|---|---|
| islandDad | 0/3960 | 0 | 42 | 77 | 238 | 0 | 0 |
| chunky | 0/3600 | 45 | 72 | 127 | 368 (10%) | 0 | 0 |
| slim | 0/4824 | 0 | 27 | 52 | 182 | 0 | 0 |
| child | 0/2088 | 48 | 6 | 0 | 274 (13%) | 0 | 0 |
| elder | 0/3672 | 0 | 48 | 87 | 278 | 0 | 0 |
| realistic | 0/4608 | 0 | 25 | 70 | 208 | 0 | 0 |

\* 20 degrees about the front-to-back axis; direction not confirmed.

- Two failures: the torso part of the shirt inside the swung arm piece; the sleeve inside the torso.
- Chunky and child sleeves sink into their own arm at elbows 90: thick arms overflow the 4 mm margin plus Looseness.
- Spine bends are clean everywhere. Blob-method bodies have no closed pieces (`quads` is null, `sg-person-maker.js:855`), so they are not measured at all.

## Against the tools in 01
| Fix | Tools | Ours |
|---|---|---|
| Hide skin under clothing | all nine | none |
| Gap number | Marvelous Designer, Character Creator, Daz, Blender | Looseness only; 2, 4, 3 mm and 4 cm fixed in code |
| Follow body bones | all | yes, copied weights, no smoothing |
| Correct in a pose | Daz and Character Creator passes, Roblox cages | none (rest pose only) |
| One welded body | all | separate arm and torso pieces |
| Layer order | Roblox, Character Creator, Daz | list order |
