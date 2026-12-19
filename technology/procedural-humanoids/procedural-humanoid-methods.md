# Procedural humanoid methods

> Shorter copy of [stylized humanoids](../../procedural/stylized-humanoids.md); that page is the one kept up to date.

Every method is plain geometry and maths we write ourselves. Paper citations name the published work only; we write our own code from the papers, copy no code, and no step uses a learned model. The papers were not re-read for this note, so each one should be checked before its step is built.

## AI stage to procedural stage
- **Pictures from a prompt:** dropped. Studio sliders and pickers do that job.
- **Pictures to 3D shape:** a parametric body.
- **Mesh cleanup:** not needed; our own body mesh already has good edge loops.
- **Texture painting:** flat colors per region plus prints drawn in code.
- **Auto-rig:** the skeleton comes from the body numbers, so nothing is guessed.

## Body: build both, template is the default
- **Template mesh with shape sliders (default):** sweep rings of points along each bone, blend at the joints into one all-quad mesh, then our own shape targets (weight, muscle, age, belly, chest) limited by region. MakeHuman works this way. Its code is AGPL, so none of its code is copied, but its core assets are CC0, a public-domain dedication; since 2020 that includes the base mesh and targets; an earlier version of this note called the targets AGPL [checked 13 Dec 2026: https://static.makehumancommunity.org/about/license.html; https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html, stored copy].
- **Blob body, like the animals (option):** shapes blended with smooth-min (Inigo Quilez) and meshed by marching cubes (our existing `march`) or dual contouring (Ju 2002). Blob meshes bend poorly at joints, so the template is wrapped onto the blob before rigging.

## Proportions (defaults)
- Head 1/5 of height for the stylized look (Loomis); 1/7.5 for realistic.
- Hands 1.2 times real size for stylized.
- Four fingers plus a thumb; three plus a thumb as an option.
- Three edge loops at each elbow and knee; loops around eyes and mouth.
- Height ratios seeded from `templateHumanoid`: hips 0.55, chest 0.72, neck 0.84, head 0.895.

## Face
About 20 face points (eye corners, nose tip, mouth corners, chin, jaw, brow, cheek, ear). Face sliders move the points; the mesh around them follows by a thin-plate-spline warp (Bookstein 1989). Eye sockets, lips and side-of-head ears are template parts.

## Hair and beard
- **Beard and short hair:** a shell pushed out from a painted face or scalp area, ragged edge from noise; fur shells for stubble.
- **Spiky hair:** points spread evenly on the scalp (Bridson 2007 Poisson disk), each a tapered spike bent by a comb direction.
- **Longer styles:** hair cards along guide curves (hair meshes, Yuksel 2009).

## Clothing
- **Shirt and shorts:** shells pushed out from body regions by a looseness amount; they copy the body's skin weights, so they rig for free.
- **Fit:** hems follow body edge loops; a pass pushes out any shell point inside the body.
- **Layers:** each layer pushes out from the one below by a small gap.
- **Sandals and shoes:** a sole slab under the foot plus straps, or a closed shell.
- No cloth simulation needed for this style.

## Prints
Hibiscus, plumeria and leaf shapes drawn in code on a tile that repeats seamlessly. Wang tiles (Cohen 2003) hide repeats. Stripes, checks, dots and camo as other kinds. Scale in centimeters, colors picked.

## Hands and held props
Finger chains with loops at every knuckle; ready-made grip, pinch, point and open poses. Each hand has a socket; a prop's grip point snaps to it. Cup is a turned profile; umbrella is a ribbed cone, red by default.

## Skin weights
- **Body:** exact, because each ring belongs to a known bone; smoothed blend zones at joints. Carried through every shape.
- **Extras (hair, beard, props, blob bodies):** geodesic voxel binding (Dionne and de Lasa 2013) default (an Autodesk method: check for a patent before building it, and fall back to heat diffusion if one applies; the person maker that was later built uses heat diffusion, see [weights and browser speed](../../forges/character-from-parts/04-weights-and-browser-speed.md)); heat diffusion (Baran and Popovic 2007) and bounded biharmonic weights (Jacobson 2011) as options.
- **Bending:** dual quaternion skinning (Kavan 2008) on by default so elbows and shoulders keep their volume.

## Models you open
Plain geometry, no learned joint finder. First joint guess from horizontal slices: crotch where a slice splits in two, armpits where arms split off, chin at the thinnest neck slice. Then drag Mixamo-style markers with symmetry on.
