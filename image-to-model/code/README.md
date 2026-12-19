# Image to model: code drafts

Small standalone code drafts for the first build steps of the image-to-model pipeline (build order B1, B2, B3 and the people step in [../brief-for-cloud.md](../brief-for-cloud.md):70-83). They are meant to be ported into SmokinGames and to plug into its existing functions. They are not a parallel system.

- **Where this sits.** The code is in `image-to-model/code/` because the owner asked for it there. The repo rules normally put code drafts under `procedural/*-code/` or `technology/*-code/`.
- **No AI.** This code is procedural only. It uses no machine-learning models, no weights, no inference and no AI fallback (owner rule, [../brief-for-cloud.md](../brief-for-cloud.md):65).
- **No primitive building.** Nothing here builds shapes from extrude, lathe, inflate or boxes. The 3D result comes from reshaping an existing character base, and `gate.mjs` rejects slab, box, lathe and flat-color results ([../brief-for-cloud.md](../brief-for-cloud.md):66).
- **Plain JavaScript.** Every module is a Node ES module (`.mjs`) with no dependencies and no network use. The library files import nothing from `node:`, so they also run in a browser. Only the tests use `node:test`, `node:assert` and `node:crypto`.
- **Data is passed in.** The SmokinGames manifests are passed in as function arguments. The closest-model tests read the real per-base table `../data/character-bases.json` (read only) and use its entries as fixtures. The other fixtures are small synthetic entries in `test-fixtures/fixtures.mjs`, shaped like the real parts manifest (`../data/parts-manifest-shape.md`).

Line references such as `TFM:8190` come from the brief. TFM is `public/forge/tissue-forge-manager.js` at commit d076410 ([../brief-for-cloud.md](../brief-for-cloud.md):3). In engine v203 that file became `public/creators/character/character-creator.js`, and `forge-rig.js` became `character-rig.js` ([../../forges/forges-today.md](../../forges/forges-today.md)). The engine now also has its own photo cut-out (`public/creators/creature/photo-prep-core.js`) and mask helpers with IoU and silhouette (`photo-shape.js`), which overlap `cutout.mjs` and `measure.mjs`; port against those rather than adding a second copy ([../../technology/animated-objects/engine-today.md](../../technology/animated-objects/engine-today.md)). This code could not see the SmokinGames files, so every link into them is something **the owner must check locally**. The recipe and closest-model sections now use line numbers at commit 546bb56, taken from the local-check answers below.

## Run the tests

Run from the repo root on Node 22 (tested on v22.22.0). All three forms run the same 44 tests:

```sh
node --test image-to-model/code/tests/
node --test 'image-to-model/code/tests/*.test.mjs'
node --test 'image-to-model/code/tests/*.mjs'
```

- **The folder form.** On Node 22, `node --test dir/` runs the folder as one module, which resolves to `tests/index.js`. That small file loads every `*.test.mjs` next to it. Neither glob matches it, so no test runs twice.
- **The fixtures are not in `tests/`.** They moved to `test-fixtures/fixtures.mjs`, so the `*.mjs` glob no longer counts them as a test.

```text
# tests 44
# suites 0
# pass 44
# fail 0
# canceled 0
# skipped 0
# todo 0
```

**Every assertion was seen failing once.** All 176 assertions carry a `// seen failing:` comment.

- **This round (second-round answers and the no-maximum rule): 44 new or changed assertions,** all in `tests/closest-model.test.mjs`.
  - **31 against a real code break**, checked as before: a script applied the break named in the comment to `closest-model.mjs` or `measure.mjs`, ran the test file, confirmed that the failure points at that assertion's line (muting an earlier failing line in the same test where needed), then put the file back.
  - **13 say "flipped assertion"**, each wrapped on its own in `assert.throws(() => { ... })` and seen failing.
  - New tests: slider factor `1 + (s - 0.5) * 2 * range` for all five `RANGE` values; values beyond 1 and below 0 come through unclamped; a warning appears exactly outside 0..1; a factor at or below 0 is rejected; the height slider inverts the root-scale rule exactly; `neckRatio` is read from the JSON and used in matching; `neckLength` is a number when measurable.
  - Changed tests (each has a comment saying why): the old "slider outputs stay within their ranges" became "exact and unclamped, with warnings"; the score-term key check allows `neckRatio`; `neckLength` is now 1, not `null`, for a measurement copied from cool-man's joints. The round-two test "rootScale is used only beyond range" was replaced, because under the no-maximum rule `rootScale` is always 1.
