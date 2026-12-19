# Terrain tools built into game engines

What the user sees, the controls, the defaults, the workflow and the weak points. The license note says what we may do. All [S] unless marked; see `sources.md` for which pages were opened on 2 Nov.

## Unreal Engine (Unreal EULA, closed: study only)

**Landscape mode.** A separate editing mode with three tabs: Manage, Sculpt, Paint. Sculpt brushes include Sculpt, Smooth, Flatten, Ramp, Erosion, Hydro Erosion, Noise, Retopologize [K]. "Edit layers" stack height and paint changes so each can be turned on and off without destroying the work under it.

**Paint layers** are defined in the Landscape Material, not in the editor. If the material changes, painted areas can turn black. The engine skips layers unused on a section to save render cost, and a project setting caps the edit-layer count. https://docs.unrealengine.com/4.27/BuildingWorlds/Landscape/Editing/PaintMode

**Landscape Splines** (roads, paths, fences): place control points and meshes are laid along the path. "Apply to Landscape" raises or lowers the ground to the spline (embankments, ditches) and can paint a named layer along it. https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-splines-in-unreal-engine

**Weak point:** it is a height grid, so no overhangs or caves; holes only by deleting whole sections; road edges cannot be cut exactly (community view, https://www.sidefx.com/forum/post/226994/).

**Water plugin.** Water bodies carve the land through a Landscape Brush, but only when Edit Layers is on. Lake and ocean points must share one height; river points may differ. An "Island" body stops other water from carving inside it. https://dev.epicgames.com/documentation/unreal-engine/water-body-actors-in-unreal-engine. Complaints: rivers refuse to carve while lakes work (https://forums.unrealengine.com/t/waterbodyriver-not-carving-into-landscape-properly/2844449); adding a lake makes the ocean crop the land (https://forums.unrealengine.com/t/how-to-use-waterbodylake-or-waterbodyriver-without-forcing-the-landscape-inside-the-waterbodyocean-spline/475697). Lesson: hidden requirements and invisible interactions between bodies.

**PCG framework and Biome Core** (procedural scatter). A node graph: sample points from surfaces, splines or volumes, filter them, spawn meshes. Biome Core adds Biome Definitions, Biome Assets (lists of what to spawn), generator graphs with a priority each, and a "Biome Cache" grid saying which biome is where. In 5.6 painted Biome Texture volumes replaced the Biome Setup actor. Epic calls it experimental and says to copy it into your project. https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-pcg-biome-core-and-sample-plugins-overview-guide-in-unreal-engine and https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-pcg-biome-core-and-sample-plugins-glossary-in-unreal-engine. Weak point: graph skills are needed even for "trees here, rocks there".

**World Partition.** One saved world is cut into grid cells that load around "streaming sources" (the player). The default is one 2D grid; more grids can hurt speed. "Data Layers" group actors by meaning, not place (a summer and a winter version). https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine, https://dev.epicgames.com/documentation/fortnite/streaming-and-hlods-in-unreal-editor-for-fortnite

**UEFN** (Fortnite's editor) ships cut-down water tools: an example of a reduced beginner toolset. https://dev.epicgames.com/documentation/fortnite/water-tools-in-unreal-editor-for-fortnite

## Unity (closed: study only)

**Terrain inspector tabs:** Create Neighbor Terrains, Paint Terrain (raise/lower, set height, smooth, paint texture), Paint Trees, Paint Details (grass as camera-facing cards plus small meshes), Settings.

**Terrain Layers:** each is a texture set painted to blend. Cost grows with layer count; guides say four or fewer on phones. Trees get culling and billboard stand-ins automatically. Trees ignore the terrain wind settings (a per-tree bend instead) while grass follows it. https://uhiyama-lab.com/en/notes/unity/unity-terrain-guide/, https://blog.logrocket.com/easy-environment-design-unity-terrain-features/, https://docs.unity3d.com/351/Documentation/Manual/Terrains.html

**Terrain Tools package** adds erosion and noise brushes, stamps and a toolbox [K]. Unity's own tracker admits "the current Terrain system has a number of limitations": https://issuetracker.unity.com/issues/19106/tree-leafs-are-not-shown-in-scenegame-view-when-using-newly-created-tree-as-a-brush-on-terrain

**Splines package (roads).** Spline Extrude has a built-in "Road" cross-section: a flat strip with skirts at the edges so it blends into uneven ground. Settings: Radius (width), Segments Per Unit (smoothness on curves), Range (part of the spline only). Auto Refresh rebuilds when the spline changes. A sidewalk extruded from the street's own spline was claimed from a search copy, but the 2.7 manual opened 2 Nov names only tubes, wires and roads; no sidewalk example was found, so treat that idea as ours. https://docs.unity3d.com/Packages/com.unity.splines@2.7/manual/extrude.html, https://docs.unity3d.com/Packages/com.unity.splines@2.7/api/UnityEngine.Splines.ExtrusionShapes.Road.html (these links are pinned to version 2.7; newer versions exist, with a 2.9 changelog, so recheck before relying on them [checked 13 Dec 2026: https://docs.unity3d.com/Packages/com.unity.splines@2.9/changelog/CHANGELOG.html])

**Asset Store add-ons** (paid, studied only, no purchases): Gaia Pro uses "stamps" (heightmap shapes) and "spawners" (scatter by rules) [K]. MapMagic 2 is a node graph that makes infinite terrain tile by tile near the player. Its Biomes module blends whole graphs by a mask and is sold separately ($45). Reported bugs: infinite terrain works in play mode but not in a built game, and spline welding crashes when the whole world is generated up front. https://assetstore.unity.com/packages/tools/terrain/mapmagic-2-biomes-and-functions-165418, https://forum.unity3d.com/threads/map-magic-world-generator-a-node-based-procedural-and-infinite-game-map-tool.390920/, https://quire.io/w/mapmagic2/831

## Godot (MIT engine)

Godot has no built-in heightmap terrain; users add a plugin.

**Terrain3D** (MIT, LICENSE file read 2 Nov, C++ GDExtension): sculpting, holes, texture painting, "detiling" (hiding visible repeats), painted color and wetness, foliage instancing with painted scale and rotation, up to 32 textures, worlds from 64 x 64 m to 65.5 x 65.5 km in separate regions (repo README, read 2 Nov). https://github.com/TokisanGames/Terrain3D (the search returned a fork, https://github.com/DeepCanionStudio/Terrain3D), https://godotengine.org/asset-library/asset/edit/17509, https://80.lv/articles/you-can-now-paint-texture-rotation-scale-with-godot-s-terrain3d/. MIT allows reuse with a notice; the plan is still our own code.

**GridMap** (built in) [V], the closest match to level layout from pieces: build a scene of meshes, export it as a MeshLibrary, add a GridMap, set the cell size, paint. Tools: Paint, Erase, Select, Fill, Move, Duplicate; rotate the cursor on X, Y or Z; change the working floor. Limits: strict library format; one physics body and one navigation region per item; materials set on the mesh; the navigation cell size must match the navigation map's; the docs say it is for meshes with collision, not arbitrary nodes. https://docs.godotengine.org/en/stable/tutorials/3d/using_gridmaps.html

## Roblox Studio Terrain Editor (closed: study only; the best beginner reference)

**Generate:** drag out a region, tick biomes from a checklist (Arctic, Dunes, Canyons, Lavascape, Water, Mountains, Hills, Plains, Marsh), set Blending, Caves on or off, Biome Size and a Seed (same settings plus a new seed gives new land). **Sea Level** fills or removes water across a region at one height. Weak point: water shows fully only in playtest unless editor quality is raised. https://create.roblox.com/docs/studio/terrain-editor

Community plugins add a node graph (Atlas Studio, https://devforum.roblox.com/t/plugin-atlas-studio-%E2%80%94-node-based-procedural-terrain-for-roblox-studio/4802748) and map-style biome regions (TerrainSuite, https://devforum.roblox.com/t/plugin-biome-terrain-generator-%E2%80%94-terrainsuite-free-map-style-regions/4754065).

Lesson: one click with sensible defaults, then hand edits. That matches our rule that every feature is in the Studio with a default.
