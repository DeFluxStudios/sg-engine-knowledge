# 05 Ranked build plan

Every step: our own code, procedural, a Studio control with a default, a check shown failing once before the fix. Ranked by clipping removed per unit of work. [inference throughout]

Shared measures (built in step 0, reused by every step):
- **Clearance**: smallest distance from each cloth point to the skin, at armpit, hip and neck, over a pose sweep (arm up, forward, back 0 to 150 degrees; thigh up and out; head turn and tilt; plus every library clip frame).
- **Volume ratio**: per body part, posed volume over rest volume.
- **Renderer match**: largest distance between a vertex posed by `PM.pose` and the same vertex read back from the GPU (three.js skinning on the CPU via `SkinnedMesh.boneTransform`, or a transform-feedback readback).

## 0. Make the tests measure what players see
- User sees: nothing yet.
- Check that fails first: the renderer-match check with method "Keep joint volume" on a twisted forearm and a 120 degree elbow. Expected today: a large mismatch, proving item 1 of 04.

## 1. Dual quaternion in the renderer
- User sees: wrists and forearms no longer pinch; armpit and elbow keep volume in the Studio preview and in games, matching the tests.
- How: `onBeforeCompile` swap of the four skinning chunks, also on depth and shadow materials (note: on r128, ShadowMaterial has no skinning chunks at all until r133, so skinned meshes must not use it there); bone matrices turned to dual quaternions in the shader. Bone scale kept separate by the paper's own two-phase method (Kavan 2008 section 4.2: scale each joint's part of the mesh in the rest pose first, then apply turn and move by dual quaternion; `PM.pose` assumes no scale today), tested with Person maker resized bones because a dual quaternion cannot carry scale and Blender shipped this bug for years (fixed mid-2023). (Rewritten 2 Nov: the old step said Blender still fails there; the issue is closed, but the reason for the test stands.)
- Studio: existing "Joint bending" choice, default "Keep joint volume".
- Fails first: step 0 renderer match and M1 run against GPU positions.

## 2. Twist and half-angle helper bones
- User sees: no candy wrapper even on "Simple"; armpit, hip and back of knee hold a crease.
- How: helpers added to the 21-joint biped at build: 2 twist bones each upper arm and forearm, 1 each thigh; half-angle bones at armpit, hip, knee, neck. Driven by rules each frame on the CPU (swing/twist split). Weights from `heatWeights` including the helpers; cloth inherits them.
- Studio: a "Joint helpers" section, On by default, each rule shown as "Follow [bone] twist by [0.33]" / "Turn half of [joint] by [0.5]", drag-or-type numbers. Animals can use the same rule list.
- Fails first: volume ratio of the forearm at 180 degree twist under "Simple" (expected well under 0.7 today).

## 3. Clothing push-out at runtime and covered-body hiding
> The clothing plan owns this step: see [layered-clothing/05-build-plan.md](../layered-clothing/05-build-plan.md) steps 2 and 3, with their controls ("Hide body under it", "Visible edge", "Body shape padding") and the legal check against Roblox patent US12190427B2 before it ships. The text below is the earlier short version.

- User sees: no skin poking through tight clothing in any pose.
- How: at bake, mark body faces fully covered by every cloth layer and drop them; at runtime (cheap vertex step) push cloth points outward along the skin normal where clearance drops below the layer gap, using a per-cloth-point "distance to body" stored at bake.
- Studio: "Hide body under clothes" On by default; "Clothing gap" number, default the current layer gap.
- Fails first: clearance at armpit at arm up 150 degrees (negative today).

## 4. Centers of rotation as the default for people
- User sees: no elbow or knee bulge that dual quaternion adds; best joints.
- How: port the bake from the MIT pmbittner code (credit in the credits page) into a Worker; store 3 floats per vertex next to the model; shader chunk like step 1. Re-bake on every body change.
- Gate (legal check): patent search on the Disney method before shipping. Bake time is known: the paper's sped-up bake takes seconds on 8 cores, the naive one up to an hour at 30,000 vertices, so the Worker must use the paper's nearest-neighbor seed and stop-early search. If blocked, stay on dual quaternion.
- Studio: "Joint bending" gains "Best (slower to build)", default for people once the gate passes.
- Fails first: elbow bulge measure (outward distance at 120 degrees above rest, compared to linear) on dual quaternion.

## 5. Baked corrective shapes for low detail levels and phones
- User sees: far and phone characters keep good joints at linear cost.
- How: at bake, pose with step 4 or step 1 at about 6 key poses (arm up, forward, back; thigh up, out; head turn), subtract linear, store morph targets; RBF weights over swing/twist on the CPU; copy onto clothing from the nearest body point. Needs the morph-texture path of three r133 or later (the bundled r160 copy has it), or keep under the r128 target limit.
- Studio: "Pose fixes" list, each key pose an entry with a "Falloff" number (default 30 degrees); On for LOD tiers by default.
- Fails first: renderer match between linear-plus-shapes and step 4 at the key poses.

## 6. Per-vertex method blend
- User sees: paintable "Keep volume" amount, like Maya's blend of linear and dual quaternion (Maya's help confirms a per-joint blend; a painted per-vertex map is recall only, which does not change this step since it is our own design).
- Studio: a Paint target "Joint volume" in the existing weight paint, default from the method chosen.
- Fails first: a painted half-and-half wrist gives the midpoint of the two methods' positions.

## Not now
- Direct Delta Mush: 40 floats per vertex at 4 bones plus an SVD per vertex; research only (its variant 4 is the same as step 4, so step 4 already gets its best cheap form).
- Muscle or tissue simulation, implicit skinning: too heavy for the browser.
- Anything learned from scans (SMPL): breaks the procedural-only rule.

## Owner decisions
None needed beyond the step 4 patent gate; defaults are set above.