- **The other assertions** are unchanged from earlier rounds and were checked the same way then.
- **Nothing is left over.** After the runs the library files are unchanged and all tests pass.

## recipe.mjs

### `sanitizeImageRecipe(input, draft)`

**What it does.** It checks an image recipe and returns a clean copy. A *recipe* is the small record of everything needed to rebuild the same model again.

- **Fixed fields only.** It keeps only the fields listed in `DEFAULTS` and drops any unknown field.
- **Numbers are clamped.** Each number is forced into its range from `RANGES`. Whole-number fields are rounded. A number that is missing or not a number gets its default.
- **Ids are checked.** Ids must match `ID_PATTERN` (letters, digits, `.`, `_` and `-`, up to 64 characters). A bad id becomes the default value or `null`.
- **Identity comes from the server, never the client.** `sourceHash` and `baseId` are taken only from `draft`, the server's own record of the build. The client's copies are ignored, even when they are valid. This follows `sanitizeRecipe(input, draft)`, which takes `id`, `src` and `credit` from the draft (`src/services/FloraForgeService.js:350` at 546bb56, local-check answer 2). The server works out `sourceHash` from the uploaded picture itself.
- **The picture is never stored.** Only its SHA-256 hash is kept: 64 lower-case hex characters, otherwise `null`.
- **Parts are cleaned.** Each part is `{id, slot, side, pos}`. `side` is `"L"`, `"R"` or `null`, and `pos` is `"front"`, `"back"` or `null`, the same values as the parts manifest (`../data/parts-manifest-shape.md`). Anything else (`''`, `.L`, `left`) becomes `null`. One part is kept per slot, side and pos, so a four-legged donor's four legs all survive. At most 32 parts, sorted by slot, side, pos.
- **It never throws.** Like `sanitizeRecipe`, errors are not raised here. The server route raises its own `ForgeError(status, message)` before sanitising, as `enqueueBuild` does (`FloraForgeService.js:384-389`).
- **Numbers are stricter than the real `num`** (`FloraForgeService.js:338`): only numbers and number strings count; `null`, `true` and `''` get the default. Keep this when porting, and say so.

**Fields.**

| Field | What it holds |
|---|---|
| `version` | Recipe format version |
| `sourceHash` | SHA-256 hash of the source picture (from `draft` only) |
| `seed` | Integer from 0 to 2³²−1 |
| `view` | Which side the photo shows: front, side, back, top or three-quarter |
| `realHeightM` | Real height in meters |
| `category` | The category the user confirmed. It is an open id string, not a fixed list |
| `categorySuggested` | The category that `suggestCategory` suggested |
| `cutout` | Cut-out settings: `bgTolerance`, `minAreaPx`, `simplifyPx`, `connectivity` (4 or 8), `borderPx` and `fillHoles` |
| `symmetry` | `{mirror, axisX, score}` |
| `baseId` | The character base to start from (from `draft` only) |
| `parts` | Chosen parts as `[{id, slot, side ('L', 'R' or null), pos ('front', 'back' or null)}]` |
| `reshape` | `{overall, regions: {head, torso, arms, legs}, limbs: {spine, neck, arm.L, arm.R, leg.L, leg.R}}` |

**Exports.** `DEFAULTS`, `RANGES`, `ID_PATTERN`, `HASH_PATTERN`, `VIEWS`, `SIDES`, `POSITIONS`, `REGIONS`, `LIMB_CHAINS`, `RECIPE_VERSION`, `normSide`, `normPos` and `comparePartKeys`.

**Feeds.** It is modeled on `sanitizeRecipe(input, draft)` in `src/services/FloraForgeService.js:341`. Like that function, the server should run it on every recipe a client sends. A Node runner in the style of `buildRecipe` (`tools/flora-build-core.mjs:903`) would read the clean recipe and write GLBs using `exportGLB` (TFM:8898).

### `mulberry32(a)`

**What it does.** It returns a seeded random-number function that gives floats from 0 up to (but not including) 1. A *seed* is the starting number: the same seed always gives the same sequence.

**Source.** It uses the same algorithm as `mulberry32` in `public/lib/sg-character.js:95`, so the same seed should give the same numbers. It was written here from the public, published algorithm, because that file is not visible from here. **The owner must confirm locally that the two give the same numbers.**

