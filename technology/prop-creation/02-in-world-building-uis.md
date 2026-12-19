# In-world building UIs: what the person does in the canvas, what lives in panels, and what an empty scene looks like

Date: 2 Nov 2026. Research topic 2 of the prop-creation series. Written against our Prop Creator as it exists on branch feat/prop-creator (public/creators/prop/prop-creator.js, public/lib/sg-prop-shapes.js, docs/design/2026-10-30-prop-creator-plan.md).

Verified 2 Nov 2026 by a second pass that re-opened every [READ] source and checked numbers, lists and license terms; corrections are marked "(corrected)" and downgraded claims carry [SEARCH].

Verification key used throughout:
- [READ] = the page was fetched and read for this report.
- [SEARCH] = summarized from a search engine result or a secondary page; not read in full. Treat numbers as "check before quoting".

## 0. Where we stand (so the comparison is honest)

Our Prop Creator today, from the code:
- 20 shape kinds in sg-prop-shapes.js (21 entries counting the Colors entry, which is not a shape): Box, Rounded box, Cylinder, Lathe profile, Fluted lathe, Swept curve, Spiral sweep, Star cross-section, Plank, Leg, Handle, Panel, Cushion, Lump, Capsule, Sphere cap, Tabletop, Shelf, Icing with drips, Sprinkles, plus a Colors entry. The plan says 20 starter items; the owner sees "two desserts, a dresser, a vase" because the recipes list is that short.
- Canvas editing: click to place at ground or on a snap point; drag a placed part (prop-creator.js:370-373). While dragging, if Snap is on and a snap point is within Snap distance the part jumps to it; otherwise it falls to the grid. Shift gives free placement. There are no move, turn or size handles in the canvas, no box-select, no duplicate-drag, no numeric nudge keys. Every edit other than position goes through the right-hand inspector (about 40 fields per part listed in the plan).
- The "can't put it back" complaint has a clear cause in that code: the dragged part always snaps to the nearest snap point or to the grid, and the grid default is 0.01 m while a part's original position can be anything (for example a snapped position that was not on the grid). There is no "return to start" rule (every platform below has one: Escape or releasing outside cancels and the part returns to where it was).
- Snap points are drawn as yellow dots for every part (line 190) regardless of the View choice; this is the "landmarks don't hide" bug the owner reports in the Creature Creator too.
- The scene opens on a default recipe (the cupcake), not empty.

Everything below is measured against those four facts: (a) canvas handles, (b) cancel/return rule, (c) a long side panel, (d) a preloaded model.

## 1. Roblox Studio (Roblox Corporation; "Roblox" is a registered trademark)

What exists [READ, create.roblox.com/docs/parts and /parts/solid-modeling and /parts/materials]:
- Part shapes: 5 on the insert menu (Block, Sphere, Wedge, Corner Wedge, Cylinder) plus TrussPart ("not available on the insertion menu", inserted through the Explorer; characters climb it like a ladder). New parts are "gray by default" (parts page) and Plastic (materials page).
- Materials: 43 base materials (Asphalt, Basalt, Brick, Cardboard, Carpet, CeramicTiles, ClayRoofTiles, Cobblestone, Concrete, CorrodedMetal, CrackedLava, DiamondPlate, Fabric, Foil, ForceField, Glacier, Glass, Granite, Grass, Ground, Ice, LeafyGrass, Leather, Limestone, Marble, Metal, Mud, Neon, Pavement, Pebble, Plaster, Plastic, Rock, RoofShingles, Rubber, Salt, Sand, Sandstone, Slate, SmoothPlastic, Snow, Wood, WoodPlanks). Default material of a new part: Plastic. Material Manager makes "material variants" from a base (textures, Studs Per Tile, Pattern); a variant can override every use of its base in the place, including terrain.
- Solid modeling: Union, Intersect, Negate, Separate. Negated parts turn translucent red until unioned. Results above 20,000 triangles are simplified down to 20,000; thousands of non-overlapping components make the operation fail; inputs must be watertight. Shortcuts Shift+Ctrl+G union, Shift+Ctrl+I intersect, Shift+Ctrl+N negate, Shift+Ctrl+U separate.
- Dragger settings exist as one service with 18 properties (corrected from 19) [READ, DraggerService reference]: AlignDraggedObjects, AngleSnapEnabled, AngleSnapIncrement, AnimateHover, CollisionsEnabled, DraggerCoordinateSpace (world or local), DraggerMovementMode, GeometrySnapColor, HoverAnimateFrequency, HoverThickness, JointsEnabled, LinearSnapEnabled, LinearSnapIncrement, PartSnapEnabled, PivotSnapToGeometry, ShowHover, ShowPivotIndicator, UseBoundingBoxes. That list is a good checklist of what a dragger needs.

