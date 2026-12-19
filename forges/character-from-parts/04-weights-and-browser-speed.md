# 4. Automatic weights and speed in the browser

Skin weights: a number per point saying how much each bone pulls it. Kit parts can arrive unweighted or badly weighted.

## Heat weights, Pinocchio (Baran and Popovic, SIGGRAPH 2007) [read 2 Nov]
Treat each bone as a heat source; a point's weight for a bone is how warm it gets. One sparse linear system (Laplace diffusion) per bone. The paper: "typically takes under a minute to rig a character on a modern midrange PC" (2007). License per README.txt in the GitHub copy (shown under the pmolodo account, "modification"): library GNU LGPL (no version named), DemoUI MIT; no separate LICENSE file. Study, write our own. Blender's heat weighting is GPL: never copy.
https://people.csail.mit.edu/ibaran/papers/2007-SIGGRAPH-Pinocchio.pdf , https://github.com/pmolodo/Pinocchio (the old elrond79 address now shows this account) [checked 13 Dec 2026]. A fuller, checked write-up of Pinocchio and heat weights is in [animals/02-auto-rigging-methods.md](../../rigging/animals/02-auto-rigging-methods.md).
Our Person maker already uses heat-diffusion weights [M] (`public/lib/sg-person-maker.js`); reuse that code for catalog parts.

## Bounded biharmonic weights (Jacobson, Baran, Popovic and Sorkine, SIGGRAPH 2011, ACM TOG 30(4)) [read 2 Nov]
Smooth, never negative, between 0 and 1. It minimizes the bending of the weight field under those bounds: a quadratic program, heavier than heat. libigl `bbw.h` is MPL 2.0 (file-level copyleft), confirmed in the upstream file header (https://github.com/libigl/libigl/blob/main/include/igl/bbw.h; the trueserve mirror refused us); write our own if ever needed.
https://www.alecjacobson.com/weblog/1784.html , https://git.trueserve.org/PublicCodeMirror/OrcaSlicer-bambulab/src/branch/main/deps_src/libigl/igl/bbw.h

## Browser cost [K, needs measuring]
- Heat weights: a plain JavaScript sparse conjugate-gradient solver should handle 5-20k points x about 21 bones in seconds in a Web Worker. Run once at import or Normalize, save the result, never at load.
- Draw calls: one per part per material, plus shadow passes. 10 parts x 50 characters = 500+ calls. The fix (Unreal's merge idea): after fitting, `BufferGeometryUtils.mergeGeometries` into one SkinnedMesh on one skeleton, with one atlas or palette texture, for one draw call per character. Parts need the same attributes (skinIndex, skinWeight, uv) first.
- Skinning runs on the GPU; one shared skeleton per character means one bone update per frame however many parts.
- Morph targets live in a texture (WebGL2) and cost memory per target: bake slider results into geometry when leaving the creator, keep live morphs only in the editor.
- BatchedMesh: its docs page (https://threejs.org/docs/pages/BatchedMesh.html) [read 2 Nov] has no skeleton, bone or morph API, so treat it as unskinned [K, not stated outright]. Corrected: the old BatchNode.html link is dead (404), and issue #27930 is about multiple materials in BatchedMesh, not skinning (closed, not planned). No plan step depends on this; do not plan crowds around it.
- Picking skinned parts: three-mesh-bvh needs a refit after bones move [K, no source cited]; in the creator, pick against simple per-bone boxes.
- Heavy work (Normalize, weights, transfer, merge) goes to a Worker.
