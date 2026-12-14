# Modular building kits: how other platforms define wall, floor, door, window, roof and stair pieces

Research gathered 2 Nov 2026 for the SmokinGames Prop Creator (topic 1 of the prop-knowledge pass). The creator this is measured against lives in the SmokinGames workspace: `public/creators/prop/prop-creator.js`, `public/lib/sg-prop-shapes.js`, `public/lib/sg-prop-starters.js` and `docs/design/2026-10-30-prop-creator-plan.md` (20 starter items: table legs and tops, chair, bookcase, cabinet, tray, mug, jar, rolling pin, board, cupcake and so on; snap-together shapes with named snap points; Grid on with a 0.01 m default; Shift for free placement; quick coat; breaks; Shared library).

Evidence marks: **[checked]** = read on the primary page. **[search copy]** = seen only in a search engine's summary or snippet. **[unverified]** = a widely repeated figure with no primary page found.

Verification pass (2 Nov 2026, second agent): 30 of the cited pages were reopened and the numbers, piece lists and license terms compared line by line. Corrections made: the Unreal Create group was wrong (7 tools, not 17; the primitive shapes are not on that page); the Fortnite tile, pivot and 8-unit claims are now [checked]; StraySpark's "opposite direction" matching rule is not on its docs page and is now [unverified]; the ProBuilder 4.x stair figures are now [checked]; the patent was read on Google Patents (Justia returned 403); Unreal's Mirror description could not be opened and is downgraded. Everything else held.

Owner rules this report writes toward: procedural code only, own the code (no GPL), no purchases, every feature a Studio control with a recommended default, labels only, drag-or-type numbers with no maximum, American spelling, plain words, nothing minted the Studio cannot make.

## 1. Where our Prop Creator sits today

| What a kit needs | Ours (2 Nov 2026) | Finding |
|---|---|---|
| Grid size | 0.01 m default, drag-or-type (`prop-creator.js:586`) | Every kit or editor that states a grid uses a coarse layout grid (0.5 m, 1 m, 2 m, 4 m) plus a fine detail grid; ours has only the fine one. Section 3. |
| Snap points | Face centers, corners, edge middles, part-specific (plan section 2) | Matches the socket convention in Unreal and Unity tools, but we have no snap types (wall edge vs door opening), so anything snaps to anything. Section 4. |
| Put back where it was | No return-to-last-place; a snap moves the part off its origin (`prop-creator.js:370-373`) | Every editor studied has undo per move plus a reset-position action; several have nudge by grid step. Section 5. |
| In-view tools | None; all numbers live in the right-hand inspector | Unreal Modeling Mode, ProBuilder, Archipack and Sims-style builders put a gizmo and a few hotkeys in the view and keep the inspector for the rest. Section 5. |
| Architecture pieces | None (furniture, kitchen, bakery only) | The usable minimum is about 25 roles, listed in section 6. |
| Array / mirror | Copies with Gap and Along curve; Mirror X/Y/Z (plan section 2) | Comparable to Unreal's Pattern tool (Line, Grid, Circle) and ProBuilder's mirror; we lack the Grid and Circle shapes. Section 7. |
| Skatepark pieces | None | Section 8 lists the standard vocabulary (24 terms), shipped counts and real ramp numbers. |

## 2. What exists on other platforms

### 2.1 Unity ProBuilder (built in, free, Unity Companion License, not GPL)

The pages below are for ProBuilder 5.2; [05-open-generators-and-libraries.md](05-open-generators-and-libraries.md) read the 6.0 pages.

**[checked]** The Shape tool makes 12 primitives: Arch, Cone, Cube, Cylinder, Door, Pipe, Plane, Prism, Sphere, Sprite, Stairs, Torus. Every shape shares: Shape (drop-down), Pivot (First Corner or Center of the bounding box, shown only while creating), and X/Y/Z size. Since Unity 2021.1 the shape tool uses the editor's own grid snapping (auto-snapping needs the handle set to Global), and holding Ctrl/Cmd while drawing or positioning moves in increments "whether or not auto-snapping is on"; the step is the Increment Snap value in the Grid and Snap window. Source: https://docs.unity3d.com/Packages/com.unity.probuilder@5.2/manual/shape-tool.html