Canvas vs panel:
- Canvas: Select, Move, Scale, Rotate tools, each with on-object handles (arrows, cubes, rings). Move and Scale snap to the stud grid; Rotate snaps to a degree step. Alt-drag (Studio) duplicates; dragging on a surface sits the part on it with "join surfaces" and collisions respected. Ctrl+D duplicates, Ctrl+Shift+L scales... [SEARCH, devforum tips thread, not official]
- Panel: Properties window (every number), Explorer (tree), Material picker, Color picker. The Model tab ribbon holds Snap to Grid (Rotate checkbox + degrees, Move checkbox + studs), Collisions toggle, Join Surfaces, Pivot tools, Align tool.
- Defaults: Move snap 1 stud [SEARCH, Roblox developer page "snap to grid"; forum lists ribbon options "1 stud, 1/5 stud, none"]. Rotate snap: sources conflict between 15 degrees and 45 degrees [SEARCH]; the DraggerService page does not state defaults [READ]. Record as "15 or 45, confirm in Studio". Setting rotate to 0 means free rotation [SEARCH].
- Empty scene: the Baseplate template is a flat gray stud baseplate (2048 x 2048 studs in current Studio) with one SpawnLocation; the setup docs page does not describe it [READ, docs/studio/setup says nothing], so the size is [SEARCH]. The point that matters: Roblox opens with a floor and nothing else.

Lesson for us: Roblox's whole "prop" vocabulary is 5 shapes + 43 materials + union/negate + a dragger with snapping, duplicate, align and collisions. Variety comes from the dragger, not from a long list of shapes.

Open or protected: "Roblox" and "Roblox Studio" are trademarks. Studs, union/negate and snap steps are generic CAD ideas, not Roblox property. Do not copy their icons, the stud texture or the term "stud" as a unit name.

## 2. Fortnite Creative and UEFN (Epic Games; "Fortnite" and "Unreal" are trademarks)

