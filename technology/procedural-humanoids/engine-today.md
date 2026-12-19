# Engine today: what we have for a humanoid maker

> **Out of date (13 Dec 2026):** this page measures engine v150; a procedural person maker (`sg-person-maker.js`) with an outfit module has since been built, so "nothing humanoid is made from numbers" and the missing person body type no longer hold. See [character-from-parts engine today](../../forges/character-from-parts/05-engine-today.md), [layered clothing engine today](../../rigging/layered-clothing/04-engine-today.md) and [skin bending engine today](../../rigging/skin-bending/04-engine-today.md).

Read from the smokingames code at 0bfcba8 (engine v150), no changes. Line numbers were checked against that commit on 30 Oct; the rig flow ranges in `character-creator.js` are approximate.

## Creature Creator (`public/lib/sg-creature-maker.js`)
- `makeField(r, seed)` (:438) turns a recipe into one blended distance field from a top line and belly line (`profile`, `bellyLine` :420-435), a width profile and leg chains; muscle and joint knobs :454-470.
- `field(recipe)` (:1266) public entry.
- `meshField(f, B, h, sym, smooth)` (:1388) meshes any field: `march` (:778), mirror-weld, smoothing. Main reuse piece.
- `meshShape` / `meshFinish` / `meshPlan` / `coarseLayers` (:1281-1376): levels of detail; `shapeKey` (:1276) keeps the shape on coat-only edits; worker builds (`creature-build-worker.js`).
- `BODY_TYPES` (:198): four, two (kangaroo, horizontal), none, wings, fish. No upright human.
- Coat: `BASE_COAT` (:1036) animal regions; `PATTERN_KINDS` (:1035); `coatColors` (:1176); `furShells` / `furCost` (:1240-1258); `photo-coat.js`.

## Creature rig (`public/creators/creature/creature-rig.js`)
- `rigOf(recipe, raw)` (:56) places joints from the recipe; `rigFromSurface` (:93) falls back to `fitQuadruped`.
- `skinWeights` (:145), `SKIN_DEFAULTS` (:144); `twoBone` (:235).
- `posePoints` / `poseClip` / `groundClip` (:264-491): Sit, Lie, Stand up, four-legged only. Moves retargeted through `fox-clips.js`.

## Character Creator (`public/creators/character/`)
- Starts from library GLB bases in `public/sg-assets/characters/` listed in `manifest.json` (20 entries, 10 current; the other 10 are retired and open their stand-in base instead). Nothing humanoid is made from numbers. (History, v150 only: a procedural person maker, `sg-person-maker.js`, has since been built; see [character-from-parts engine today](../../forges/character-from-parts/05-engine-today.md).)
- `character-rig.js`: 21-joint biped `CANON`, `PARENT`, `BONE_NAME`, `AIM` (:19-44), `LIBRARY_REST` (:51); `fitHumanoid` (:163), `sampleSurface` (:129); `templateHumanoid` (:446) height ratios; `SLOTS` (:487-516) with `chainOf`, `contactCanon`, `slotOfCanon` (:524-553); `fitPart` (:632), `bodySockets` (:729), `partContact` (:796); `detailBones` / `FINGERS` (:864-865); `orientBones` (:924); `QUAD_CANON` / `fitQuadruped` (:995-1063) shared with the creature rig.
- `character-creator.js`: rig flow :986-1141; parts by slot :1194-1252, placement :1329-1453; `Face.Up.L/R` at :143 are only entries in an idle sway move (the face bones come with the library bases, not made in code); `:35` is `_forgeStandInUrl`, which maps retired base files, including their `lods/` side-cars, to the stand-in. The side-cars themselves are built by the command-line tool `tools/build-character-lods.js` with `meshopt_simplifier`.
- No clothing or hair fitting code exists; clothes come baked into library bases. (History, v150 only: an outfit module, `sg-person-outfit.js`, has since been built; see [layered clothing engine today](../../rigging/layered-clothing/04-engine-today.md).) `SLOTS` holds body parts only (head, torso, arm, leg, tail, wing): there is no hair, clothing or prop slot yet.

## Reusable as is
1. `meshField`, `march`, mirror-weld.
2. `meshPlan`, `coarseLayers`, the build worker, shape kept on coat edits.
3. `coatColors`, patterns, `furShells` (with humanoid regions).
4. The `rigOf` idea, outputting `CANON`, so every humanoid clip and the existing checks work.
5. `skinWeights`, once a humanoid `segments()` and side rules exist.
6. `templateHumanoid` ratios as recipe defaults.
7. `fitPart`, `bodySockets` and the slot idea for hair, clothes, props (new slots must be added to `SLOTS`).
8. `orientBones` + `LIBRARY_REST` so library moves play.
9. The simplifier inside `tools/build-character-lods.js` (today a command-line tool; it needs a Studio button).
10. `photo-coat.js`, `photo-shape.js`, `from-photos.js` (need humanoid landmarks).

## Missing
- An upright humanoid recipe (pelvis, ribcage, shoulders, neck, profile along the height).
- Arm chains with clavicle and five-finger hands; planted feet with heel and toe.
- Human head and face: skull, eye sockets, lips, ears, face bones made procedurally.
- Humanoid coat regions: skin, lips, brows, nails, clothing areas.
- Procedural hair (cards or spikes); fur shells suit only short hair.
- Clothing grown from the body with copied weights.
- A humanoid `rigOf` and Sit, Lie, Stand rules for a person.
- A person body type in the Creature Creator UI.

## Where to share code
- Move the field and mesh core into a body-agnostic module; each recipe supplies only its `makeField`.
- Put a recipe-driven `rigOf` for both body plans next to `CANON` and `QUAD_CANON`.
- Generalize `skinWeights` and `twoBone` to any bone table.
- One coat engine taking a region list (animal set or humanoid set).
- One LOD tool and one parts-by-slot system for both creators.

Note: `procedural-characters.md`, cited in `creature-rig.js:19`, was not found under `docs/`.
