# Plan: procedural humanoid maker in the Studio

> **Out of date (13 Dec 2026):** much of this plan has since been built as the person maker (`sg-person-maker.js`) with an outfit module and an Island Dad preset, and it uses heat-diffusion weights rather than the geodesic voxel binding default named here. See [character-from-parts engine today](../../forges/character-from-parts/05-engine-today.md) and [layered clothing engine today](../../rigging/layered-clothing/04-engine-today.md).

Same method as the animal recipe: numbers make a body, the body knows its own joints, the coat is separate, and the output is the existing 21-joint biped so every move plays. Procedural only, our own code, no GPL files, everything made by clicking in the Studio, every option a Studio control with the recommended default.

## Build steps

1. **Shared core module.** Move `meshField`, `march`, noise, `profile`, `sampleCurve`, mirror-weld, smoothing and the worker plan out of `sg-creature-maker.js` into `sg-body-core.js`. Animals import it unchanged.
   Test first: animal recipes hash to the same vertex data before and after the move (fails until the module exists).
2. **Humanoid recipe and skeleton.** `humanRecipe` with height in meters, leg ratio, arm span, shoulder, waist and hip widths, defaults from `templateHumanoid`. A humanoid `rigOf` places `CANON` joints from it, rest pose A (T as option).
   Test first: every `CANON` name exists with the `PARENT` table; joint heights match the ratios within 1 cm; left and right mirror exactly.
3. **Template body.** Rings swept along each bone, blended at joints into one all-quad mesh; three loops at elbows and knees.
   Test first: no triangles, no holes (closed edge check), no self-overlap at the A pose.
4. **Body shape sliders.** Our own region-limited targets: weight, muscle, age, belly, chest, neck, buttocks, plus free numbers per region.
   Test first: a belly change moves no vertex above the chest or below the hips.
5. **Head and face.** Template skull, eye sockets, lips, ears; about 20 face points moved by sliders; thin-plate-spline warp. Face bones `Face.Up.L/R` placed from the points.
   Test first: moving the nose point leaves ear vertices still; face stays mirrored when symmetry is on.
6. **Hands and feet.** Five finger chains matching `FINGERS` (three plus thumb option), knuckle loops, grip, pinch, point, open poses; planted foot with heel and toe.
   Test first: each finger is its own chain with no shared vertices between neighbors; grip pose closes without fingers passing through each other.
7. **Weights and skinning.** Exact weights from ring ownership, smoothed joint zones; dual quaternion skinning default; geodesic voxel binding for extras.
   Test first: every vertex has weights summing to 1; elbow at 120 degrees keeps at least 70 percent of its rest thickness.
8. **Moves.** `orientBones` + `LIBRARY_REST`; play every library humanoid clip; Sit, Lie, Stand up rules for a person.
   Test first: every library clip plays on a made body with no missing bone warnings; feet stay on the ground in idle.
9. **Coat regions.** Humanoid region list (skin, lips, brows, nails, eyes, each clothing area) in the shared coat engine; skin noise with matching color and bump.
   Test first: every vertex belongs to exactly one region; animal coats unchanged.
10. **Hair and beard.** Shell hair and beard from painted areas with noisy edges; spiky hair from evenly spread scalp points with a comb direction; hair cards for long styles; all as slot parts.
    Test first: no hair point inside the head; hair follows the head bone when it turns.
11. **Clothing layers.** Shells grown from body regions by looseness; push-out pass; layers stacked by a gap; hems on edge loops; shoes and sandals; weights copied from the body.
    Test first: no shirt point inside the body in any library clip frame sampled; layer two never inside layer one.
12. **Prints.** Code-drawn print tiles: floral (hibiscus, plumeria, leaf), stripes, checks, dots, camo; Wang tiles; scale in centimeters.
    Test first: tile edges match exactly (seam check); the same seed gives the same picture.
