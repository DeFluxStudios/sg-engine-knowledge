# Animation, AI and world simulation

What Unreal, Godot and current research offer for moving characters, thinking NPCs and a living world, set against what SmokinGames has today, with a ranked list of upgrades.

Status words used below: **stable** (shipped and documented), **experimental** (shipped but flagged as subject to change), **research** (papers and demos, not in an engine).

Outside links were first written from memory. On 8 Oct 2026 every link was opened and each claim checked against it; corrections are listed in `roadmap/review-notes.md`. GitHub pages were read through their README files, because github.com itself was blocked. Two Epic posts on unrealengine.com could only be checked from search copies, and say so where cited.

## 1. Where SmokinGames stands

| Area | What exists | Evidence |
|---|---|---|
| Character skeletons | Character modules keep the imported skeleton and its inverse bind matrices as they are (an inverse bind matrix is the stored "rest pose" that ties mesh vertices to bones). There is no IK or ragdoll code in the module. | `public/lib/sg-character.js:15-23` |
| Crowds | A vertex animation texture (VAT) crowd renderer: the animation is baked into a texture so thousands of copies can play on the GPU, each at its own phase | `public/lib/sg-vat-manager.js:2`, `:23` |
| Physics | cannon-es (pure JavaScript), one world | `public/lib/sg-physics-manager.js:18`, `:60` |
| Pathfinding | A per-zone navigation grid. A* search with a binary heap, diagonal steps cannot cut corners, 0.6 m clearance, budget of 20000 nodes per search. Obstacles are only blocker boxes and the zone boundary. | `packages/game-server/navgrid.js:26`, `:106`, `:120-137`; `packages/game-server/game-server.js:215-231`, `:235-245` |
| NPC movement | Fixed path modes: roam, hazard, flee, follow and waypoints. Flee uses one steering sign to slide around blockers. | `packages/game-server/game-server.js:279-288`, `:1319-1325` |
| Combat decisions | Aggro radius, leash radius, `goesAfter: 'nearest'`, forgetting, and an attention list with weights per event. The distance weight is 0, so it is unused. | `packages/game-server/combat.js:21-23` |
| Day and night | A server world clock that matches the sky manager's calendar. Sun and moon positions are worked out on each client. | `packages/game-server/worldclock.js:1-10` |
| Unity parity record | Pathfinding is marked "Not a navmesh: only blocker boxes and the boundary are obstacles" | `smokingames/docs/design/2026-09-29-unity-parity.md:157` |

In short, movement and combat are honest and run on the server. Animation is clip playback only. NPCs have no decision layer beyond their path mode and combat aggro.

## 2. The technologies