**How it is tested.**

- It is checked against a second implementation written differently (BigInt arithmetic), for seeds 0, 1, 12345 and 4294967295.
- It is also checked against fixed first values. Seed 1 gives 0.6270739405881613 first, which is the value commonly published for mulberry32.

## cutout.mjs

### `cutOut(image, opts)`

**What it does.** It cuts the subject out of a photo taken against a plain or nearly plain background.

**Steps.**

1. **Background color.** It takes the median of each color channel over a thin band of pixels around the picture's edge.
2. **Classify pixels.** It measures each pixel's color distance from the background in CIE Lab, a color space built so that equal distances look about equally different to the eye. The distance used is delta E 1976. A pixel within `bgTolerance` counts as background.
3. **Keep the subject.** It keeps the largest connected region of foreground pixels, joined through 8 neighbors (or 4).
4. **Fill holes.** It fills any holes inside that region.
5. **Trace the outline.** It follows the outer edge with Moore-neighbor tracing, a step-by-step walk around the boundary pixels.
6. **Simplify.** It thins out the outline points with Ramer-Douglas-Peucker, which drops points that lie within `simplifyPx` of a straight line.
7. **Fix the direction.** It makes every outline run the same way round: the shoelace area is positive in image coordinates, where y points down.

**Inputs.** `image` is `{width, height, data: Uint8ClampedArray RGBA}`. `opts` is the recipe's `cutout` block.

**Output.** `{mask, outline: [[x, y], ...], bbox, areaPx, background: {r, g, b}, borderSpread, confidence, lowConfidence, reasons}`.

- `outline` is in pixel units.
- `confidence` falls when the border is not plain, measured by the 90th-percentile color distance of border pixels.
- It is halved when the subject touches the picture edge, and halved again when the subject fills almost the whole picture.

**Also exported.** `largestComponent`, `fillHoles`, `traceBoundary`, `simplifyClosed`, `signedArea` and `rgbToLab`.

**Feeds.** Its outline goes into `measure()`. Its mask and outline can also stand in for the hand-drawn `silhouettePath` that `generateFromSilhouette` reads (TFM:5821). That use is for comparison only: `gate.mjs` rejects the constant-depth slab that function builds (TFM:5854).

## measure.mjs

### `measure(outline, opts)`

**What it does.** It turns an outline into numbers.

**Basic measurements.**

| Value | What it is |
|---|---|
| `heightPx`, `widthPx` | Size of the outline in pixels |
| `aspect` | Height ÷ width |
| `area` | Polygon area |
| `convexity` | Area ÷ convex-hull area. The *convex hull* is the outline a rubber band stretched round the shape would make |
| `perimeter` | Length of the outline |

**Symmetry (`symmetry: {axisX, iou, profileMatch}`).**

- It fills the outline onto a grid whose longest side is 160 cells.
- It tests vertical mirror lines within ±10% of the width around the center, in half-cell steps (rulebook D8).
- *IoU* means overlap ÷ combined area of the shape and its mirror image.
- `profileMatch` compares the left and right half-widths row by row.

**Straightness.**

- It is the share of the outline where a window of 5% of the perimeter stays within 1.5% of that window's length from a straight chord.
- `straightnessReliable` is true only when the perimeter is at least 1,000 px. On smaller outlines, gentle curves read as straight.

**Limb count (`branches`, `limbs`).** It uses the grid, thinned to a skeleton one cell wide with Zhang-Suen thinning.

- An *end* is a skeleton cell where walking once round its neighbors finds exactly one empty-to-filled change. This is the crossing number.
- A *junction* is a cell where that walk finds three or more such changes.
- The crossing number is used instead of a neighbor count because the staircase steps of a thinned diagonal line would otherwise look like false junctions.
- Each end is walked back to its junction. Branches shorter than 8% of the height are pruned away, as rulebook section 3.2 says.
- This method was chosen over convexity defects because it gives each limb a length and still works when limbs touch.

**Body landmarks.** These are measured along the symmetry axis and fit an upright body.

- `head`: the narrowest row in the top 5-35% of the height is taken as the neck.
- Neck length: from that narrowest row down to the first row at least twice as wide (`NECK_WIDEN`), within 15% of the height (`NECK_MAX`), is taken as the neck (see `neckRatio` below).
- `body` ratios to height: `headRatio`, `shoulderRatio`, `hipRatio`, `legRatio` (from the crotch to the feet) and `armRatio` (mean length of the side branches).

