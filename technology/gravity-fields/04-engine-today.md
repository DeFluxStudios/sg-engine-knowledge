# Our engine today (smokingames e0b704b, v151)

From a read-only survey; no tests were run for this research. Pass results come from commit messages and `docs/open-tasks/2026-10-30-handoff.md:13,84`.

## What exists
Gravity Field object (Studio > Built-In Objects > Gravity Field; commits 89783b9, 111eefa):
- `public/lib/sg-scene-manager.js:2429-2461` `_loadGravityFieldMarker`: defaults radius 8, strength 12, reach 2 x radius, fade none. The wire rings are Studio-only; the field sits on the trigger layer.
- `:502-504`, `:5053`: a field can only be moved; rotation and scale are reset and never saved.
- `:2493-2511` `window.sgGravityAt(pos)` returns `{field, dir, strength}` or null. The pull points at the center. The field with the nearest surface wins outright (no blending). Fades: none, linear to 0 at the reach, or inverse square Strength / (1+h)^2. At the exact center it falls back to world down.
- `:2513-2519` `sgGravityFieldInfo(id)`: center and radius.
- `:2521-2595`: a placed model can carry a gravity area as an Effect (commit 4387733) that follows the model's shape through `f.geo()`.
- `:4458-4473`, `:4633-4636` and `public/lib/sg-place-tools.js:134` (`upFor`): placing and brushing stand things away from the field center.

Player (Player > Gravity: World down / Nearest field; commits 4b40b38, 363a1b3):
- `public/lib/sg-player-controller.js:728` copies Player > Gravity into the config; `:1357` (`cfg.gravity !== 'field'` returns no field) turns field walking on.
- `:1346-1351`: body up = away from the center; ground = distance minus radius; flat steps are turned onto the sphere by a frame the body carries, turned by the smallest turn each frame (so no flip at the poles).
- `:1356-1363` `_gfField()` reads the field.
- `:1364-1378` `_gfBegin` (reset at `:1374`, leaving at `:1368`): on entry resets the frame to identity, up to (0,1,0) and `_vY = 0`. On leaving, the rotation resets at once to the stored facing.
- `:1379-1404` `_gfEnd`: fall along -up in steps of at most 0.05 s; body put back at radius + h; `_gf.q.premultiply(setFromUnitVectors(_gf.up, up))` (`:1401`), then facing around local Y.
- `:1405-1427` `_gfCamera`: Camera > Follow up direction (default On), Turn time 0.4 s eased by `1 - exp(-3*dt/tt)`.
- `:1428-1438` `_gfEye`: first person puts the eye at Eye Height along up and turns the look by the carried frame.
- `:1441` `window.sgPlayerGravity()` for tests; `:1443-1445` (`_gravityOn`) gravity always on inside a field; `:1591-1595` camera up returns to world up after leaving.

Server (commits fb475cb, 363a1b3): engine-math `stepMovement` has `gravityFields`, `gravityAt` and `stepOnField`; the game server passes the zone's fields and skips flat walls on a field; the frame and fall speed carry from field to field. That file was not opened in this pass.

Tests: `tools/gravity-walk-test.js` W1-W10, `tools/gravity-server-test.js` S1-S5, `tools/gravity-field-test.js` GF1-GF11; `tools/sg-sphere-walker.js` is the test player. No test enters a field from below, and none changes field on the page side, which is why the snap was never caught.

Planets: `public/lib/sg-planet.js` makes procedural sky planets; not linked to gravity. The link is planned in `docs/design/2026-10-30-world-creator-plan.md:203-220` (Step 10: Along surface, strength 9.8, reach 2 x size).

## The 180-degree snap: cause
`_gfBegin` (`sg-player-controller.js:1374`) starts every entry with the frame at identity and up at (0,1,0). The first `_gfEnd` (`:1401`) applies `setFromUnitVectors((0,1,0), up)` in one frame. From below, up is about (0,-1,0): the two point opposite ways, three.js picks its own axis, and the body turns over in one frame with an unpredictable twist. The third-person camera eases over 0.4 s; the body and the first-person view (`_gfEye`, `:1435`) do not. Two faults stack: entry throws away the current up, and the body's turn has no speed limit and no chosen axis.

Leaving is also abrupt (`:1368`): the rotation resets at once and `_vY = 0`, so a jump loses its momentum at a field edge.

## Compared with the tools

| Feature | Galaxy | Catlike | Godot | Unreal | Ours |
|---|---|---|---|---|---|
| Placed fields | yes | yes | yes | user code | yes |
| Shapes | 10 kinds | plane, sphere, box | point, direction | none | sphere only |
| Fade | yes | straight line | inverse square | none | none / line / inverse square |
| Overlap | priority, equal ones add | add all | priority + mode | none | nearest surface wins |
| Invert / hollow | yes | yes | sign | none | no |
| On/off switch | yes | add/remove | yes | none | no |
| Body turn speed limit | blend | yes | user code | user code | no (one frame) |
| 180-degree flip handled | unknown | no | no | no | no |
| Camera has its own up | likely | yes | user code | user code | yes, 0.4 s |
| Ground under feet | mesh | physics | physics | physics | perfect sphere only |
| Wall walking | some levels | no | user code | user code | no |
| Fields act on NPCs and props | yes | yes | yes | user code | player only |
| Server-owned | not relevant | not relevant | not relevant | your job | yes |
