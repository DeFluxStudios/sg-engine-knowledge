# Prop creation research 4: machinery, vehicles and mechanisms as props

Date: 2 Nov 2026. Researched against the Prop Creator as it exists (public/creators/prop/, public/lib/sg-prop-shapes.js, docs/design/2026-10-30-prop-creator-plan.md): 20 shape kinds (the first draft said 15; the `SHAPES` table had 20 keys that day, see [05-open-generators-and-libraries.md](05-open-generators-and-libraries.md)), ~20 starter items, snap points with drag-to-snap, grid default 0.01 m, quick coat, breaks, Shared library. The gap this report covers: machine parts, vehicle parts, moving joints, and the platform conventions for exposing them.

Verification marks: **[read]** = the source page was fetched and read; **[search]** = summarized from a search engine result only, numbers should be re-checked before being used as a spec; **[unverified]** = stated in the first draft but not found on the cited page in the 2 Nov check pass.

Check pass (2 Nov): every [read] source below was re-opened and its numbers compared. Corrections made: Kenney Conveyor Kit is its own page with 140 files (not 90, not a redirect); Bolt Factory's option lists are not on either cited page; the Hessmer gear repo shows no license; Factorio belt physics page is now read (adds the Turbo tier); Satisfactory segment minimum is about 0.5 m; Roblox unit claims are not on the cited pages; the SE2 Rotor page is now read.

## 1. What other platforms expose as machine and vehicle parts

### 1.1 Physics sandboxes (parts are the whole game)

**Garry's Mod, Tool Gun** [read: https://wiki.facepunch.com/gmod/Using_Tools]. 33 distinct stock tools in four groups (the page's list has 34 entries because Pulley appears twice). Constraints (11): Axis, Ball Socket, Elastic, Hydraulic, Motor, Muscle, Pulley, Rope, Slider, Weld, Winch. Construction (13): Balloon, Button, Duplicator, Dynamite, Emitter, Hover Ball, Lamps, Light, No-Collide, Physical Properties, Remover, Thruster, Wheel. Posing (4), Render (5: Camera, Color, Material, Paint, Trails). Convention worth copying: a joint is a *tool you click twice* (first part, second part), not a form. The Hydraulic and Slider tools are the "piston" and "drawer rail" of that world; Motor is the spinner; Axis is the hinge.

