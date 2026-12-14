# Looks and fill-in: research for tooling plan step 3

Written 6 Nov 2026 for CrumbWorld's tooling plan step 3 (Gaps 5, 6, 7, indoor flora, kitchen textures).
Research only. Nothing here is built yet unless the "Engine today" lines say so.

**Source status.** No outside page was opened for this note on 6 Nov 2026. Every outside source below is
cited from prior knowledge and is marked **unconfirmed** until someone opens it and checks it (as the
`sources:` commit ed836c9 did for the 12 earlier topics). Engine lines were read from our own code on
6 Nov 2026 (branch `feat/real-size`) and are confirmed.

## 1. What already exists

Engine (read 6 Nov 2026, `feat/real-size`):
- `public/lib/sg-fur.js` (162 lines): shells drawn on the mesh's own skinning, so the fur rides a moving
  body. Settings: `shells`, `length` (default 0.012 m), `density`, `wind`, `stiffness`, `soft` (the Soft edge).
  `furNormals()` averages normals where vertices share a place, so split normals at seams no longer open
  cracks (the adbd857 fix). `furCover()` fades each strand by how many hair cells a pixel spans, so far
  shells do not speckle. Shells are transparent with depth writes off when Soft edge is above 0.
  A per-vertex `furMask` limits where fur grows. Fur numbers are saved on the body (`userData.sgFur`).
- Missing in fur: no fins (side strips on edges seen side-on), no clumping, one length for the whole
  body (only the mask, on or off), no shell count that changes with distance. (Note 13 Dec 2026: clumping,
  fur layers and length per part were built on 11 Nov, with the sources checked; see
  [fur-on-a-bending-body.md](fur-on-a-bending-body.md).)
- `public/creators/creature/creature-pastry.js`: Stylized pastry rides the Body bone as one rigid piece;
  Realistic pastry is skinned to Hips, Spine and Chest by where each point lies along the back
  (`skinToSpine`), so it bends with the spine. `app.rideBone` parents a rigid thing to a bone at its bind
  place. Missing: stiffness choice, push-out from the body, wobble springs, toppings that stick to a
  bending surface.
- Prop Creator (`public/creators/prop/`) has set, joint, house and wall panels; no kitchenware or food
  shapes. Flora Creator (`public/creators/flora/flora-make.js`) makes outdoor plants; no pots or boxes.
  Texture Creator (`public/creators/texture/`) has a worker and an effect builder; no tile-with-grout,
  butcher block, flour or checkerboard recipes.

Knowledge repo (read 6 Nov 2026):
- `rigging/skin-bending/` (05 build plan) and `rigging/layered-clothing/` (05, push-out) cover a skin that
  bends and clothes that stay outside it. They do not cover rigid parts riding a spine.
- `procedural/stylized-creatures/05-engine-today.md` and `06-build-plan.md` item 14: fur saved and in wind.
- `image-to-model/procedural-characters.md`: short fur notes only.
- `technology/prop-creation/05-open-generators-and-libraries.md`: furniture, not kitchenware or food.
- `technology/texture-creation/03-methods.md` and `06-build-plan.md`: general tiling methods and the
  "Break up repeats" option; no kitchen surfaces.

## 2. Fur on a bending body (Gap 6)

> Shorter, earlier version of [fur-on-a-bending-body.md](fur-on-a-bending-body.md); that page checked the sources, records what was built on 11 Nov, and is the one kept up to date.

Method notes (all from the shells-and-fins line of work started by Lengyel et al. 2001):
- **Shell spacing.** Even spacing wastes inner shells. Space shells closer near the tip (or use
  `layer = (i/n)^0.8`) so the silhouette edge, where gaps show, gets more layers. 8 to 16 shells for
  close-ups, 4 to 6 at play distance, 0 past about 15 m (matches our character side-car tiers, v89).
