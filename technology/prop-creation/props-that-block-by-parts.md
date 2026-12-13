# Props that block by their parts, and lights, swings and gates that react

Written 8 Dec 2026. Branch `feat/upgrades-shop` (not live when written; it follows engine v206).
Tests: `tools/backyard-play-test.js` (W1 to W10), `tools/backyard-server-play-test.js` (S1 to S4),
`tools/studio-build-world-test.js`, `tools/prop-machine-test.js` M3.

## What the engine did before

A placed model stopped the player with one world box around the whole model. A fence with a gap,
a doghouse, a pipe and a table were all solid blocks. The game server did the same and also
treated every player with a model as 1.8 m tall.

## What it does now

- Prop Creator > Player is blocked by: **Its whole box** (default, as before) or **Its parts**.
  The recipe field is `blocks: 'box' | 'parts'`; the saved model carries `sgSolids` (one turned
  box per part).
- Page: `sgSolidParts(mesh)` gives the parts' world boxes, `sgSolidDepth(...)` tests a row of
  balls (the body, nose to tail) against each part's true turned box. The player's one box
  would be as wide as it is long at 45 degrees, so balls are used.
- Parts that end lower than 0.2 m above the prop's foot do not block (a doorsill). Parts that
  move on a joint never block.
- World build: each part is written as a blocker with `part: { inv, half }` (world-to-box
  matrix and half size) and the build carries `bodyHeight`, the player model's standing height.
- Server (`terrain.js partBlocks`): the step's line, between a step over the feet and the head,
  against each part's true box. The line, not its end: a board is thinner than one step. Only
  the middle of the body is checked; the page stops the whole body first.

## Traps found, each one cost a failed test

1. **A running animation swings the nose.** A body box read every frame let the nose jump past
   a thin board and carry the body through. The body size is read while the model stands near
   square to the world and follows slowly.
2. **A ball already through a wall must not hold the body.** A ball that a part cuts off from
   the body's middle counts as clear, otherwise turning round inside a den trapped the player.
3. **Held by a part, the player must still turn.** Without that he could not turn round in a
   doorway (`_heldWant`).
4. **The preview's settings are as old as its last run.** Build World first read the player's
   size from the preview's copy of the config and missed a Model scale changed just before.
   The Studio now sends its current player settings with the export request.
5. **The stale check ignored the player.** A build with such props now hashes the player's
   model and size too (`sourceHash(config, { body: true })`, `sgGame.world.body`). Builds
   without such props keep their old hash, so no existing world turns Stale.
6. **Props placed from the Studio get physics From parts by default.** With scene physics on,
   a gate or swing had a physics body and the no-physics joint player skipped it, so it never
   opened or swung. Joints with Drive Swings or Opens are now kinematic bodies placed by their
   own rule each step. Breaks at force for them weighs the hit itself (speed times mass over
   one step), because no constraint carries a force.
7. **A light must never be removed to switch it off.** A change in the number of lights
   rebuilds every material. Lights that shine When dark or When someone is near are set to
   strength 0 instead.
8. **The model shadow pass made the invisible stand-in body cast a shadow** (v205). A mesh
   whose material is not visible no longer casts.
9. **A character's box is its bind pose, not its size.** The height the build writes for a
   library character is its record's measured height (srcHeightM times scaleToMeters), as the
   page sizes it. The 3-unit fit made a 1.66 m person 3 m tall on the server.
10. **The scene settings test reads every `sc.` in the engine as a scene setting.** Do not
    name another variable `sc` in engine files (`tools/scene-serializer-test.js` S1).
11. **Run the fast tier (`node tools/run-gates.js`) before calling engine work done.** Two of
    its tests were red for a day because only the tests near the change were run.

## Sizes

The hero's model loads about 3 m long. Studio > Player > Model scale 0.3 makes him
0.22 x 0.35 x 0.9 m, a real raccoon, and that is the size the yard props are tested with.

## Not covered

- Start points and level entries are not checked against any wall, parts or whole box.
- The 100-player speed test (`game-server-lib-test.js` K6, A8) goes red under load on this PC
  with or without this work; it was green in the idle nightly run of 8 Dec.