**Joint-style ratios (`joints`).** The same field names and definitions as `joints` in `../data/character-bases.json` (its `definitions` block), as close as an outline allows. An outline has no bones, so some are approximations (`JOINT_APPROX`):

| Ratio | From the outline |
|---|---|
| `headRatio` | Top of the head down to the neck row, ÷ height. Taken as measured |
| `shoulderWidthRatio` | 0.75 × outline width at the shoulder row ÷ height. **A guess**: the upperArm joints sit inside the outline, but the base silhouettes are T-posed, so the factor could not be fitted. Needs a check against arms-down outlines of the bases |
| `hipWidthRatio` | 0.472 × outline width at the hip row ÷ height. 0.472 is the median over 18 bases of `joints.hipWidthRatio ÷ silhouette.hipRatio` |
| `legRatio` | (feet to crotch) ÷ height + 0.082. 0.082 is the median over 19 bases of `joints.legRatio − silhouette.legRatio`: the hip joints sit above the crotch |
| `armRatio` | Mean skeleton side-branch length ÷ height. Taken as measured, though the joint ratio stops at the hand joint, not the fingertip |
| `neckRatio` | (first row at least 2× the narrowest neck width, below it) − (narrowest neck row), ÷ height. **An approximation**: the head joint is taken at the narrowest neck row and the neck joint at the shoulder line, so it measures the visible neck, not the bone. `null` when there is no narrow neck or no widening within 15% of the height; closest-model then skips the neck term |
| `trunkRatio` | 1 − `headRatio` − `legRatio`. The file's `torsoRatio` is a sum of bone lengths that an outline cannot see, so it is not used |

**Meters.** If `opts.realHeightM` is given, the result also has `meters` (meters per pixel, height, width, area and head).

### `suggestCategory(measurements, opts)`

**What it does.** It returns `{suggested, scores, reasons, measured}`.

- **The rules are data.** The rules of rulebook section 3.2 are stored as data (`CATEGORY_RULES`) and checked from top to bottom. The first rule that fully matches becomes the suggestion.
- **Every category gets a score.** `scores` gives each category the share of its conditions that are met: prop-boxy, prop-round, rock, humanoid, quadruped, bird, serpent, tree, prop-flat and blob.
- **The user decides.** The suggestion is a plain string that the user confirms or replaces. It is not a fixed dropdown. It goes into `recipe.category` and `recipe.categorySuggested`.

## closest-model.mjs

### `pickClosestModel(measurements, opts)`

**What it does.** It picks the existing character base and parts closest to the measured outline, and works out how to reshape the base with the controls SmokinGames already has.

**Inputs (`opts`).**

| Option | What it is |
|---|---|
| `bases` | `../data/character-bases.json`, or its `bases` array. Each entry has `id`, `file`, `sex`, `older`, `heightM` and `joints` |
| `partsManifest` | The parts manifest: a flat array of `{id, slot, side, pos, base, refHeight, …}` |
| `category` | The confirmed category |
| `realHeightM` | The real height in meters |
| `prefer` | Optional soft preference: `{sex, older}` |
| `slots` | Optional list of the slots to fill |

**How bases are scored.**

- **On the `joints` ratios, not the silhouette.** The terms are `headRatio`, `shoulderWidthRatio`, `hipWidthRatio`, `legRatio` and `armRatio` (`MATCH_KEYS`) from `measure()`'s `joints` against each base's `joints`, plus log height against `heightM`. The `silhouette` numbers are T-posed and are not read (local-check answer 5).
- **Weighted squared differences** (`WEIGHTS`). A base value that is missing or not positive pays a small fixed cost instead. That covers the dnc44 pair, whose `headRatio` is negative and flagged in `warnings`.
- **No family words.** `family` is `realistic`, `stylized` or `textured` and says nothing about body shape, so it is not read.
- Equal scores are ordered by id.

**Fuse bases must go.** `../data/character-bases.json` still lists `fuse-civilian-1`, `fuse-civilian-2` and `fuse-woman`, so `closest-model.mjs` can pick them, but [../../procedural/license-verification.md](../../procedural/license-verification.md) says these three Fuse characters must be removed. Exclude them before porting.

**No four-legged bases.** All 20 bases are humanoid (local-check answer 3). For `category: 'quadruped'`, or a measurement with no body ratios, it returns `{baseId: null, reason: 'no matching base: …'}` and does not throw. A four-legged result has to come from parts or a creature.

