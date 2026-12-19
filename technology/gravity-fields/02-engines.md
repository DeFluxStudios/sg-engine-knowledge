# Engines and tutorials

## Catlike Coding "Movement" parts 5 and 6 (free Unity tutorials)
- https://catlikecoding.com/unity/tutorials/movement/custom-gravity/ [read 2 Nov] (part 5: up from gravity, camera re-aligned each frame by the smallest turn with no speed limit, snap to ground along -up)
- https://catlikecoding.com/unity/tutorials/movement/complex-gravity/ [read 2 Nov] (part 6: sources, fades, the speed-limited camera turn)

The most complete free reference.
- Plane source: pulls along its own down, with a range limit (without one, opposite planes cancel).
- Sphere source: full strength inside an outer radius, straight-line fade to an outer fade radius; inner radius and inner fade radius make a hollow center; negative strength pushes.
- Box source: inside, pulls toward the nearest face; outside, toward the nearest face, edge or corner (rounded edges).
- All sources sit in one list; their pulls are summed; up = minus the normalized sum.
- Character turn: rotation from current up to target up, times current rotation.
- Orbit camera keeps its own gravity alignment (part 6): if the remaining angle is within speed x frame time it snaps, else it slerps (blends rotations) clamped to that angle. Default 360 degrees per second, so a full flip takes half a second.
- The author writes: "The interpolation takes the shortest path, but in the case of a 180° flip it could go in any direction." No fix is given. This is the case our bug hits. [read 2 Nov]

Weak points the author names: many strong sources nearby are tiring to move through; a flat list does not scale; overlapping fades can trap objects in unstable orbits; up snaps inside a box when the nearest face changes; running off a box face makes you fall past the box for a bit unless you move slowly (the author's fix: make the gravity box a little smaller than the surface so the pull curves earlier); outer distance must reach the corners; straight-line fade is for ease of design, not realism.

License [read 2 Nov]: https://catlikecoding.com/unity/tutorials/license/ says the code is MIT No Attribution (MIT-0): usable without restriction, no license file or credit required (credit appreciated). The tutorial text, screenshots and diagrams are CC BY-NC-SA 4.0, so we do not copy text or pictures.

## Unreal Engine 5.4+ (Epic source-available license, study only)
- https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent/SetGravityDirection [read 2 Nov]
- Blueprint node page: https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Pawn/Components/CharacterMovement/SetGravityDirection [read 2 Nov; same wording, shown for UE 5.8; Epic's docs are now titled 5.9, so recheck the wording there (checked 13 Dec 2026, same page)]
- https://forums.unrealengine.com/t/1765303 [read 2 Nov] (a UE 5.4 tutorial thread)
- Plugin GravityCore: https://forums.unrealengine.com/t/assetpro-gravitycore-custom-gravity-volumes-planet-ring-cuboid-multiplayer/2730773 [read 2 Nov] (sold through Fab; not considered; no purchases)

One call, `SetGravityDirection(vector)`, non-zero, normalized by the engine. No gravity volumes or planets are built in; users write a volume that sets the direction each tick. The docs say client and server must be kept in sync by your own code; a forum user reports that even after replicating the direction, other players look tilted (no fix posted); "Ignore Base Rotation" fixed camera hopping on a spinning planet. Correction 2 Nov: the earlier note that a plugin seller said non-owning client fixes arrived in 5.6 is not on the seller's page; it says it supports UE 5.4 to 5.8 and computes gravity from position the same way on every machine.

Lesson for us: the gravity direction must be server-owned and sent with the character, which matches our server authority work.

## Unity (closed, study only)
- https://discussions.unity.com/t/how-to-rotate-a-player-when-using-mario-galaxy-style-gravity/6769 [read 2 Nov]
- https://discussions.unity.com/t/solved-rotation-problems-for-a-mario-galaxy-style-planet/421058 [read 2 Nov]
- https://discussions.unity.com/t/character-orientation-with-respect-to-origin/858300 [read 2 Nov]

`Physics.gravity` is one world vector, and the built-in CharacterController assumes world up. Planet walking is always user code. Common recipe [read 2 Nov]: `Quaternion.FromToRotation(transform.up, normal) * transform.rotation` (multiply, never assign, or the player's turning is erased), optionally slerped part of the way each frame. A reply notes the CharacterController has only supported world up. Known flaws: facing drifts unless handled separately; no unique axis when up flips [inference]. LookAt with the local up as world up is a possible alternative [inference; not in these threads].

## Godot 4 (MIT, may be reused with credit)
- https://docs.godotengine.org/en/4.2/classes/class_area3d.html [read 2 Nov] (pinned to Godot 4.2; the current release is Godot 4.8, out about 11 Dec 2026, so recheck against the newer docs before relying on it [checked 13 Dec 2026: https://www.gamingonlinux.com/2026/12/godot-4-8-is-out-with-built-in-3d-trails-and-texture-streaming-to-save-vram/])
- https://forum.godotengine.org/t/applying-gravity-only-when-not-on-floor/133261 [read 2 Nov]
- https://forum.godotengine.org/t/how-to-let-players-control-a-3d-characters-local-gravity-at-runtime/58131 [read 2 Nov]

Area3D point gravity: center, strength, "unit distance". With unit distance above zero, pull falls with the square of distance (docs example: a 100 m planet with 4 m/s2 at the surface: set gravity 4 and unit distance 100). Override modes [read 2 Nov]: Disabled, Combine (add), Combine-Replace (add, then ignore lower priority), Replace (ignore defaults and lower priority), Replace-Combine (replace so far, keep processing), in priority order. Unit distance 0 means constant strength. The character body gets no gravity by itself; you rotate it and set its up direction.

Rule worth copying [read 2 Nov]: a Godot 4.6 user (Feb 2026) found that skipping gravity while "on floor" made the floor check flicker on small planets; applying it every frame fixed it (some jitter remained in very strong gravity).

## CryEngine (study only)
https://cryengine.com/docs/static/engines/cryengine-5/categories/23756816/pages/27591005 [read 2 Nov, title only]: page "2 - Legacy Gravity Spheres" covers gravity sphere and gravity box objects; the settings text did not come through, so details are still not read.

## Outer Wilds (Mobius Digital, closed, Unity)
- https://en.wikipedia.org/wiki/Outer_Wilds [read 2 Nov]
- https://www.vice.com/en/article/pkpde9/how-outer-wilds-developers-mobius-digital-made-space-physics-fun [read 2 Nov; VICE, 8 Nov 2021]

Planets really orbit the sun, fast, and each has its own gravity field (Wikipedia [read 2 Nov]). Correction 2 Nov: neither page says the game uses Unity, that strength is shown on screen, or that players struggle to judge speed; those stay [recall]. No public write-up of alignment or camera was found. Not a target for us.

## Patterns across all of them
1. Gravity is placed, not computed from the mesh.
2. Settings everyone exposes: shape, strength, range, fade range, hollow inside, invert, priority, add or replace, on/off.
3. Turning: snap, or blend at a fixed angle speed (Catlike 360 degrees per second).
4. The 180-degree flip is known and not handled by any source.
5. The camera keeps its own up and blends separately from the character.
6. Traps: canceling fields, unstable orbits in overlapping fades, box face jumps, jerky low-poly normals, gravity skipped on the floor.
7. Networking: the direction must be server-owned.