What exists [READ, dev.epicgames.com "Using prefabs and galleries in Fortnite Creative"]:
- Prefabs are finished buildings and set pieces that stay editable after placement (you can move or remove individual components). 12 prefab themes: Cabin, Castle, Farm, Industrial, Military, Residential, Prehistoric, Retail, Seaside, Sports, Terrain, Western.
- Galleries are kits of loose pieces "broken into categories like props, walls, and doors" (Epic's page names only those three; floors, stairs and roofs as categories are [SEARCH]). 17 gallery themes: Audio and Visual Effects, Cabin, Castle, Decoration, Farm, Industrial, Military, Nature and Terrain, Prehistoric, Residential, Retail, Futuristic, Seaside, Seasonal, Sports, Vehicle, Western. Epic gives no per-asset count; community counts put a single gallery at roughly 50 to 150 pieces [SEARCH, no single reliable source], so the whole catalog is in the thousands.
- Placement: in Creative you hold a piece in front of you (phone tool, Quick Menu); in UEFN you drag from the Content Browser into the viewport, move along axis handles by pivot, Ctrl+C/Ctrl+V, Delete.
- Grid snap [READ, UEFN controls guide]: grid snap "can be toggled on and off, or set to preset incremental values between 1 and 32"; "Grid snap size 1 is equal to one full tile, or 512 Unreal Units (UU)"; a value of 32 snaps to 1/32 of the grid (so 2 = half tile, 4 = quarter tile). 512 UU = 5.12 m is our conversion from Unreal's 1 UU = 1 cm, not Epic's wording (the page itself contains a garbled sentence calling 512 UU "1 centimeter"). "Fortnite Cell Snap" is NOT on this page (corrected): treat it as [SEARCH]. Epic's controls page does not give a rotation step [READ]; community guides say 15 degree rotation steps in Creative [SEARCH].
- Empty scene: a new Creative island is a flat grass island with sky and water around it; a UEFN project opens on the same island in the Unreal viewport. [SEARCH]

Canvas vs panel: Creative is almost entirely canvas (you fly, hold the piece, it snaps). Settings are on a small overlay: grid snap, rotation step, "drop" (fall to ground or float), "collision on/off", "hold position". UEFN is Unreal: Details panel for numbers, viewport handles for transform.

Lesson for us: the catalog is organized by theme first and by piece role second (wall, floor, stair, roof, door, prop). The person never sees "shape" primitives; they see "Castle > Walls > arched window wall". Pieces are made to a fixed cell (5.12 m) so anything from any gallery snaps to anything else.

Open or protected: "Fortnite", "UEFN", "Unreal" are trademarks; the building-material-ladder gameplay (wood/stone/metal) is a Fortnite identity, avoid it. A fixed cell and snap presets are generic.

## 3. Minecraft (Mojang/Microsoft; "Minecraft" is a trademark)

What exists:
- Blocks sit in "a 3-dimensional grid of 1-cubic-meter cells" [READ, minecraft.wiki/w/Block]. Partial-cell blocks include slabs, snow layers, ladders, vines, stairs, turtle eggs, sea pickles [READ]. Fences, walls, doors and trapdoors are individual block entries, not a category [READ].
- Count: around 1,159 unique block ids in Java Edition as of 1.21.x by one third-party counter (Java Edition has since moved to a new version format, starting with 26.1 [checked 13 Dec 2026: https://minecraft.wiki/w/Java_Edition_26.1/Development_versions]; that the numbers follow the year is from search results only); about 870 placeable block items [SEARCH, craftdex guide, single source]. The wiki page did not state a total in the part read.
- Placement rule: click a face of an existing block; the new block fills the neighboring cell; stairs and slabs take top or bottom half from where you click on the face; many blocks face toward or away from the player on placement. Common knowledge, [SEARCH]. The Heavy core 12-orientation and Crafter facing quotes could not be found on the Block page in the second pass (corrected: [SEARCH]).
- Canvas vs panel: 100 percent canvas. There are no numbers anywhere. The only "panel" is the creative inventory (a grid of pictures with a search box and tabs by theme).
- Empty scene: there is none; a new world is generated terrain. A "superflat" preset gives a flat grass plane.

Lesson for us: Minecraft wins by making one rule (one cube, click a face) carry everything. Our equivalent is "one cell size per kit, every piece knows which of its faces are connectors".

Open or protected: "Minecraft" and "Creeper" are trademarks. Voxel building is generic. Do not use the 16 px texture look or the block names.

## 4. The Sims 4 build mode (Electronic Arts/Maxis; "The Sims" is a trademark)

What exists [READ, simscommunity.info hotkey guide; carls-sims-4-guide [SEARCH]]:
- Wall tool draws a wall as a line from tile corner to tile corner; Shift switches between the wall and room tools [READ]. The Room tool dragging a rectangle, enclosed walls becoming a room with floor and ceiling, and half walls are common knowledge of the game but are not in the hotkey guide (corrected: [SEARCH]). Ctrl with the wall tool deletes walls and fence pieces [READ].
- Roof: pick a roof type from the catalog, drag it over the house, drag handles to size it; Shift+C unlocks more curve handles; Shift while dragging one side makes it asymmetric. Auto-roof is the starting point.
- Wall coverings and floors are "paint": click a wall to paint one section, Shift fills the whole room, Alt fills one straight wall run [READ]. Automatic corner trim on some wallpapers: not in the guide (corrected: [SEARCH]).
- Grid and snap: G toggles grid lines; F5 cycles full, half, quarter tile placement; Alt while placing frees the object from the grid and "rotates it smoothly" (the 45 degree step itself is not stated on the page, [SEARCH]); comma and period rotate; bb.moveobjects on allows overlap and [ ] size objects.
- Hand tool (H) moves, Sledgehammer (K) deletes, Eyedropper (E) copies an object, U moves the whole lot, Ctrl+Z/Ctrl+Y undo and redo, T top-down view, L lighting time of day.
- Cancel rule: dropping an object where it cannot go shows it red and it does not place; Escape puts it back where it was. [SEARCH]
- Catalog sorted by Room (Living, Kitchen, Bedroom...) and by Function (Comfort, Surfaces, Decor, Lighting...), each item with a price and swatches.
- Tile: 1 tile = about 1 meter; walls come in short, medium and tall heights. [SEARCH]
- Empty scene: an empty lot with grass and the street; the grid shows when build mode is open.

Lesson for us: Sims has the right model for "houses, walls, buildings": walls are lines you draw, rooms are detected, roofs are automatic with handles, coverings are paint. None of this is a shape with 40 fields; the only numbers the person ever meets are the tile snap (full, half, quarter) and the rotation step.

Open or protected: "The Sims" is a trademark; the Simlish, plumbob and catalog style are EA's. Drawing walls as lines and auto-rooms are generic CAD/architecture ideas (every floor-plan tool does them). I found no EA patent on wall placement [SEARCH]; EA's public patent pledge covers accessibility only.

## 5. Dreams (Media Molecule/Sony; "Dreams" in this sense is a trademark)

What exists [READ, docs.indreams.me Sculpt mode: shapes and tools pages]:
- Sculpt shapes: 11 (Cube, Cylinder, Sphere, Cone, Donut, Filled Donut, Wedge, Hexagon, Pyramid with pullable corners, Rounded Cube, Curve drawn freehand).
- Sculpt tools: Undo, Redo, Move, Stretch, Clone (clone-to-clone fills between, clone-from-clone extends), Delete, Stamp Shape (soft or hard blend, spin, looseness), Smear Shape, Spraypaint, Looseness, Crop, Cutout. Every shape can Add or Subtract.
- Sidebar sections in Sculpt mode: Tools, Add/Subtract, Shapes, Colors, Flecks, Finishes, Guides, Show/Hide.
- Guides [READ, docs.indreams stroke guides page; corrected from SEARCH]: Grid Snap (a visual grid follows you while you grab and move, objects snap to it; Precise Move is disabled while it is on), Grid Snap > Finer (shrinks the dot spacing each click), Surface Snap (strokes lie flat on surfaces "like paint"), Precise Move (move along X, Y or Z in straight lines, rotate in exact increments with an angle indicator), Stay Upright > Right Angles (keeps strokes upright and turns in 90 degree steps around Y), Mirror, Kaleidoscope (radial copies, plus and minus set the count). The "plumb line" detail from the first draft is not on the page and was removed.
- Scale is a gesture: hold a button and twist the controller like a dial [SEARCH; not on the pages read]. Rotation: grab and turn, or Precise Move for exact steps [READ].
- Empty scene: a blank gray floor plane with a horizon; nothing preloaded [SEARCH].

Canvas vs panel: everything is canvas. The panel is a short vertical strip of pictures (tools, shapes), not a form. Stamp-then-tweak is the loop: stamp a shape, grab it to move, twist to scale, flick to spin, Clone to array.

Lesson for us: 11 shapes with add/subtract and blend make everything in Dreams. Smear (draw with a shape) and Clone (array by dragging the copy) are canvas gestures that replace our Copies, Gap X/Y/Z and Cut out fields.

Open or protected: Media Molecule's signed-distance-field sculpting has published talks (Alex Evans, SIGGRAPH 2015 "Learning from Failure") and no patent I could find on the stamp interaction [SEARCH]. The "imp" cursor and the look are theirs; the gestures are generic.

## 6. Townscaper (Oskar Stalberg; trademark of the author) and Tiny Glade (Pounce Light; trademark of the studio)

Townscaper [READ, gamedeveloper.com "How Townscaper works"; Steam page]:
- Inputs: add a block, remove a block, pick a color. Steam: "No goal. No real gameplay. Just plenty of building and plenty of beauty." "More of a toy than a game."
- Grid: "irregular relaxed quadrilateral grids" made by "taking a fixed hexagonal grid, breaking it up into quads, then breaking it up into quads again" and moving points, "inspired by Amit Patel of Red Blob Games". Wave Function Collapse ("what in AI terms we call a constraint solver") picks which tiles fit the player's blocks in real time; tiles are placed with a method "markedly similar to what is commonly known as Marching Cubes" so they fit the irregular cells; "the decoration of a tile is separate from when it is generated", which is why details land a moment later. Tile count (corrected): Stalberg's estimate that a re-skin would need "somewhere in the region of 500 tiles", not a stated count of the shipped game. Garden pieces are high priority but cannot be placed "unless you build an entirely enclosed area".
- Stalberg's rules worth keeping: "the user [should] feel like they're in control of the large shapes"; "what's important is what happens when things change" (the seams); make the rules learnable; failed cells are silently ignored.
- Empty scene: open sea with the faint irregular grid; first click makes an island of ground [SEARCH; from play knowledge, not in the sources read].

Tiny Glade [READ, Steam page; 80.lv roof article; others [SEARCH]]:
- "Explore gridless building chemistry": the game assembles "every brick, pebble and plank"; "Draw a path through a building? A door pops up!"; "Raise the building? Columns and beams line up to support it."; "Ivy envelops your buildings, sheep waddle through your paths, and fireflies light up the night"; "There are no wrong answers or failure states." (All quoted from the Steam page. The page does not use the word "walls"; wall strokes are from the fan wiki [SEARCH].)
- Tools (community wiki, [SEARCH]): walls (drag a line, drag the end to curve it), buildings (drag a rectangle, pull up for height, roof handle for pitch and gable direction), paths, fences, hedges, stairs, water, trees, terrain raise/lower, decorations stamped on walls (windows, lamps, flowers), eraser, time of day and season. Procedural passes add windows, dormers and attic vents when a roof is big enough, chimneys between close walls.
- Started as a procedural wall generator that Anastasia Opara built in Bevy (Rust) and grew into the game [READ, 80.lv]. The 80.lv piece covers procedural tower roofs and a tile-jumping effect when a tower is raised fast; it says nothing about dormers or chimneys (those stay [SEARCH]).
- Empty scene: a small green meadow with a sky; nothing built [SEARCH].

Canvas vs panel: both games have no side panel at all. Townscaper has a color column; Tiny Glade has a short tool strip and a few sliders (wall height, roof pitch) that appear as handles on the thing itself.

Lesson for us: "stroke in, building out" is the fastest path to the owner's "houses, walls, buildings". The person draws a wall line or a rectangle; our code fills bricks, trims, roof, windows from a kit. We own this fully if we write our own WFC or simpler rule tables.

Open or protected: Wave Function Collapse is Maxim Gumin's algorithm under MIT license (github.com/mxgmn/WaveFunctionCollapse); we may reimplement freely and should write our own rather than vendor the code. Marching cubes' patent (US 4,710,876) expired in 2005. Tiny Glade's and Townscaper's looks are theirs; the technique is published and open.

## 7. Skatepark editors (Neversoft/Activision "Tony Hawk's Pro Skater" is a trademark; we say "skatepark pieces")

What exists [READ, support.activision.com Create-A-Park article; strategywiki returned 403 so THPS2 facts are [SEARCH] from its search snippet; the page was later read in full through the wiki API, see [03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md)]:
- THPS2 (2000) introduced the park editor: pieces moved along a square grid in a 3D grid environment; park width and length adjustable; four themes (Power Plant, Industrial, School, Outdoor); Cross places, Circle rotates, Triangle erases; pieces cannot stack except on risers; gaps are made by picking two objects as markers and are scored when the skater passes both in one combo. [SEARCH]
- THPS 1+2 (2020) Create-A-Park [READ]: "quarter pipes, ramps, rails, bikes, chairs, trees, and much more"; "Smart Pieces", "new to the franchise", "can be molded and twisted in an insane number of ways"; appearance change per piece and for the whole park; name, description, tags, screenshot; publish online; "Remixable" flag lets others edit a copy; upvotes and favorites; Park Browser. Piece counts: not stated by Activision; the "hundreds of pieces" number quoted in reviews is unverified [SEARCH].
- Community complaints [SEARCH, vaporlens aggregate]: no custom gaps, no goal setting, no precise placement. Those are what we would add.

Skatepark piece families (generic skate vocabulary, not trademarked):
- Transitions: quarter pipe, half pipe, mini ramp, bank, hip, spine, bowl corner, bowl, pool with coping, vert wall, wallride panel, roll-in.
- Flat work: ledge, manual pad, funbox, pyramid, kicker, launch ramp, euro gap, stair set (3, 5, 8, 12), handrail on stairs.
- Rails: flat rail, round rail, square rail, kinked rail, rainbow rail, down rail, bench, picnic table, planter edge.
- Fillers: riser blocks (height steps), floor tiles, grass, water (bail), fences, lights, bleachers, loop.
- Numbers: THPS pieces are on a grid of about 1 skater-length; risers come in fixed heights; coping is a round rail at the ramp lip. A real skatepark quarter pipe is 3 to 6 ft high with 6 to 8 ft radius; a mini ramp 3 to 5 ft; vert 10 to 13 ft with 1 ft vert. (Public knowledge; no source needed.) Sourced figures are now in [03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md) (Stray Rocket: mini ramp 4 to 6 ft, vert ramp 10 to 12 ft; SPS fact sheet: flat rail 9 to 12 in high); prefer those where they differ.

Lesson for us: a skatepark kit is one cell size, a riser system for height, and gap markers between any two pieces. Smart Pieces (stretchable transitions) are what our parametric shapes already are.

## 8. UI conventions that every platform shares (the checklist for our canvas)

1. Three transform tools with on-object handles: move arrows per axis plus a plane drag, size cubes per face, turn rings per axis. Keyboard: W/E/R or 1/2/3. (Roblox, UEFN, Sims hand tool, Dreams grab.)
2. Snap is a modifier, not a mode: hold a key to free (Sims Alt, our Shift), hold another to force snap. Snap step shown as a number you can type; rotation step as a number; presets Off / full / half / quarter.
3. Cancel returns the piece to where it started: Escape or right-click while dragging. Dropping into an invalid spot shows red and does not place (Sims, Fortnite).
4. Duplicate by dragging with a modifier (Alt or Ctrl-drag) and Ctrl+D; delete key deletes; Ctrl+Z/Y always.
5. Click selects, Shift-click adds, drag-box selects many, double-click enters a group. A selection's handles work on the group.
6. Materials are a picker with pictures, applied by click or by a paint tool (Roblox Material Manager, Sims paint fill, Dreams Coat). Not a field.
7. The catalog is a picture grid with search and theme tabs; one click places a piece in front of the camera and leaves it "held" on the cursor until the person clicks to drop it. Nothing is placed at origin unseen.
8. Pieces are built to one cell size per kit so any piece snaps to any other (Fortnite 5.12 m, Minecraft 1 m, Sims 1 tile, skate parks 1 grid unit). Our shapes have snap points but no shared cell; a kit needs one.
9. Panels hold names, exact numbers and rare options; they never hold the main action. Roblox has the longest panel of the seven and still puts move/size/turn in the canvas.
10. Empty scene: a floor (plane, baseplate, meadow, sea) and a horizon, no content. Every platform opens empty or on terrain; none opens on a preloaded model. Templates are a separate explicit choice (Roblox templates menu, Fortnite prefabs, our "Open recipe").

## 9. Grid and snap numbers collected

| Platform | Move step default | Finer options | Turn step | Cell / unit |
|---|---|---|---|---|
| Roblox Studio | 1 stud [SEARCH] | 1/5 stud, off [SEARCH]; any number typed | 15 or 45 degrees, sources conflict [SEARCH]; 0 = free | stud (about 0.28 m by Roblox's own humanoid scale) |
| Fortnite Creative | grid snap 1 = 512 UU = 5.12 m [READ] | presets 2 to 32 (half, quarter...), off [READ] | 15 degrees [SEARCH] | 512 UU tile |
| UEFN | Unreal grid, custom size, Fortnite Cell Snap toggle [READ] | any | Unreal default 10 degrees [SEARCH] | 1 UU = 1 cm |
| Minecraft | 1 m cube [READ] | half (slabs), stairs | 90 degrees by facing | 1 m |
| The Sims 4 | full tile | half, quarter via F5; Alt = free [READ] | 45 degrees, Alt = free [READ] | 1 tile about 1 m [SEARCH] |
| Dreams | grid snap with "Finer" shrinking the spacing [READ] | surface snap, precise move [READ] | Stay Upright > Right Angles 90 degrees; Precise Move exact increments [READ] | none |
| Townscaper | irregular quad cell, click only [READ] | none | none | one cell |
| Tiny Glade | gridless [READ] | none | handles | none |
| THPS2 park editor | 1 grid square [SEARCH] | none | 90 degrees (Circle button) [SEARCH] | 1 square; risers for height |

Our Prop Creator today: grid 0.01 m default, no turn step, free with Shift, no handles.

## 10. Trademark and patent notes

- Trademarks (never use in UI, kit names or marketing): Roblox, Roblox Studio, Fortnite, UEFN, Unreal, Minecraft, The Sims, Dreams (Media Molecule), Townscaper, Tiny Glade, Tony Hawk, Tony Hawk's Pro Skater, Neversoft, Activision. Say "skatepark pieces", "building kit", "block kit".
- Game mechanics patents are rare but exist; Nintendo Co., Ltd. holds US 12,521,631 B2, "Non-transitory computer-readable storage medium for building mode with corresponding system, apparatus, and method" [READ: title, assignee and the summary section on patents.google.com; the claims themselves were not in the portion read]. Its summary: the same "first action" the player uses to move targeted objects also moves building objects while in a building situation, and those become fixed when the game leaves that situation. Read its claims before shipping a "building mode" that places furniture from a first-person view with auto-rotation, which is the Animal Crossing style the title suggests. Baker Botts' Dec 2025 note lists recent Nintendo mechanics patents (US 12,179,111; US 12,220,638) [SEARCH].
- No EA patent on drawing walls as lines or auto-roofs was found [SEARCH]. EA's patent pledge covers accessibility patents only.
- Wave Function Collapse: MIT License, "Copyright (c) 2016 Maxim Gumin" [READ, LICENSE file]; reimplement, do not vendor. Marching cubes patent expired 2005. CSG union/negate is prior art decades old.
- Roblox's stud texture, Fortnite's build-material ladder, Minecraft's block textures and Sims' catalog art are protected expression. Pieces and layout conventions (handles, snap presets, picture catalogs) are not.

## 11. Sources

Read for this report:
- Roblox parts: https://create.roblox.com/docs/parts
- Roblox solid modeling: https://create.roblox.com/docs/parts/solid-modeling
- Roblox materials: https://create.roblox.com/docs/parts/materials
- Roblox DraggerService reference: https://create.roblox.com/docs/reference/engine/classes/DraggerService
- Epic, UEFN controls for Creative users: https://dev.epicgames.com/documentation/en-us/fortnite/guide-to-uefn-controls-for-creative-users-in-unreal-editor-for-fortnite
- Epic, prefabs and galleries: https://dev.epicgames.com/documentation/en-us/fortnite/using-prefabs-and-galleries-in-fortnite-creative
- Minecraft wiki, Block: https://minecraft.wiki/w/Block
- Minecraft wiki, Java Edition 1.21: https://minecraft.wiki/w/Java_Edition_1.21
- SimsCommunity build/buy hotkeys: https://simscommunity.info/2022/01/24/the-sims-4-build-buy-hotkey-guide/
- Dreams sculpt shapes: https://docs.indreams.me/en/create/resources/edit-mode-guide/sculpt/shapes
- Dreams sculpt tools: https://docs.indreams.me/en/create/resources/edit-mode-guide/sculpt/tools
- Game Developer, How Townscaper works: https://www.gamedeveloper.com/game-platforms/how-townscaper-works-a-story-four-games-in-the-making
- Townscaper Steam page: https://store.steampowered.com/app/1291340/Townscaper/
- Tiny Glade Steam page: https://store.steampowered.com/app/2198150/Tiny_Glade/
- 80.lv, procedural tower roofs in Tiny Glade: https://80.lv/articles/a-look-at-procedural-tower-roofs-in-tiny-glade/
- Activision, THPS 1+2 Create-A-Park: https://support.activision.com/tony-hawks-pro-skater-1-2/articles/tony-hawks-pro-skater-1-2-create-a-park
- Dreams stroke guides: https://docs.indreams.me/en/create/resources/edit-mode-guide/stroke/guides
- Wave Function Collapse LICENSE: https://raw.githubusercontent.com/mxgmn/WaveFunctionCollapse/master/LICENSE
- Nintendo patent (title, assignee, summary): https://patents.google.com/patent/US12521631B2/en

Search-engine summaries only (not read in full):
- Roblox snap to grid resource: https://developer.roblox.com/resources/cc-summer-2019/snap-to-grid
- Roblox DevForum building tips (shortcuts): https://devforum.roblox.com/t/building-tips-and-tricks-1/796555
- Roblox DevForum rotate snapping thread: https://devforum.roblox.com/t/how-to-rotate-parts-better/1207019
- Carl's Sims 4 building basics: https://www.carls-sims-4-guide.com/tutorials/building/houses.php
- SimsCommunity build cheats: https://simscommunity.info/2023/02/15/sims-4-build-cheats-advanced-tricks/
- Dreams coat guides (not read): https://docs.indreams.me/en/create/resources/edit-mode-guide/coat/guides
- Tiny Glade fan wiki (tools): https://shapes.inc/fandom/tiny-glade/building-tools
- GamingOnLinux on Tiny Glade: https://gamingonlinux.com/2024/06/tiny-glade-is-a-gorgeous-castle-doodling-game-thats-real-clever-to-relax-with
- StrategyWiki THPS2 Park Editor (403 on fetch, twice here; later read through the wiki API in the skatepark file): https://strategywiki.org/wiki/Tony_Hawk%27s_Pro_Skater_2/Park_Editor
- GameSpot THPS2 hands-on: https://www.gamespot.com/articles/tony-hawks-pro-skater-2-hands-on/1100-2573021/
- Craftdex block count: https://craftdex.net/pt/guides/how-many-blocks-in-minecraft
- Nintendo building-mode patent: https://patents.google.com/patent/US12521631
- Baker Botts, Patenting Play (Dec 2025): https://www.bakerbotts.com/thought-leadership/publications/2025/december/patenting-play
- EA accessibility patent pledge: https://www.ea.com/en-au/commitments/positive-play/accessibility-patent-pledge
- Wave Function Collapse reference (MIT): https://github.com/mxgmn/WaveFunctionCollapse