**How parts are chosen.**

- A center part (`side` null) per slot: parts cut from the chosen base score best, then parts whose `refHeight` is close to the base height. Ties go by id.
- Sided parts come from one donor per slot, and the donor keeps one part per distinct `(side, pos)`. So the fox's four legs (front L, front R, back L, back R) all survive. A donor without both sides pays a penalty.
- Each part is `{id, slot, side, pos}` with `side` `"L"`, `"R"` or `null` and `pos` `"front"`, `"back"` or `null`.

**Output.** `{baseId, baseUrl, kind, parts, reshape, appearance, warnings, rootScale, proposedLimbAxes, scoreBreakdown}`.

**Matching.** Bases are scored on height and the `joints` ratios in `MATCH_KEYS`, plus `neckRatio` (`joints.neckRatio` in `../data/character-bases.json`) when both the measurement and the base have it.

- `baseUrl` is `'/sg-assets/characters/' + file`, the URL `startFromBase(url)` takes (TFM:8249, built at TFM:8210-8211, at 546bb56).
- `reshape` has the recipe's shape: `overall` (target ÷ base height, 0.25-4), `regions` (head, torso, arms, legs: measured ÷ base joints ratio, 0.7-1.3; torso uses `hipWidthRatio`), `shoulders`, and `limbs`.
- `appearance` holds the five `sgApplyAppearance` sliders (see below), and `warnings` lists any value outside the tuned range. `rootScale` is kept for the interface and is always 1: the `height` slider alone carries stature.
- `proposedLimbAxes` is a proposal, see below.

**Slider values: no maximum, warnings instead of clamps.** The sliders are `height`, `build`, `shoulders`, `muscle` and `headSize` (`public/lib/sg-character.js:47`), 0.5 untouched. The owner's rule (Oct 2026) is that no control has a maximum: the Studio's range sliders become drag-or-type number fields. So each value is the exact one the measurement needs and may go below 0 or above 1.

- **The formula.** A slider `s` scales by `factor = 1 + (s - 0.5) * 2 * range` (`sliderFactor`), and the code inverts it exactly (`factorToSlider`). The ranges are `RANGE` from `sg-character.js:52-58`: height 0.14, build 0.22, shoulders 0.18, muscle 0.20, headSize 0.12, each the full push at 0 or 1.
- **Height** is a root scale (`buildWarp` skips it, `sg-character.js:173`), so it is linear in stature with the same formula and range 0.14.
- **Warnings, not clamps.** A value outside 0..1 (`TUNED_RANGE`, the range the engine was tuned for) adds `{slider, value, warning: 'outside the tuned range: joints may poke through the skin'}` to `warnings`. Warnings are data, not errors.
- **The one maths limit.** A factor must stay above 0. A slider or factor that would give a factor at or below 0 is **rejected** with a `RangeError` (chosen over a warning, because a zero or negative scale flattens or turns the mesh inside out). A measurement cannot cause this, since every measured factor is a ratio of positive lengths.
- **Appearance uses the unlimited ratios.** The recipe-shaped `reshape` keeps its 0.7-1.3 and 0.25-4 ranges, but the appearance values are worked out from the same ratios without those ranges.

| Slider | From | Range (`RANGE`) |
|---|---|---|
| `height` | target height ÷ base height | 0.14 |
| `build` | `hipWidthRatio` ratio | 0.22 |
| `shoulders` | `shoulderWidthRatio` ratio | 0.18 |
| `headSize` | `headRatio` ratio | 0.12 |
| `muscle` | nothing: always 0.5, an outline cannot show muscle | 0.20 |

**`proposedLimbAxes`: a proposal for the owner.** Bases keep their own skeleton, so `applyHumanoidRig` (TFM:952) and `_autoWeight` (TFM:10133) refuse to reshape them (answer 6). The only route is the appearance warp, and it has no limb-length slider. So limb lengths are returned separately, each measured ÷ base ratio clamped to 0.7-1.3: `armLength` (`armRatio`), `legLength` (`legRatio`), `torsoLength` (1 − head − leg on both sides) and `neckLength` (measured ÷ base `neckRatio`, or `null` when either side lacks it). They only become usable if the owner adds these axes to `buildWarp` (`sg-character.js:168`) from the same anchors, and widens the gate that keeps every CANON joint inside the mesh (`sg-character.js:49-51`).

