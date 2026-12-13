# 02 How today's tools and games handle it

| Tool | Default | Fixes offered | Main weak point |
|---|---|---|---|
| Maya | Linear | dual quaternion, per-vertex blend map, pose shapes, Delta Mush, Tension, Ziva | dual quaternion bulge; needs a skilled rigger |
| Blender | Linear | Preserve Volume, Corrective Smooth, Bendy Bones, driven shape keys | gap near 180 degrees; broke with scaled bones until mid-2023 |
| Unreal / MetaHuman | Linear plus twist bones | Pose Driver (RBF), RBF corrective joints, Deformer Graph | Pose Driver experimental; deformers drop tangent recompute |
| Unity | Linear | none built in | add-ons slow |
| Godot | Linear | community shader | none built in |
| Daz Genesis 8/9 | Linear plus automatic correctives | joint corrective morphs, clothing smoothing and collision | clothing without its own correctives clips |
| Houdini KineFX | Linear | linear/dual quaternion blend, Delta Mush | heavy |
| AAA games | Linear | runtime helper bones, twist bones, a few correctives | rules hand-made per rig |

## Maya (proprietary; docs only)
- Maya's help lists three smooth skinning methods: linear, dual quaternion (keeps volume at wrists and elbows), and a blend of both assigned per joint; it names no default. https://help.autodesk.com/cloudhelp/ENU/MayaCRE-CharacterAnimation/files/GUID-630C335C-B63E-4F2E-A4A4-AEA1DD00B0D6.htm [read 2 Nov, corrected: the page does not mention "Weight Blended" or a painted per-vertex blend map]. The skinCluster "Weight Blended" setting with a painted blend map, and Classic Linear as default, are [recall] only.
- Usual workflow: first twist joints and linear weights; if the forearm still collapses, "blend dual quaternion influence through the middle of the forearm while retaining linear behavior near the wrist"; corrective shapes for shoulder compression and elbow volume. https://www.seeles.ai/features/tools/dcc-skinning-deformation-methods-guide [read 2 Nov]
- Also pose space deformation, Delta Mush and the Tension deformer [recall]; Ziva VFX for muscle and skin (01 section 5).