13. **Held props on sockets.** New hair, clothing and prop slots in `SLOTS`; hand sockets from `bodySockets`; props with a grip point; cup and red umbrella made from profiles.
    Test first: the prop's grip point sits at the socket within 2 mm through a walk cycle.
14. **Style presets.** Stylized (head 1/5, hands 1.2x), realistic (head 1/7.5), chunky, slim, child, elder, and **Island Dad** matching the owner's example look: bearded, spiky hair, Hawaiian floral shirt, shorts, sandals, holding a cup or a red umbrella.
    Test first: each preset builds, passes every quality check and saves and reloads to the same mesh hash.
15. **Quality checks.** One Studio Check button (the same checks also run as a test gate before deploy): closed mesh, quads only on the body, no clothing inside body, weights sum to 1, face count, every clip plays, mirror match, American spelling in labels.
    Test first: each check shown failing on a deliberately broken body before it is trusted.
16. **Detail and export.** Face count number with no max via the simplifier; detail levels built from a Studio Detail levels button using the simplifier from `tools/build-character-lods.js`; Export GLB button.
    Test first: LOD at half the faces still has every bone and region.
17. **Models you open.** Slice-based joint guess plus draggable markers with symmetry.
    Test first: on each of the 17 library bases the guess lands within 5 cm of the known joints.
    (Note 13 Dec 2026: the 17 bases were counted at an older commit. The base list now has 20 entries, 10 of them live and 10 retired, so the test would run on the 10 live bases; see [character-from-parts engine today](../../forges/character-from-parts/05-engine-today.md).)
18. **Studio wiring.** Person body type in the Creature Creator, undo for every control, saves load the same.
    Test first: every control is reachable by clicking and changes the saved recipe.

## Studio controls (labels only)

- **Body:** Preset, Height (m), Leg ratio, Arm span, Shoulder width, Waist, Hips, Weight, Muscle, Age, Belly, Chest, Neck, Rest pose, Symmetry, Body method
- **Head and face:** Head size, Skull shape, Jaw, Chin, Cheeks, Brow, Eye size, Eye spacing, Nose length, Nose width, Lips, Ears, Skin color, Eye color
- **Hair and beard:** Hair style, Hair length, Spike count, Comb direction, Hair color, Beard style, Beard length, Beard edge, Brows
- **Hands and feet:** Finger count, Hand size, Finger length, Nails, Hand pose, Foot size
- **Clothing:** Add layer, Layer kind, Looseness, Hem height, Sleeve length, Layer color, Print, Print scale (cm), Print colors, Print seed, Shoes
- **Props:** Left hand prop, Right hand prop, Prop color, Grip pose
- **Rig and detail:** Skinning (default: dual quaternion), Extra parts weights (default: geodesic voxel binding), Face count, Detail levels, Export GLB, Check

## Owner decisions (all options go in the Studio; the recommendation is the default)

1. **Where the maker lives:** a Person body type inside the Creature Creator, or its own Person Creator. Recommended: inside the Creature Creator.
2. **Default body method:** template body or blob body. Recommended: template body (blob stays as an option).
3. **Default look:** stylized or realistic proportions. Recommended: stylized, with Island Dad as the first preset.
4. **Default fingers:** four plus a thumb, or three plus a thumb. Recommended: four plus a thumb.
5. **Default rest pose:** A or T. Recommended: A.

## Owner reference, second picture (30 Oct)

The same character, clearer: relaxed standing pose, a clear cup with a red-and-white striped straw in his right hand, a sandwich or wrap in his left, hair spiked up and swept back (gray on top, dark sides), trimmed beard, open-collar short-sleeve floral shirt (dark teal with orange and cream flowers), black shorts, flip-flops. Clean flat-shaded stylized finish.

Island Dad preset items, each its own preset part: cup with straw, sandwich/wrap, flip-flops, open-collar short-sleeve shirt with floral print, spiked-back two-tone hair, trimmed beard. Both hands hold props at once (a hand-hold pose per hand); the cocktail umbrella stays a prop option.