**Also exported.** `CANON` (the 21 joints of `tools/character-rig.cjs:18-24`), `CHAINS`, `MATCH_KEYS`, `WEIGHTS`, `SLIDERS`, `RANGE`, `TUNED_RANGE`, `sliderFactor`, `factorToSlider`, the range constants, `pickParts`, `makeReshape`, `toAppearance` and `proposeLimbAxes`.

**Feeds.**

- `baseUrl` goes to `startFromBase(url)` (TFM:8249).
- `parts` are placed, then joined and weighted by `autoWeight` through `_joinPlacedParts` (TFM:10065, TFM:10072). Placed parts do go through it; the base does not.
- `appearance` goes to `sgApplyAppearance(root, entry, appearance)` (`sg-character.js:481`), as the Forge does from `_applyChar` (TFM:6689).
  `rootScale` is always 1 now.

## gate.mjs

### `qualityGate(result, thresholds?)`

**What it does.** It rejects low-quality shape building.

**Input.** `{positions: Float32Array, indices?, colors? (3 or 4 per vertex, 0-1 or 0-255), texture?: {width, height, data}}`.

**Output.** `{pass, failures: [{rule, value, threshold}], stats}`.

**Rules.** The axes come from *PCA* (principal component analysis: the directions in which the vertices spread most, found here with a Jacobi eigen-solver).

| Rule | How it is detected | Fails when |
|---|---|---|
| `slab` | Checked on each PCA axis and each world axis. It measures the area of walls running parallel to the axis plus caps lying flat on its two end planes. This catches any constant-depth extrusion | ≥ 90% of the area |
| `box` | It groups face directions into clusters, 10° apart. Up to 6 clusters that are pairwise parallel or at right angles must cover the area | ≥ 90% of the area |
| `lathe` | A *lathe* shape is a surface of revolution, like a vase turned on a lathe. For each PCA axis, it measures how much the distance from the axis varies within 64 height slices, compared with the mean distance | ≤ 0.02 |
| `flat-color` | It looks at vertex colors, or else texture pixels. The largest per-channel standard deviation must reach 0.02, and there must be at least 3 different colors. A mesh with no color data also fails | Below either limit |

**How it is tested.**

- A box, an extruded star-shaped slab, a lathe and flat-colored meshes all fail.
- A lumpy sphere, a flattened lumpy sphere and a six-blob creature (torso, head, two arms and two legs) all pass.

**Feeds.** It runs on the arrays of the reshaped base before `exportGLB` (TFM:8898), and before the LOD builder (`tools/build-character-lods.js:86`).

## Local checks: answers

Checked on SmokinGames at commit `546bb56` (engine v112) on 10 Oct 2026. File and line references in this section are at that commit. TFM line numbers have moved since d076410, which the sections above still use.

1. **mulberry32 gives the same numbers: Confirmed.**
   - `../data/check-mulberry32.mjs` loads the real function from `public/lib/sg-character.js:95-103` and compares 20 draws each for seeds 1, 42 and 123456. All 60 are equal.
   - Seed 1 gives 0.6270739405881613 first in both.
   - Run it with `SG_DIR=<SmokinGames repository root> node image-to-model/data/check-mulberry32.mjs`.

2. **Same conventions as `sanitizeRecipe`: Partly.** The real function is `src/services/FloraForgeService.js:341-377`, with its number helper at `:338`. Differences to fix:
   - **The `draft` argument.** `sanitizeRecipe(input, draft)` never takes identity from the client: `id`, `src` and `credit` come from the server's own draft record (`:350`). Here `sourceHash` and `baseId` come from the client. Add a `draft` argument; the server works out `sourceHash` from the uploaded picture and passes it in, ignoring the client's copy.
   - **Error reporting.** Both never throw. In SmokinGames the errors are raised by the caller `enqueueBuild` (`:384`) as `ForgeError(status, message)` (`:386`, `:388`), before `sanitizeRecipe` runs (`:389`). No change is needed in the sanitizer; the server route raises its own `ForgeError`s.
   - **Numbers.** The real `num` (`:338`) uses `Number(v)`, so `null`, `true` and `''` become 0 or 1 and are then clamped. Here only numbers and number strings count, and anything else gets the default. Stricter is fine; say so in the port.
   - **Rounding.** The real one rounds only fields that must be whole (`tris`, `:345`). Here `seed`, `minAreaPx` and `borderPx` are rounded, which is right for them.
   - **Optional fields.** The real one leaves optional fields out when they are not sent (`:352-375`). Here every field is always filled. Keep it always full, so two recipes compare field by field.
   - **Parts key.** One part per `slot` and `side` (`recipe.mjs:81-82`) drops the second leg on each side of a four-legged donor, whose legs have `pos` `front` and `back`. Add `pos` to the key. See item 4.