- **Fins.** Shells fail where the surface is seen edge-on: the layers separate into visible lines. Fins are
  thin quads standing out of silhouette edges, textured with a strip of hair. Build one fin per mesh edge
  once, then fade each fin in by `1 - abs(dot(normal, view))` in the shader, so only edge-on fins show.
  Cost: about one extra draw and two triangles per edge. Unconfirmed source: NVIDIA "Fur (using shells and
  fins)" SDK white paper, Tariq, 2007.
- **Clumping.** Pull each strand's top toward its clump center: pick clump cells (bigger than hair cells),
  and in the fragment shader offset the hair-cell lookup toward the clump center by `clump * layer`.
  Gives tufts, reads as fluffy at a distance. One number, "Clumping" 0 to any (no maximum; values past 1
  over-pull, which is a look, not an error).
- **Seam filling.** Done for normals (averaged). Still open: hair cells use world-ish position
  `floor(vFurP)`, which is seam-free; keep it (do not switch to UVs, which break at UV seams). Where two
  parts overlap (head on body), the inner part's shells should be masked where they sit inside the other
  part, or two coats stack and look thick. A depth test against the body is enough.
- **Length per body part.** Store length as a vertex value, not one number: paint or derive from bone
  weights (head, body, legs, tail, ears). Shader uses `uOffset * vFurLen`. Studio: "Fur length" row per
  body part, drag-or-type in meters.
- **Close-up quality.** The main close-up faults are (1) layer lines (fix: more shells, fins), (2) flat
  lighting (fix: a Kajiya-Kay style strand highlight along the hair direction; unconfirmed source: Kajiya
  and Kay, "Rendering fur with three dimensional textures", SIGGRAPH 1989), (3) no self-shadow at the
  roots (already: `diffuseColor *= mix(0.65, 1.0, uLayer)`). "Close-up quality" can be one choice
  (Low, Medium, High) that sets shell count, fins on or off and strand highlight.
- **Transparency order.** With Soft edge on, shells are blended inner first by renderOrder. With many
  creatures this sorts per object, not per pixel; accept it (sorting artifacts on overlapping cats are
  small) or use alpha-to-coverage when the canvas has MSAA, which needs no sorting.
- **Bending.** Shells pushed along the rest normal and then skinned (what we do) stay attached when the
  body bends. On the inside of a tight bend shells cross; shorten fur there by multiplying length by the
  local squash (ratio of skinned to rest edge length, computed per frame on CPU, or cheaply by a
  per-bone "bend shortens fur" value). Unconfirmed.

Sources (unconfirmed, not opened 6 Nov 2026):
- Lengyel, Praun, Finkelstein, Hoppe, "Real-Time Fur over Arbitrary Surfaces", I3D 2001.
- Tariq, "Fur (using shells and fins)", NVIDIA Direct3D 10 SDK white paper, 2007.
- Kajiya and Kay, "Rendering fur with three dimensional textures", SIGGRAPH 1989.
- three.js has no built-in fur; community shell-fur demos exist (license varies; we write our own).

## 3. Rigid and soft parts on a bending spine (Gap 5, also collars and accessories)

> This section was written from memory. The checked version, with sources and what was built, is [rigging/parts-on-a-bending-spine.md](../rigging/parts-on-a-bending-spine.md) (pointer added 13 Dec 2026).

- **Rigid part on one bone** (Stylized pastry today, bells, hats): parent to the bone at its bind place.
  Simple and correct while the part is small compared to the bend.
- **Rigid-looking part on several bones** (long pastry shell): skin it to 2 or 3 spine bones with smooth
  weights along the back (Realistic pastry today). "Stiffness" maps to how wide the weight blend is: high
  stiffness = weights spread over the whole length (bends as one gentle curve); low = each point follows
  its nearest bone. Linear blend skinning thins on twist; for a shell that twists, dual quaternion
  skinning keeps volume (unconfirmed: Kavan et al., "Skinning with Dual Quaternions", I3D 2007; the paper is read and linked in [rigging/skin-bending/01-skinning-methods.md](../rigging/skin-bending/01-skinning-methods.md) section 2).
