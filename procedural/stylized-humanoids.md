# Stylized humanoids, procedurally (30 Oct 2026)

> This is the page kept up to date for these methods; [technology/procedural-humanoids/procedural-humanoid-methods.md](../technology/procedural-humanoids/procedural-humanoid-methods.md) is a shorter copy. The build plan in [technology/procedural-humanoids/plan.md](../technology/procedural-humanoids/plan.md) has its own, longer list of Studio controls, which differs from the "Studio controls" section below.

Target: a stylized game man (gray spiky hair, beard, floral Hawaiian shirt, black shorts, sandals, holding a drink with a red cocktail umbrella). Clean proportions, flat-ish textures. Rule: procedural maths only. No learned models, no copied GPL code. Every choice is a Studio control with a recommended default.

## How AI tools get there, and the procedural stand-in for each stage

| AI stage (Meshy-style) | What it really produces | Procedural replacement |
|---|---|---|
| Text/image to multi-view images | Front/side/back pictures | Skip it: the Studio sliders and pickers are the "prompt" |
| Multi-view to 3D shape (diffusion/LRM) | A closed body surface | Parametric body (morph targets) or implicit body (metaballs), below |
| Remesh to quads | Even mesh | Our own template topology with edge loops, so no remesh is needed |
| Texture generation | Color map | Flat colors per region plus procedural prints (floral tiles) |
| Auto-rig (learned joint placement) | Skeleton plus weights | Template skeleton fitted from body parameters; weights from heat diffusion or voxel binding |

Meshy's own docs say its rigging works best on a "standard humanoid with clearly defined limbs" in A/T pose, which is the template approach in disguise. Source: docs.meshy.ai (Auto-Rigging and Animation API).

## Body: two choices (build both, morph template is the default)

1. **Template mesh plus morph targets (recommended default).** One hand-built quad body with clean edge loops; sliders blend shape deltas (height, weight, muscle, belly, head size). This is how MakeHuman works. MakeHuman code is AGPL, and its base mesh/targets are CC0 since the 2020 license change; before that they were treated as AGPL source, and only exports made through the program were CC0 [checked 13 Dec 2026: https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html, stored copy]. We may study the method; we may only use the CC0 assets after checking the license file, never the code. Strength: fixed topology means fixed skeleton, fixed UVs, fixed clothing fit.
2. **Implicit body (like our animals).** Capsules/metaballs per bone, smooth union (Inigo Quilez, "smooth minimum", iquilezles.org), polygonized by marching cubes or dual contouring (Ju et al. 2002, "Dual Contouring of Hermite Data", SIGGRAPH). Freer shapes (pot belly, cartoon chunks), but topology is not loop-aligned, so joints bend worse and UVs must be generated. Fix: retopologize by projecting the template mesh onto the implicit surface (shrinkwrap), which keeps the good loops.

Recommended path: implicit shapes are allowed as "sculpt" inputs, and the template is always shrinkwrapped onto them before rigging.

## Stylization rules (Studio sliders, defaults)

- Head height: 1/5 of body height (default; real is about 1/7.5, chibi 1/3). Loomis, "Figure Drawing for All It's Worth" (1943) proportion charts.
- Hands: 1.2x real size; feet 1.1x. Big hands read at game distance and hold props cleanly.
- Fingers: 4 plus thumb default, 3 plus thumb option (cartoon). Fewer, thicker fingers.
- Shapes: few large forms, rounded box limbs, no small wrinkles; flat-ish color with one soft gradient.

## Topology for deformation

- Edge loops: 3 loops around each elbow and knee, 3-5 around the shoulder, loops ringing the eyes and mouth (needed for blinks and talk), a loop line along the jaw.
- Even quads on the torso so clothing shells offset cleanly.
- Keep the template low (around 3-6k triangles body) and add LOD from our existing simplifier.
- Reference: Blender/industry "topology for animation" guides; Ben Mathis "Pole theory" articles (poly-count.com) on placing poles away from bending areas.

## Head and face

- Landmarks on the template head (eye corners, nose tip, mouth corners, chin, ear tops, about 20 points). Sliders move landmarks; the face mesh follows with radial-basis-function deformation (Bookstein 1989, "Principal Warps: Thin-Plate Splines", IEEE PAMI). This is the procedural counterpart of a learned face model.
- Eyes: separate spheres with painted iris, or flat decal eyes for stylized look.
- Beard: a shell. Select face triangles inside a beard region (a painted mask on the template UVs), extrude outward 0.5-2 cm, add a noise-driven edge so the outline is ragged. Stylized beards are solid shapes, not strands.
- Hair, spiky: spawn cones/ridged wedges on the scalp. Poisson-disk points on the scalp region (Bridson 2007, "Fast Poisson Disk Sampling in Arbitrary Dimensions"), each spike a tapered extruded wedge pointing along scalp normal bent by a "comb direction" field, length from a noise plus a front-to-back curve. Merge into one mesh with smooth union or just overlapping. Options: spikes, swept (card strips), shell (helmet hair), cards (alpha strips) for long hair. Reference: Yuksel et al. 2009 "Hair Meshes" (SIGGRAPH Asia) for the shell-to-strand idea.

## Clothing as offset shells

