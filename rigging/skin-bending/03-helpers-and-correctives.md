# 03 Helper bones and corrective shapes

## 1. Helper bones [recall unless linked]
- **Twist bones.** Split the upper arm and forearm (and thigh) into 2 or 3 bones. Each takes a share (for example 0, 1/3, 2/3) of the twist, measured by splitting the wrist or shoulder turn into "swing" (where the bone points) and "twist" (turn around its own length). Removes the candy-wrapper pinch even with linear skinning.
- **Half-angle bones.** A bone at the armpit, hip and back of the knee that turns half as much as the joint. Crease vertices are weighted to it, so the crease cannot cave in.
- **Push bones.** A helper that slides outward along a set direction as the joint bends: elbow pad out as the elbow closes, hip front out as the thigh rises.
- Square Enix computes such helpers at runtime from rules, not stored in animations (CEDEC 2010, https://cedec.cesa.or.jp/2010/en/sessions/VA/C10_P0090.html [read 2 Nov]).
- Cost: a few bones, no shader change, works under any skinning method. Cheapest fix of all. [inference]
- Studio fit: each helper is one rule, "follow bone X's twist by fraction f" or "move along axis A by k times bend angle", which suits the When/Do builder style with defaults (twist 0 / 0.33 / 0.66, half-angle 0.5). [inference]

## 2. Corrective shapes driven by pose
- **Pose space deformation** (Lewis, Cordner, Fong, SIGGRAPH 2000) [recall]: store fix-up shapes that each belong to one key pose ("arm raised 90 degrees"), and blend them with RBF weights that fall off with distance from the current pose.
- Unreal Pose Driver does exactly this: in 4.27 with Swing Angle, Quaternion or Euclidean distance (https://dev.epicgames.com/documentation/unreal-engine/pose-driver?application_version=4.27 [read 2 Nov]); the 5.8 Python reference adds "Swing and Twist Angle" (https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/AnimNode_PoseDriver [read 2 Nov]). Corrected: 4.27 has no Swing and Twist option. Daz fires its joint correctives by angle automatically (02).
- Plain maths: measure each driver bone's swing and twist; turn the distance to each key pose into a weight with a smooth bump (for example a Gaussian); at setup, solve one small linear system so each key pose gives exactly its own shape; at runtime add the shapes by weight. [recall]
- Rule of thumb from the RBF Nodes store page: "simple one-to-one relationships, like an elbow corrective" need only a regular driver; RBF is for ball joints with many inputs and outputs. https://superhivemarket.com/products/rbf-nodes [read 2 Nov; corrected source, the 80.lv article does not say this]. Knee and neck in that split are our own extension [inference].

## 3. Making the shapes procedurally (fits the no-AI rule)
- Do not sculpt and never learn from scans (SMPL is machine-learned; reference only, see 01). Instead: pose the mesh with the good method (centers of rotation or dual quaternion), subtract the linear-skinning result, and store that difference at about 6 key poses as morph targets. Linear skinning plus those targets then looks close to the good method at linear cost. [recall; same idea as Kavan 2009 linearization, 01 section 5]
- Browser cost: three.js keeps morph targets in a texture since about r133, lifting the old 4 to 8 target limit (https://discourse.threejs.org/t/texture-based-morph-targets-with-meshopt-compressed-mesh/36799 [read 2 Nov]: "since r133"). Our bundled r128 predates that, so the count limit still applies until the upgrade. [inference]
- Limit: shapes are tied to one mesh's vertex order, so every Person maker body must re-bake them. That is a Creator bake step, like the LOD side-cars. [inference]

## 4. Clothing must carry the body's fixes
- Daz's failure (02): clothing without its own correctives clips. Lessons [inference]:
  - Copy every corrective shape and helper weight onto clothing from the nearest body point (the same transfer the Person maker already does for weights, 04).
  - After skinning, push clothing outward past the body where it ended up inside.
  - Hide body faces fully covered by clothing (Character Creator's fix, done by rule, not by hand).
- Houdini tip worth keeping: smooth only the interior points so the outer surface keeps its detail (https://www.sidefx.com/forum/topic/96101/?page=1 [read 2 Nov]; the post says "interior points" in a muscle setup; using it on the crease is our reading [inference]).
