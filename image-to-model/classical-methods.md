# Image to model without AI: classical methods for every stage

> **Paths note (13 Dec 2026):** SmokinGames paths here are as of commit d076410 (engine v111). Engine v203 renamed them: `public/forge/tissue-forge-manager.js` is now `public/creators/character/character-creator.js`, `public/forge/forge-rig.js` is now `public/creators/character/character-rig.js`, and `public/flora-forge/flora-forge.js` is now `public/creators/flora/flora-creator.js`. See [forges-today.md](../forges/forges-today.md).

Status: research note, 11 Oct 2026. Outside links were fetched on 11 Oct 2026 (paper DOIs: the publisher pages refuse scripted fetches, so each DOI was checked against the Crossref record for its title and year) unless the line says "search copy only" (meaning only a search engine's copy could be read). Package versions and licenses come from the npm registry (`registry.npmjs.org/<name>/latest`) or raw LICENSE files on the same day.

**Goal.** A game engine turns a picture (or a few pictures, or a sketch) into a game-ready, rigged model with no machine learning (ML: programs whose behavior is learned from training data) anywhere in the chain. Every step below is *deterministic*: the same input and settings always give the same model.

**Read first (not repeated here):**
- How AI generators work and why their back half (field, then marching cubes, then mesh, then texture) is reusable: [procedural/models-without-ai.md](../procedural/models-without-ai.md) section 1 and the "takeaway" line.
- LODs with meshoptimizer, triplanar texturing and xatlas basics: [procedural/rocks-cliffs-features.md](../procedural/rocks-cliffs-features.md) section 5.
- Trees are better grown than reconstructed: [procedural/tree-generation.md](../procedural/tree-generation.md).
- Photogrammetry tools, their licenses and the scan-to-prop clean-up list: [technology/captured-scenery.md](../technology/captured-scenery.md) "Photogrammetry" section.

**The honest trade.** An AI generator *guesses* what it cannot see (the back, the hidden leg, the material). Classical methods cannot guess. Each missing fact must come from a rule, a template, or the user. The table in section 12 lists those facts.

---

## 1. Subject isolation (cutting the object out of its background)

Output of this stage: a *mask* (a black-and-white image: white where the object is) and its outline.

| Method | What it does | Inputs | Cannot do | Cost |
|---|---|---|---|---|
| **Chroma key** | Removes every pixel close to one backdrop color (green, blue, white). | Photo on a plain backdrop; key color and tolerance. | Any cluttered background; objects that contain the key color; color spill on edges. | Trivial, real time. |
| **Color clustering (k-means in Lab)** | Groups pixels into k color groups. *Lab* is a color space built so equal distances look equally different to people; *k-means* repeatedly assigns each pixel to the nearest of k average colors and updates the averages. User (or the border rule "groups touching the image edge are background") picks which groups are background. | Image, k (3-8). | Object and background of similar color; shadows become their own group. | Milliseconds to a second. |
| **Flood fill** | Starting at a clicked pixel, spreads to neighbors whose color is within a tolerance. | Seed click, tolerance. | Leaks through any gap in an edge; gradients. | Trivial. |
| **Edges then contour** | *Canny* (Canny 1986, [DOI 10.1109/TPAMI.1986.4767851](https://doi.org/10.1109/TPAMI.1986.4767851)) finds thin edge lines; morphological closing joins gaps; `findContours` traces the largest closed outline and fills it. | Image, two thresholds. | Textured backgrounds give too many edges; soft or furry edges. | Fast. |
| **Watershed with markers** | Treats image gradient as a landscape and floods it from user-marked "object" and "background" seeds; the floods meet along edges. | Seeds. | Needs good seeds; over-splits noisy images. | Fast. |
| **GrabCut** (Rother, Kolmogorov, Blake 2004, [DOI 10.1145/1015706.1015720](https://doi.org/10.1145/1015706.1015720)) | User draws a box; the method models object and background colors each as a *Gaussian mixture* (a few blended color blobs), then finds the cheapest cut between them with a *graph cut* (a max-flow algorithm that balances "colour fits" against "neighbours agree"). Repeats a few times. User scribbles fix mistakes. | Box, optional scribbles. | Hair and fur (hard mask only, no soft alpha); object and background with the same colors; it is a cut, not understanding. | About 0.2-2 s for a 512 px image in WASM (estimate). |
| **User scribbles / lasso** | The person paints "keep" and "remove" strokes that seed GrabCut or watershed, or simply draws the outline. | Strokes. | Nothing technical; costs user time. | None. |

**Implementation.** OpenCV.js, the browser (WASM) build of OpenCV, exports `grabCut`, `kmeans`, `Canny`, `findContours`, `floodFill`, `watershed`, `distanceTransform` and `inpaint` (list of exported functions: [opencv_js.config.py](https://raw.githubusercontent.com/opencv/opencv/4.x/platforms/js/opencv_js.config.py)). OpenCV is Apache-2.0 (a permissive license: use freely, keep the notice; [LICENSE](https://raw.githubusercontent.com/opencv/opencv/4.x/LICENSE)). The npm package [`@techstark/opencv-js`](https://registry.npmjs.org/@techstark/opencv-js/latest) is at 5.0.0-release.1, Apache-2.0. The full build is about 8-10 MB (estimate); a custom build with only the functions above is much smaller.

**Recommendation:** chroma key if the backdrop is plain, else GrabCut with a box plus scribbles. Run in the browser.

---

## 2. Camera, view and pose (where was the camera?)

| Method | What it does | Inputs | Cannot do | Cost |
|---|---|---|---|---|
| **Assume an orthographic front view** | *Orthographic* means no perspective: far parts are not smaller. Treat the mask as an exact front (or side) silhouette. | None. | Perspective photos give squashed or tapered results; three-quarter views are wrong. | None. |
| **User-specified view** | User picks "front / side / top / three-quarter" and sets a scale (e.g. "this is 1.8 m tall"). | Clicks. | Precise angles. | None. |
| **Vanishing points** | Parallel edges in a photo meet at *vanishing points*; from two or three of them the camera's rotation and focal length follow (Caprile and Torre 1990, [DOI 10.1007/BF00127813](https://doi.org/10.1007/BF00127813)). The open tool [fSpy](https://fspy.io/) does this by hand-placed lines. | Two or three sets of parallel lines (user drags them). | Organic subjects with no straight edges (animals, people). | Instant. |
| **Turntable multi-view** | Object on a turntable, photos at known angles (e.g. every 90 or 30 degrees). Angles are known, so no solving is needed. | 2-36 photos, angle per photo. | Needs a fixed camera and the subject still. | None. |
| **Structure from motion** | Matches feature points across many photos and solves camera positions; see section 3.10. | 20+ photos. | Single images. | Minutes, server. |

**Recommendation:** for one picture, assume orthographic and ask which view it is; for turntables, angles from the user; vanishing points only for boxy man-made objects.

---

## 3. Silhouette to 3D shape

### 3.1 Silhouette inflation (Teddy, Monster Mash)
- **What:** puffs a flat outline into a rounded body, like blowing up a balloon shaped like the drawing. Teddy (Igarashi, Matsuoka, Tanaka 1999, [DOI 10.1145/311535.311602](https://doi.org/10.1145/311535.311602)) triangulates the outline, finds its *chordal axis* (a center line), and lifts each point by a height that grows with its distance from the edge. Monster Mash (Dvorožňák et al. 2020, [DOI 10.1145/3414685.3417805](https://doi.org/10.1145/3414685.3417805)) lets the user draw overlapping parts with depth order and inflates them together, then animates them.
- **Inputs:** a clean outline (mask or sketch), optional part strokes and front/back order.
- **Cannot do:** concave fronts (a face's eye sockets), sharp edges, anything not visible in the outline (a tail pointing at the camera). Every part has round cross-sections; the result looks "plush toy".
- **Cost:** under a second.
- **Code:** Monster Mash open-source release, Apache-2.0 for `src/`, with a note that `third_party/` code "may be licensed under more restrictive licenses" ([README](https://raw.githubusercontent.com/google/monster-mash/main/README.md), [LICENSE](https://raw.githubusercontent.com/google/monster-mash/main/LICENSE)). C++ compiled to WASM, so it runs in a browser. A simple version is easy to write ourselves: inflation height = `sqrt(distanceTransform)` scaled, which OpenCV.js already provides.

### 3.2 Rotational sweep (lathe)
- **What:** for round objects (vases, bottles, barrels, columns), take half the outline as a profile and spin it around the vertical axis. three.js has `LatheGeometry` (part of the MIT-licensed [three](https://registry.npmjs.org/three/latest); 0.186.1 when written, 0.187.0 since 30 Oct 2026 [checked 13 Dec 2026: https://registry.npmjs.org/three]).
- **Inputs:** mask plus the axis (auto: the vertical line through the mask's center; user can move it).
- **Cannot do:** anything not round (handles, spouts need a separate part).
- **Cost:** trivial. **Quality:** excellent for its class.

### 3.3 Extrusion with bevel
- **What:** pushes the outline straight back to a set depth and rounds the edges. For signs, coins, cut-out shapes, flat props, 2.5D sprites. three.js `ExtrudeGeometry` (MIT) does both.
- **Cannot do:** any depth variation. **Cost:** trivial.

### 3.4 Visual hull from 2-4 views (shape from silhouette)
- **What:** each silhouette, pushed straight back through space, is a "cookie cutter"; the solid that survives all cutters is the *visual hull* (Laurentini 1994, [DOI 10.1109/34.273735](https://doi.org/10.1109/34.273735)). With orthographic front, side and top views it is just: a voxel (a small 3D cube cell) is kept if it lands inside every mask.
- **Inputs:** 2-4 masks with known views (front + side minimum).
- **Cannot do:** concavities seen in no outline (a bowl's inside, the space between legs seen from the front only); results look boxy with few views. Views must agree in scale.
- **Cost:** 128³ voxels × 3 masks ≈ 6 million lookups, well under a second in JS.
- **Code:** a few dozen lines of our own; mesh it with section 5.

### 3.5 Shape from shading
- **What:** reads surface slope from how bright each pixel is, assuming one known light and a matte surface (Horn 1970, MIT AI Lab technical report, [dspace.mit.edu/handle/1721.1/6885](https://dspace.mit.edu/handle/1721.1/6885)).
- **Cannot do:** textured or colored surfaces (paint looks like shape), shiny materials, unknown light; ambiguous (a bump and a dent can look the same). In practice only useful for adding small relief detail to an inflated shape.
- **Cost:** seconds (iterative).

### 3.6 Photometric stereo
- **What:** several photos from the *same* camera, each lit from a different known direction; per pixel, the brightness changes give the surface direction exactly (Woodham 1980, [DOI 10.1117/12.7972479](https://doi.org/10.1117/12.7972479)).
- **Inputs:** 3+ photos, fixed camera and object, known light directions (a phone torch moved by hand plus a shiny ball to measure them).
- **Cannot do:** shape of the whole object (it gives a *normal map*, i.e. small surface detail, for the visible side only); shiny surfaces.
- **Cost:** a solve of three equations per pixel; instant. Excellent for textures (section 8) rather than shapes.

### 3.7 Symmetry-plane mirroring
- **What:** if the object is left-right symmetric, build or texture one half and mirror it; or, from a side view, assume the hidden side matches. Also used to mirror the front texture to the back (section 8).
- **Cannot do:** asymmetric objects; the user must say "symmetric: yes" and where the plane is.

### 3.8 Template fitting
- **What:** the most powerful classical method. Keep a library of *parametric templates* (a model with a handful of number sliders): biped, quadruped, bird, vase, crate, barrel, chair, sword, tree (grown, see the tree note). Fit the sliders to the silhouette by *optimization* (repeatedly adjust numbers to reduce a score), e.g. score = pixels where the template's rendered outline and the mask disagree (*intersection over union*), minimized by a simple search such as Nelder-Mead or coordinate descent. Optional landmark clicks (head, hands, feet) add strong pull terms.
- **Inputs:** mask, **category chosen by the user**, optional landmarks.
- **Cannot do:** shapes outside the library; detail smaller than its sliders; it will happily fit a quadruped to a chair if told to.
- **Cost:** hundreds of render-and-compare steps; 1-5 s on a GPU-rendered silhouette (estimate).
- **Bonus:** templates already carry skeleton, UVs and skin weights, so stages 4, 7 and 9 become nearly free. SmokinGames's Character Forge already has a 21-joint biped kit (public/forge/forge-rig.js, as noted in [models-without-ai.md](../procedural/models-without-ai.md) section 2.5), and since then a 22-joint four-legged rig as well (see [rigging/animals](../rigging/animals/README.md)).

### 3.9 Combining
Common good combination: template or inflation for the body, visual hull to trim it when a side view exists, mirroring for symmetric objects.

### 3.10 Photogrammetry (structure from motion + multi-view stereo)
- **What:** with 20-200 overlapping photos, *structure from motion* (SfM) matches feature points between photos and solves where each camera stood; *multi-view stereo* (MVS) then finds depth for every pixel and fuses a dense mesh. Fully classical geometry (feature detectors like SIFT, robust fitting, bundle adjustment), not ML. Tools: COLMAP (new BSD, [LICENSE](https://raw.githubusercontent.com/colmap/colmap/main/LICENSE), [docs](https://colmap.github.io/)), Meshroom (MPL-2.0, [LICENSE](https://raw.githubusercontent.com/alicevision/Meshroom/develop/LICENSE-MPL2.md)); full table and clean-up steps in [captured-scenery.md](../technology/captured-scenery.md).
- **Cannot do:** one or few photos; shiny, transparent or plain untextured surfaces; moving subjects.
- **Cost:** minutes to an hour on a server with a GPU; not a browser job.
- **Best quality** of anything here when the photos exist.

---

## 4. Part decomposition and skeleton from the silhouette

| Method | What it does | Cannot do | Code |
|---|---|---|---|
| **Medial axis** (Blum 1967, "A transformation for extracting new descriptors of shape", in *Models for the Perception of Speech and Visual Form*, MIT Press; no online original, see [summary](https://en.wikipedia.org/wiki/Medial_axis)) | The set of centers of the largest circles that fit inside the shape: a stick-figure center line. With the distance at each point it also gives local thickness. | Very sensitive to bumps in the outline (every bump grows a branch), so it must be *pruned* (drop short branches). | OpenCV.js `distanceTransform` plus a *thinning* step (Zhang and Suen 1984, [DOI 10.1145/357994.358023](https://doi.org/10.1145/357994.358023)); npm [`skeleton-tracing-js`](https://registry.npmjs.org/skeleton-tracing-js/latest) 1.0.4, MIT, turns a thinned image into polylines. |
| **Straight skeleton** (Aichholzer et al. 1995; [summary](https://en.wikipedia.org/wiki/Straight_skeleton)) | Shrinks the polygon outline inward at constant speed and traces the corners: straighter, fewer branches than the medial axis. Good for roofs and man-made outlines. | Organic shapes come out angular. | CGAL has it (see license caution in section 9). |
| **Convexity-based segmentation** | Cuts the shape where its outline bends inward sharply (*concave* points), because parts usually join at such "necks" (the "minima rule"). In 3D, approximate convex decomposition (Lien and Amato 2006, [DOI 10.1016/j.comgeo.2005.10.005](https://doi.org/10.1016/j.comgeo.2005.10.005)) does the same; the V-HACD library ([LICENSE](https://raw.githubusercontent.com/kmammou/v-hacd/master/LICENSE), BSD-3) is a popular implementation and also makes physics collision shapes. | Smooth joins with no neck (a seal's body). | V-HACD (C++, WASM builds exist). |
| **Template parts** | If a template was fitted (3.8), its parts and joint names are already known. | Only within the template's category. | Ours. |

The medial axis branches give limbs; branch end points are hands, feet, head or tail candidates. **The user must still say which end is which** (or the template decides), because geometry alone cannot tell a tail from a leg.

---

## 5. Mesh extraction (turning a voxel grid or field into triangles)

Background: an *isosurface* is the surface where a 3D field (voxels, an SDF) crosses a chosen value.

| Method | Notes | Code (license, version) |
|---|---|---|
| **Marching cubes** (Lorensen and Cline 1987, [DOI 10.1145/37402.37422](https://doi.org/10.1145/37402.37422)) | Looks at each cube of 8 samples and emits triangles from a 256-case table. Smooth surfaces, many triangles, rounds off sharp corners. | three.js [`MarchingCubes.js`](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/objects/MarchingCubes.js) (MIT; built for metaballs, needs adapting for a custom grid); npm [`isosurface`](https://registry.npmjs.org/isosurface/latest) 1.0.0, MIT ([LICENSE](https://raw.githubusercontent.com/mikolalysenko/isosurface/master/LICENSE)), which has marching cubes, marching tetrahedra and surface nets. |
| **Surface nets** (Gibson 1998; explained in [0fps.net](https://0fps.net/2012/07/12/smooth-voxel-terrain-part-2/)) | One vertex per cell placed at the average of edge crossings: fewer, better-shaped triangles than marching cubes, quads by default. | `isosurface` package above. |
| **Dual contouring** (Ju, Losasso, Schaefer, Warren 2002, [DOI 10.1145/566654.566586](https://doi.org/10.1145/566654.566586)) | Like surface nets but also uses surface directions, so it keeps sharp corners (crates, swords). Needs normals in the field. | Write our own (a few hundred lines). |

Cannot do (all three): detail smaller than one voxel; a 128³ grid caps detail at 1/128 of the object's size. Cost: tens of milliseconds at 128³ in JS.

---

## 6. Remeshing, retopology and LOD

| Method | What it does | Code |
|---|---|---|
| **Isotropic remeshing** (Botsch and Kobbelt 2004, [DOI 10.1145/1057432.1057457](https://doi.org/10.1145/1057432.1057457)) | Repeatedly splits long edges, collapses short ones, flips edges and smooths, until all triangles are about the same size. Cleans marching-cubes output. | libigl and CGAL have versions; easy to port. |
| **Quadric error simplification** (Garland and Heckbert 1997, [DOI 10.1145/258734.258849](https://doi.org/10.1145/258734.258849)) | Collapses the edge whose removal changes the shape least, measured with a small matrix per vertex. Used for LODs (lighter copies for distance). | [meshoptimizer](https://registry.npmjs.org/meshoptimizer/latest) 1.3.0, MIT ([LICENSE](https://raw.githubusercontent.com/zeux/meshoptimizer/master/LICENSE.md)), WASM; usage in [rocks-cliffs-features.md](../procedural/rocks-cliffs-features.md) section 5. |
| **Instant Meshes** (Jakob, Tarini, Panozzo, Sorkine-Hornung 2015, [DOI 10.1145/2816795.2818078](https://doi.org/10.1145/2816795.2818078)) | Computes smooth direction and position *fields* over the surface and snaps a clean quad grid to them: tidy, animation-friendly topology in seconds. Classical optimization, not ML. | BSD-style license ([LICENSE.txt](https://raw.githubusercontent.com/wjakob/instant-meshes/master/LICENSE.txt)); C++ desktop tool, run on the server or at publish time. Little recent upkeep; AutoRemesher (MIT, still maintained) is the alternative [checked 13 Dec 2026 from a stored copy of 12 Nov 2026: https://github.com/huxingyi/autoremesher]. |

**Cannot do:** none of these put edge loops exactly where an animator wants them (around eyes, mouth, elbows). Template-fitted models avoid the problem because their topology was made by hand once.

---

## 7. UV unwrapping (flattening the surface onto a texture)

| Method | What it does | Cannot do | Code |
|---|---|---|---|
| **Planar / box projection** | Projects the image straight onto the model from the front (planar) or from 6 directions (box). | Stretches on surfaces that face sideways to the projection. | Trivial, ours. |
| **LSCM** (Lévy, Petitjean, Ray, Maillot 2002, [DOI 10.1145/566654.566590](https://doi.org/10.1145/566654.566590)) | Flattens each chart (piece of surface) keeping angles as close as possible, by solving one sparse linear system. | Needs seams chosen first; large charts stretch in area. | libigl, Blender ("Unwrap"), xatlas uses related methods. |
| **xatlas** | Automatic: cuts seams, flattens charts and packs them in an atlas. | Seam placement is "good enough", not artist quality. | C++ [MIT](https://raw.githubusercontent.com/jpcy/xatlas/master/LICENSE); browser builds [`xatlas-three`](https://registry.npmjs.org/xatlas-three/latest) 0.2.1 MIT and [`xatlasjs`](https://registry.npmjs.org/xatlasjs/latest) 0.2.0 MIT ([xatlas.js README](https://raw.githubusercontent.com/repalash/xatlas.js/master/README.md)). |

**Plan:** keep a front planar projection as a *second* UV set to carry the photo, then bake it into the xatlas UVs (section 8).

---

## 8. Texture

**Everything in this section is rule-based approximation.** It looks plausible, not correct.

1. **Project the photo onto the front.** Using the planar UV from section 7, each visible front point takes its color from the photo. Points facing away (normal more than about 75 degrees from the camera) are marked "unknown".
2. **Mirror to the back** for symmetric objects (front-back for a vase, left-right for a creature seen from the side). Cheap and usually convincing.
3. **Fill hidden areas.**
   - **PatchMatch inpainting** (Barnes, Shechtman, Finkelstein, Goldman 2009, [DOI 10.1145/1531326.1531330](https://doi.org/10.1145/1531326.1531330)): fills holes by copying patches from elsewhere in the image, finding matches by a fast random search. Good for fur, fabric, bark. OpenCV.js `inpaint` is a simpler method (Telea 2004, [DOI 10.1080/10867651.2004.10487596](https://doi.org/10.1080/10867651.2004.10487596)) that only smears colors inward: fine for thin seams, poor for big holes.
   - **Texture synthesis** (Efros and Leung 1999, [project page](https://people.eecs.berkeley.edu/~efros/research/EfrosLeung.html); image quilting, Efros and Freeman 2001, [DOI 10.1145/383259.383296](https://doi.org/10.1145/383259.383296)): grows new texture that looks like a sample patch. Good for repeating materials.
   - **Cannot do:** invent content that is not in the photo (a face on the back of a head, a logo on the hidden side). It will tile what it sees.
4. **De-lighting.** Estimate the shading the photo's light put on the shape (render the reconstructed mesh with a guessed light, or blur the luminance heavily) and divide the color by it. Removes broad shadows; cannot remove sharp cast shadows or highlights reliably.
5. **PBR maps by rules.** *PBR* (physically based rendering) materials need base color, normal, roughness and metalness maps.
   - Height from luminance (darker = lower); a crude guess, wrong for dark paint on a flat surface.
   - Normal map from height by *Sobel* filtering (a 3×3 filter measuring slope in x and y).
   - Roughness and metalness from a **material class the user picks** (wood, metal, cloth, skin, stone), optionally modulated by luminance.
   - Better, if the user can take 3+ lit photos: photometric stereo (3.6) gives a real normal map.
6. **Bake** to the xatlas UVs and save KTX2 (as in the existing pipeline noted in [models-without-ai.md](../procedural/models-without-ai.md) section 2.6).

Cost: projection and mirroring are instant; PatchMatch on a 1024² texture is about a second in WASM (estimate). No mature npm PatchMatch package was found; it is about 300 lines to write.

---

## 9. Rigging (skeleton and skin weights)

| Method | What it does | Inputs | Cannot do | Code and license |
|---|---|---|---|---|
| **Template skeleton fitted to medial axis or landmarks** | Places a standard skeleton's joints on the medial-axis branches (section 4) or on the user's landmark clicks, then pushes joints to the middle of the mesh. | Mesh, category, optional clicks. | Categories without a template. | Ours; simplest and most predictable. |
| **Pinocchio skeleton embedding** (Baran and Popović 2007, [DOI 10.1145/1276377.1276467](https://doi.org/10.1145/1276377.1276467), [PDF](https://people.csail.mit.edu/ibaran/papers/2007-SIGGRAPH-Pinocchio.pdf)) | Builds a graph of points along the mesh's medial surface, then finds the best placement of a *given* skeleton on it by discrete optimization, then refines. | Closed mesh plus a generic skeleton (biped, quadruped...). | Needs a watertight mesh; struggles with unusual proportions and very thin parts; one skeleton per run. | Library LGPL, demo MIT per a GitHub mirror's README (search copy only; original site gone). LGPL (lesser GPL) lets you link it from closed code if users can swap the library; use on the server. |
| **Bone heat skin weights** (same paper) | Treats each bone as a heater and lets heat spread over the surface; a vertex's weight for a bone is how warm it got. Smooth, sensible weights. Blender's "With Automatic Weights" uses this idea. | Mesh, skeleton. | Fails on meshes with holes or overlapping parts; can bleed across touching limbs. | Pinocchio; Blender. |
| **Bounded biharmonic weights** (Jacobson, Baran, Popović, Sorkine 2011, [DOI 10.1145/2010324.1964973](https://doi.org/10.1145/2010324.1964973)) | Solves for the smoothest weights that stay between 0 and 1 and equal 1 at each bone; very clean results. | Mesh (ideally with a tetrahedral interior), skeleton. | Slow on big meshes (a constrained solve); needs a clean volume mesh. | libigl `bbw.h`, MPL-2.0 ([header](https://raw.githubusercontent.com/libigl/libigl/main/include/igl/bbw.h), [license](https://raw.githubusercontent.com/libigl/libigl/main/LICENSE.MPL2)). MPL-2.0 is file-level copyleft: share changes to libigl's own files only. |
| **Geodesic voxel binding** (Dionne and de Lasa 2013, [DOI 10.1145/2485895.2485919](https://doi.org/10.1145/2485895.2485919)) | Voxelises the model, measures distance from each bone *through the inside* of the body, and turns distance into weights. Works on messy, non-watertight meshes; it is the basis of Maya's "geodesic voxel" binding. | Mesh, skeleton. | Voxel resolution limits thin parts (fingers). | No open library found; voxel distance is simple to write ourselves. It shipped in an Autodesk product, so search for a patent before relying on it (see [02-auto-rigging-methods.md](../rigging/animals/02-auto-rigging-methods.md)). |

**CGAL caution:** CGAL (many geometry tools including straight skeletons and remeshing) is under GPL or LGPL depending on the package, with commercial licenses sold ([Installation/LICENSE](https://raw.githubusercontent.com/CGAL/cgal/main/Installation/LICENSE)). GPL code built into our engine would force the engine to be GPL; keep it out, or only in a separate server tool.

Best path: **template-fitted models carry their own weights**; for inflated or scanned models, use geodesic voxel binding (our own, robust) or BBW on the server.

---

## 10. Animation

- **Retarget onto a standard skeleton.** three.js `SkeletonUtils.retarget` and `retargetClip` copy a pose or animation clip from one skeleton to another by matching bone names (a name map is given) ([source lines 39 and 226](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/utils/SkeletonUtils.js), MIT). If every generated rig uses the engine's standard bone names (the Character Forge's biped, plus a planned quadruped), the existing animation library works unchanged.
- **Procedural fallbacks** when no clip fits: *IK* (inverse kinematics: computing joint angles so a foot lands on a point) for foot placement; sine-wave gaits for quadrupeds and tails; spring "jiggle" bones for ears and antennae; idle breathing by scaling the chest; Monster Mash-style "draw the motion path" animation for one-off creatures.
- **Cannot do:** style a specific animal's real gait without reference clips.

---

## 11. Stage-by-stage recommendation for a browser engine

| Stage | Where it runs | Recommended method |
|---|---|---|
| 1 Isolation | Browser | Chroma key, else OpenCV.js GrabCut with box + scribbles. |
| 2 View | Browser | Ask the view; assume orthographic; turntable angles from user; vanishing points only for boxy props. |
| 3 Shape | Browser (inflate, lathe, extrude, visual hull, template fit); server (photogrammetry) | Category decides: template fit for creatures/people, lathe for round, extrude for flat, inflation for blobby/sketched, visual hull if 2+ views, COLMAP/Meshroom if 20+ photos. |
| 4 Parts | Browser | Template parts, else pruned medial axis + user confirms limb ends. |
| 5 Mesh | Browser (Web Worker) | Surface nets at 96-128³; dual contouring for hard-edged props. |
| 6 Remesh/LOD | Browser for LODs (meshoptimizer WASM); server for Instant Meshes | Isotropic remesh lightweight pass, meshoptimizer LODs. |
| 7 UV | Browser (xatlas WASM in a worker) | Planar UV for projection + xatlas atlas. |
| 8 Texture | Browser for projection/mirror; server or worker for PatchMatch | Project, mirror, PatchMatch fill, rule-based PBR, bake. |
| 9 Rig | Browser for template rigs; server for BBW/Pinocchio | Template weights, else geodesic voxel binding. |
| 10 Animate | Browser | SkeletonUtils retarget to standard bone names; procedural fallbacks. |
| Publish | At publish time | Save the input image hashes, user choices and seed as a recipe, and save the baked GLB. Same rule as in [models-without-ai.md](../procedural/models-without-ai.md) section 3: a published game uses the saved bake, never a re-run. |

---

## 12. What the user must supply instead of the AI's guess

| Stage | AI would guess | User supplies instead |
|---|---|---|
| 1 Isolation | What the object is | Box around it; keep/remove scribbles; or a plain backdrop |
| 2 View | Camera angle and lens | View choice (front/side/top); real height; for props, drag lines to vanishing points; turntable angles |
| 3 Shape | Hidden back and depth | **Category** (biped, quadruped, round, flat, blob, other); **symmetry yes/no** and plane; a **second view** (side) if possible; depth for extrusion; part order for sketches |
| 4 Parts | Which blob is a leg | **Landmark clicks** (head, hands, feet, tail tip) or confirm auto-found ends |
| 5 Mesh | Fine detail | Detail level (grid size) |
| 6 Remesh/LOD | Clean topology | Triangle budget; hard-edge or smooth |
| 7 UV | Seams | Nothing usually; optional texture size |
| 8 Texture | Hidden colors and materials | **Material class** (wood, metal, cloth, skin, stone); mirror yes/no; optionally a back photo or 3 lit photos for normals |
| 9 Rig | Skeleton type | Skeleton template (biped/quadruped/none); fix joints by dragging |
| 10 Animate | Motion style | Pick clips from the library or a procedural gait |

---

## Sources not otherwise linked
- npm versions: three 0.186.1 when written (0.187.0 since 30 Oct 2026) [checked 13 Dec 2026: https://registry.npmjs.org/three/latest], [meshoptimizer 1.3.0](https://registry.npmjs.org/meshoptimizer/latest), [@techstark/opencv-js 5.0.0-release.1](https://registry.npmjs.org/@techstark/opencv-js/latest), [isosurface 1.0.0](https://registry.npmjs.org/isosurface/latest), [xatlas-three 0.2.1](https://registry.npmjs.org/xatlas-three/latest), [skeleton-tracing-js 1.0.4](https://registry.npmjs.org/skeleton-tracing-js/latest).
- CGAL repository license note: [LICENSE.md](https://raw.githubusercontent.com/CGAL/cgal/main/LICENSE.md).