**[checked]** Stairs (5.2.3): Steps Generation = Count (default) or Height; Steps Count default 10, range 1 to 256; Steps Height default 0.2 m (Height mode); Homogeneous Steps on by default; Sides on by default; Circumference default 0, range -360 to 360 degrees (curved stairs). Source: https://docs.unity3d.com/Packages/com.unity.probuilder@5.2/manual/Stair.html. Older 4.0 had Steps default 6 (2 to 64) and Width/Height/Depth each 0.01 to 10 m **[checked]** https://docs.unity3d.com/Packages/com.unity.probuilder@4.0/manual/Stair.html , a cap our rules forbid.

**[checked]** Door: Pediment Height default 0.5 m, Side Width default 0.75 m, minimum 0.01 for both. Source: https://docs.unity3d.com/Packages/com.unity.probuilder@5.2/manual/Door.html

**[checked]** Arch: Thickness 0.1 m (min 0.01, no maximum), Sides Count 5 (2 to 200), Arch Circumference 180 degrees (1 to 360), End Caps on, Smooth on. Source: https://docs.unity3d.com/Packages/com.unity.probuilder@5.2/manual/Arch.html

**[checked]** ProGrids is obsolete ("The ProGrids package is obsolete. Use grid snapping in the Unity Editor instead."). Its one piece of advice that survives: "use the larger snap values to create the exterior walls", then "switch to smaller snap values to create insets or details". Source: https://docs.unity3d.com/Packages/com.unity.progrids@3.0/manual/index.html

**[checked]** Unity editor grid: automatic grid snapping works along the active gizmo axis with the handle set to Global or Grid; hold Ctrl (Cmd) to move without snapping while it is on, or to snap temporarily while it is off. Move, rotate and scale each have their own setting (Incremental snapping size, Incremental angle snap size, Scale snap multiplier). Neither manual page states the defaults. Sources: https://docs.unity.com/en-us/engine/6000.6/manual/working-with-scenes/scenes-manage-gameobjects/grid-snapping/grid-snap and https://docs.unity.com/en-us/engine/6000.6/manual/working-with-scenes/scenes-manage-gameobjects/grid-snapping/snap-increments. These pages are for Unity 6000.6, which the manual's version picker now marks Unsupported; 6000.7 (Unity 6.7, out 9 Dec 2026) is the current long-term-support (LTS) version and 6000.3 the previous one [checked 13 Dec 2026: https://unity.com/blog/unity-6.7-lts-is-now-available]. The Ctrl claim still matches [checked 13 Dec 2026: https://docs.unity.com/en-us/engine/6000.6/manual/working-with-scenes/scenes-manage-gameobjects/grid-snapping/grid-snap]. Commonly quoted defaults are move 0.25 units, rotate 15 degrees, scale 1 **[unverified]**.

### 2.2 Unreal Engine Modeling Mode (built into UE5; Unreal EULA, source readable but not copyable)

**[checked]** The tool list on 2 Nov 2026, from https://dev.epicgames.com/documentation/en-us/unreal-engine/modeling-tools-in-unreal-engine (11 groups, 90 entries, 89 unique names because the page prints Revolve Path twice):

- Create (7): CubeGrid, Extrude Polygon, Extrude Path, Revolve Path, Revolve Spline, Draw Spline, Mesh Spline. The primitive shapes (Box, Sphere, Cylinder, Cone, Torus, Arrow, Rectangle, Disc, Stairs, Capsule) are NOT listed on this page; they belong to a separate Shapes tool whose manual page would not render for us, so that list is **[unverified]**.
- Select and PolyGroup edits (10): Delete, Extrude, Offset, Push Pull, Inset, Outset, Cut, Bevel, Insert Loop, Clean.
- Xform (11): Transform, Align, Merge, Duplicate, Edit Pivot, Bake Transform, Transfer, Convert, Split, Pattern (tiles meshes along a Line, Grid or Circle), ISMEd (edit instances).
- Deform (8): Vertex Sculpt, Dynamic Sculpt, Smooth, Offset, Warp, Lattice, Displace, Deform PolyGroups.
- Model (8): PolyGroup Edit, Subdivide, Boolean, PolyCut, Plane Cut, Mirror, Mesh Cut, Trim.
- Mesh (9): Tri Select, Triangle Edit, Fill Holes, Weld, Union, Jacket, Simplify, Remesh, Project.
- Voxel (5: Voxel Wrap, Blend, Offset, Boolean, Merge), Bake (4), UVs (7), Attribs (14, including Simple Collision Editor, Mesh To Collision, LOD Manager), Misc (6: AutoLOD, Pivot Actor, Revolve Boundary, Volume To Mesh, Mesh To Volume, Convert BSPs).