3. **The real `family` values: Wrong guess.**
   - All 20 bases in `public/sg-assets/characters/manifest.json` have `family` `realistic`, `stylized` or `textured`. There are 20 bases, not 17.
   - None is four-legged, so `QUADRUPED_FAMILY` (`closest-model.mjs:35`) never matches and every base counts as humanoid. That is correct, but by accident.
   - Four-legged models exist only as part donors (`source` `fox` and `kenney-animal` in the parts manifest) and as the 6 creatures in `public/sg-assets/creatures/manifest.json`, which have no joints or proportions.
   - The per-base table is `../data/character-bases.json`, with `id`, `file`, `label`, `family`, `sex`, `older`, `heightM` and `restPoseOk`.

4. **The shape of the parts manifest: Partly.** The full shape, with 3 real entries and the creature manifest, is in `../data/parts-manifest-shape.md`.
   - It is a flat array of 326 entries. The by-slot object form never occurs.
   - `side` is only `"L"`, `"R"` or `null`. The code turns `null` into `''` (`closest-model.mjs:122`), so that works. `.L` and `left` never appear.
   - **Missing: `pos`** (`"front"`, `"back"` or `null`) on four-legged legs. The picker and the recipe both need it.
   - Torsos carry `sockets` (the CANON joints that parts join at). Every other part carries `mount` `{point, normal, up}`.

5. **Per-base body proportions: Done.**
   - `../data/build-character-bases.mjs` writes `../data/character-bases.json`. Run it with `SG_DIR=<SmokinGames repository root> node image-to-model/data/build-character-bases.mjs`; it takes about 6 seconds and changes nothing in SmokinGames.
   - It skins each GLB's vertices at rest (joint world matrix times inverse bind matrix) and finds the 21 CANON joints by the names the manifest stores. Those names come from `resolveRig` (`tools/character-rig.cjs:127`) and `runtimeJointName` (`:204`).
   - **Heights check out.** The skinned height agrees with the browser-measured `srcHeightM` within 1% for all 20 bases (`heightCheck`).
   - **Two sets of numbers per base.**
     - `silhouette` is `measure()` itself, run on the traced front outline of the skinned mesh drawn 1,000 px tall. It compares one to one with a photo.
     - `joints` comes from the bones: `headRatio`, `shoulderWidthRatio`, `hipWidthRatio`, `legRatio`, `legChainRatio`, `armRatio` and `torsoRatio`, each divided by the height. The file lists every definition.
   - **Caution: the silhouette is the authored pose.** Most bases are authored in a T-pose and the runtime lowers the arms (`restPose.ok`). So the silhouette's shoulder, arm and aspect numbers do not match an arms-down photo. Match on the `joints` numbers until the outline is drawn in the relaxed pose.
   - **Caution: dnc44-male and dnc44-female have suspect joints.** Their head joint sits above the top of the mesh, which gives a negative `headRatio`. The file flags them in `warnings`. Both are `older` bases.
   - `pickClosestModel`'s `proportions` option wants a flat `{aspect, shoulderRatio, ...}` per base. Build it from `joints` when porting.