- **Push-out.** After skinning, any shell point inside the body is pushed out along the body normal by
  the inside depth plus a small gap. Same method as `rigging/layered-clothing/05` push-out; reuse it.
- **Wobble springs.** One damped spring per accessory or per soft region: target = the skinned place,
  state = position and velocity, `a = k*(target - x) - c*v`, step with fixed time step (Verlet works).
  Studio: "Soft wobble" on or off, then "Wobble" (spring strength) and "Settle" (damping), both
  drag-or-type with no maximum. For chains (tail bows, collar tags) use a short Verlet chain with a
  length constraint (unconfirmed: Jakobsen, "Advanced Character Physics", GDC 2001). VRM spring bones are
  the same idea and MIT licensed (unconfirmed), but we write our own.
- **Toppings that stick to the surface.** Store each topping as (triangle index, barycentric weights,
  offset along normal, spin). Every frame (or on skin update), rebuild its place from the skinned triangle.
  This stays glued on any bend. For hundreds of sprinkles, do it in the vertex shader with instancing:
  pass the three corner vertex ids and weights per instance and skin them on the GPU.
- **Collars.** A ring skinned to Neck and Chest, plus push-out so it never sinks into fur; size the ring
  from the neck radius at bind (measure distance from neck bone to body surface), so it fits any cat.

Studio controls (from the plan): "Pastry bends with" (Spine only, Spine and chest, Whole body),
"Stiffness", "Soft wobble", "Topping sticks to surface". All defaults set; all saved in the recipe.

## 4. Kitchenware and food props as procedural shapes (Gap 7)

Each shape is a function of a few real-size numbers in meters. Building blocks we already have or need:
lathe (turn a profile around an axis), sweep (a profile along a path), rounded box, and boolean-free
cut-outs made from separate pieces.

| Prop | How to build it | Typical real size (unconfirmed) |
|---|---|---|
| Croissant | Sweep a crescent path; cross-section a flattened circle whose radius peaks at the middle; add 5 to 7 rolled ridges by modulating the radius with a sine along the path; tips taper to points | 12 to 15 cm long, 5 to 6 cm high |
| Loaf | Rounded box, top scaled up into a dome; 3 to 5 scored slashes as shallow grooves (displace vertices inward along slash lines) | tin loaf about 22 x 11 x 11 cm |
| Cake | Lathe: stacked cylinders with rounded edges; icing as a second slightly larger lathe with a drip edge (random length strips down the side); slice cut-out as a missing wedge from separate pieces | 20 to 23 cm across, 8 to 10 cm high per tier |
| Pastry (general) | Small lathe or rounded box base plus toppings placed by barycentric scatter (section 3) | 6 to 10 cm |
| Whisk | Handle is a lathe; 8 to 12 wires are sweeps along loop curves that meet at the tip | 25 to 30 cm long |
| Piping bag | Cone lathe with a soft crumpled top (noise displacement) and a metal tip lathe | 30 to 45 cm long |
| Sink with tap | Basin is a rounded box with an inner rounded box hole made from separate wall pieces; tap is a sweep along an arc plus lathe base and lever | single bowl about 76 cm wide, 20 to 25 cm deep |
| Extractor hood | Lofted trapezoid canopy plus a box chimney to the ceiling; vent slots as grooves | 76 or 91 cm wide, 60 to 76 cm above the cooktop |
| Dishwasher | Box with a door panel, handle bar and a control strip; fits under the counter | 60 cm wide, about 86 cm tall, 60 cm deep |

