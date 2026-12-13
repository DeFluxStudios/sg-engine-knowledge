# Ranked build plan

Every step lists what the player sees, the Studio control with its default, and a check that must be shown failing once on today's code before it counts. Checks go in the existing `tools/gravity-*-test.js` files. Shared maths goes in engine-math so the browser and server run the same code.

## 1. Fix entering a field from below (the open bug)
- Sees: jumping up into a planet from underneath, the character pitches over head first in about half a second; facing kept; no twist.
- Code: `_gfBegin` keeps the body's current up and rotation instead of resetting to identity and (0,1,0) (`sg-player-controller.js:1374`). When dot(old up, new up) < -0.95, turn about the body's right side, and keep that axis until the turn ends.
- Studio: Player > Gravity > Flip over by: Pitch (default) / Roll.
- Check W11 (fails today): start below a field moving up; record body up each frame; assert no frame turns more than Up turn speed x dt + 1 degree, facing changes less than 5 degrees, and the turn axis stays within 10 degrees of the body's starting right side. Same check as S6 on the server.

## 2. Limit the body's turn speed
- Sees: every change of up is a smooth turn, never a jump.
- Studio: Player > Gravity > Up turn speed, default 360 degrees per second, drag-or-type, no max.
- Check W12 (fails today): put the body in one field, switch to a field at right angles; assert each frame's turn <= speed x dt, and the turn finishes within 90/360 s plus 2 frames.

## 3. First person eases too
- Sees: the first-person view no longer cuts on a flip.
- Studio: Camera > Turn time (existing, 0.4 s) also applies in first person.
- Check W13 (fails today): first-person entry from below; assert the camera never turns more than 2 degrees per frame beyond the eased amount.

## 4. Leaving a field keeps momentum and eases upright
- Sees: jumping out of a planet's reach carries on along the jump and stands up over the turn time.
- Code: `sg-player-controller.js:1368` no longer resets rotation or `_vY`; speed along the old up becomes world speed.
- Studio: no new control (uses Up turn speed).
- Check W14 (fails today): jump through the reach edge; assert the speed just after equals the speed just before within 5%, and no frame turns faster than the limit.

## 5. Blend overlapping fields
- Sees: walking between two planets, the pull shifts smoothly instead of switching at the midline.
- Studio: Scene > Gravity > Combine fields: Add (default) / Strongest. Per field: Priority (default 0; higher replaces lower, equal ones add; Galaxy "combines" equal ones without saying how, so adding is our choice) and Fade distance (default 2 m). Below a small total pull, keep the last up.
- Check GF12 (fails today): sample `sgGravityAt` along a line between two equal fields; assert the direction changes less than 5 degrees per 0.1 m.

## 6. Invert, hollow and on/off
- Sees: inside-out worlds (walk on the inside of a sphere), push fields, fields a switch turns on.
- Studio: per field Invert (off), Inner radius (0), Inner fade (0), On at start (on); a When/If/Do action "Turn gravity field on or off".
- Check GF13 (fails today, lands on the outside): inside an inverted hollow field, a dropped player lands on the inner wall within 0.05 m.

## 7. More shapes, with rotation and scale saved
- Sees: cube planets, donut worlds, walls you walk on.
- Studio: per field Shape: Sphere (default) / Plane / Box / Line / Ring. Rotation and scale are saved (removes the reset at `sg-scene-manager.js:502-504`).
- Check GF14 per shape (fails today, sphere only): the pull at chosen points matches the closest-point formula within 0.01; box corners are rounded (no direction jump over 5 degrees per 0.1 m).

## 8. Real ground on fields
- Sees: bumps, props and slopes on a planet block and carry the player as on flat ground.
- Code: one ground ray along -up against the BVH; snap to ground within a distance; gravity applied every frame (the Godot finding).
- Studio: Player > Gravity > Snap to ground, default 0.5 m.
- Check W15 (fails today): a box placed on a planet stops the walker; a bump raises the feet by its height within 0.05 m.

## 9. Fields act on creatures, NPCs and loose objects
- Sees: animals walk round the planet; dropped items fall onto it.
- Studio: per character or object, Gravity: World down / Nearest field (default Nearest field).
- Check (fails today, falls along world down): a dropped crate inside a field lands on the sphere. Server-owned NPCs use the shared sim core.

## 10. Follow the surface (wall walking) and the planet link
- Sees: a gecko-style character walks up walls; a planet made in the World Creator comes with its own field.
- Studio: per field Shape: Along surface (World Creator plan Step 10: strength 9.8, reach 2 x size); Player > Gravity > Surface smoothing, default 0.15 s.
- Check: walk up a cube's side and over the top edge; assert up stays within 5 degrees of the face normal and no frame turns faster than the limit. The mesh distance comes from a direction grid baked in the Studio (the same data on the server).

## 11. Gravity arrows for checking levels
- Studio: View > Gravity arrows, default Off. Draws the pull at a grid of points.
- Check: arrows present when On, none in play mode.

Order reason: steps 1-4 fix what players hit now and are small; 5-7 open up level design; 8-10 are larger and depend on the BVH and the World Creator.
