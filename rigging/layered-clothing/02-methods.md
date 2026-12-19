# Methods, maths and browser cost

Procedural methods only. Costs are our estimates unless marked.

## Why shirts sink in moves
A skinned vertex follows a weighted mix of bones. Shirts cross the skin when the shirt and the skin under it move differently:
1. **Different weights** at elbows, shoulders and armpits.
2. **Body shape not passed on**: a chunky body grows most at belly and upper arms, where a fixed gap is then smallest.
3. **Linear blend skinning** (averaging bone matrices, the three.js default) shrinks joints on twist and bend (the "candy wrapper" look).
4. In our engine, a fourth: the body itself is separate overlapping arm and torso pieces (see 04).

## A. Hide the body under clothing (cheapest)
- Body triangles fully covered by a garment are not drawn, so nothing is there to poke through.
- Bake: cast a short ray outward from each body triangle along its normal, in rest pose and a set of test poses; if it hits the garment's inside within a few cm, hide it.
- Runtime: rebuild the body index list without hidden triangles (`BufferGeometry.setIndex`, once per outfit change), or an alpha mask with `alphaTest`. Several layers: hide the union.
- Cost: none per frame; saves GPU time. Limits: keep a margin ring of skin at collars and cuffs; does not fix clothing-on-clothing.
- Roblox patent US12190427B2 ("Hidden surface removal for layered clothing for an avatar body", granted 7 Jan 2025, active) covers removing surfaces of underlying clothing hidden by an overlying layer, in a method built on inner and outer cages [read 2 Nov, abstract; claims text not read]. A plain baked mask without cages is long-standing practice (MakeHuman delete groups, MB-Lab mask groups, VRoid skin masks, Character Creator Auto Hide Mesh).
- Legal check: a lawyer compares this method against the claims of US12190427B2 before it ships (see 03).

## B. Copy the body's weights onto the clothing
- Each garment vertex takes the weights of the closest body surface point, mixed by barycentric coordinates (three numbers saying how far a point sits toward each corner of a triangle).
- Abdrashitov, Raichstat, Monsen, Hill (Epic Games), "Robust Skin Weights Transfer via Weight Inpainting", SIGGRAPH Asia 2023 Technical Communications [read 2 Nov, project page and preprint]:
  1. Closest body point per garment vertex.
  2. Accept if the distance is under 0.05 times the garment's (the target mesh's) bounding-box diagonal and the normals differ by no more than 35 degrees (paper defaults) [read 2 Nov]. Corrected 2 Nov: earlier text said the body's diagonal and about 30 degrees.
  3. Rejected vertices (cuffs, hems, loose collars) get weights by inpainting: a sparse quadratic solve minimizing a mix of the Dirichlet energy (L) and the Laplacian energy (L M^-1 L), where L is the cotangent Laplacian and M the lumped area matrix, with accepted vertices held fixed [read 2 Nov]. Corrected 2 Nov from a plain neighbor-average solve; the paper uses the mix because the Dirichlet term alone is not smooth where copied and solved weights meet.
  4. A few smoothing passes, then normalize.
- Cost: bake only. Closest-point queries with `three-mesh-bvh` (MIT, Copyright 2018 Garrett Johnson [read 2 Nov, LICENSE]) under 100 ms for 5-10k vertices; conjugate-gradient solve 50-300 ms in JavaScript; run in a worker like the other creators.

## C. Bind each garment vertex to the body surface
- At fit time store per garment vertex: body triangle, barycentric (u, v, w), height h along the normal. Each frame: P = uA + vB + wC from the skinned corners, smoothed normal N, place at P + N * max(h, minGap).
- The garment cannot go inside; body shape morphs ride along for free. MakeHuman proxies and Blender Surface Deform work this way (study only).
- Closest point on a triangle: Ericson, Real-Time Collision Detection, ch. 5 [recall]. h = (garment - P) . N. Use interpolated corner normals, not face normals, to avoid creases.
- Loose parts (hems) wobble on one triangle: blend C with B per vertex by a "follow surface" amount that falls off with h (our own design; the thread once cited for it, https://blenderartists.org/t/rigging-clothes-is-hard/495201, does not describe this split [read 2 Nov]: it shows a tight shirt with the body's weights still sinking in, and suggests Shrinkwrap in problem areas).
- Browser catch: skinned body positions only exist in the vertex shader. Options:
  1. CPU skinning with `SkinnedMesh.applyBoneTransform` (r151+, older `boneTransform`): about 0.3-1 ms per 10k-vertex character; fine for the player and Creator preview, too slow for crowds.
  2. WebGL2: render skinned body positions into a float texture (one pixel per vertex); the garment shader reads its three body vertices with `texelFetch`.
  3. WebGPU compute pass (long-term).
- Far characters (v89 LOD tiers) fall back to B.

## D. Push out with simple body shapes
- A capsule (cylinder with round ends) per limb bone, ellipsoids on chest and belly, sized from the preset (chunky gets fat capsules).
- In the garment vertex shader after skinning: distance d to each capsule's middle line minus its radius; if d < gap, move out by gap - d. About 15-20 shapes; trivial on the GPU, fine for crowds.
- Same idea as Daz's smoothing-with-collision (collision iterations default 3 [read 2 Nov]).
- Inject after `#include <skinning_vertex>` with `onBeforeCompile`; repeat in `customDepthMaterial` or shadows show the old shape (shadow code overwrites `onBeforeCompile`).
- Rough: a safety net under C, not instead of it.

## E. Cages and wrap deformers
- A garment vertex is a weighted mix of cage corners; move the cage, the garment follows.
- Mean value coordinates (Ju, Schaefer, Warren 2005, closed form, can go slightly negative), harmonic coordinates (Joshi et al. 2007, never negative, bake only), Green coordinates (Lipman, Levin, Cohen-Or 2008, keep shape better) [recall].
- Cost: a 300-corner cage times an 8k-vertex garment is 2.4M weights; prune each vertex to its 8-16 largest so it runs like extra bones.
- Fits outside makers uploading garments. For Studio-made garments, C gives the same result with no cage to author. If we build cages, the Studio must generate them (inflate the body by N mm, simplify).
- A gamedev.net poster fixed an elbow poke-through with a jump-flood closest-point pass plus gradient descent [search only; the page refuses automated opening (403)].

## F. Dual quaternion skinning
- Mixes bone rotations without shrinking joints (Kavan, Collins, Zara, O'Sullivan, I3D 2007 [recall]; read from the TOG 2008 paper in [skin-bending/01-skinning-methods.md](../skin-bending/01-skinning-methods.md)). Our Person maker already defaults to it (see 04), so the remaining job is to make sure garments always use the same skinning as the body.

## G. Depth tricks (cosmetic)
- `polygonOffset` or a shader depth bias so clothing wins by 1-2 mm. Godot example (code CC0): https://godotshaders.com/shader/depth-adjustment-for-clipping-protection/ [read 2 Nov] (the author calls it "a bit flawed": it does not correct for field of view or scale, and the offset shifts when the camera is very close or the field of view is wide). Internal, on, no control.

## H. Full cloth physics
- Position-based dynamics (Muller et al. 2007 [recall]) with capsule colliders. For skirts and capes; a separate project, not needed for tight shirts.