Counters are about 91 cm high and 60 cm deep (US standard; unconfirmed, and the real-size table from
step 1 is the place it should live once checked). Food props go in a new "Pastry" shape with "Kind"
(Croissant, Loaf, Cake) and "Toppings"; kitchenware goes into the Kitchen and Bakery piece sets.
No stand-in shapes: a shape that is not built yet is simply not in the catalog.

> **Superseded sizes (13 Dec 2026):** the croissant and whisk sizes in the table above are rough guesses. The newer sizes (croissant 9 to 14 cm long and 2.8 to 6 cm high, from mini to standard, from search copies of product sheets; balloon whisk 20 to 36 cm long, a typical range) are in [prop-creation/real-world-sizes.md](prop-creation/real-world-sizes.md), which is the page kept up to date.

## 5. Indoor flora (herbs in pots, windowsill boxes, cut flowers)

- **Pots.** Lathe from a profile (rim lip, taper, base); terracotta about 10 to 15 cm tall (unconfirmed).
  Soil disc a little below the rim.
- **Herbs.** Reuse the Flora Creator's stem and leaf code at small scale: basil (broad paired leaves),
  rosemary (needle leaves on woody stems), mint (serrated paired leaves, square stems), parsley (finely
  split leaves), chives (thin tubes). Each is a leaf shape plus a branching rule; growth spread limited to
  the pot circle.
- **Windowsill box.** Rounded box planter, 60 to 90 cm long, 15 to 20 cm wide (unconfirmed); a row of
  herbs placed along it with even spacing plus small random shifts.
- **Cut flowers.** Vase lathe; stems are sweeps that fan out from the neck and droop by length; heads from
  the existing flower code. Water inside a glass vase as a slightly smaller lathe with a flat top.

## 6. Kitchen surface textures (Texture Creator)

All are pure functions of UV, so they tile exactly and run in the existing texture worker:
- **Tile with grout.** `cell = floor(uv * count)`, `f = fract(uv * count)`; grout where
  `min(f, 1 - f) < groutWidth`; slight per-tile color shift from a hash of `cell`; rounded tile edges by
  a smoothstep on the same distance feeding the normal map. Offset every other row for brick (subway)
  layout. Controls: tile size in meters, grout width in millimeters, layout (Grid, Brick, Herringbone).
- **Butcher block.** Strips of wood 2 to 5 cm wide, each strip a different shade and grain phase (hash of
  strip index); grain from stretched noise along the strip; end-grain checker as a second layout.
- **Flour dusting.** A layer, not a texture: low-frequency noise for patches times high-frequency noise for
  grain, thresholded, blended white over the base, with a "Amount" number. Can also be painted as a mask.
- **Checkerboard.** `(floor(u*n) + floor(v*n)) mod 2`, with a small edge blur so it does not shimmer far away
  (filter width from `fwidth`, same as the fur coverage fix).

Sources (unconfirmed, not opened 6 Nov 2026): Ebert, Musgrave, Peachey, Perlin, Worley, "Texturing and
Modeling: A Procedural Approach", 3rd ed., 2003 (brick and tile patterns); Inigo Quilez articles on
filtered checkerboards and value noise (iquilezles.org).

## 7. Suggested order and tests (each shown failing first)

1. Toppings glued by barycentric place. Test: bend the spine 45 degrees; every topping stays within 1 mm
   of its triangle's skinned surface (fails with today's rigid parent).
2. Stiffness and push-out on the pastry shell. Test: no shell point inside the body after a bend.
3. Fur length per body part and clumping. Test: shell offset at a tail vertex equals tail length setting.
4. Fins with view fade. Test: fin alpha is 0 face-on and above 0.9 edge-on.
5. Pastry shape (Croissant, Loaf, Cake) and kitchenware entries. Test: bounding box height in meters matches
   the real-size table within 5 percent.
6. Herbs and pots; kitchen textures. Test: tile texture's grout pixel share matches grout width math; edges
   wrap (left column equals right column neighbor).

Owner judges looks from pictures in the real Studio, not from headless screenshots.
