# Furniture, houses and objects from photos (procedural methods)

Researched 30 Oct 2026. Purpose: a "from photo" mode in the Studio that models furniture, houses and other non-living objects true to shape, so they can later be rigged as personified objects. Rules: procedural only (no learned photo-to-3D), our own code (learn the techniques, copy no GPL code), every step done by clicking in the Studio, no purchases.

Every method below is classic geometry: the user marks lines or outlines, and math turns the marks into a shape. Nothing is guessed by a trained model.

## The methods

| Method | What the user gives | What comes out | Accuracy limits |
|---|---|---|---|
| Silhouette extrusion | One straight-on photo; trace the outline (or click to pick by color) and type a depth | A flat-sided slab with the exact outline (tabletop, headboard, door, sign) | Only right for shapes that are the same front to back; no depth detail |
| Front + side + top photos (visual hull, also called shape from silhouette) | 2 or 3 straight-on photos of the same object; trace each outline; mark the same height line in each | The biggest solid that matches every outline: the front outline's extrusion cut by the side and top extrusions | Cannot see dents or hollows that no outline shows (a seat dip, inside a bowl). Best for blocky furniture |
| Lathe from a profile photo | One side photo of a round object; mark the center line and trace half the outline | A turned shape (vase, lamp, table leg, barrel, bottle) | Only for objects round around an axis; tilt in the photo bends the profile, so straighten first |
| Box modeling from measured photos | Photos plus a few typed measures (width, height, depth); user drags box parts over the photo | Parts built from boxes, cylinders and sweeps, lined up with the photo (closest to how artists work) | As good as the measures typed; most work for the user, most control |
| Sweep from strokes (3-Sweep style) | One photo; three strokes per part: two set the cross section, the third drags along the part's length | Cylinders and boxes that bend along the stroke and snap to the photo edges (chair legs, handles, pipes) | Made for man-made parts with clear edges; snapping needs good contrast |
| Single-view measuring (vanishing points) | One photo of a box-like object or a room; click two lines per direction (3 directions) and one known length | Real sizes of every edge, the room's box, camera position | Needs straight parallel edges in the picture; error grows with distance from the known length and with lens bend (straighten first) |
| Perspective correction | One photo; click 4 corners of a flat face (door, tabletop, wall) | A straight-on, undistorted picture of that face, ready to use as its texture | Only flat faces; detail drops on faces seen at a steep angle |
| Photo projected as texture | The finished shape plus the lined-up photos | The photo painted onto the model from the camera's position; per face, use the photo that sees it most head-on | Back sides need a second photo or a mirror copy; shadows in the photo stay |

## How the math works, in short

- **Visual hull.** Each outline swept straight back makes a prism; the solid where all prisms overlap is the visual hull, the largest shape that gives every outline ([Utah CS6320 notes](https://www.sci.utah.edu/~gerig/CS6320-S2015/Materials/CS6320-S2015-Shape-from-Silhouttes-I.pdf)). With straight-on photos this is three extrusions intersected, which mesh cutting can do exactly. Voxel carving (fill a grid, remove cells outside any outline) is simpler but blocky; exact polygon versions avoid the stair steps ([Matusik et al., Image-Based Visual Hulls](https://users.cs.northwestern.edu/~jet/Teach/2003_3spr_IBMR/matusikVisHullsRender2001.pdf)). For furniture, intersect the extruded outlines as polygons.
- **Single-view measuring.** Criminisi, Reid and Zisserman showed that the floor's horizon line plus the vertical vanishing point (where vertical edges meet in the picture) lets you measure heights and floor lengths from one photo once one real length is known; no camera focal length needed, and each answer gets an error estimate ([Single View Metrology, ICCV 1999](https://www.graphics.pku.edu.cn/docs/Criminisi99singleViewMetrology.pdf); [Penn CIS580 slides](https://www.cis.upenn.edu/%7Ecis580/Spring2015/Lectures/cis580-04-singleview.pdf)). The known length is required: vanishing points alone give shape, not size.
- **Perspective correction.** Four clicked corners of a known rectangle define a plane-to-plane mapping (a homography) solved from a small linear system with 8 unknowns; it unwarps the face into a flat texture. Textbook geometry.
- **Rooms and houses.** Tour Into the Picture fits a room box to one photo from a single vanishing point with a "spidery mesh" drag handle, with flat cards for foreground objects; it is not meant to be exact and needs a one-vanishing-point picture ([Horry, Anjyo, Arai, SIGGRAPH 1997](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/horry97.pdf)). Facade models buildings from a few photos: the user places simple blocks and marks matching edges, and the program solves block sizes and camera positions together ([Debevec research page](https://pauldebevec.com/Research)). For houses, Facade's blocks-plus-marked-edges idea is the one to follow.
- **Sweeps.** 3-Sweep (Chen, Zhu, Shamir, Hu, Cohen-Or, SIGGRAPH Asia 2013) builds each part from three strokes that snap to the photo's outline, then fixes symmetry and parallel parts; aimed at man-made objects ([project page](https://cg.cs.tsinghua.edu.cn/3sweep/); [paper](https://cg.cs.tsinghua.edu.cn/papers/SIGASIA-2013-3sweep.pdf)). The snapping uses ordinary edge finding, not learning.

## What the user does (Studio steps)

1. Pick a kind: Flat cutout, Three views, Round (lathe), Box parts, Room or house.
2. Load photos. For Three views: front, side, top, each taken from far away with zoom so lines stay parallel.
3. Line up: click the floor line and the center line in each photo; type one real length.
4. Trace: click points around the outline, or click the object to pick by color, then drag points to fix. For one-photo modes, click 2 lines per direction.
5. Build, then fix parts by dragging. Project the photo as the texture.
6. Mark pivot points and hinge lines (door, drawer, lid, legs) for rigging as a personified object.

## Accuracy, plainly

- Straight-on photos from far away are the biggest single win: a close phone photo has strong perspective that skews outlines by several percent.
- Phone wide lenses bow straight lines; offer a Straighten number before tracing.
- Outline-only methods never see hollows; add them with box parts afterward.
- One known length sets all sizes; a second known length is a free check (show the mismatch in centimeters).

## Licensing

All methods come from published papers and textbook geometry; the techniques are free to re-implement. Write our own code; copy nothing from GPL photo-modeling tools.

## Gaps

- Laurentini's 1994 paper defining the visual hull was seen only through papers citing it.
- The Debevec page and the paper summaries were checked from search copies only.
