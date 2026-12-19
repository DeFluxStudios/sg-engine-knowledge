# 2. Fitting parts and clothing to a body that changes shape

## Roblox layered clothing (WrapLayer and WrapTarget) [read 2 Nov]
Platform docs, describing a method, no code.
- Each item has an inner cage and an outer cage: low-detail shells around the clothing mesh. The system moves the inner cage onto the body's outer cage and the item bends with it.
- Rules (caging best practices page): inner and outer cages must differ or the system cannot work out the item; do not move outer cage points that do not help cover the item; bulky items (puffy jackets, hoodies) need the outer cage pushed out; start from the official cage templates and never edit cage UVs. The page also says that mesh outside the outer cage is not deformed by the layered system; see [layered-clothing/01-character-tools.md](../../rigging/layered-clothing/01-character-tools.md) for the cage details [checked 13 Dec 2026: https://create.roblox.com/docs/art/accessories/caging-best-practices].
- Controls: Order (layering) and Puffiness. Corrected: the current WrapLayer reference page marks Puffiness (and ShrinkFactor) as deprecated and does not describe cages; the range claim is unconfirmed.
- Weak points: cages are hard for creators to make; bad cages stretch.
- Lesson: a procedural method independent of the body; a strong candidate for loose clothing.
- https://create.roblox.com/docs/reference/engine/classes/WrapLayer , https://create.roblox.com/docs/avatar/layered-accessories/caging-best-practices

## BodySlide and Outfit Studio (Skyrim and Fallout modding) [read 2 Nov; the Nexus pages refused us]
License: GPL-3.0 (repo LICENSE, "GNU General Public License, Version 3, 29 June 2007"). Study only, never copy.
- Workflow: load the outfit, load a reference body carrying the slider shapes, run Slider > Conform All so the outfit morphs along with the reference sliders; Conform Selected applies only some sliders (wiki). The wiki does not say how points are matched; "each outfit point copies the nearest body points' movement" is our assumption [K].
- Moving outfits between bodies: a "conversion reference" is a mesh whose slider morphs body A into body B (wiki page "Conversion references and using them" [read 2 Nov]). The dracotorre blog [read 2 Nov] instead reshapes the reference body with its sliders to match the outfit, then fixes clipping with brushes.
- Weak points: heavy clipping when the reference differs a lot; thin gaps (between the breasts) get "glued" (forum page refused us; search copy only); guides disagree on "copy reference shape"; slider data is lost after hand edits.
- Lesson: nearest-point movement copying is simple and procedural, but needs smoothing and a way to stop bridging in tight areas.
- https://github.com/ousnius/BodySlide-and-Outfit-Studio/wiki , https://www.nexusmods.com/fallout4/articles/282 , https://forums.nexusmods.com/topic/7137766-clothes-glued-between-boobs , https://dracotorre.com/blog/body-conversions-for-skyrim-using-bodyslide/

## Reallusion Character Creator 4 and 5 [read 2 Nov]
Commercial, study only.
- Auto-conform is the normal behavior (the manual implies on by default without saying so outright): clothes follow body changes. The "Enable Conforming" checkbox in the Conform Clothing panel turns it off per item.
- Weak points: morph sliders skip accessories without skin weights (request marked Active, filed against CC 4.52); morphing a default character does not bring the target's clothes.
- Lesson: fit on by default, with a per-item off switch.
- https://manual.reallusion.com/Character-Creator-4/Content/ENU/4.0/08_Cloth/Disabling_Cloth_Conforming_Feature.htm , https://reallusion.com/FeedBackTracker/Issue/Please-activate-morph-sliders-for-accessories , https://manual.reallusion.com/Character-Creator-4/Content/ENU/4.0/06_Customizing_Morphing_Sliders/Morphing_Default_Character.htm

## Daz Studio (Genesis figures) [K, unverified, no source cited]
Commercial. Clothing is "fit to" a figure and follows its shapes ("auto-follow"); Transfer Utility projects a mesh onto the figure and copies weights and shapes; smoothing and collision fix poke-through. Clothing for one Genesis generation needs converters for the next; extreme shapes clip.

## three.js: rebinding a part to a shared skeleton [read 2 Nov]
three.js is MIT, usable.
- `SkinnedMesh.bind(skeleton, bindMatrix)` stores the bind matrix and its inverse; `pose()` returns to rest; `bindMode` is AttachedBindMode by default; the docs advise DetachedBindMode when one skeleton is shared across several meshes. https://threejs.org/docs/pages/SkinnedMesh.html (the old docs/api/en link is dead, 404) , source https://github.com/Mugen87/three.js/blob/c89891d24d4a6bdcc7cd6978317def482902ed9a/src/objects/SkinnedMesh.js
- Common recipe: give the part the body's skeleton and bind again. The forum thread reports "weird results" with both bind() and plain skeleton assignment but names no cause; that a different rest pose is the cause is our reading [K]. https://discourse.threejs.org/t/three-js-share-skeleton-between-skinnedmeshes-using-same-bones-structure/18536
- The 2026 Quaternius blog: map bones by name to one standard skeleton, keep each part's own inverse bind matrices, bind with identity under a shared root, `SkeletonUtils.clone` per character.
- The maths in plain words: a point's final position = sum over its bones of (weight x bone's current matrix x that bone's inverse rest matrix x point). The inverse rest matrix undoes where the bone sat when the part was modeled, so parts made in slightly different rest poses still land right if each keeps its own.
- When bone layouts differ, use `SkeletonUtils.retarget` (it puts the target in rest pose first). https://github.com/SethKitchen/ThreeMojo/wiki/Skinning

## Unreal Engine's three ways to join modular meshes [read 2 Nov]
Docs, study only. https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-modular-characters-in-unreal-engine
- Leader Pose: child meshes reuse the leader's bones; joint layout must match the leader exactly. Cheap on the game thread, high render cost because each part is still drawn separately.
- Copy Pose from Mesh: copies matching bones only; each child runs its own animation; costs more, and copies last frame's pose unless the source updates first.
- Skeletal Mesh Merge: joins all parts into one mesh; cheapest to draw, most setup. The same page: use one common material and a texture atlas; the merged mesh plays one animation at a time and does NOT support morph targets (shape sliders), so shapes must be baked into the points before merging.

## Deformation transfer (Sumner and Popovic, SIGGRAPH 2004) [read 2 Nov]
Paper, ideas only; write our own code. https://people.csail.mit.edu/sumner/research/deftransfer
Copy each triangle's change of shape (a 3x3 matrix) from a source mesh to matching triangles of a target, then solve one linear system (factored once, so each new pose is a cheap back-substitution) so the target stays joined. Needs a triangle matching built from a few user-placed markers; the meshes need not share point counts. Use: carry a "taller / heavier" body change onto clothing or swapped parts. Heavier than nearest-point copying, so a later step.

## Comparison
| Method | Procedural | Authoring per part | Loose clothing | Cost |
|---|---|---|---|---|
| Shared skeleton + rebind | yes | rest pose must match | no | lowest |
| Nearest-point slider copy (BodySlide idea) | yes | none | poorly, bridges gaps | low, once |
| Inner and outer cages (Roblox idea) | yes | cages | yes | medium |
| Deformation transfer | yes | triangle matching | yes | high, once |