6. **`startFromBase` and applying `reshape`: Wrong assumption.**
   - **It takes a URL, not an id.** `startFromBase(url)` (TFM:8249) imports that URL. The start list builds it as `'/sg-assets/characters/' + entry.file` (TFM:8210-8211), and the base is recognized by matching that path against the manifest (TFM:6670). So map `baseId` to `'/sg-assets/characters/' + file`.
   - **`applyHumanoidRig` and `autoWeight` do not run on a base.** A base is a rigged GLB, so importing it adopts its own skeleton (`_adoptImportedRig`, TFM:6480, sets `skeletonAdopted` at TFM:6485).
     - `applyHumanoidRig` (TFM:952) refuses through `_refuseOnOpened` (TFM:953, TFM:9822): "This character keeps its own skeleton - add parts to it instead".
     - `_autoWeight` (TFM:10133) refuses on an adopted rig (TFM:10139) and keeps the base's own weights.
     - So "scale bones, then call those two" is not a route for bases. Those functions are for bodies the Forge builds itself.
   - **The route that exists is the appearance warp.** `sgApplyAppearance(root, entry, appearance)` (`public/lib/sg-character.js:481`) bends the geometry in the frame of the manifest's `anchors`, through `buildWarp` (`sg-character.js:168`). The Forge calls it from `_applyChar` (TFM:6689). Its sliders are `height`, `build`, `shoulders`, `muscle` and `headSize` (`sg-character.js:47`), each 0 to 1 with 0.5 untouched, limited by `RANGE` (`sg-character.js:52-58`).
     - `reshape.overall`: the `height` slider (range 0.14). Superseded by the second-round answers and the no-maximum rule: height alone carries stature, see the closest-model section.
     - `regions.head` maps to `headSize`, `regions.torso` to `build`, and the shoulder ratio to `shoulders`.
     - **Limb length has no slider.** `reshape.limbs` (arm and leg chain length) needs new axes in `buildWarp`, built from the same anchors, and the existing gate that every CANON joint stays inside the mesh after an extreme warp (`sg-character.js:49-51`) must cover them.
   - **Placed parts do go through `autoWeight`.** `autoWeight` (TFM:10065) joins placed parts first, through `_joinPlacedParts` (TFM:10072). That part of the brief is right.

7. **Tuning the thresholds: Still open.** It needs the 50 labeled silhouettes ([../evaluation-against-our-tools.md](../evaluation-against-our-tools.md):101) and a run of `qualityGate` over the real library models. Nothing here measured it.

8. **Minimum photo size: Still open, with one data point.** The base outlines drawn 1,000 px tall all have perimeters far over 1,000 px. So a subject at least 1,000 px tall in the photo is enough for the straightness reading.

**Test runner note (done).** The fixtures file was moved out of `tests/` to `code/test-fixtures/fixtures.mjs`, so the test folder holds only tests and the `index.js` loader. The suite now has 44 tests.

## Still to check locally

1. **Shoulder factor.** `JOINT_APPROX.shoulderFactor` (0.75) is a guess. Draw the bases' outlines in the relaxed (arms-down) pose and fit it, as was done for the hip and leg numbers.
2. **Limb axes.** Whether to add `armLength`, `legLength`, `torsoLength` and `neckLength` to `buildWarp`.
3. **Neck approximation.** Check `neckRatio` from outlines (`NECK_WIDEN` 2, `NECK_MAX` 0.15) against the bases' `joints.neckRatio` with arms-down outlines.
4. **Draft wiring.** The server route passes `{sourceHash, baseId}` as `draft`, with `baseId` checked against the character manifest.
5. Items 7 and 8 above (thresholds, minimum photo size) are still open.

License: MIT, SmokinGames Dev.

## Answers to the second round of local checks (10 Oct 2026, smokingames 546bb56)

1. **Slider ranges are real, from public/lib/sg-character.js:52-58 (RANGE):** height 0.14, build 0.22, shoulders 0.18, muscle 0.20, headSize 0.12, each the full push at slider 0 or 1 from 0.5. So build is +/-22%, shoulders +/-18%, headSize +/-12%, not 14% each. Clamping to 0.25-0.75 is not needed; the warp keeps joints inside the mesh across the full 0-1 range (the gate in sg-character.js:49-58).
2. **Height is a root scale** (buildWarp skips it: sg-character.js:173), so its effect is linear in stature: scale = 1 + (h - 0.5) * 2 * 0.14.
3. **Muscle** stays 0.5 from an outline: agreed.
4. **Neck length** is now in data/character-bases.json as joints.neckRatio (neck joint to head joint, over height), regenerated by build-character-bases.mjs.

**Done in the code (this round).** Answer 1: `RANGE` replaces the old stand-in span and the 0.25-0.75 clamp is gone. Answer 2: height uses `1 + (h - 0.5) * 2 * 0.14`, inverted exactly. Answer 3: `muscle` stays 0.5. Answer 4: `neckRatio` is estimated by `measure()`, matched on in `pickClosestModel`, and gives `proposedLimbAxes.neckLength`. A later owner rule (no control has a maximum) then removed every appearance clamp: values outside 0..1 come back with warnings, and `rootScale` is fixed at 1.