## Blender (GPL: study docs only, never copy code)
- Armature modifier "Preserve Volume" checkbox is dual quaternion, off by default [recall]. Leaves "a gap" at 180 degrees (manual, see 01) [read 2 Nov]. Broke with scaled bones (issue 100373, duplicate of #43188) until pull 108134, merged 6 Jun 2023 [search 2 Nov, corrected: we had it as still broken].
- Corrective Smooth modifier is Blender's Delta Mush, placed after the Armature modifier [recall]. Bendy Bones bend one bone in segments for soft twist without extra bones [recall].
- Driven shape keys: the old "Shape Key Drivers" add-on (by Koilz, not Rigify; corrected) adds shape keys driven by one pose bone's rotation, location or scale; in its node mode, 25 target points sit on a sphere and pointing the bone at one sets that corrective to 1. https://wiki.blender.jp/Extensions:2.6/Py/Scripts/Rigging/Shape_Key_Drivers [read 2 Nov]. Trap: Rigify deform bones are moved by constraints for IK/FK switching, so a driver must read Local space ("local space accounts for constraints while transform space does not") or compare against a reference bone, or correctives fire wrongly: https://blenderartists.org/t/how-to-get-to-the-world-transforms-of-a-constrained-object/615727 [read 2 Nov]
- Paid add-on RBF Nodes (17.99 USD, https://superhivemarket.com/products/rbf-nodes [read 2 Nov]; article https://80.lv/articles/bring-rbf-solver-to-your-blender-rigs/ [read 2 Nov]); not bought. The vendor's store page gives useful advice: for "simple one-to-one relationships, like an elbow corrective, a regular driver is faster"; RBF is for ball joints with many inputs and outputs. (Corrected: this advice is on the store page, not in the 80.lv article, which only says shoulders, hips "and other tricky joints".)

## Unreal Engine and MetaHuman (Unreal EULA; nothing copied out)
- Pose Driver anim node: reads a bone's rotation, matches stored poses with RBF, outputs either poses or curves (morph targets, material curves). 4.27 settings: distance method Swing Angle, Quaternion or Euclidean (none marked recommended), a twist axis for Swing Angle, a per-target radius, a blend function and a weight threshold; no setting called falloff. Experimental in 4.27. https://dev.epicgames.com/documentation/unreal-engine/pose-driver?application_version=4.27 [read 2 Nov, corrected]. The newer 5.8 Python reference mentions "Swing and Twist Angle as Distance Method" and advises evaluating from the reference pose with it: https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/AnimNode_PoseDriver [read 2 Nov]
- MetaHuman bodies: RBF solvers let one joint's rotation drive another joint's position, rotation or scale, mainly "to prevent artifacts like volume loss at elbows and shoulders". https://digitalproduction.com/2026/04/02/metahuman-dna-add-on-for-rbf-editor/ [read 2 Nov]; the Poly Hammer editor shows each solver's driver bones, poses and kernel (Gaussian, Linear): https://docs.polyhammer.com/character-dna-addon/pro-features/rbf-editor/ [read 2 Nov]
- Deformer Graph: GPU per-vertex programs; ships DG_LinearBlendSkin and DG_LinearBlendSkin_Morph, plus a variant that recomputes normals. https://dev.epicgames.com/documentation/en-us/unreal-engine/deformer-graph-in-unreal-engine [read 2 Nov; the page itself says nothing about tangents]. Trap: "the moment any mesh deformer is active, the engine's built-in tangent recompute stops running", because the graph replaces the GPU Skin Cache (TensionFX wiki https://github.com/tcwilsonart/TensionFX/wiki/How-It-Works [read 2 Nov]; the repo has no LICENSE file, so no reuse rights: do not read or copy its code).
- Default: linear plus twist bones [recall].

## Unity (proprietary)
- No built-in dual quaternion. Forum advice: "better skinning + corrective blendshapes, and/or more bones in those tricky spots" (https://discussions.unity.com/t/add-blenders-preserve-volume-dual-quaternion-feature-into-unity/815651 [read 2 Nov]). A Unity moderator in 2010 guessed a custom version would be "way slower than built-in skinning"; another poster disagreed (https://discussions.unity.com/t/unity-and-dual-quaternion-skinning/431001 [read 2 Nov]). Corrected: nobody measured a compute-shader version as slow.

## Godot (MIT)
- No built-in dual quaternion; a community spatial-shader demo for Godot 4.1, listed 15 Jun 2024, MIT per its listing https://godotengine.org/asset-library/asset/2062 [search 2 Nov; the page returned an error to our reader].
- The MMD/PMX format stores a skinning method per vertex (plain, dual quaternion QDEF, spherical SDEF): a ready-made example of choosing per vertex in the file [recall]. godot-pmx (MIT) names QDEF and SDEF but only says Godot 3 made them hard; it does not say it supports them: https://github.com/V-Sekai/godot-pmx [read 2 Nov, corrected]

## Daz Studio Genesis 8/9 (free app, paid figures; docs only)
- The user sees nothing: Joint Corrective Morphs fire by joint angle (shoulder bend, thigh bend, neck, forearm twist), plus flexion muscle morphs [recall].
- Clothing gets the body's shapes by "auto-follow" (product page: "Other morphs fit automatically through auto-follow" https://www.renderhub.com/jamare/jmr-dforce-christian-bodysuit-for-g9m [read 2 Nov]); that it works by projection is [recall]. Projected correctives often miss tight clothing, so vendors hand-make clothing correctives, or users turn on Smoothing plus Collision [recall]. That failure is ours too: clothing without its own fixes pokes through at the armpit and groin.

## Character Creator / iClone (Reallusion; docs only)
- Built-in corrective shapes and correction bones; clothing Conform and skin weight transfer [recall, not checked this pass]. Deep squats and arms overhead still clip; the usual fix is hiding body polygons under clothing [recall]. We can do that hiding procedurally.

## Houdini KineFX (proprietary, free Apprentice)
- Bone Deform runs linear, dual quaternion, or a blend [recall]; then a Delta Mush rig component (the page is now "Delta Mush 3.0", beta) with a point group, Uniform or Edge Length smoothing, iterations and step size; a "Delta Mush 2.0" page also exists for Houdini 22.0. https://www.sidefx.com/docs/houdini/character/kinefx/rig_components/deltamush.html , https://www.sidefx.com/docs/houdini/character/kinefx/rig_components/deltamush-2.0.html [read 2 Nov]
- User tip: "run delta mush on just the interior points" to "leave the surface untouched but smooth out the interior deformation" (said of a muscle setup; it does not say how to pick the points). https://www.sidefx.com/forum/topic/96101/?page=1 [read 2 Nov]
- Vellum muscle and tissue; Houdini 21 lists a GPU Organic Tissue Solver (OTiS): https://www.sidefx.com/forum/topic/101604/ [read 2 Nov]

## Games in production
- Square Enix "Helper Joints" (Ryusuke Sasaki, CEDEC 2010): helper joints solved in the game engine at runtime instead of baked into motion data, so "memory consumption by the motion data" can "largely decrease". https://cedec.cesa.or.jp/2010/en/sessions/VA/C10_P0090.html [read 2 Nov]
- Mukai and Kuriyama, SIGGRAPH 2016: helper bone controllers built by "learning the training sequence" of skeleton motion and matching skin, with a low-rank fit. That is learning from data, so it breaks the procedural-only rule: reference only, never built (corrected: we had called it plain regression). https://www.gameanim.com/2016/05/17/efficient-dynamic-skinning-low-rank-helper-bone-controllers/ , abstract https://history.siggraph.org/?p=102759 [read 2 Nov]
- Armpit and shoulder practice: twist and roll bones so main bones can hold a hard crease under the armpit and across the front of the shoulder: https://polycount.com/discussion/comment/754168 [search 2 Nov; the page refused our reader]
- Common defaults [recall]: 4 bones per vertex (8 on newer games); linear skinning; upper arm, forearm and thigh twist split into 2 or 3; a few helpers at shoulder, armpit, elbow, knee, hip, glute, neck; correctives only on hero characters.
