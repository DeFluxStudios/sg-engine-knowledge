# 3. Gaits, feet, solvers and browser cost

## A gait is a table of numbers

Each leg has an offset (0 to 1: where in the stride it starts) and a foot-down share (the "duty factor": how much of the stride the foot is on the ground). Figures are classic biomechanics (Hildebrand) [recall]; robot gait planners use the same kind of table: https://b1env.readthedocs.io/en/latest/quadruped/gait_planner.html [read 2 Nov]. That page gives the walk only (foot-down share 0.75, in diagonal order: back left, front right, back right, front left); it has no trot, pace or gallop numbers, so the other rows stay [recall]. Our walk row is the lateral order (back left, front left, back right, front right), the usual one for animals [recall]; the Gait card should offer both.

| Gait | Left back | Left front | Right back | Right front | Foot-down share |
|---|---|---|---|---|---|
| Walk | 0 | 0.25 | 0.5 | 0.75 | 0.6 to 0.75 |
| Trot (diagonal pairs) | 0 | 0.5 | 0.5 | 0 | about 0.5 |
| Pace (same-side pairs) | 0 | 0 | 0.5 | 0.5 | about 0.5 |
| Rotary gallop | 0 | 0.40 | 0.10 | 0.30 | under 0.4, time in the air |

(The gallop row is from our own docs/games/pastry-cats/cat-motion-plan.md, see 04.)

- **Drive the stride by distance, not time**: stride position += distance moved / stride length. Feet then never slide when speed changes. Example (phase += distance this frame / stride length; their foot slip fell from 147 to 47 mm per meter): https://github.com/danieltalbert/gradientfall/pull/5 [read 2 Nov; repo is MIT; idea only, no code taken]
- **Choose the gait by speed against leg length** with the Froude number, speed squared / (g x hip height). Animals switch walk to trot near 0.5 and trot to gallop near 2 to 2.5 (Alexander) [recall, verify]. One rule then works for a mouse and a horse.
- **Change gait smoothly**: keep the stride clock running and slide the offsets to the new table over a few steps (the same idea as foot-phase matching in David Bollo's Gears of War 4 talk, which computes a "phase quotient" from the left foot against the right along the velocity, for two legs). https://history.siggraph.org/wp-content/uploads/2022/09/2017-Talks-Bollo_High-Performance-Animation-in-Gears-of-War-4.pdf [read 2 Nov]
- Real dog gait numbers: Coros, Karpathy, Jones, Reveret and van de Panne, "Locomotion Skills for Simulated Quadrupeds", SIGGRAPH 2011 (walk, trot, pace, canter, transverse and rotary gallop). https://www.cs.ubc.ca/~van/papers/2011-TOG-quadruped/paper.pdf [read 2 Nov]. Styling gaits as editable numbers: Hopkins, Wiedebach et al., Disney Research, "Interactive Design of Stylized Walking Gaits for Robotic Characters" (two-legged robots, so the editing idea carries over, not the numbers) https://la.disneyresearch.com/wp-content/uploads/Interactive_Design_of_Stylized_Walking_Gaits_for_Robotic_Characters-4-4.pdf [read 2 Nov]

## Placing each foot [inference from the sources above]

- While down, the foot stays at its world point.
- When it lifts, aim the landing at the hip's ground point plus half a stride ahead along the velocity, plus a turn correction.
- Swing path: straight blend from lift-off to landing, plus lift height x sin(pi x t), with t from 0 to 1.
- Cast the landing point down along local "down", so it also works in v151 gravity fields.
- Body height and pitch follow the average height of the front pair against the back pair; roll follows left against right.

## Spine, tail, ears

A spring chain: each joint eases toward its parent's rotation with a stiffness and a damping number, or fixed-length rope segments. The spine bends with turn rate, which gives the procedural wolf spine from The Flame in The Flood (the talk page confirms a boar with a rigid spine and a wolf with a procedural spine, changing gaits with no transition clips [read 2 Nov]; how the spine works is [recall]).

## Leg solvers

- **Two bones, exact**: with upper length a, lower length b and distance d to the target, knee angle = acos((a² + b² - d²) / 2ab). A pole direction picks which way the knee points. Exact and cheap. [recall]
- **Three-bone animal leg** (hip, knee, hock, foot): tie the hock angle to the knee angle by a ratio so the leg folds like a Z, then solve the rest as two bones; or use FABRIK. [recall]
- **FABRIK** (Aristidou and Lasenby 2011): drag the joints from the foot to the target, then back from the root keeping bone lengths; repeat a few times. Any chain length (tails, tentacles, insect legs), easy angle limits, free to implement from the paper. Graphical Models 73(5), 2011, DOI 10.1016/j.gmod.2011.05.003. https://www.andreasaristidou.com/FABRIK [search; page refused us with a bad certificate]
- **CCD** (three.js CCDIKSolver, MIT): turns each joint toward the target in turn. The thread says it was built for the MMD loader and generic SkinnedMesh use was only documented in 2022; it does not mention over-bending or cost, so those points are [recall]. Strange Seed (01) dropped CCD after limbs flipped. https://discourse.threejs.org/t/example-of-how-to-use-ccdiksolver-with-a-generic-skinnedmesh/9571 [read 2 Nov]
- Recommendation: our own small exact-plus-FABRIK solver working on bone rotations directly, with no memory allocated per frame.

## Browser cost in three.js

- Skinning already runs on the GPU; the cost is on the CPU: AnimationMixer.update, bone updateMatrixWorld, and Skeleton.update refilling the bone texture (about 25 bones x 300 units). Fixes discussed: update every N frames (about 4 is fine, all three steps together), shared skeletons, baked animation textures, workers, distance tiers. https://discourse.threejs.org/t/optimization-of-large-amounts-100-1000-of-skinned-meshes-cpu-bottlenecks/58196 [read 2 Nov]
- Tiers by distance, matching the v89 detail tiers: near (under about 15 m) full feet and springs; middle, baked gait clips with feet off; far, animation baked into a texture and drawn instanced (no blending between clips [recall]). Baked textures are named in the three.js thread above [read 2 Nov]. The dev.to InstancedSkinnedMesh article (instancing with bones, by search) is dead (404): https://dev.to/sagacheng/using-instancedskinnedmesh-in-threejs-enabling-the-rendering-of-hundreds-of-3d-characters-on-screen-simultaneously-15gm
- Estimate [inference, not measured]: four-leg FABRIK at 4 passes is about 2 microseconds per animal, so a few hundred fit in 1 ms. Ground casts are the real cost: use a height lookup, and cast only at landing.
- Server authority: NPC animals already run on the server (v80-v85). Send only position, heading, speed and stride position; each client places feet itself, so legs never need syncing.
