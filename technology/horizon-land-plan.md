# Land to the horizon - checked plan (7-8 Oct 2026)

Read-only plan, then critiqued against the code. Build after the tree distance versions land.

**Status (checked 8 Oct 2026, commit 2d9c5a4): built and released in engine v104** (commit eaf57bd), as `public/lib/sg-horizon-land.js` (638 lines; three rings, Distance setting, scenery only, `sg-horizon-land.js:1-23`). Tree distance pictures shipped in the same release (commit e61a9e7).

Corrected plan for land to the horizon (read-only review; I changed nothing). Checked against sg-terrain-manager.js lines 2370-2460, sg-water-manager.js lines 246-251 and 389-394, and the Studio page at src/views/developer/studio.html (the planner missed it; ztrash/ and _archive/ copies are dead).

WHAT THE PLANNER GOT WRONG OR MISSED
A. Edge height is not "near 0". The edge fade sends the raw height to 0 at the edge. But in a generated region the whole field is then shifted down by minH, so the edge sits at -minH, and a lake carve can dig below that. A mirror still matches at the edge because it reads the stored, final heights. So: always fold the stored heights array, never re-run noise, and never assume 0.
B. The mirror makes a visible "moat". Because of the fade, every region dips to its lowest at its edge (8 to 35 percent of the width). Fold it and you see a flat low band right at the edge, then the same hills again, mirrored, every 2W. On a mountain preset (35 percent fade) this is a wide trough and an obvious copy of the main peak. Fix: the fold is only used for the first ring (0 to about 1x the fade width), and it stays a reflection there so the seam stays exact. Past that, blend over 100 m into new noise with the same preset: _fBm with the same scale, octaves, lacunarity and gain, seed + 7777, amplitude times 0.6, and no edge fade. That removes the repeated landmarks in rings 2 and 3. The second fold (the copy of a copy) is never drawn.
C. Texture UVs are per region, not world-space. Ground textures use tex.repeat (line 69) over the region's own 0..1 PlaneGeometry UVs. If the ring used world/tile UVs, the texture scale would jump at the edge. The ring must carry on the edge region's UV line: u = (x - x1)/W, v = (z - z1)/D, letting it run past 1, with RepeatWrapping on. Also check the textures really use RepeatWrapping; if any use ClampToEdge, give the ring its own material copy with the same maps.
D. Polygon regions. Triangles outside the outline are dropped from the index, but their heights are still stored. Mirroring the box edge puts land next to empty space where the outline curves inward: the land floats beside a hole. Rule: a side of the world rectangle gets horizon land only when the region touching it is a box region, or a polygon whose outline covers at least 90 percent of that box side. Otherwise that side gets no land (it is the same as today). This is a gate case.
E. Package-baked heights (_packagedHeights, line 2374). Folding stored heights covers this path. But the ring must be built after _biomesDone resolves, and again on every rebuild. Line 3521 replaces _biomesDone with a new promise when the scene changes, so wait on whatever the current _biomesDone is at sceneLoaded, not a reference saved earlier (the managers-rebuild-on-sceneLoaded rule). The ring is never written into the world package. The server reads only the package, so it never knows the ring exists. No server change, nothing in sg-game-host.
F. The ocean rule must match the water code exactly. Horizon water is cfg.shape==='ocean' AND scene.boundary.enabled AND scene.boundary.horizon (line 250), and it is drawn w + 2*camera.far wide. Use those same three conditions. When they hold, no land is drawn on any side the ocean's rectangle reaches, which for a normal island is every side, so nothing is drawn. Drop the "coast" seabed variant (no owner ask for it). Also, horizon land without boundary.enabled makes no sense (the player could walk onto scenery that has no ground height), so the land option needs boundary.enabled too. Put the setting next to the water one: scene.boundary.horizonLand { enabled, distance }. Do not make a new top-level scene.horizonLand.
G. Seams at the inner edge. The region grid has segs+1 points per side over W, so ring 1's inner row must use exactly those x/z points and the same stored Y. Normals: computeVertexNormals on the region's own mesh gives edge points one-sided normals, so the lighting shows a crease even when the heights match. Fix inside the ring only: compute the ring's inner-row normals from mirrored neighbors (with a mirror the normal across the edge comes out flat), and accept the small difference. G4 measures normals too (angle 10 degrees or less).
H. Several regions. Inverse-distance blending between the mirrors of two neighboring regions outside the rectangle is where steps come from. Simpler: each strip of the world rectangle belongs to the one region touching that stretch of edge. Corner pieces fold through the corner region. Where two regions share an edge, split the strip at the shared point. Both regions' fades are near their floor at that point, so the step is small; the 3 m skirt hides what is left. Gaps inside the world rectangle stay empty.
I. Performance traps. Do not merge strips into one geometry per ring: merging defeats per-strip frustum culling, and the planner wanted both. Keep 8 meshes per ring (24 in total), sharing one or two materials. Draw calls in view are about 10. Snow and lava vertex color need the ring material copy with vertexColors on, so build those per preset. Shadows: castShadow=false on all rings, receiveShadow only on ring 1. Grid caps stay, plus a hard rule: segments per strip are worked out from the triangle budget and the distance, not from the region's spacing. A 192-segment region would otherwise blow the budget.
J. Fog and far plane. Distance 'auto' = min(fog.far, camera.far*0.9). For FogExp2 use 2.5/density. With no fog, do not change the ground shader (that is the file being edited right now). Use auto = camera.far*0.9 and put the fade in a ring-only onBeforeCompile on the ring material copy. That copy must chain to the original onBeforeCompile, and the CSM trap applies: CSM overwrites onBeforeCompile, so the ring material must be kept out of CSM setup. Fade towards the sky manager's horizon color, read again on each sky change, or the far edge shows a stuck color at night.
K. Trees. They depend on the far-picture tier being built now, so tree placement is step 2. It ships only if that tier publishes a placement call that does not register harvest or drops. Place trees only in ring 1, at density x0.2, at most 3000, using _seededRng(seed+9001) over the folded points. Leave them out where the land is fresh noise.
L. Scenery only. Set userData.sgScenery, a no-op raycast and matrixAutoUpdate=false, and keep the meshes out of _biomeRegions and _lodGroups. sgTerrainHeightAt and AtOrNull do not change. Check that the water's swim and underwater tests and any camera-collision raycast skip it; a no-op raycast covers the raycasts.
M. Release pinning. No code for old versions: games pinned to v103 load the v103 snapshot, which has no ring. Cut the engine release before deploying v104. Old v104+ saves without the key take the default (On only when boundary.enabled; off when an ocean is in horizon mode, by rule F).