### 2.1 Motion matching
**What it is:** the engine stores a big library of motion-capture clips. Every few frames it searches for the clip frame that best matches where the character is going next (the trajectory) and its current pose, then blends to that frame. You get smooth, responsive movement without hand-building a state machine.
- Unreal: motion matching is built on the Pose Search plugin ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-matching-in-unreal-engine)) and became **production-ready in UE 5.4**, after shipping on every Fortnite character ([UE 5.4 launch post](https://www.unrealengine.com/en-US/blog/unreal-engine-5-4-is-now-available), search copy only). Epic released the free "Game Animation Sample" with about 500 animations ([CG Channel on the sample, June 2024](https://www.cgchannel.com/2024/06/get-500-free-game-ready-animations-for-use-in-unreal-engine), [sample docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-animation-sample-project-in-unreal-engine)). The August 2026 update for UE 5.8 adds a powered ragdoll character with motion-matched get-up animations, Physics Control, and motion matching across several characters at once ([Epic tech blog](https://www.unrealengine.com/tech-blog/download-the-latest-game-animation-sample-project-now-updated-for-ue-5-8), search copy only).
- Godot: no built-in version. Community addons exist.
- Research: *Learned Motion Matching* (Holden et al., 2020) replaces the database with small neural networks to save memory ([write-up](https://theorangeduck.com/page/learned-motion-matching)).

**For SmokinGames:** it needs a clip library with consistent skeletons (the Forge's single 21-joint biped helps here), an offline step that builds a feature table (foot positions, hip velocity, future trajectory) into a small binary side-car file, and a runtime search of about 1-5k frames in a Web Worker. This is a browser-only feature; the server only needs the trajectory, which it already decides. Effort is high, and so is the payoff for player characters.

### 2.2 IK: full-body and foot placement
**What it is:** inverse kinematics (IK) works out the joint angles from a target. "Put the foot on this rock" becomes the knee and hip rotations needed to get it there. Foot placement IK stops feet floating on slopes. Full-body IK moves the hips and spine as well, so reaching and leaning look natural.
- Unreal: Control Rig Full Body IK, plus IK Rig and IK Retargeter for moving animations between skeletons (stable) ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/control-rig-full-body-ik-in-unreal-engine)).
- Godot: 4.3 added `SkeletonModifier3D`, a node that changes bones after the animation plays ([4.3 release](https://godotengine.org/releases/4.3/#animation-skeletonmodifier3d-node)). 4.6 added a full IK framework on top of it: `IKModifier3D` with `TwoBoneIK3D` and `SplineIK3D` (exact, one-step solvers), `FABRIK3D`, `CCDIK3D` and `JacobianIK3D` (iterative), plus twist and speed limits on joints. The release names foot planting on uneven ground as a use ([4.6 release](https://godotengine.org/releases/4.6/#feature_new_ik)). `LookAtModifier3D` is also in the current docs ([class docs](https://docs.godotengine.org/en/stable/classes/class_skeletonmodifier3d.html)). Godot now matches the two-bone foot IK planned below.
- three.js ships `CCDIKSolver`, a simple solver that rotates joints one at a time toward the target ([docs](https://threejs.org/docs/#examples/en/animations/CCDIKSolver)).

**For SmokinGames:** two-bone foot IK (thigh, shin, foot) is a closed-form solve, meaning one formula with no iteration. Raycast or sample `terrain.heightAt` under each foot, drop the hips by the larger offset, then add look-at for the head. Run it after the mixer, without touching the bind matrices (`sg-character.js:15-23` warns about exactly that). Effort is low to medium. It is the cheapest visible quality win on this list.

### 2.3 Procedural animation for creatures
**What it is:** limbs move by rules instead of clips. Each foot steps when it drifts too far from its rest spot, legs solve by IK, and the body follows the average of the feet. This is how spiders, centipedes and burrowing worms are often made.
- Unreal: Control Rig can run procedural rigs at runtime (stable).
- The technique is widely shown in indie talks and repos. The core idea is "step when stretched, IK the leg, bob the body."

**For SmokinGames:** this fits the creature findings in memory (the pipeline is one biped and the auto-rigger accepts animals). A small module could do a leg chain with CCD or FABRIK IK (FABRIK is an IK method that alternately pulls the chain toward the target and back to the root), step timing and a body spring. The Studio would expose leg count, stride and gait as fields with defaults. Effort is medium. It unlocks animals without motion capture.

### 2.4 Ragdoll and physical animation
**What it is:** a ragdoll swaps the animated skeleton for physics bodies joined by constraints, so a character falls naturally. Physical animation goes further: motors drive the physics bodies toward the animated pose, so hits make a character stagger instead of going fully limp.
- Unreal: Physics Asset plus the Physical Animation component. Despite its age, the component is still marked `Experimental` in its class header ([API page](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UPhysicalAnimationComponent)). Its newer replacement, Physics Control, drives the bodies with motors and saves profiles. It is also **experimental**, and it ships in the UE 5.8 Game Animation Sample as a powered ragdoll ([Epic tech blog](https://www.unrealengine.com/tech-blog/download-the-latest-game-animation-sample-project-now-updated-for-ue-5-8), search copy only).
- Godot: `PhysicalBone3D` and `PhysicalBoneSimulator3D` (stable in 4.x) ([docs](https://docs.godotengine.org/en/stable/classes/class_physicalbonesimulator3d.html)).

**For SmokinGames:** cannon-es has capsule-like shapes and cone-twist constraints, so a death ragdoll of about 11 bodies is possible today. Its solver is soft and slow, though. Ragdolls are cosmetic, so they stay on the client and the server only sends "died, impulse direction". Effort is medium. They look much better on Jolt (see 2.9).

### 2.5 Crowd simulation
**What it is:** many agents moving without colliding. RVO/ORCA (reciprocal velocity obstacles) has each agent choose a velocity that avoids the others, assuming they will also swerve ([RVO2](https://github.com/snape/RVO2)). Flow fields compute one direction map toward a goal that every agent shares. Unreal's **Mass** is a data-oriented entity system with crowd and traffic layers on top, including force-based Mass Avoidance. Epic's Mass Entity docs page is tagged **experimental** in UE 5.8 (UE 5.9 came out on 10 Dec 2026; not re-checked against 5.9 [checked 13 Dec 2026: https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274; https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license/]) ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/mass-entity-in-unreal-engine)). Godot's NavigationServer has built-in RVO avoidance: turn on `avoidance_enabled` on a NavigationAgent and read the safe velocity it returns ([docs](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationagents.html)).

**For SmokinGames:** rendering is already solved by VAT (`sg-vat-manager.js:2`). What is missing is the movement. NPCs on the server route one by one with A*, and there is no step that pushes agents apart. Adding ORCA-lite separation in the server tick, plus a flow field per zone for "many NPCs to one goal" (waves), would match Mass for this engine's scale. Effort is medium. It stays deterministic on the server.

### 2.6 Decision making: behavior trees, state trees, utility AI, GOAP
| Method | One-line meaning | Strength | Weakness | Engine status |
|---|---|---|---|---|
| Behavior tree | A tree of tasks, checked top to bottom, where each returns success, failure or running | Easy to read, reusable branches | Gets big and re-checks a lot | Unreal Behavior Tree (stable) |
| State tree | A hierarchical state machine whose states carry tasks, plus transitions with conditions | Fast, readable, one asset for "modes" | Less good at scoring options | Unreal StateTree, used by Mass and Smart Objects. Its docs page carries no experimental tag; no explicit production-ready statement was found ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/state-tree-in-unreal-engine)) |
| Utility AI | Each option gets a score from curves (hunger, distance, danger) and the highest wins | Lifelike, tunable with sliders | Hard to debug without graphs | No built-in in Unreal or Godot; common in shipped games ([Dill and Mark, GDC 2010](https://www.gdcvault.com/play/1012410/Improving-AI-Decision-Modeling-Through)) |
| GOAP | Goal-oriented action planning: actions list what they need and what they cause, and a planner searches for a chain that reaches the goal | Emergent plans (F.E.A.R.) | Costly to run, hard for designers to steer | Research and middleware ([Orkin](https://www.gamedevs.org/uploads/three-states-plan-ai-of-fear.pdf)) |

Godot ships none of these. Its official answer is the scene tree and scripts, with addons such as LimboAI filling the gap ([LimboAI](https://github.com/limbonaut/limboai)).

**For SmokinGames:** recommend a **state tree on the server** with **utility scoring as one kind of transition**. That covers both options, with the state tree as the default (see the memory rule "undecided means both"). The existing path modes and the combat aggro/leash become the first built-in states (`game-server.js:279-288`, `combat.js:21-23`). The Studio shows states as cards with condition dropdowns, labels only. Use the same data file in the browser for single-player, as the shared stat rules already do. Effort is medium to high. It is the foundation for the storyline, goals and dialogue replan.

### 2.7 Smart objects
**What it is:** the world object advertises what can be done with it ("sit here", "drink", "repair"), with slots and reservations. NPCs search for nearby objects instead of carrying every behavior themselves. Unreal Smart Objects use a reservation system and pair with StateTree; like StateTree, the docs page has no experimental tag ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/smart-objects-in-unreal-engine)). The Sims is the classic example.

**For SmokinGames:** add an `offers` block to placed models in the Studio (action name, slot positions, animation, duration, effect on stats). The server keeps the reservations. The state tree gets a "use nearest offer of type X" task. Effort is medium. It is the biggest life-per-hour-of-work gain once 2.6 exists.

### 2.8 Navigation meshes and dynamic obstacles
**What it is:** a navmesh is a set of walkable polygons built from the level geometry. It handles slopes, steps, bridges and agent radius properly. Recast builds it and Detour queries it; both are the industry standard, and both Unreal and Godot are built on them ([repo](https://github.com/recastnavigation/recastnavigation)). Dynamic obstacles cut holes at runtime (tile caches). Off-mesh links are hand-placed jumps and ladders.
- Browser and Node: **recast-navigation-js** is a WASM build with three.js helpers, crowd, tile cache and obstacles, and it runs in Node ([repo](https://github.com/isaac-mason/recast-navigation-js)). WASM (WebAssembly) is compiled code that runs at near-native speed in browsers and Node.

**For SmokinGames:** the grid's own limit is written down (`unity-parity.md:157`; `navgrid.js:26`): no terrain slope, no multiple floors, no placed-mesh obstacles. Build the navmesh at Publish from terrain plus collidable placed models, save it as a `.bin` side-car, and load it in the game server per zone. Keep NavGrid as the fallback option. Detour's crowd module also covers part of 2.5. Version pinning matters: the WASM file must be copied into each engine release folder (`packages/game-server/releases/v103/` shows the pattern). Effort is medium.

### 2.9 Jolt and Rapier physics in WASM
| | cannon-es (today) | Rapier | Jolt |
|---|---|---|---|
| Language | JavaScript | Rust to WASM ([JavaScript bindings](https://github.com/dimforge/rapier/tree/master/bindings/typescript), now in the main Rapier repo; the old rapier.js repo says it was merged) | C++ to WASM ([JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js)) |
| Determinism | No guarantee | The JavaScript build is cross-platform deterministic by default: same Rapier version, same setup, same order of adding bodies gives the same result on any browser or machine. Inputs must be deterministic too; `Math.sin` and `Math.cos` are not ([docs](https://rapier.rs/docs/user_guides/javascript/determinism)) | Deterministic, so a remote copy can be kept in step by sending only inputs, within limits the docs list ([Jolt repo](https://github.com/jrouwe/JoltPhysics)) |
| Characters | Hand-made | Kinematic character controller | CharacterVirtual (stairs, slopes) |
| Ragdolls | Basic constraints | Joints, multibody | Animated ragdolls, with mapping between a detailed and a simple skeleton (used by Horizon Forbidden West and Death Stranding 2) |
| Used by | | Bevy ecosystem | Godot added Jolt as an option in 4.4 ([Godot docs](https://docs.godotengine.org/en/stable/tutorials/physics/using_jolt_physics.html)) and made it the default for new 3D projects in 4.6 ([4.6 release](https://godotengine.org/releases/4.6/)). As of 13 Dec 2026 the current release is 4.8, out about 11 Dec 2026, after 4.7 (maintenance release 4.7.2) [checked 13 Dec 2026: https://www.gamingonlinux.com/2026/12/godot-4-8-is-out-with-built-in-3d-trails-and-texture-streaming-to-save-vram/, https://godotengine.org/article/maintenance-release-godot-4-7-2/]; the 4.6 facts still hold |

**For SmokinGames:** swapping behind `sg-physics-manager.js` is a big job, because everything touches it. Do it as a Studio option (Physics: Classic or Rapier, with Jolt as the alternative), with Classic as the default until the gates match. This page first recommended Jolt because of ragdolls, characters and Godot's move to it; that is now refined (13 Dec 2026): Rapier first, Jolt as the option to beat, with the in-house benchmark in section 2.2 as the tie-breaker, see [physics-and-navmesh.md](physics-and-navmesh.md) section 2.6. Update 9 Oct: `technology/physics-and-navmesh.md` found that Jolt only gives the same result across machines when built with `CROSS_PLATFORM_DETERMINISTIC`, which the published JoltPhysics.js build does not turn on, and now recommends Rapier first for a shared browser and server. Rapier's determinism is stronger for this engine: it holds across browsers and machines by default, which matters if the server and browsers ever run the same physics. Effort is high.

### 2.10 Day/night ecology
**What it is:** the world clock drives behavior, not just lighting. Animals sleep at night, shops close, predators come out, flowers open. In Unreal this is usually game code with StateTree conditions, and there is no built-in feature. Simulation-heavy games (Red Dead Redemption 2, Rain World) use schedules and population pools.

**For SmokinGames:** the server already owns the clock (`worldclock.js:1-10`). Add `schedule` rows to NPCs and spawners in the Studio (time window, then state or offer), and a "time of day" condition in the state tree. Spawn tables can be weighted by hour and weather (there is a `packages/game-server/weather.js`). Effort is low once 2.6 exists.

## 3. Ranked upgrades

Ranked by value to players and game makers divided by effort, respecting server authority and release pinning.

| Rank | Upgrade | Why | Effort | Depends on |
|---|---|---|---|---|
| 1 | Foot IK and head look-at (client) | Visible on every character right away; no server change | Low-medium | none |
| 2 | Server state tree with utility transitions, editable in the Studio | Brains for NPCs; base for the story, goals and dialogue replan | Medium-high | none |
| 3 | Recast navmesh at Publish, NavGrid kept as fallback | Slopes, floors, real obstacles; Detour crowd included | Medium | release-folder WASM pinning |
| 4 | Smart objects (`offers` with reservations) | Living towns at low authoring cost | Medium | 2 |
| 5 | Schedules and day/night ecology | Uses the existing world clock | Low | 2, 4 |
| 6 | Crowd separation (ORCA-lite) and wave flow fields | Waves and herds stop overlapping | Medium | 3 helps |
| 7 | Procedural legged creatures | Animals and monsters without motion capture | Medium | 1 (IK code) |
| 8 | Ragdoll on death, then physical hit reactions | Better combat feel | Medium | better on 10 |
| 9 | Motion matching for player characters | AAA-level movement | High | clip library, 1 |
| 10 | Rapier physics as a Studio option (Jolt as the alternative) | Determinism across browsers and server (Rapier); ragdolls and character controller (Jolt) | High | gates for parity; see [physics-and-navmesh.md](physics-and-navmesh.md) 2.6 |
| 11 | GOAP planner as an optional state-tree task | Emergent plans for special NPCs | Medium | 2 |

Every item ships as a Studio choice with a default, and every new runtime file must go into the engine release snapshot before published games can pin to it.

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- Note 13 Dec 2026: [physics-and-navmesh.md](physics-and-navmesh.md) sections 1 and 5 read the same commit and give different lines: path modes at `game-server.js:273-284`, and the 0.6 m clearance at `game-server.js:229-231`, not `navgrid.js:106`. Which set is right has not been re-checked; treat the physics page as the main record for pathfinding.
- Path modes moved from `game-server.js:271-277` to `:279-288` (`npcPath`); flee steering from `:1182-1188` to `:1319-1325`; the nav grid build and roam target are at `:215-231` and `:235-245`.
- Combat defaults and attention weights are `combat.js:21-23` (was `:20-22`, one line early).
- Checked and unchanged: `sg-character.js:15-23`, `sg-vat-manager.js:2`, `:20-23`, `sg-physics-manager.js:18`, `:60`, `navgrid.js:26`, `:106`, `:120-137`, `worldclock.js:1-10`, unity-parity `:157`.
- Since v106 the story rules offer a `time` condition (hours between two values, `sg-story-rules.js:48`), which section 2.8's schedules can reuse.
