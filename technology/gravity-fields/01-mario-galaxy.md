# Super Mario Galaxy and the community rebuilds

## Super Mario Galaxy 1 and 2 (Nintendo, closed, study only)

What the player sees [read 2 Nov, NWR review; jumps between pulls not rechecked, GameSpot blocked]: Mario walks round planets of any shape (spheres, cubes, disks, donuts, cones, cylinders, paths). A jump off one planet into another's pull bends his flight toward the new body. The camera is mostly automatic; reviewers note you usually cannot move it.
- https://www.nintendoworldreport.com/review/14788 [read 2 Nov: review of 12 Nov 2007; camera "follows a defined view", C button "usually has no effect"]
- https://www.gamespot.com/articles/gdc-07-super-mario-galaxy-updated-impressions/1100-6167099/ [could not open 2 Nov: site refuses automated reads]

Why round [earlier pass only]: Miyamoto says the round field was picked partly because it gives good camera angles; it grew from the Mario 128 idea of a camera that follows Mario everywhere. https://iwataasks.nintendo.com/interviews/wii/super_mario_galaxy/1/1 [could not open 2 Nov: site certificate error; claim not rechecked]

How a level designer sets it up (fan reverse-engineering, Luma's Workshop wiki, page marked "in progress") [read 2 Nov]: gravity is placed as separate invisible objects; the planet mesh makes no gravity of its own. https://lumasworkshop.com/wiki/Gravity

| Gravity type | What it does |
|---|---|
| Point | Round pull toward a center |
| Plane (in a sphere, box or cylinder range) | Flat pull |
| Disk | Pull toward its center; both sides, edge gravity, valid degree (default 360) |
| Disk with a large hole | Like the disk |
| Cube | Pull toward the center; choose which faces are on |
| Cone | Bottom face on, top cut rate |
| Segment | Valid edges, valid side angle |
| Wire | Follows a path |
| Barrel (Galaxy 2) | Makes 2D passages |
| Zero-gravity sphere or box (Galaxy 2; a zero-gravity cylinder is listed as unused) | No pull; objects keep the gravity their own rotation gives them |

Settings on every gravity object: Range, Distant, Priority, Inverse, Power, on/off switch links (SW_A, SW_B, SW_SLEEP/SW_AWAKE). The wiki lists the names but leaves their meanings blank [read 2 Nov]. Plane and cone gravity are Galaxy 1 only; barrel is Galaxy 2 only.

Overlap rule [read 2 Nov]: highest priority wins; if several share the highest priority, their pulls are "combined" (the wiki does not say how; adding is our reading [inference]); Inverse flips the pull [recall: the page leaves the meaning of Inverse blank].

Small details: shadows fall along the gravity direction; a hit can rotate an object inside a zero-gravity area, which changes its gravity.

Weak points: no manual camera; every level set up by hand with many invisible objects; no public source explains how the camera or the field change is smoothed.

## "Games Demystified: Super Mario Galaxy" (Game Developer, 2008, Blitz3D prototype)

https://www.gamedeveloper.com/design/games-demystified-super-mario-galaxy [read 2 Nov; dated 27 Mar 2008]

- Casts a ray from the character's center to the planet's center; the hit triangle's normal, flipped, becomes "down". A design trick, not physics.
- An align-to-vector call with a blend amount sets turn speed: 1 snaps, smaller values blend.
- Each physics update it switches to another planet if the player is closer to it.
- It pulls toward the planet's center and uses the surface normal; it does not pull toward the nearest point of a shape [read 2 Nov].
- On the ground speed is zeroed; a jump gives a 250 ms push along the normal.

Weak points: low-polygon planets turn the character in jerks (normals jump at triangle edges); nearest-center choice fails where planets overlap; camera barely covered.

License: none stated on the page [read 2 Nov]; the downloadable source is study only.

## What we take
- Placed shapes with "priority wins, equal priorities combine" is the proven designer model (we add them). Our Gravity Field object already matches the "placed" part.
- Smooth the surface normal over a few frames if we ever pull toward mesh surfaces.
- Do not pick the field by nearest center; use priority, then sum or strongest.
