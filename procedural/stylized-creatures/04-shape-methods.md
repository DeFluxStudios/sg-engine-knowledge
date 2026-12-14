# Methods: shapes, meshes, food, faces, movement

All public maths. We write our own code; three.js (MIT) is the only library used.

## Round parts blended together
- A signed distance function (SDF) gives, for any point, its distance to a surface: negative inside, positive outside. Ellipsoid, capsule, rounded box and rounded cone cover heads, bellies, ears, paws, muffin tops and toy bodies. Formulas: Inigo Quilez, https://iquilezles.org/articles/distfunctions/ [blocked 2 Nov: 404 to our fetcher; the snippet license is unconfirmed, so we write the formulas ourselves from the maths and copy no code].
- Smooth union melts two shapes together over a blend width k: `h = max(k - |a-b|, 0)/k; d = min(a,b) - h*h*k/4`. Large k gives soft toy joints, small k sharper ones. https://iquilezles.org/articles/smin/ [search 2 Nov: page exists; summaries confirm the quadratic version and that k is the blend width. Read 13 Dec 2026: the page loads and gives the quadratic smin exactly as quoted here, with no license note for snippets, so we still write our own code. The polynomial version depends on the order parts are blended, so blend parts in a fixed saved order]
- Smooth subtraction (the same formula with a flipped to -a) carves eye sockets, a mouth or a bite mark.
- Metaballs, the older form: add falloff fields and draw the surface where the total equals a threshold. three.js has MarchingCubes in its addons (MIT), https://threejs.org/examples/webgl_marchingcubes.html [read 2 Nov: imports MarchingCubes from three/addons; three.js is MIT, read from GitHub 2 Nov]. Good for jelly, dough and ice-cream creatures.
- Do not copy: sdfjs (https://github.com/codegonite/SignedDistanceFieldJS) is GPL-3.0 (license read from the GitHub API 2 Nov); SPOMSO is LGPL Python (its docs, seen in search 2 Nov). Study only, never copy.

## From the blended shape to a mesh
- Marching cubes: sample the SDF on a grid and build triangles per cell from a lookup table (Paul Bourke, https://paulbourke.net/geometry/polygonise/ [read 2 Nov]: has the edge and triangle tables, "based on tables by Cory Gene Bloyd", with NO license stated). Corrected 2 Nov: not known to be public, so we build our own table from the 256 corner cases in code instead of pasting it.
- Surface nets: one vertex per cell where the surface crosses; rounder results with fewer triangles, which suits toys. The `isosurface` npm package (Mikola Lysenko) is MIT [read 2 Nov: npm registry and GitHub LICENSE; it has surface nets, marching cubes and marching tetrahedra]; our own version is about 150 lines.
- Normals from the SDF gradient (central differences) keep round forms smooth at low triangle counts.
- Speed [I, estimates, not measured]: a 64-cell grid each way is 262k samples, tens of milliseconds for about 15 parts in a worker (fits "creators off the main thread", v151). Use a coarse grid while dragging and a fine one on release, test only parts whose box touches the cell, use typed arrays. Run the existing LOD simplifier (v89/v90) on the result.
- Skin weights from the distance to each part's bone, blended with the same k, so no weight painting is needed.

Our engine already builds creatures this way: `public/lib/sg-creature-maker.js` `field()` ~:1266 and `meshField()` ~:1388 (see 05-engine-today.md). The new work is the cute defaults and checks, not the mesher.

## Readable outlines
- Draw the model solid black from front and side at the size the game camera shows it. Measure the fill ratio (outline area / bounding box), roundness (01-cuteness-research.md), and whether ears, tail and limbs show as bumps (count dents in the outline's convex hull).
- Fall Guys half test: hide the top half; the bottom half must still be told apart.
- Telling creatures apart: overlap of two outlines (shared area / combined area) rendered offscreen at 128 x 128. Above about 0.85 [I], players cannot tell them apart.

## Food shapes and toppings
- Muffin: tapered cylinder plus domed top. Croissant: tapered ellipsoid segments along a curve. Donut: torus. Macaron: two flattened ellipsoids with a thin filling layer. Cupcake liner: ridged cylinder, radius plus a cosine wave around the circle.
- Icing swirl: a tube swept along a rising spiral with radius r(t) = r0 x (1 - t).
- Sprinkles: spaced evenly over the top with Poisson-disk sampling (Bridson 2007, public algorithm; we already have our own in `procedural/scatter-code/`), drawn with InstancedMesh.
- Drips: capsules along the rim with varied lengths, smooth-unioned.
- Words: decorate, sprinkle, icing, topping (Pastry Cats clean words).

## Materials
- MeshToonMaterial with a 3 to 4 step gradient map, or MeshPhysicalMaterial with sheen for felt or plush.
- Rim light faked with a fresnel term in onBeforeCompile. Trap: CSM shadows overwrite onBeforeCompile; chain the hooks.

## Faces
- Two large dark eyes with one or two small white highlights, a small low mouth, optional blush ovals.
- Drawn on a texture or decal (canvas 2D or the Texture Creator); expressions become numbers: eye squash, highlight position, mouth curve.
- Or eyes as separate parts smooth-subtracted into the head, for toy-like sockets.

## Movement that stays cute
- Squash and stretch keeping volume: scale y by s, x and z by 1/sqrt(s) (Thomas and Johnston, The Illusion of Life [recall]).
- Ears and belly on spring bones: x'' = -k(x - x0) - c x'.
- Short quick hops with an ease curve, soft landings.
- Starting defaults [I]: squash 0.15, ear spring 120, damping 12; drag-or-type with no max.