**Besiege** [search: https://besiege.fandom.com/wiki/Basic, https://www.gameskinny.com/tips/besiege-super-beginners-guide-to-blocks-and-parameters/]. Block groups in the build menu: Basic, Blocks, Locomotion, Mechanical, Weaponry, Flight, Armour. Named parts confirmed by search: Wooden Block, Brace, Motor Wheel, Unpowered Wheel, Steering Hinge, Steering Block, Hinge, Swivel Joint, Ball Joint, Axle, Piston, Slider, Spring, Suspension, Grabber. Every powered part has a per-block parameter panel (speed slider, key binding, flip direction, auto-brake). The fandom block list page could not be fetched (HTTP 402), so no total count is given.

**Trailmakers, Mechanical Blocks** [read: https://trailmakers.wiki.gg/wiki/Mechanical_Blocks]. 17 mechanical blocks: Steering Hinge (1x1x1, 0.5 kg), Large Hinge (1x2x1), Trailer Hinge (ball, two attach points), Racing Hinge, Suspension Spring, Straight Suspension, Large Suspension, Rotating Servo (limited angle, slow), Spinning Servo (continuous, fast), Aiming Servo, Helicopter Engine, Stackable Helicopter Engine, Piston (1x1x4, 6.4 kg, extension steps 0.17/0.33/0.5/0.67/0.84 of a block), Detachable Block, Gyro, Gyro Stabilizer, Power Coupling. Convention: the split between "Rotating" (servo to an angle) and "Spinning" (motor at a speed) is the same Servo/Motor split Roblox uses (section 2). Scaling note [search: Steam discussion]: scaling a servo scales its angle but not its speed; scaling a piston scales its speed but not its reach.

**Scrap Mechanic** [search: games.gg flying machine guide, gameplay.tips recipes]. Core moving parts: Bearing (the universal hinge/axle; a bearing plus an engine or controller makes it a motor), Piston, Controller (sequences bearings and pistons, keyframe style), Sensor (reach 10 blocks), Suspension (Off-road and Sport), Thruster, Gas/Electric Engine, Driver's Seat, Switch, Button, Timer, Logic Gate. Convention: *one* joint part (Bearing) covers hinge, axle and spinner; the behavior comes from what you wire to it.

**Space Engineers 2, mechanical blocks** [read: https://spaceengineers2.wiki.gg/wiki/Mechanical_blocks]. Rotor 0.5 m / 2.5 m with Rotor Head; Piston 1.25 m / 4.75 m with Piston Head 0.5 m / 2.5 m; Hinge 0.5 m / 2.5 m with Hinge Head (180 degrees). Exposed rotor properties [read: https://spaceengineers2.wiki.gg/wiki/Rotor]: Reverse velocity (button), Angular velocity (RPM), Torque (Nm), Control velocity (RPM), Displacement (m), Enable limits, Min and Max angular limit (0-360 degrees), Detach top. No "lock" property is on that page. Piston properties (velocity, min/max extension, share inertia tensor) are [unverified]; they were not checked against a page. Convention: base and head are two blocks that snap on either side of the joint, so the joint itself is visible geometry.

### 1.2 Factory and conveyor games (parts snap to ports)

**Satisfactory** [read: https://satisfactory.wiki.gg/wiki/Buildings and https://satisfactory.wiki.gg/wiki/Conveyor_Belt]. 106 buildings in 9 groups: Special 9, Production 15, Power 13, Logistics 14 (Conveyor Belts, Conveyor Lifts, Conveyor Poles, Throughput Monitor; Pipelines, Pipeline Supports, Junction, Pumps, Valve; Merger, Priority Merger, Splitter, Smart Splitter, Programmable Splitter), Transportation 24, Organization 10, Foundations 5, Walls 7, Architecture 9 (Frames, Roofs, Beams, Pillars, Walkways, Railings, Stairs, Ladder, Large Fan). Conveyor numbers: Mk.1-6 at 60/120/270/480/780/1200 items per minute; a segment is about 0.5 m to 56 m (seven foundations, straight-line distance); minimum turn radius 2 m; maximum slope 35 degrees; a belt turns or climbs, never both in one stretch; a built belt cannot be reversed; build modes Default, Straight, Curve (R key); belts build only between ports or Conveyor Poles; first click is the input, second the output; outputs show green arrows and inputs orange. Foundations are 8 m x 8 m with 1 m / 2 m / 4 m heights [search: wiki Foundations]; walls are 8 m wide x 4 m tall; a world grid is reachable by holding Ctrl. The 1 m foundation sits half a meter off the 2 m/4 m grid, a known trap.

**Factorio** [read: https://wiki.factorio.com/Underground_belt and https://wiki.factorio.com/Transport_belts/Physics]. Belt tiers 15 / 30 / 45 / 60 items per second (both lanes; basic, fast, express, turbo) at 1.875 / 3.75 / 5.625 / 7.5 tiles per second; density 4 items per lane per tile, 8 per tile across both lanes; basic underground reach 4 tiles (the other tiers' reach is not on the cited page: [unverified]). Convention: a belt is a path of 1-tile pieces whose arrow decides direction; the editor auto-picks straight or corner piece from the neighbors.

**Minecraft redstone** [read: https://minecraft.wiki/w/Redstone_components]. 16 power sources, 3 transmission parts, 21 mechanisms (Activator rail, Bell, Big dripleaf, Copper bulb, Crafter, Dispenser, Door, Dragon head, Dropper, Fence gate, Hopper, Note block, Piglin head, Piston, Powered rail, Rail, Redstone lamp, TNT, Trapdoor, Command block, Structure block). Convention: moving parts have exactly one motion each (piston pushes one block), and a separate wiring layer drives them.

### 1.3 Skatepark editors (the "a billion ramps" reference)

Names: "Tony Hawk's Pro Skater", "Create-A-Park" and "THPS" are Activision trademarks. We build and label "skatepark pieces"; no trademark names in UI, docs or file names. No patent on park editors or balance meters was found [search: USPTO-adjacent results empty; balance meters are described as a genre convention at https://giantbomb.com/wiki/Concepts/Balance_Indicator], but this was a search, not a patent database query.

**2025 remake (3+4) Create a Park** [read: https://www.screenhype.co.uk/tony-hawks-pro-skater-34-create-a-park-guide/]. 15 piece categories: Quarter Pipes, Ramps, Funboxes, Pools, Floors, Rails, Decorations, Props, Landmarks, Dynamic Props, Smart Sweeps, Smart Lumps, Smart Rails, Special, Goals. Three parametric "smart" kinds: Smart Sweeps (quarter-pipe style, editable length, shape and twist), Smart Lumps (funbox style, editable height, width and elevation), Smart Rails (editable shape, height and direction) edited by dragging on-canvas markers (the guide lists "plus, circle, diamond, etc." with an on-screen key explaining each marker). 6 goal kinds (High Score, SKATE, COMBO, Secret Tape, Collect, Smash). Controls: rotate and raise/lower before placing, placing locks the piece, ride mode toggle spawns at the cursor with no time limit; touching pieces snap with a glowing outline.

**Original (2000) Park Editor** [search: https://strategywiki.org/wiki/Tony_Hawk%27s_Pro_Skater_2/Park_Editor, Giant Bomb; the StrategyWiki page was later read in full through the wiki API, see [03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md)]. Pieces move on a square grid; nothing stacks except Risers (platform pieces in several sizes and heights); a Gap Tool makes a named gap from two marker pieces; Starts category holds spawn points; a piece budget meter limits the park. Exact piece count not confirmed anywhere; do not cite "a billion".

**Skater XL DIY map editor** [search]: ramps, custom drawn lines, movable props (banks, benches, planters, rails, bike racks, stairs); reviews call it limited. No grid or count data.

### 1.4 Free CC0 part libraries (usable, no purchase, no attribution required)

Kenney kits, all CC0 [read: https://kenney.nl/assets/conveyor-kit (its own page, 140 files, "variations and animation", 3.0 is a complete remake), https://kenney.nl/assets/factory-kit (also shows 140 files, same tags and features; the two pages may serve the same kit under two names, not confirmed), https://kenney.nl/assets/car-kit (45 files; 2.0 added debris, 3.0 added kart racers)]; by search [unverified]: City Kit Industrial ~40 files, Modular Buildings 100 pieces. The earlier "Conveyor Kit 90 files" figure was wrong and is removed. These are good *reference shapes for what pieces a kit needs*; our rule is procedural generation, so they are a checklist, not an import.

## 2. Moving-part rigging: how the three big engines expose hinge, slider, spinner

| | Hinge | Slider | Spinner / motor | Servo to a target |
|---|---|---|---|---|
| Unity [read: docs.unity.com HingeJoint] | HingeJoint: Anchor, Axis, Connected Body, Use Limits (Min, Max, Bounciness, Contact Distance), Extended Limits (-360..360), Break Force, Break Torque | ConfigurableJoint with one linear axis Limited [search] | HingeJoint Use Motor: Target Velocity, Force, Free Spin | HingeJoint Use Spring: Spring, Damper, Target Position (degrees). Spring and Motor must not be used together. |
| Unreal [read: physics-constraint-reference] | Angular Limits: Swing1, Swing2, Twist each Free / Limited / Locked with limit angle; soft constraint Stiffness, Damping, Restitution; Angular Breakable + threshold | Linear Limits: X/Y/Z Motion Free / Limited / Locked with Limit distance; Linear Breakable | Angular Motor, Target Velocity + Strength, Max Force; Drive Mode SLERP or Twist and Swing | Angular Motor Target Orientation + Strength; Linear Motor Position Target + Strength |
| Roblox [read: HingeConstraint class, prismatic guide, ActuatorType enum] | HingeConstraint: LimitsEnabled, LowerAngle, UpperAngle, Restitution, Radius | PrismaticConstraint: LimitsEnabled, LowerLimit, UpperLimit, Restitution; CylindricalConstraint = slide + turn on one axis | ActuatorType Motor (0 None, 1 Motor, 2 Servo): AngularVelocity (rad/s), MotorMaxAcceleration, MotorMaxTorque; prismatic Velocity, MotorMaxForce | ActuatorType Servo: TargetAngle, AngularSpeed, ServoMaxTorque, AngularResponsiveness; prismatic TargetPosition, Speed, ServoMaxForce, LinearResponsiveness |

Shared conventions across all three:
- A joint is defined by one **anchor point** and one **axis** in the part's own space; the door example everywhere is "anchor where door meets wall, axis up".
- **Three motion states per axis**: Free, Limited (min, max), Locked. Unreal spells this out per axis; Unity and Roblox fold it into a Use Limits toggle.
- **Two drive kinds**: a *motor* that chases a speed (spinner, conveyor, fan, wheel) and a *servo* that chases a position or angle (door opener, drawer, piston, lever). Roblox names them Motor and Servo; Trailmakers names them Spinning and Rotating.
- **Softness**: Restitution (bounce at the stop), Stiffness and Damping (spring). Unity adds Contact Distance to kill jitter near a stop.
- **Breakable**: a force and a torque threshold on the joint itself (Unity Break Force / Break Torque, Unreal Linear/Angular Breakable). This maps straight onto our existing "Breaks" feature.
- **Units**: Unity's spring Target Position and limits are in degrees [read]; Roblox and Unreal pages read here do not state units (Roblox radians per second and studs, Unreal centimeters: [unverified], from general knowledge). We use meters, degrees and degrees per second in the UI (plain words).

Web physics for reference [search: sbcode.net Rapier tutorial, docs.rs rapier]: Rapier (Apache-2.0, fine to own alongside) has RevoluteJoint and PrismaticJoint with `limits([min,max])`, `configureMotorVelocity(target, factor)`, `configureMotorPosition(target, stiffness, damping)`, and a MotorModel of AccelerationBased (default, for velocity) or ForceBased (for position). Same two drive kinds again.

## 3. Parametric part generators (what the numbers are)

### 3.1 Gears
- **Gearbox add-on, Helical Gear node** [read: https://gearbox-docs.readthedocs.io/nodes/helical-gear.html]: Module, Teeth, Pressure Angle (default 20 degrees), Flank Resolution, Depth (thickness), Hole Radius (may be zero; "bounded by the dedendum" is [unverified]), Half pitch rotation (half-tooth turn so two gears mesh), Angle (helix, measured from 90 degrees on Z), Left twist, Z Faces. No other numeric defaults are on the page. License not stated on the page; Blender add-ons are GPL in practice, so technique only, no code.
- **Oh My Gear 2** (paid, reference only) [search: superhivemarket.com]: Module, tooth count, pressure angle, tooth height, backlash, root fillet; pitch radius = module x teeth / 2; meshing gears must share module and pressure angle; impossible setups return empty geometry instead of overlapping teeth.
- **Standard gear maths** (public domain engineering): pitch diameter = module x teeth; addendum = 1 module; dedendum = 1.25 module; outside diameter = module x (teeth + 2); tooth flank is an involute of the base circle, base radius = pitch radius x cos(pressure angle). Two meshing gears sit at center distance (m x (N1 + N2)) / 2 and one is turned half a tooth. These formulas are what the generators above encode and are free to re-implement.
- JavaScript involute sources with permissive licenses [search]: Rainer Hessmer's Involute Spur Gear Builder (https://github.com/rainerhessmer/drh-horology; the repo front page shows NO license file, so treat as all-rights-reserved and [unverified] until a license is found; 2D profile with internal gears, racks, profile shift per search), figgear (MIT per search, [unverified]). FCGear is LGPL: do not read it. Safest route: re-implement from the public formulas above without reading any of these. Our route: generate the 2D tooth profile in sg-prop-shapes and extrude with the existing prism/sweep code.

### 3.2 Pipes
- **Common Blender geometry-node recipe** [search: https://blend.beehiiv.com/p/how-to-make-pipes, blendernation bazaar listing]: path (edges or curve) -> Fillet Curve (bend radius) -> Curve to Mesh with a circle profile (radius, sides) -> instance fittings at corners (elbow), at degree-3 vertices (T), at ends (flange or cap). Exposed inputs in the paid kits [search: Pipe Systems Generator, Pipes]: pipe radius, bend radius, join size, bolt size and bolt count per flange, connector type (none / nut flange / PVC flange / hex), UV seam.
- **Houdini pipe HDAs** [search: sidefx.com Procedural Generated Pipes parts 3-4, Oscar Gaya HDAs]: same recipe plus valves and connectors at chosen points, flange-or-corner swap, radius, "dividers", screws, UV seams; flanges instanced as separate actors for efficiency.
- Our mapping: this is the existing `Swept curve` shape plus a per-corner **Fitting** pick (None, Elbow, Flange, T) and a flange recipe (disc + bolt ring = Copies around a circle).

### 3.3 Bolts, nuts, chains
- **Bolt Factory** [read: https://extensions.blender.org/add-ons/boltfactory/; search: wiki.blender.jp]: GPL v3 or later (technique only). Verified on the page: Type Bolt or Nut; "numerous options" for thread, bit type and head design; numeric dimension inputs; a limited set of metric presets in millimeters (the page warns to verify their pitch); since 0.5.0 bolts are real-world size regardless of scene unit scale; default is an M3 bolt 8 mm tall. The detailed lists (bit None/Allen/Torx/Philips; head Hex/Cap/Dome/Pan/Countersunk; shank, thread pitch, major/minor diameter, crest/root percent, divisions; nut Hex/Lock; presets M3-M12) are [unverified]: neither cited page lists them (the wiki.blender.jp page only gives version 3.9, author, GPL). Standard metric thread numbers (public ISO 261/262 data: M3 pitch 0.5, M4 0.7, M5 0.8, M6 1.0, M8 1.25, M10 1.5, M12 1.75; hex head across flats 5.5/7/8/10/13/16/18 mm) can be our presets.
- Chains and tracks: every sandbox builds them as a hinge chain of identical links (Besiege tank treads [search]); a generator needs link length, pitch, link count, path curve. This is our `Copies` + `Along curve` with a hinge between neighbors.

### 3.4 Game-editor primitive sets (for reference on what a "shape" list looks like)
Unity ProBuilder [search: docs.unity3d.com ProBuilder Shapes]: 12 shapes: Arch (inner radius, depth, radial cuts), Cone (radius, height, subdivisions), Cube, Cylinder, Door (width, height, ledge height, leg width), Pipe (radius, height, thickness), Plane, Prism, Sphere, Sprite, Stairs (size, step count, build sides; Curved Stairs in 4.x), Torus. Our 20 shapes already cover or exceed this; Door, Stairs and Arch are the missing building ones (research topic for buildings, not this report).

## 4. UI conventions, defaults, grid and snap numbers seen

| Platform | Position grid | Rotation step | Where set | Notes |
|---|---|---|---|---|
| Roblox Studio [search: create.roblox.com Model tab, developer.roblox.com snap-to-grid] | 1 stud default (0.28 m) | adjustable, Shift on rotate handle = 45 degrees | Model tab checkboxes + fields | Move Ctrl+2, Scale Ctrl+3, Rotate Ctrl+4; Ctrl while scaling = from center |
| Unreal [search: actor-snapping-in-unreal-engine] | separate Drag, Rotation and Scale grids, 1 unit = 1 cm | dropdown, configurable | Viewport toolbar, Editor Preferences > Viewports > Snap | Scale grid additive by default; modular kits want 10/50/100 cm steps |
| Satisfactory [read] | 8 m foundation, 1/2/4 m heights, Ctrl = world grid | 90 degrees for foundations; belts free | hologram while placing | first click input, second output |
| Trailmakers / Besiege / Scrap Mechanic [search] | 1 block | 90 degrees (Q/E keys) | on-canvas, part attaches to the face under the cursor | parameters panel per part (speed, key, flip) |
| Skatepark remake [read] | free, pieces snap when touching (glow) | free | on-canvas drag of markers for smart pieces | raise/lower key, lock to place |
| Garry's Mod [read] | none | none | click part A then part B with the tool | per-tool settings in a side menu |

Common UI patterns to adopt (these answer the owner's "no tools to edit in the canvas" complaint):
1. **Tools, not forms.** Every sandbox puts the joint on the canvas: click first part, click second part, the joint appears at the second click with the axis drawn. The inspector then shows only that joint's numbers.
2. **Gizmo handles on the part**: move arrows, scale cubes, rotate rings (Roblox, Unity, Unreal all the same). Shift or Ctrl modifies (45 degree steps, scale from center). Our creator currently has drag-to-snap only; no handles.
3. **Smart pieces** edited by dragging marker points on the canvas (skatepark remake Smart Sweeps/Lumps/Rails). Maps to our profile-point shapes (Lathe profile, Swept curve, Panel footprint): draw the points on the model, not only in the inspector list.
4. **Ports**: machine parts expose typed snap points (input/output, axle, mount) that only accept matching kinds and show color when hovered (Satisfactory green/orange). Our snap points are already named; adding a *kind* makes a conveyor end refuse to snap to a table leg.
5. **Put back where it was**: every editor has a "reset position" or a keyboard-nudge. The owner's complaint ("snap won't let you put it back") means snap must never pull a part off its *previous own* position: when the dragged part's own old position is within snap distance, it wins. Also offer Undo as the loud answer and a Nudge (arrow keys by one grid step).
6. **Blank start**: sandboxes open with an empty build plate (Besiege, Trailmakers, Scrap Mechanic creative, Garry's Mod). Starters live under Open, not as the default scene.

## 5. Legal notes

- Blender and its add-ons (Bolt Factory, Gearbox) are GPL: learn the parameters, never read or port code. Gear and thread maths are public engineering formulas.
- Rapier is Apache-2.0 (compatible if ever used as a reference); FCGear is LGPL (avoid).
- Kenney kits are CC0, free to use as shape checklists or even assets; our rule prefers procedural.
- Trademarks seen: Tony Hawk's Pro Skater, Create-A-Park, Satisfactory, Factorio, Minecraft, Roblox, Besiege, Trailmakers, Scrap Mechanic, Space Engineers, Garry's Mod. Reference only, never in product UI. Build "skatepark pieces", "factory pieces", "machine parts".
- No patents found blocking park editors, joint tools or balance meters (search only; not a USPTO query).

## 6. Rational plan for our Prop Creator (machinery, vehicles, mechanisms)

Each item is a Studio control with a default; procedural; drag-or-type numbers with no max.

**A. Canvas tools first (fixes the complaints before adding parts)**
1. Gizmo handles: Move, Turn, Size on the selected part (G, R, S keys; Shift = 45 degree / center modifiers). Default tool Move.
2. Nudge: arrow keys move one grid step, Page Up/Down vertical.
3. Snap rule: a part's own last position always wins within Snap distance; a dragged part shows a ghost at the snap target and the real part only moves on release.
4. Blank start; starters only under Open recipe.
5. Profile points drawn and draggable on the canvas for Lathe profile, Swept curve, Panel, Spiral.

**B. Joint tool (one tool, three kinds)**
Joint tool: click part A, click part B, the joint appears at the second click. Inspector shows: Kind (Hinge, Slider, Spinner, Ball) default Hinge; Axis (X, Y, Z or Pick by clicking a face); Limits on/off, Min, Max (degrees or meters); Bounce (restitution, default 0); Drive (None, Speed, To target) default None; Speed (degrees or meters per second), Target, Strength; Breaks at force, Breaks at torque (reuse Breaks). Spinner = Hinge with no limits and Drive Speed. Export as plain joint records in the `.prop.json`; the game side maps to the engine's existing physics joints.

**C. Machine part shapes (add to sg-prop-shapes)**
- Gear: Module (default 0.005 m), Teeth (default 24), Pressure angle (20), Thickness, Hole radius, Hub, Helix angle (0). Mesh helper: "Mesh with" picks another gear and places this one at the right center distance, half-tooth turned. Rack variant (Teeth along a length).
- Pipe: Swept curve plus Fitting at corners (None, Elbow, Flange, T) and Fitting at ends; Bend radius; Flange bolts (count default 8).
- Bolt and Nut: Size preset (M3-M12 from ISO table), Head (Hex, Cap, Dome, Pan, Countersunk), Bit (None, Hex socket, Cross, Star), Length; Nut (Hex, Lock).
- Wheel: Radius, Width, Tire kind (Smooth, Treaded, Spoked, Rim only), Spokes, Hub radius, Bolt count.
- Piston: Bore radius, Rod radius, Stroke, Extended fraction (preview), plus a Slider joint made automatically.
- Lever and Crank: Arm length, Pivot offset, Handle; plus a Hinge joint at the pivot.
- Conveyor: Length, Width, Roller radius, Roller gap, Belt sag, Legs; End kind (Open, Guard); snap point kinds In and Out; Drive Speed animates the belt texture offset (coat scroll).
- Chain and Track: Link length, Link count or Along curve, Pitch; Hinges between links optional (default off: a stiff visual chain is cheaper).
- Spring, Pulley, Pulley with rope (two anchor snap points), Shaft (cylinder with keyway), Bracket (L and U), Plate with holes (hole grid), Grate (bars count), Vent fan (blades, spinner joint).

**D. Vehicle parts**
Chassis (box with wheel wells: Wheelbase, Track, Well radius), Axle (shaft with two wheel snap points), Wheel (above), Seat, Steering wheel, Bumper, Fender (quarter sweep), Cab (panel footprint), Trailer hitch (ball snap kind). Snap kinds: Axle end accepts Wheel only.

**E. Skatepark pieces (own words, no trademark names)**
Quarter pipe (Length, Radius, Height, Lip), Half pipe (two quarter pipes + Flat), Bank (angle), Funbox (Width, Length, Height, Side slopes), Pyramid, Spine, Rail (Length, Height, Bend points, Kink), Ledge, Stair set (Steps, Rise, Run, with Handrail toggle), Bowl (Depth, Radius, Coping), Grind box, Manual pad, Roll-in, Kicker, Launch ramp. Smart editing: drag the ends and lip points on canvas (section 4, item 3). Pieces snap on touching edges with a highlight; a Riser (Height) stacks under any piece. Gap tool: two marker pieces make a named gap (collectable/event hook for games).

**F. Presets and counts**
Target first drop: 9 machine shapes, 7 vehicle parts, 14 skatepark pieces, 1 joint tool with 4 kinds, plus ~40 recipes (gearbox, hand crank, conveyor line, cart, trailer, mini ramp, street spot) saved to the Shared library. That is comparable to Trailmakers' 17 mechanical blocks and well short of Satisfactory's 106 buildings, which is the right scale for a first step; buildings (walls, doors, stairs, roofs) are research topic for the architecture report.

## Sources

Read: https://wiki.facepunch.com/gmod/Using_Tools ; https://trailmakers.wiki.gg/wiki/Mechanical_Blocks ; https://spaceengineers2.wiki.gg/wiki/Mechanical_blocks ; https://satisfactory.wiki.gg/wiki/Buildings ; https://satisfactory.wiki.gg/wiki/Conveyor_Belt ; https://wiki.factorio.com/Underground_belt ; https://minecraft.wiki/w/Redstone_components ; https://www.screenhype.co.uk/tony-hawks-pro-skater-34-create-a-park-guide/ ; https://kenney.nl/assets/conveyor-kit ; https://kenney.nl/assets/car-kit ; https://docs.unity.com/en-us/engine/current/manual/physics-section/physics-overview/joints-section/class-hinge-joint ; https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-constraint-reference-in-unreal-engine ; https://create.roblox.com/docs/reference/engine/classes/HingeConstraint ; https://create.roblox.com/docs/physics/constraints/prismatic ; https://create.roblox.com/docs/reference/engine/enums/ActuatorType ; https://gearbox-docs.readthedocs.io/nodes/helical-gear.html ; https://extensions.blender.org/add-ons/boltfactory/

Read in the check pass (added): https://wiki.factorio.com/Transport_belts/Physics ; https://spaceengineers2.wiki.gg/wiki/Rotor ; https://kenney.nl/assets/factory-kit ; https://github.com/rainerhessmer/drh-horology (no license shown) ; https://wiki.blender.jp/Extensions:2.6/Py/Scripts/Add_Mesh/BoltFactory (no parameter lists)

Search only: https://besiege.fandom.com/wiki/Basic ; https://www.gameskinny.com/tips/besiege-super-beginners-guide-to-blocks-and-parameters/ ; https://games.gg/scrap-mechanic/guides/scrap-mechanic-how-to-make-a-flying-machine/ ; https://gameplay.tips/guides/7644-scrap-mechanic.html ; https://satisfactory.wiki.gg/wiki/Foundations ; https://strategywiki.org/wiki/Tony_Hawk%27s_Pro_Skater_2/Park_Editor ; https://www.giantbomb.com/games/3030-990/ ; https://support.activision.com/tony-hawks-pro-skater-1-2/articles/tony-hawks-pro-skater-1-2-create-a-park ; https://giantbomb.com/wiki/Concepts/Balance_Indicator ; https://superhivemarket.com/products/ohmygear/docs ; https://blend.beehiiv.com/p/how-to-make-pipes ; https://blendermarket.com/products/pipe-systems/docs ; https://sidefx.com/tutorials/procedural-generated-pipes-part-4/ ; https://wiki.blender.jp/Extensions:2.6/Py/Scripts/Add_Mesh/BoltFactory ; https://github.com/rainerhessmer/drh-horology/blob/BrowserBased/csg/InvoluteSpurGearBuilder.html ; https://sbcode.net/threejs/physics-rapier-impulsejoint-motors/ ; https://docs.rs/crate/rapier2d/latest ; https://docs.unity3d.com/Packages/com.unity.probuilder@5.2/manual/shape-tool.html ; https://create.roblox.com/docs/studio/model-tab ; https://developer.roblox.com/resources/cc-summer-2019/snap-to-grid ; https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-snapping-in-unreal-engine ; https://steamcommunity.com/app/585420/discussions/0/3810655055437298311