**[checked]** CubeGrid (blockout on a movable grid): Click selects a cell; Click+Drag "dynamically creates an array of rows and columns"; Shift+Click fills between two clicks; Ctrl+E / Ctrl+Q increase and decrease the grid size; Shift+E / Shift+Q shift the selection one cell forward or back; Ctrl+Drag or E / Q pull and push geometry; Z enters Corner Mode (Z again applies); R toggles the grid gizmo; Ctrl+Middle-click moves the gizmo to the nearest cell corner. Output: Static mesh, Dynamic mesh or Volume. Source: https://dev.epicgames.com/documentation/en-us/unreal-engine/cubegrid-tool-in-unreal-engine. The default grid step is not stated on the page.

**[checked]** Pattern tool settings (API reference, UE 5.5): Shape, SingleAxis, SinglePlane, Seed, bRandomlyPickElements, bHideSources, bProjectElementsDown plus ProjectionOffset, bUseRelativeTransforms; per axis: Count, Extent, SpacingMode, StepSize, bCentered. Sources: https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/MeshModelingToolsExp/UPatternToolSettings?application_version=5.5 and https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/MeshModelingToolsExp/UPatternTool_LinearSettings?application_version=5.5. Neither API page states defaults; the Line/Grid/Circle values of the Shape enum come from the tool-list page above. The user-manual page would not render for us.

**[checked]** Actor snapping: Editor Preferences > Viewports > Snap holds editable arrays: Decimal Grid Sizes, Pow 2 Grid Sizes (1, 2, 4, 8, 16...), Common Rot Grid Sizes, Divisions Of 360 Rot Grid Sizes, Scaling Grid Sizes. Hold V for vertex snapping. Surface Snapping has Rotate to Surface Normal and Surface Offset; End snaps the selected actor to the nearest surface such as the floor. The page's one worked example is a 10-unit translation snap. Source: https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-snapping-in-unreal-engine. The usual preset ladders (1, 5, 10, 50, 100, 500, 1000, 5000 cm; 5, 10, 15, 30, 45, 60, 90, 120 degrees) are **[unverified]**: the manual says the arrays exist but does not print them. One third-party page states "Grid Snap (positional, default 10 units), Rotation Snap (default 10°)" **[checked on that page]**: https://www.strayspark.studio/blog/modular-kit-snapping-ue5-comparison-2026

**[checked]** Unreal units: "1 UU is equal to 1 centimeter", so a 1 m module is 100 units. Source (Fortnite docs, same engine): https://dev.epicgames.com/documentation/fortnite/grid-snap

### 2.3 Fortnite Creative / UEFN building pieces (the biggest consumer kit)

