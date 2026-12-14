# 2. Auto-rigging animals procedurally

## Skeleton templates as data, not code

Store each template as a JSON list of joints: name, parent, rest position as a fraction of body length, side, and a chain kind (spine, neck, tail, front leg, back leg, wing, fin, ear). [inference, shaped by Rigify's limb kinds in 01]

Suggested base templates (anatomy [recall]):
- **Toe walker** (digitigrade: dog, cat, fox). Back leg: hip, knee, ankle (the "hock", which points backward), foot, toe.
- **Hoof walker** (unguligrade: sheep, cow, horse, deer). One more joint below the hock; stands on the hoof tip.
- **Flat-foot walker** (plantigrade: bear, raccoon). Whole foot on the ground. Matters for the FoxCraft 2.0 raccoon.
- **Bird**: two legs whose backward "knee" is really the ankle, plus wings.
- **Six legs, eight legs** (insects, spiders), **spine only** (snake, fish), and a free **chain** for tails, tentacles and ears.

Joint and chain counts stay drag-or-type numbers with no max. Our 21-joint person and 22-joint fox become two templates among these.

## Fitting a template to a mesh: Pinocchio

Baran and Popovic, "Automatic Rigging and Animation of 3D Characters", SIGGRAPH 2007. https://people.csail.mit.edu/ibaran/papers/2007-SIGGRAPH-Pinocchio.pdf ; copy https://alecjacobson.com/seminar/baran-and-popovic-2007.pdf (the same paper, not notes) [read 2 Nov]
- Rigs a character typically in under a minute; tested on 16 unseen two-legged models: 13 right with no help (81 percent), the other 3 fixed with one joint hint each. Figures also show a centaur and a cat with a four-legged skeleton. [read 2 Nov]
- Steps in plain words:
  1. Find the middle of the body: centers of the largest spheres that fit inside the mesh, sampled on a grid from a distance field (the distance from each grid point to the surface).
  2. Join those centers into a graph.
  3. Search for the joint placement that best matches the template. The cost adds penalties: bones too short, bones leaving the body, broken left-right symmetry, feet not at the bottom. The paper sets the penalty weights by a maximum-margin supervised learning step trained on example rigs [read 2 Nov]. That learning step is out under our no-ML rule: we use hand-set weights shown as Studio numbers (see 05 step 4).
  4. Nudge the joints smoothly to lower the cost further.
- Code: https://github.com/pmolodo/Pinocchio (the old elrond79 address now shows this account) [checked 13 Dec 2026]. License, per its README.txt (no LICENSE file): the library is GNU LGPL (version not stated); only the DemoUI tool is MIT [read 2 Nov]. Not permissive: study only, do not copy. We implement from the paper.

**The fit score is our missing check.** The 22 Sep finding was that the auto-rigger silently accepts animals as bipeds. Pinocchio's final cost says how badly a template fits (we compute it with our own hand-set weights, not the paper's learned ones). Run every template, keep the lowest cost, and above a threshold tell the user in words: "This does not look like Four legs. Best match: No legs." [inference]

## Skin weights (how strongly each bone moves each vertex)

- **Heat** (Pinocchio): each bone gives off heat; a vertex's weight is its steady temperature. One sparse linear solve per bone: (minus the Laplacian plus H) w = H p, where H is 1 over the squared distance to the nearest visible bone and p is 1 for that bone. The Laplacian is the mesh's "difference from the average of the neighbors" operator. Factor once (sparse Cholesky), then one cheap back-substitution per bone; the weights sum to 1 per vertex. [read 2 Nov]
- **Inside-the-body distance** (Geodesic Voxel Binding, Olivier Dionne and Martin de Lasa, Autodesk, SCA 2013, DOI 10.1145/2485895.2485919, https://diglib.eg.org/handle/10.2312/15001) [search: authors, venue, the voxel distance method and that it shipped in Maya; paper not opened]. Legal check: it shipped in an Autodesk product; search for a patent before step 7 ships. Maya's help says every bone must sit inside the mesh volume or the distances come out wrong. Fill the mesh with voxels (small cubes), then measure distance from each bone only through solid voxels, so a leg does not pull the belly next to it and a tail does not pull a back leg. Weight falls off with that distance. Fits the browser: a 64³ to 128³ grid and one breadth-first flood fill per bone in a Web Worker, about a second [inference]. Recommended default for animals.
- **Bounded Biharmonic Weights** (Jacobson et al. 2011): smoother, but needs a quadratic-program solver. libigl ("primarily MPL2", some third-party files under other licenses; C++) has it [recall: its home page does not name it]; reference only. https://libigl.github.io [read 2 Nov]
- Store as normal glTF skin weights: the four largest per vertex, scaled to sum to 1.

## Skeletons with no template (tentacles, blobs)

Extract a center-line skeleton: Mean Curvature Skeletons (Tagliasacchi 2012; the CGAL code is GPL, study only) or a plain voxel thinning pass we write ourselves. Map branches to chain kinds by length and position: the lowest branches are legs, the back branch is the tail. [recall]

## Excluded

RigNet, UniRig and every other neural rigger (ML). Cascadeur AutoPosing (ML).
