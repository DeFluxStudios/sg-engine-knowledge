# Our engine today

## What exists now (6 Dec 2026, smokingames 1f8cf6e, engine v203)

| Area | Where | State |
|---|---|---|
| Body style | `ANIMAL_STYLE` public/lib/sg-creature-maker.js:366, `stylizeAnimal` after it; control src/views/developer/creature-creator.html:84-86 | Stylized or Realistic for any animal body with legs. Head size is its own number (27 percent of height). A recipe with no style is Realistic |
| Eyes | Stylized face pieces: eye white, iris, pupil, highlight. Realistic four-legged bodies get a highlight too, sg-creature-maker.js:1848-1849; switches creature-creator.html:94-95 | Highlight on by default |
| Blink and glance | Bones Eye_L and Eye_R made at save (`extraBones`, creature-rig.js); moved in play by `sgTickSecondary`, public/lib/sg-character.js:829-840 | A blink of 0.18 s every 2 to 6 s, a glance every 1 to 4 s. Only bones the Creator marked are moved. Models saved before 5 Dec need saving again with Skeleton on |
| Cute check | public/creators/creature/cute-check.js; `CUTE_BANDS` sg-creature-maker.js:2529, `measureCute` :2536 | Seven ratios beside editable bands |
| Outline check | public/creators/creature/outline-check.js; `outlineOf` sg-creature-maker.js:2473 | Front, side, and front with the top half hidden, with Fill and Roundness |
| Look-alike check | outline-check.js, `LOOK_DEFAULTS` and `lookAlikePairs` | Alike when the outlines (front and side averaged) overlap at least 0.85 AND the average coat colors are closer than 20 (CIE Lab distance). Compare with My saved creatures or Shared library; Save compares with both |
| Squash and stretch | Walk, Run and Hop of a Stylized pastry body, creature-rig.js:748-767; control creature-creator.html:140 | Pastry bodies only. An animal body with no pastry has none |

Gates: cute-check-test, outline-check-test, lookalike-color-test, creature-eyes-ears-test (tools/). The last two were green in the nightly run of 6 Dec. FoxCraft 2.0's Wolf was recolored after the check flagged it with the Coyote (72561de).

Limits: the color test uses one average coat color, so two animals with the same average but different markings can read as alike. Crowd bodies do not blink. Not measured: whether players can tell the animals apart.

# History: smokingames at e0b704b, 2 Nov 2026

The rest of this page is the older reading. Its line numbers have moved, and the table above replaces its claims on those seven areas.

Paths are relative to the smokingames workspace. Line numbers come from a read pass; figures from plans were not re-run.

Summary: there is no general stylized creature system. The cute style exists only as a written Pastry Cats plan. The creature builder has one style, realistic anatomy. Only the person maker has a Stylized / Realistic choice.

## On paper only (Pastry Cats)
- `docs/games/pastry-cats/cute-cat-style.md` (88 lines): owner target "Nintendo Wii-era style cats" (:3-4); style rules table (:23-35): head about 25-30% of height against about 15% realistic, short thick neck, shorter thicker legs, round paws, thicker tail, big eyes with a strong highlight, short muzzle, larger rounded ears, clean colors, bouncier gait; no copying rule (:37); build method (:41-46): pastry is the closed body, head and limbs placed by casting onto its surface; planned controls (:50); fail-first tests (:54-57); owner decisions (:84-88): Stylized default, Realistic kept, light fur in wind, four legs default.
- `docs/games/pastry-cats/cat-model-quality-plan.md` (108 lines): 11 steps. Quality panel of 26 checks (planned report: 396 open edges, 71% thickness at the worst bend, 48.1 degree fold, 18 fail / 6 unknown / 2 pass); separate eyes at 0.28 of head width (today 0.19); skinned pastry; coat presets; triangle budgets 35,000 / 12,000 / 4,000 at close, 15 m, 30 m; a Cast maker with an outline difference check.
- `docs/games/pastry-cats/prior-art-breeds-and-flavors.md:41` (Mofusand look), `2026-10-30-game-plan.md:20,56,90` (look and clean words).
- Nothing on shape language, outlines or cute proportions in `docs/design`.

## In the code
| Area | Where | State |
|---|---|---|
| Creature body | `public/lib/sg-creature-maker.js` `field()` ~:1266, `meshField()` ~:1388, `partOf` :1203 | One blended realistic shape; no body style setting |
| Presets | `PRESET_NUMBERS` :169-178 (fox, raccoon, cow, pig, sheep, deer, dog, cat); cat :177; ranges :191 | Measured animals; no cute preset, no head share number |
| Body types | :199-212 | Four legs, two legs, no legs, wings, fish; an open list |
| Eyes | :522, :526, :600-605, :717 | Carved into the head; cannot look around or blink |
| Coat | `PATTERN_KINDS`, `patternPoint` (export :1670), cat stripes :1071 | Works |
| Fur | `furShells()` :1241, `furCost()` :1240; off by default `public/creators/creature/creature-creator.js:13` | Preview only, not saved, no wind |
| Food bodies | `public/lib/sg-pastry.js` `KINDS` :34-44, toppings :45, `LOOK` :47+ | 20 kinds from maths; a good reusable base |
| Pastry join | `public/creators/creature/creature-pastry.js` :19, :36, :84, `hideBody()` :118 | Rigid on the Spine bone; shoulder and hip lumps poke through |
| Person Look | `public/lib/sg-person-maker.js:62` `LOOKS` stylized head 1/5, realistic 1/7.5; default :68; dropdown `person-mode.js:42` | The one existing style switch: the pattern to follow |

## Tests
22 `tools/creature-creator-*-test.js` files (body, types, coat, rig, save triangles, speed, auto-rig, refusal); `tools/make-pastry-cat.js` builds the cat by clicking (starts from the Dog preset, older than the cat preset). No proportion, poke-through, outline or readability test exists; `creature-quality.js` does not exist.

## Missing for reusable cute creatures
1. ~~A Body style choice (Realistic / Stylized) for creatures.~~ Built.
2. Separate eye pieces: built for Stylized bodies. Eye and nose choices for all creatures were not checked again.
3. Any closed body (pastry, toy shape) as the body, with head and limbs cast onto it.
4. Squash and stretch: built for pastry bodies only.
5. Fur saved with the model, moving in wind.
6. ~~A Cute check and an Outline check.~~ Built.
7. Shape families (round, square, triangle) as recipe defaults.
8. Cute presets beyond the cat: toy body, generic food creature.
9. The planned Quality checks.