BUILD
1. New module public/lib/sg-horizon-land.js (separate file).
2. One read-only accessor in sg-terrain-manager.js, sgTerrainRegionsForHorizon(), returning a copy of bounds, segs, heights, preset name, seed, polygon and the material reference. It lands after the tree and flora edit is merged, as its own commit.
3. Studio: src/views/developer/studio.html, Scene settings, next to the water-to-horizon control. Labels only: "Land to horizon" (On/Off) and "Distance" (Auto/500/1000/2000). No description text, no glyphs, all doable by clicking (Spring Island rule). Changing it rebuilds only the ring.
4. Ship with v104.

GATES (each shown failing once)
G1 exists/off: run headless with window._sgTHREE set. A two-region scene with boundary.enabled has sgScenery meshes reaching 0.8*distance past all 4 sides. Option Off gives 0. boundary.enabled false gives 0.
G2 ocean: a horizon-mode ocean gives 0 meshes on the sides it covers.
G3 scenery: raycasts at 50 ring points hit nothing. AtOrNull outside the rectangle stays null. The saved scene and world package bytes match between On and Off, apart from the setting.
G4 seam: 200 points per edge, height gap 0.05 m or less and normal angle 10 degrees or less, run on a generated region AND a package-baked region AND a lake-carved edge. Red case: shift the fold by half a step.
G5 repeats: in rings 2 and 3, the correlation between the land height and the region's own mirrored height stays under 0.5 (shows the mirror copy is gone). Red case: blend turned off.
G6 polygon: a concave polygon region gets no land on a side its outline covers less than 90 percent of.
G7 budget, run last with machine load recorded: 60k triangles or fewer, 12 draw calls or fewer in view, 3000 tree instances or fewer, build 40 ms or less.
G8 GPU nightly picture from the boundary, three headings, at noon and at night: no sky band at the edge, far edge within a set gap of the fog or sky color. The Off picture is the red reference.
G9 determinism: two rebuilds give the same hash.
G10 rebuild: change the scene by a transition (sceneLoaded); the ring matches the new regions, and none of the old ring is left.

## Files

- public/lib/sg-terrain-manager.js
- public/lib/sg-water-manager.js
- public/lib/sg-sky-manager.js
- src/views/developer/studio.html
- public/lib/sg-horizon-land.js (new)

## Gates

- G1 ring past all 4 sides when On with boundary.enabled; 0 meshes when Off or when the boundary is off
- G2 no land on sides a horizon-mode ocean covers (same three conditions as sg-water-manager line 250)
- G3 raycasts miss the ring; sgTerrainHeightAtOrNull stays null outside; scene and world package bytes match between On and Off
- G4 seam: height 0.05 m or less and normal angle 10 degrees or less at 200 points per edge, on generated, package-baked and lake-carved edges
- G5 no visible copies: rings 2-3 correlate under 0.5 with the mirrored heights
- G6 concave polygon side gets no land
- G7 budget: 60k triangles or fewer, 12 draw calls or fewer in view, 3000 trees or fewer, build 40 ms or less (runs last, load recorded)
- G8 GPU picture at three headings, noon and night: no edge band, far edge fades (Off picture is the red reference)
- G9 two rebuilds give the same hash
- G10 rebuild on sceneLoaded transition, none of the old ring left

## Risks

- The edge fade makes a low band at every region edge; mirrored land shows it as a moat right past the edge. Blending into fresh noise only starts after the fade width
- The fresh-noise blend band (100 m) can show a soft change of land shape; fog hides it only partly
- Region UVs are per region (tex.repeat); a texture without RepeatWrapping shows smeared land past u=1
- The ring material copy must chain the ground onBeforeCompile and stay out of CSM, or the fog fade and shadows break
- One-sided normals on the region's own edge leave a faint lighting crease even when the heights match
- The accessor touches the terrain file being edited now; it must land after that merge
- Trees depend on the unfinished far-picture tier API
- Polygon regions with concave outlines lose horizon land on those sides (by design)
