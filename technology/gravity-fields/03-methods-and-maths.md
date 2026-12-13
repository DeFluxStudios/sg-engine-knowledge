# Methods and maths

The formulas here are general knowledge [recall] and can be written from scratch. three.js (MIT) already has the parts we need.

## 1. Adding fields together
- Gravity at a point = the sum of every source's pull at that point (Catlike [read 2 Nov]).
- Plane: full strength to a set range, straight-line fade to zero beyond it. Sphere: full inside the outer radius, fade to zero at the outer fade radius; inner radii make a still center. Box: toward the nearest face, with fades.
- Up = -(gravity / its length). Fades make up change smoothly from one field to the next.
- Where pulls cancel, the sum is near zero and has no direction: keep the last good up when its length is below a small cutoff [inference].
- A field that starts at full strength (a hard edge) flips up in one frame. Give every field a fade; Studio default 2 m [inference].
- Alternative "strongest wins" (or highest priority wins, as in Galaxy): stops the sideways tug between planets, but jumps at the handover, so the turn must then be speed-limited (section 3).

## 2. Pull toward the nearest surface point
Galaxy's placed shapes (segment, disk, cube, wire, cone) imply a pull toward the nearest point of a shape, not only a center (Luma's Workshop list [read 2 Nov]; the exact maths is our reading [inference]). Correction 2 Nov: this was wrongly credited to Games Demystified, whose prototype pulls toward planet centers. Each shape has a standard closest-point formula: point on a segment, box or ring (reference: Ericson, Real-Time Collision Detection [recall]). Direction = (closest point - position), normalized.

Wall walking is the same idea with the ground under the feet: cast a ray down along the current up, take the hit normal as the target up, and smooth it over a few frames so triangle edges do not shake the character.

## 3. Turning the current up toward a target up (where our bug lives)
Standard method (Unity and Godot forums [read 2 Nov]): rotation = smallest turn(current up to target up) x rotation, then turn only part of the way each frame. Do not rebuild with look-at each frame; a Godot reply says it "will lose information".
- https://forum.godotengine.org/t/player-aligning-to-gravity/91688/2 [read 2 Nov]
- https://godotforums.org/d/23004-player-orientation-and-gravity-for-spherical-planet [could not open 2 Nov: only the title loads]
- https://rsn.gamedev.net/forums/topic/675236-spherical-gravity-and-player-rotation [dead 2 Nov: host name does not resolve]

The smallest turn in plain words: axis = cross(a, b), angle = arccos(dot(a, b)). As a quaternion (a four-number way to store a rotation): (cross(a,b), 1 + dot(a,b)), normalized. When a and b point opposite ways, 1 + dot is about 0 and the cross product is about zero, so any axis at right angles to a works and there is no single answer. three.js `Quaternion.setFromUnitVectors` then picks an axis from the world x, y and z values of the old up only [read 2 Nov, three.js source: when dot + 1 < 1e-8 it uses (-y, x, 0) if |x| > |z|, else (0, -z, y); just above that cutoff the normal formula runs on a nearly zero vector], which has nothing to do with the character's facing: it may turn over around its own forward (upside-down and mirrored) or spin to a new facing. Unity `FromToRotation` has the same issue. Background: https://www.euclideanspace.com/maths/geometry/rotations/conversions/quaternionToAngle/ [read 2 Nov: axis-angle has singular points at 0 and 180 degrees] and https://arxiv.org/pdf/2403.01150 [read 2 Nov, abstract: Peng and Choukroun 2024, singular cases of a two-vector quaternion estimator; attitude estimation, background only]

Fixes, in order [inference]:
1. When dot(old up, new up) < -0.95, choose the axis ourselves: the character's right side, so it pitches over head first (like Mario onto a planet's underside) and its facing stays readable. The Roll choice uses the forward axis.
2. Limit turn speed: at most speed x frame time per frame; if what is left is smaller than one step, finish; otherwise slerp by step / remaining (the Catlike camera rule). Default 360 degrees per second.
3. A fade on every field (section 1).
4. Remember the axis picked on the first frame of a big flip and keep it until the flip ends, so the character does not wobble.

## 4. Moving relative to the camera on curved ground
Take the camera's forward and right, remove their part along the character's up, and normalize. Move = stick x * right + stick y * forward. If the camera looks straight along up, forward has almost no length: fall back to the camera's up, flattened the same way. Carry the character's forward from frame to frame by flattening the old forward onto the new up and normalizing (this is called parallel transport), so it does not turn by itself over a pole. [inference] Correction 2 Nov: https://discussions.unity.com/t/mario-galaxy-like-circular-gravity/400489 [read 2 Nov] does not cover camera-relative moving; it only covers ray-down surface normals and LookAt toward the center.

## 5. Camera
- Catlike: the camera keeps its own alignment, turned toward the up at the character at a limited speed; the player's orbit angles apply inside it, so dragging still works on any surface (Catlike part 6) [read 2 Nov].
- UPenn 2008 student slides: in open space the camera has no fixed up; on the ground its up matches the surface normal. https://fling.seas.upenn.edu/~cis497/dynamic/projects2008/MarkBen_Presentation.pdf [dead 2 Nov: 404; claim unconfirmed, keep as an idea only]
- three.js `lookAt` uses `camera.up` and misbehaves when the view lines up with it [recall]; build the camera rotation from the stored rotation instead.
- Recommendation: camera up eased more slowly than the body (default 180 degrees per second), so a body flip reads as the world turning over, not a cut.

## 6. Keeping feet on the ground
- Fast characters on small planets go into orbit: https://discussions.unity.com/t/how-to-make-a-good-spherical-gravity/147712 [read 2 Nov: small planets reach orbital speed easily]
- Catlike "snap to ground" (part 5 probes along -up [read 2 Nov]): just left the ground, not jumping, and a ray along -up finds ground within a short distance: remove the speed along up and set the character back on the surface.
- Apply gravity every frame, even on the floor (the Godot finding).
- Jumps add speed along the current up; gravity keeps changing in the air, so jumps off small planets curve by themselves.
- A tiny-planet devlog with the same problems: https://sunnychowtheguy.itch.io/the-little-guardian/devlog/487815/tiny-planet-physics [read 2 Nov: Global Game Jam 2023; trigger-zone fields with priority, cylinder fields on slopes; camera fixed by keeping the character centered as in Galaxy]

## 7. Cost in the browser
- Summing: one short formula per source per body per frame; 50 sources x 200 bodies = 10,000 small sums, well under 0.1 ms [inference]. Skip far sources with a grid or our octree; drop faded-out ones.
- Nearest-point gravity on a mesh is the costly one: three-mesh-bvh (MIT) `closestPointToPoint`, or bake a direction grid in the Studio and read it with trilinear lookups (blending the 8 nearest cells). A baked grid has a fixed cost and the server and browser read the same data.
- Reuse Vector3 and Quaternion objects (no new objects each frame, which avoids garbage-collector stutter). Use degrees per second x frame time so 30, 60 and 144 fps behave the same.
- One ground ray per character against the BVH, not a whole-scene Raycaster.
- The field sum and turn rules belong in the shared sim core (plain JavaScript, fixed steps) so browser and game server agree.
