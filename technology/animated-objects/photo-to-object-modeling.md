# Building objects from photos, true to shape

Full notes and sources: `../../image-to-model/objects-from-photos.md`. All geometry comes from points the user clicks or traces. No AI or ML.

| Method | User gives | Good for | Limits |
|---|---|---|---|
| Outline extrusion | One straight-on photo, traced outline, typed depth | Tabletops, headboards, doors | No depth detail |
| Front, side and top outlines (visual hull) | 2 or 3 straight-on photos, outlines, a shared height line | Blocky furniture; the extrusions are intersected | Misses dents and hollows (seat dip) |
| Lathe | Side photo, center line, half outline | Vases, legs, barrels, lamps | Round shapes only; straighten tilted photos first |
| Measured box modeling | Photos plus typed width, height, depth; boxes dragged over the photo | Anything; most control | Most work |
| Three-stroke sweep (3-Sweep) | Three strokes per part, snapping to edges | Legs, handles, pipes | Needs clear edges |
| One-photo measuring (vanishing points) | Two lines per direction, one known length | Real sizes, room boxes | Needs straight parallel edges |
| Perspective correction | 4 corners of a flat face | Straight-on face texture | Flat faces only |
| Photo projected as texture | Finished shape plus lined-up photos | Painting the model | Back sides need another photo or a mirror copy |

**Houses:** the Facade approach. The user places simple blocks (walls, a roof prism) and marks matching edges; the program works out sizes and camera positions. Tour Into the Picture is fine for a rough room box.

**Accuracy:** straight-on photos from far away, zoomed in, matter most (close phone photos skew outlines through perspective; the size of the error is not measured yet, so we should measure it ourselves). Offer a Straighten step for lens bend. One known length sets every size; a second known length is a check, shown as a mismatch in centimeters.

**Sources:** [Criminisi, Reid, Zisserman](https://www.graphics.pku.edu.cn/docs/Criminisi99singleViewMetrology.pdf), [Penn CIS580](https://www.cis.upenn.edu/%7Ecis580/Spring2015/Lectures/cis580-04-singleview.pdf), [Utah CS6320](https://www.sci.utah.edu/~gerig/CS6320-S2015/Materials/CS6320-S2015-Shape-from-Silhouttes-I.pdf), [Matusik et al.](https://users.cs.northwestern.edu/~jet/Teach/2003_3spr_IBMR/matusikVisHullsRender2001.pdf), [Tour Into the Picture](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/horry97.pdf), [Debevec (Facade)](https://pauldebevec.com/Research), [3-Sweep](https://cg.cs.tsinghua.edu.cn/3sweep/).
