# Fur on a bending body: shells, clumping, seams, length per part

Written 11 Nov 2026 for CrumbWorld's tooling plan Gap 6 (fur that holds together). Follows
`technology/looks-and-fill-in.md` section 2, which was written from memory; this note records what was
checked against outside sources and what was built.

## What the sources say

- **Shells.** Fur drawn as a stack of see-through copies of the surface pushed outward ("concentric shells
  of semi-transparent medium"), each showing a slice of the hairs. Lengyel, Praun, Finkelstein, Hoppe,
  "Real-Time Fur over Arbitrary Surfaces", I3D 2001: [project page](https://hhoppe.com/proj/fur/), opened
  11 Nov 2026. The page does not give a shell count.
- **Fins.** Near the outline, shells are seen side-on, look too thin and show gaps between layers. Fins are
  strips standing out of the surface along edges, drawn there instead. Same paper, and NVIDIA's SDK paper
  [Fur (using shells and fins)](https://developer.download.nvidia.com/SDK/10.5/direct3d/Source/Fur/doc/FurShellsAndFins.pdf)
  (the PDF did not open as text on 11 Nov 2026; its draw order "mesh, then fins, then shells blended on top"
  is from a search copy). Not built yet: our cats are short-haired and the shells soft-edged; fins stay a
  later item.
- **Clumping.** Groom tools pull hairs toward a clump's center hair, with a tightness that can change along
  the strand, plus stray hairs. SideFX Houdini, [Hair Clump](https://www.sidefx.com/docs/houdini/nodes/sop/hairclump.html),
  opened 11 Nov 2026: Tightness "Controls how tightly curves are clumped"; Clump Profile "Controls the
  tightness of the clump along its length". For shells, the same pull is done in the hair lookup: a point
  on a high shell looks up the hair cell nearer its clump's middle, so tips gather and roots do not.
- **Seams.** Shells pushed along split normals (part joins, hard edges) open into cracks. Pushing along
  normals averaged where vertices share a place closes them at rest (SmokinGames adbd857). In a bend, the
  copies of one place can still part if their bone weights differ; giving the copies one shared set of
  weights for the fur closes that too.
- **Length per body part.** Store a length factor per point and scale the push by it (in shells this is the
  common "length map" idea; a per-point value avoids texture seams).

## What we built (SmokinGames, 11 Nov 2026)

`public/lib/sg-fur.js`, Coat > Fur:
- **Fur shell count** (was Shells): the close-up quality number; the standard term.
- **Fur layers**: 1 is one coat (the old look). n coats: coat k reaches (k + 1) / n of the length with
  hairs (n - k) times finer, a dense short undercoat under the long coat.
- **Clumping**: tips pulled toward their clump's middle (clumps 4 hair cells across) by Clumping x layer;
  0 is the old look. No maximum (past 1 the pull stops at the middle, a true limit).
- **Fill seams** (default on, the adbd857 behavior): averaged push directions and, in a bend, shared
  weights for the copies of one place. Off pushes along each copy's own normal.
- **Fur length on Body, Head, Legs, Tail, Ears** (percent of Length): written per point as `furLength`
  by the body maker only when a part is not 100 percent, so older saved models are unchanged.
- Shell culling (shells culled with the body, left out past 30 m) is unchanged.

Gate: `tools/fur-holds-together-test.js` in the SmokinGames workspace (geometry measured, not pictures).