- A garment = a region of the body template (mask on body UVs) offset along normals by an ease distance (shirt 1.5-3 cm, shorts 1 cm). Because the body topology is fixed, the shell inherits skin weights by copy, so it rigs for free.
- Loose parts (shirt hem, short sleeves, shorts legs): extend the shell beyond the body edge as a flared tube; weight by nearest body vertices with a smoothed falloff.
- Seams and fit: a seam is an edge loop on the template chosen as the garment border; add a small rolled hem (extrude in, then back) for a thick-cloth look. Collar: a ring around the neck loop, folded outward.
- Collision fix: after offset, push any shell vertex inside the body out along the body's signed distance (Bridson, Marino, Fedkiw 2003, "Simulation of Clothing with Folds and Wrinkles" for push-out ideas). No cloth sim needed for stylized.
- Sandals: a sole slab under the foot loop (outline from the foot's bottom ring, thickness 1.5 cm) plus 2-3 straps as swept tubes along curves over the foot. Toes stay as a single mitten or 2-3 lumps (style choice).
- Layering order: skin, shorts, shirt (shirt over shorts), outer gear, so shells never fight.
- Prior art: Umetani et al. 2011 "Sensitive Couture" (pattern-based garments); Berthouzoz et al. 2013 "Parsing Sewing Patterns into 3D Garments". We do not need patterns; offset shells match the stylized look.

## Procedural fabric prints (floral Hawaiian)

- Base: a tile drawn in code: flowers as rotated petal ellipses (hibiscus = 5 petals, plumeria = 5 overlapping teardrops), leaves as bezier blades, placed by Poisson-disk sampling with wrap-around so the tile repeats seamlessly.
- Palette slider: background, flower, leaf, center colors (default: navy, red, green, yellow).
- Map with the shirt's UVs; scale slider in centimeters. Use triplanar mapping if UVs stretch.
- Also: stripes, checks, polka dots, camo (thresholded noise) as other print types.
- Reference: Lagae et al. 2010 "A Survey of Procedural Noise Functions" (Computer Graphics Forum); Wang tiles for non-repeating prints (Cohen et al. 2003, "Wang Tiles for Image and Texture Generation", SIGGRAPH).

## Hands that rig well

- Build from a palm box plus finger chains (3 segments each, thumb 3 with its base on the palm side), joined into the template with loops at every knuckle (2 loops per knuckle).
- Joints placed from slider-driven lengths, so the skeleton follows any hand size.
- A pre-made "grip" pose (cylinder grip, cup size slider) and a "pinch" pose for the umbrella.

## Held props on hand sockets

- Socket bone under each hand at the palm center, oriented with grip axis. Prop files carry a matching "grip point" (cup: middle of the side; umbrella: stick end).
- Cup: lathe (revolve) a profile curve; liquid as a cap disc; straw as a bent tube.
- Cocktail umbrella: a cone with N ribs (default 8), scalloped edge, thin stick; red default.
- Attachment is our existing model-to-bone attach; the Studio offers "Hold in right hand / left hand".

## Skeleton and skin weights

- Template skeleton (our 21-joint biped plus finger chains and a prop socket) is fitted from the body parameters: joint = weighted average of named template vertices (e.g., elbow = center of the elbow loop). Exact and procedural.
- Weights for the body: authored once on the template, then carried by morphs (topology is fixed).
- Weights for anything else (implicit bodies, new props, hair): 
  - Heat diffusion: Baran and Popovic 2007, "Automatic Rigging and Animation of 3D Characters" (Pinocchio, SIGGRAPH). Solve a Laplace equation per bone. The Pinocchio library itself is LGPL; only its DemoUI sample is MIT, so re-implement anyway [checked 13 Dec 2026: https://github.com/pmolodo/Pinocchio].
  - Geodesic voxel binding: Dionne and de Lasa 2013, "Geodesic Voxel Binding for Production Character Meshes" (SCA). Voxelize, measure geodesic distance inside the volume from each bone, falloff to weights. Robust to messy and non-closed meshes like hair and beards; best default for extras.
  - Bounded biharmonic weights: Jacobson et al. 2011 (SIGGRAPH), smoother but heavier to solve.
- Smoothing: dual quaternion skinning (Kavan et al. 2008, "Geometric Skinning with Approximate Dual Quaternion Blending", TOG) to stop the elbow and shoulder collapse; Studio option, default on.

## Studio controls (each with default)

- Body: method (Template default / Sculpted), height, weight, belly, muscle, head ratio (1/5), hand size (1.2), finger count (4+1).
- Face: landmark sliders grouped by eyes, nose, mouth, jaw, ears; eye style (Painted default).
- Hair: style (Spiky default for this look), count, length, comb direction, color (gray).
- Beard: region (Full / Goatee / Stubble shell), thickness, ragged edge.
- Clothing: per garment pick (Shirt short-sleeve, Shorts, Sandals), ease, hem, print type (Floral), print colors, print scale.
- Held props: hand, prop, grip pose.
- Rig: weights method (Template copy default; Voxel binding for extras; Heat diffusion option), dual quaternion (on).

## Build order suggestion

1. Template body plus skeleton plus weights (CC0 base or our own), morph sliders.
2. Head landmarks and eyes.
3. Offset-shell clothing with masks, push-out pass.
4. Floral print generator.
5. Spiky hair and beard shells, voxel binding for them.
6. Hands with grip poses, prop sockets, cup and umbrella makers.
7. Implicit "sculpt" body with shrinkwrap to the template.