**[checked]** "On a Creative island, one meter equals 100 UU, and a grid tile is 512 UU" (https://dev.epicgames.com/documentation/fortnite/unreal-units). **[checked]** "Snapping to one tile in UEFN is the equivalent of a 512 grid snap value"; in Fortnite "the smaller the grid-snapping value, the larger the incremental snap" (the reverse of Unreal); "Building Actors have a central pivot point in the center of the tile they occupy" and rotate around the tile's edges; "Using a grid snap of 8 units or less is the best way to ensure your prop actors are placed flush with Building Actors" (https://dev.epicgames.com/documentation/en-us/fortnite/using-grid-snapping-in-unreal-editor-for-fortnite). **[checked]** Building Actors use Fortnite's grid, toggled by Editor Cell Snap in World Settings; non-building actors use Unreal's: https://dev.epicgames.com/documentation/fortnite/grid-snap . The four piece kinds (wall, floor, stairs, roof) are game knowledge, not stated on these pages **[unverified]**.

Lesson: a consumer builder gets away with four pieces (wall, floor, stairs, roof) because each piece has an edit grid (a 3x3 on walls: cut a door, window, half wall or arch from one wall piece) **[unverified: game knowledge, not read on a documentation page]**. That is a far cheaper path to houses than 60 fixed pieces.

### 2.4 Shipped modular art kits (what counts as a usable set)

| Kit | Count | Pieces named | Grid | License | Source |
|---|---|---|---|---|---|
| Kenney Building Kit **[checked]** | "Over 80 models" | "walls, floors and various doors and windows" | not stated | CC0 1.0 | https://kenney-assets.itch.io/building-kit |
| Kenney Modular Buildings **[checked]** | 100 files (the page counts files, not models) | tags city, building, town, house, modular | not stated | CC0 | https://kenney.nl/assets/modular-buildings |
| KayKit Dungeon Remastered **[checked]** | 200 free; 275+ in the paid Extra ($7.95+, 6 alternative textures) | walls, floors, stairs, doors; props: chests, barrels, chairs, tables, crates, traps, banners | not stated | CC0 | https://kaylousberg.itch.io/kaykit-dungeon-remastered |
| Tuily Modular Blueprint Kit **[checked]** | 24 | 4 floors (FL_1X1, 2X2, 4X4, 8X8), 11 walls (WL_1X1, 1X2, 1X4, three HALF, CORNER, CROSS, TJUNCTION, DOOR, WINDOW), 9 ramps (RP_1X2, 1X4, 1X6, 2X2, 2X4, 2X6, 4X2, 4X4, 4X6); sizes given only by the names | 1 m; wall 3 m high; floor 0.5 m thick; level 3.5 m | personal and commercial use; "don't resell or redistribute the raw asset files on their own" | https://tuily.itch.io/modular-blueprint-kit |
| Fab 26-piece UE5 kit **[search copy]** | 26 | full walls, half walls, window walls, door frames, pillars, corners | "modular dimensions" | paid | https://www.fab.com/listings/70c451a3-729a-4786-833d-79016f1eb205 |
| Synty POLYGON Apocalypse | 150 modular building pieces **[search copy; the store page gives no count]** | ceilings, floors, walls, roofs, stairs, doors | not stated | paid, $349.99 **[checked]** | https://assetstore.unity.com/packages/3d/environments/urban/polygon-apocalypse-pack-154193 |
| Synty POLYGON Fantasy Kingdom **[search copy]** | 600+ castle and house pieces | walls, windows, doors, staircases, floors, roofs | not stated | paid | https://syntystore.com/products/polygon-fantasy-kingdom |

Takeaway: a 24-piece kit (Tuily) already builds houses; the 150-piece and 600-piece kits are the same roles repeated across looks (stone, timber, plaster) and sizes (1, 2, 4 wide). Role list first, then looks and sizes by number, is the procedural answer.

### 2.5 Parametric architecture add-ons (Blender; GPL, so techniques only)

**[search copy]** Archimesh (ships with Blender): rooms, walls, doors with one or two leaves, columns, straight and curved stairs (rectangle or round, step count), tile roofs (tiles along X and Y, roof angle). Sources: https://www.blendernation.com/2013/10/29/archimesh-add-on-creates-architectural-elements/ and https://styly.cc/tips/arch-mesh-inhouse/

**[search copy]** Archipack: wall, floor, slab, window, door, stairs (I, L, U, O and user-drawn), roof, fence, with presets per type (a door preset is named "160x200 dual", size by name) and automatic booleans that cut the opening into the wall when a window or door is placed in it. Sources: https://blenderartists.org/t/archipack-1-3-8-18-04-2018/685807 and https://blender-addons.org/archipack-addon/. The documentation site https://blender-archipack.gitlab.io/ lists "Add Archipack", "Manipulate mode", "Preset system" and "Cutters" pages **[checked, titles only; the "160x200 dual" name and the automatic boolean are not on that index page and stay search copy]**. Both add-ons are GPL: no code was read; only the feature list is used.

Lesson: a door or window is a cutter plus a frame placed on a wall, not a separate door-wall piece. One wall shape plus one opening shape beats eleven wall variants.

## 3. Grid sizes in use

| Platform | Layout grid | Fine grid | Source |
|---|---|---|---|
| Unreal, StraySpark tutorial **[checked]** | 100 cm base ("pick it up front", every dimension a multiple); wall 400 x 300 cm; doorway same footprint with the hole in the middle; floor 400 x 400 cm; set Unreal grid snap to 100 | sockets for off-grid joins | https://www.strayspark.studio/learn/tutorials/build-modular-levels-that-snap-together |
| Unreal forum practice **[search copy]** | 100 cm | 50 or 10 cm for half-meter walls | https://polycount.com/discussion/comment/2542872 |
| Fortnite **[checked]** | 512 cm tile | 8 cm or less for props | section 2.3 |
| Godot GridMap **[search copy]** | 2 m default cell | none | https://uhiyama-lab.com/en/notes/godot/csg-gridmap-greyboxing/ |
| Tuily kit **[checked]** | 1 m | none | section 2.4 |
| Planet Zoo / Planet Coaster **[search copy]** | 4 m grid, 1 m vertical steps; global snapping off = free | none | https://steamcommunity.com/app/703080/discussions/0/1637549649110141363 |
| The Sims 4 **[search copy]** | 1 tile; F5 cycles full, half, quarter tile; Alt = free placement | none | https://simscommunity.info/2023/02/15/sims-4-build-cheats-advanced-tricks/ |
| Ours | 0.01 m | same | `prop-creator.js:586` |

Recommended for us (plain): a Grid size per recipe kind (Building 1 m, Furniture 0.01 m), both drag-or-type with no maximum; a Fine grid number (default 0.1 m) used while a modifier key is held. The only true math limit is greater than zero.

## 4. Pivot and socket conventions

- Pivot at a bottom corner, on the grid, at (0,0,0); the mesh extends in +X and +Y ("Pivot at (0,0,0) → mesh occupies (0..400, 0..300, 0..300)"). If a 4 m wall's mesh spans only 398 cm, "every join leaks"; trim must stay inside the footprint. **[checked]** https://www.strayspark.studio/learn/tutorials/build-modular-levels-that-snap-together
- Floors and ceilings: pivot at bottom-back-left; corner pieces: pivot at the exterior vertex where the two wall planes meet at the bottom. **[search copy]** https://www.tripo3d.ai/blog/explore/smart-mesh-pivot-conventions-for-modular-environment-pieces
- Fortnite is the exception: pivot at tile center **[checked, section 2.3]**. Either works; the rule is one convention for every piece. "Inconsistent pivots are the number one killer of a modular kit"; "a 12-piece kit you can maintain beats a 60-piece kit with three pivot conventions." **[search copy]** https://www.tripo3d.ai/blog/explore/modular-environment-kits-and-snap-grid-standards
- Scale stays (1,1,1); non-uniform scale breaks snapping. **[search copy]** same source.
- Typed snap points. StraySpark's tool (UE 5.7, C++ code plugin with runtime and editor modules; price and license not stated on the docs page; third-party code either way, so reference only) has 8 types: Wall, Floor, Ceiling, Corner, Door, Window, Connector, Custom; 3 connection rules: MustConnect, Optional, Blocked; 6 outward directions (+-X, +-Y, +-Z) "used for face-to-face alignment"; rule sets hold grid size, snap distance, angle tolerance and a type-compatibility matrix; ValidateStructure flags unconnected MustConnect points; the viewport shows colored dots, direction arrows, snap-radius diamonds and live connection lines. **[checked]** https://www.strayspark.studio/docs/modular-kit-snapping . The rule "two points match only when their outward directions are roughly opposite" is NOT stated on that page; it is our reading of "face-to-face alignment" **[unverified]**.
- Unity Easy Build System (paid, reference only): a socket component with allowed object types per socket; placement, destruction and editing modes; preview color for valid and invalid placement; grid or smooth movement. **[search copy]** https://assetstore.unity.com/packages/templates/systems/easy-build-system-v5-2-5-45394
- Unreal Modular Snap System (older): sockets must share a name prefix to snap. **[search copy]** https://forums.unrealengine.com/t/inu-games-modular-snap-system/2419676
- Blender ModularKit add-on: sockets named by axis and direction (`_PX`, `_NX`...), and a check that each piece's size divides evenly into the grid. **[search copy]** https://www.artstation.com/marketplace/p/dLg1B/modularkit-grid-snapping-socket-kit-builder
- Test used by kit makers: "build a room blind": block out a small room with grid snap and sockets only, no nudging, vertex snapping or manual fixes; if a wall misses the floor or a corner shows daylight, "fix the asset, not the instance". **[checked]** StraySpark tutorial above.

Our gap: our snap points have names but no type and no outward-direction rule, so a leg top will happily snap to a table side. Adding a type word (Top, Bottom, Side, Opening, Rail) and the opposite-direction rule is a small change to the snap lists in `sg-prop-shapes.js`.

## 5. In-view editing conventions (the owner's "no tools to edit in the canvas")

What every editor studied offers in the 3D view itself, not in the inspector:

| Convention | Where seen | Source |
|---|---|---|
| Move/rotate/scale gizmo with axis handles | Unity, Unreal, ProBuilder, Archipack manipulators | sections 2.1, 2.2, 2.5 |
| Hold one key to switch snap off (Ctrl in Unity, Shift in ours, Alt in Sims) | Unity **[checked]**, Sims 4 **[search copy]**, ours | sections 2.1, 3 |
| Hold one key for vertex snapping (V) | Unreal **[checked]** | section 2.2 |
| One key drops to the surface below (End) | Unreal **[checked]** | section 2.2 |
| Grid step up/down by key (Ctrl+E/Q) and nudge selection by one cell (Shift+E/Q) | Unreal CubeGrid **[checked]** | section 2.2 |
| Push/pull a face by dragging (Ctrl+Drag) | Unreal CubeGrid **[checked]** | section 2.2 |
| Click-drag to lay a row of cells (array by dragging) | Unreal CubeGrid **[checked]** | section 2.2 |
| Fine/coarse grid cycling on one key (F5) | Sims 4 **[search copy]** | section 3 |
| Ghost preview colored for valid and invalid placement | Easy Build System, SnapConstruct, Building Construction System | https://triplergames.itch.io/snapconstruct-modular-building-toolkit **[search copy]** |
| Pieces come in small, medium, large presets, not a free size slider | Skate 3 park editor **[checked, fan catalog]** | section 8 |

"Put it back in its original place": no editor studied offers that as a named command; they all rely on Undo per move plus a reset-position action (Unity: right-click Transform > Reset Position; Unreal: the reset arrow beside Location; both are common knowledge, **[unverified]** here). Plain recommendation for us: Undo that covers every drag (already present), a Snap back button on the selected part (returns to the position before the last snap), and Nudge keys (arrows move by Grid size) so a part can be walked home.

## 6. The usable minimum set (what to ship first)

Derived from Tuily (24), the Fab 26-piece kit, Fortnite's 4 pieces with edit grids, and the Archipack roles. All sizes are numbers in the inspector, not separate pieces; the list below is roles. Recommended defaults in meters (1 m grid, 3 m wall height, 0.2 m wall thickness; all drag-or-type, no maximum).

**Walls (7 roles):** Wall (Length 1/2/4, Height 3, Thickness 0.2), Half wall (Height 1), Wall corner (two walls joined, pivot at the outer bottom vertex), Wall T, Wall cross, Opening cutter (Width 0.9, Height 2.1, Sill 0 for a door; Width 1.2, Height 1.2, Sill 0.9 for a window: a box that cuts any wall it sits on, using our own BSP already in `sg-prop-shapes.js`), Pillar (Width 0.4, Height 3).

**Floors and ceilings (3 roles):** Floor slab (1x1, 2x2, 4x4 by number; Thickness 0.5 per Tuily, or 0.2), Ceiling (same shape, snap type Ceiling), Foundation (Thickness 0.5, half below grade).

**Openings (4 roles):** Door frame (fills a cutter; Pediment 0.5 and Side width 0.75 are ProBuilder's defaults, thinner looks better in rooms), Door leaf (hinged, one or two leaves per Archimesh), Window frame (Sill, Mullions count), Arch (Thickness 0.1, Sides 5, Circumference 180 as ProBuilder).

**Stairs and ramps (4 roles):** Straight stair (Steps Count 10 default per ProBuilder, or Step height 0.2 with Count from height), Curved stair (Circumference -360 to 360), Ramp (Width x Length by number, Tuily's 1x2 to 4x6), Railing (Posts by Copies along the stair edge).

**Roofs (4 roles):** Gable roof (Pitch 26 or 45 degrees, the two pitches survival builders use **[unverified]**, Overhang 0.3), Hip roof, Flat roof with parapet, Ridge and gable-end trim.

**Structure (3 roles):** Beam (Length, Section 0.2), Post, Fence panel.

That is 25 roles. With 3 looks from the existing quick coat (wood, painted wood, plus a new stone look) and 3 lengths each, the library shows about 200 cards, the same size as Kenney's and KayKit's kits, from 25 recipes.

**Machinery (owner asked):** no platform studied ships a parametric machine kit; they ship fixed props. The procedural roles that cover most machinery cards in the Skate 3 "Other" group and the Synty industrial packs are: Pipe (our swept tube, plus Elbow and Flange ends), Tank (lathe or Capsule), Gear (Star cross-section with Teeth count and Hub), Pulley wheel, Conveyor (Plank plus Copies of rollers), Vent grille (Panel plus Copies of slats), Crate and pallet (Box plus Plank array), Barrel (fluted lathe with Hoops), Lever (existing Handle). All are existing shapes plus two new ones (Gear, Elbow).

## 7. Mirror and array, platform by platform

- Unreal Pattern: Line, Grid, Circle; Count or Step size per axis; Extent; Centered; Seed and random pick of several source meshes; hide sources; project down onto the ground. **[checked]** section 2.2.
- Unreal Mirror: listed in the Model group **[checked]**; its own manual page would not render, so "reflect across a plane to make new geometry" is **[unverified]**. ProBuilder has a Mirror Objects action (X, Y, Z, duplicate) **[unverified]**.
- Godot CSG Toolkit adds a Repeater node: repeat a child along a direction with spacing (MIT). **[search copy]** https://godotengine.org/asset-library/asset/3057
- Ours: Copies plus Gap X/Y/Z (a line), Along curve, Mirror X/Y/Z with Join at center. Missing: Grid (Count X, Count Z) and Circle (Count, Radius, Face center) copies, Random pick between several parts with a Seed, and Drop to ground.

## 8. Skatepark pieces (plain names; the brand names are trademarks)

Trademark note **[search copy; both pages returned 403 on reopen]**: "TONY HAWK" is a registered trademark of Tony Hawk, Inc. and "PRO SKATER" of Activision Publishing (game store copyright notice https://www.xbox.com/en-US/games/store/p/9PK202VP69TQ ; Justia record https://trademarks.justia.com/764/78/tony-hawk-s-pro-skater-76478420.html). "ProBuilder" (Unity), "POLYGON" (Synty) and "skate." (EA) are product marks too. We name ours Skatepark pieces and never use those names in UI, docs or store text. The ramp shapes themselves are generic; the one US patent found is "Knock-down quarter pipe for skateboarders, bikers and in-line skaters" (US 6,782,577 B2, assignee Hedstrom Corp.; Google also lists Bravo Sports Corp.), a physical quarter pipe sold in knock-down condition and assembled with a screwdriver: not the shape and not software **[checked]** https://patents.google.com/patent/US6782577B2/en (the Justia copy returned 403). No patent on grid building or Fortnite-style editing was found; the voxel-building patents that came up are Chinese sandbox filings about server-side model building (for example https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10719985) and do not read on a snap-together prop editor **[search copy]**.

**The vocabulary (24 terms) [checked]** from https://www.strayrocket.com/skatepark-terminology/ : fullpipe, halfpipe (with vert ramp, "typically in the 10 – 12 foot range", and mini ramp, 4 to 6 ft, defined inside it), quarterpipe, capsule, spine, bowl, extension, bank, hip, flat rail, stairs (named by step count: "a six"), hand rail, hubba, ledge, manual box (the page's name; also "manny pad"), A-frame, transition, deck, lip, vert, gap, euro gap. The parenthetical shape notes used earlier (spine = two quarter pipes back to back; bowl = egg, peanut, cloverleaf) are our paraphrase **[unverified]**. From other sources **[search copy]**: funbox (banks plus flat plus ledges and rails), kicker or launch ramp (no coping), grind box, roll-in, wall ride (https://www.turbosquid.com/it/3d-models/modular-skatepark-ramp-elements-set-game-ready-3d-model-2599353).

**What game editors shipped, counts [checked]** (fan catalog of the Skate 3 park editor, 651 objects): Premade Terrain 36, Street Terrain 99, Vert Terrain 93, Plaza Terrain 74, Mega Terrain 15, Rails 97, Ledges 54, Other 65, Props 118. "Most pieces come in 3 sizes (S / M / L) and 3 looks (Downtown, Industrial, University), like in Skate 3." The sub-descriptions (funboxes A to J, roll-ins, wave decks, bowed stairs, rainbow and kinked rails and so on) come from the tile names in that catalog and were not re-read one by one **[search copy]**. Source: https://thunderstore.io/c/reskate/p/Diplomatico/Skate3_CreateAPark_Props/. A free low-poly modular skate park has "135 skate park pieces" in: manual pads, grind pads, rails, ramps, stairs, ledges, half-pipes, bowls, corners, roll-ins, transfers **[checked]** https://aandyh-art.itch.io/low-poly-modular-skate-park (license not stated; a commenter asked and got no answer, so reference only). The 1999-era park editor placed pieces on a square grid with a piece-count bar **[search copy]** https://strategywiki.org/wiki/Tony_Hawk%27s_Pro_Skater_2/Park_Editor . Session (a skate sim) ships 38 object-dropper items in the base game plus 6 per map add-on **[search copy]** https://www.nacongaming.com/en-US/session-skate-sim .

**Real numbers for defaults [search copy]**: a 3 ft (0.9 m) quarter pipe with a 6 ft (1.8 m) transition radius suits beginners and skilled riders; a DIY guide calls an 8 ft (2.4 m) radius the sweet spot at 3 ft high; a city design uses 3.5 ft high with a 5.5 ft radius (https://buildstatus.puri.sm/build-quarter-pipe , https://vancouver.ca/files/cov/china-creek-upgrades-concept-design.pdf). Coping is a round rail sized so "the opposing ends of the deck and ramp upper surfaces are tangent to the coping rail" **[checked]** US 6,782,577 B2 detailed description. Flat rails are usually 1 to 2 ft high **[search copy]**. Mini ramp 4 to 6 ft, vert 10 to 12 ft **[checked]**.

**Procedural roles for us (16):** every one is a profile swept along Width, so the whole kit needs one new shape, Transition profile (Height, Radius, Vert extension, Deck depth, Coping diameter 0.06 m, Width), plus the existing Box, Plank, Prism, Tube and Copies:

Quarter pipe (Height 0.9, Radius 1.8, Width 2.4), Half pipe (two quarter pipes plus Flat length 3), Spine, Bank (Angle 30, Height 0.6), Kicker (Radius, no coping), Funbox (Box plus 4 Banks, Ledge on top), Ledge (Height 0.4, Length 2, angle-iron edge), Manual pad (Height 0.25), Flat rail (round or square, Height 0.3, Length 3; was 0.4, changed to match the SPS fact sheet's 9 to 12 in in [03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md)), Down rail (follows a Stairs piece), Kinked and rainbow rail (Along curve), Stairs (Steps count, Step 0.17 x 0.3), Hubba (Ledge on a Stairs slope), Bowl corner (90-degree lathe of the transition profile), Roll-in, Full pipe (Tube). Pieces default to Small, Medium, Large presets as in the Skate 3 editor (a preset sets the numbers; the numbers stay editable with no maximum).

## 9. Licensing summary

| Thing | May we... |
|---|---|
| ProBuilder docs, Unreal docs, Fortnite docs | read conventions and defaults: yes; copy code: no (Unity Companion License; Unreal EULA). Nothing was ported. |
| Kenney, KayKit (CC0, confirmed on their pages) | use pieces as reference for sizes and roles: yes; import as props: allowed by license, but the owner rule is Studio-made recipes, so reference only. |
| Tuily (personal and commercial use, no resale of raw files) | reference for roles and sizes only. |
| Blender Archimesh and Archipack (GPL) | read the feature lists on third-party pages: yes; read code: no. None was read. |
| Synty, StraySpark, Easy Build System, Fab kits | reference only; no purchases. |
| Names Tony Hawk, Pro Skater, ProBuilder, POLYGON, skate. | never in our UI, docs or store text. |

## 10. Plain recommendations for the Prop Creator (ordered)

1. Two grids. Grid size per recipe kind (Building 1 m, Furniture 0.01 m, Skatepark 0.3 m) and a Fine grid (0.1 m) on a held key. Drag-or-type, no maximum. (Section 3.)
2. Typed snap points with an opposite-direction rule. Types: Top, Bottom, Side, Opening, Rail, Ceiling. The ghost shows green when types match, gray when they do not. (Section 4.)
3. Snap back and Nudge. Snap back returns the part to where it was before the last snap; arrow keys nudge by Grid size; Undo stays per drag. (Section 5.)
4. In-view gizmo and six keys: move handles on the part; Shift free, V vertex snap, End drop to floor, [ and ] grid step down and up, arrows nudge, R turn 90 degrees. (Section 5.)
5. No preformed model on open. Open on an empty floor with the drawer open; Open recipe is one click away. Every editor studied starts empty (Unreal, Unity, Fortnite Creative, Sims). (Owner complaint; no source needed.)
6. Building roles (25) as recipes, not fixed meshes, with the Opening cutter so one wall makes door and window walls. (Section 6.)
7. Copies: add Grid and Circle shapes, Random pick with Seed, Drop to ground. (Section 7.)
8. Skatepark pieces (16 roles) from one new Transition profile shape plus Small, Medium, Large presets. (Section 8.)
9. Machinery roles (9) from existing shapes plus Gear and Elbow. (Section 6.)
10. Kit check ("build a room blind"): a test that assembles a 4 x 4 room with a door and a window from the roles using snap only and asserts no gap over 1 mm at any join. (Section 4.)

## Sources that could not be opened

Fab listings (403), TurboSquid (403), StrategyWiki (403 here; later read through the wiki API in [03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md)), Valheim wikis (402 and 401), Justia patent and trademark pages (403; the patent was read on Google Patents instead), the Unreal Shapes, Mirror, Pattern and Snapping manual pages (rendered as an empty table of contents; the tool-list and API reference pages did render), ocramps.com and pigeonskates.com (429). Facts from those appear only as [search copy] or [unverified].
