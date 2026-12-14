# 3. Sliders on bodies built from parts

## Three kinds of slider
1. **Blend shapes (morph targets).** Each slider stores point movements; final point = base point + sum of (slider value x movement). Every part needs the same movements.
2. **Bone-length and bone-scale sliders** [K]. Lengthen or thicken bones; any part on the skeleton follows with no per-part work. Lengthen by moving the child bone's position along the bone, not by `bone.scale`, which passes on to children and skews parts.
3. **Moving joints with the shape.** After a shape slider moves the skin, the joints must move too, or the elbow ends up in the wrong place. SMPL learns "a regressor from vertices to joint locations" [read 2 Nov] https://smpl.is.tue.mpg.de/ (model license https://smpl.is.tue.mpg.de/modellicense.html: non-commercial research, education or artistic projects only, commercial use prohibited without a separate license [checked 13 Dec 2026: https://smpl.is.tue.mpg.de/modellicense.html]; this covers the SMPL model files, while the SMPL-Body download is CC BY 4.0, see [skin-bending/01-skinning-methods.md](../../rigging/skin-bending/01-skinning-methods.md); STAR, https://star.is.tue.mpg.de/, sits behind a sign-up license its page does not spell out; treat it as non-commercial). Our procedural version: for each joint, record a weighted average of nearby rest-pose points with weights chosen by distance; after sliders move points, recompute each joint as the same average. Pure maths, no learned data.

## MakeHuman [read 2 Nov]
License: code AGPL v3 or later (makehuman LICENSE.md); MPFB2 Blender plugin code GPL v3 (mpfb2 LICENSE.CODE.md). Study only. Assets (base mesh, proxies, targets, modifiers, textures, clothes, poses) are CC0 1.0 per LICENSE.md, and models exported from an official build are CC0 (Wikipedia); third-party assets may differ, so check each one. News stories that call MakeHuman itself "CC0" are wrong about the code.
- Each slider is a "modifier" that mixes stored ".target" offset shapes; macro sliders for gender, age, weight, muscle and height. About 269 modifiers (makehuman-mcp page, itself AGPL-3.0-or-later); macro sliders gender, age, weight, muscle, height from 0 to 1.
- The slider layout is a data file (modeling_sliders.json): sliders can be relabeled or removed without code [K, none of the opened pages mention this file].
- Clothes are "proxies" made in the MakeClothes Blender tool; each clothing point is tied to 3 points on the base mesh or helper mesh [read 2 Nov] so clothes follow every slider.
- Lesson: sliders defined as data.
- https://static.makehumancommunity.org/assets/creatingassets/maketarget/targets.html , https://static.makehumancommunity.org/assets/creatingassets/makeclothes/introduction.html , https://pypi.org/project/makehuman-mcp/ , https://en.wikipedia.org/wiki/MakeHuman (the old wikipedia.com link was a wrong domain) , https://gamefromscratch.com/?p=8060 (a MakeHuman 1.1 release story, May 2016) , https://github.com/threos/makehuman-macos/blob/master/LICENSE.md , https://www.blendernation.com/2014/03/17/makehuman-1-0-0-released/

## UMA, Unity Multipurpose Avatar [read 2 Nov]
Core free, MIT license (github.com/umasteeringgroup/UMA sidebar and README) [read 2 Nov]; add-on packs are Asset Store EULA.
- Slots (mesh pieces), Overlays (textures layered on slots), DNA (numbers that scale and offset bones, plus blend shapes), Wardrobe recipes (saved clothing sets), Race (a base body with allowed slots).
- The tutorial sets height, muscle, weight and skin color through DNA values. Overlays are not described on the opened pages [K].
- Weak points: steep learning curve; a forum thread (21 Jul 2024) reports added DNA values missing after reopening Unity; the maintainer said the editor may not detect the change and promised a fix.
- Lesson: bone-number sliders work on any part with no per-part work.
- https://gamedevacademy.org/unity-multipurpose-avatar-tutorial/ , https://discussions.unity.com/t/uma-unity-multipurpose-avatar-on-the-asset-store-part-2/1487160

## Unreal Mutable [read 2 Nov via the Mutable wiki; the quickstart page gave our reader no text, search copy agrees]
Engine EULA, study only. A node graph of parameters that builds skeletal meshes, materials and textures in the editor or at runtime. Uses: a customization lobby, gameplay changes (getting muddy), designer NPC variants, and "baked" plain assets with no runtime cost. Weak point: graphs get complicated. Lesson: build in the editor, bake for play; matches our creators-off-the-main-thread work.
https://dev.epicgames.com/documentation/en-us/unreal-engine/mutable-quickstart-guide-for-unreal-engine , https://github.com/anticto/Mutable-Documentation/wiki/Workflows-(v5.5)

## The Sims 4 Create a Sim [read 2 Nov; playnews refused us]
No slider column: click a body or face area and drag to push or pull [read 2 Nov]. Mirrored automatically, and two sliders for weight and muscle [search copy only; the opened page does not mention them]. Weak point: no numbers to type. Lesson: drag in the canvas with symmetry on by default, and show a typed number too (our no-capped-sliders rule).
https://simscommunity.info/2014/05/21/up-close-and-personal-with-the-new-create-a-sim-in-the-sims-4/ , https://www.playnews.gg/en/guides/the-sims-4-complete-create-a-sim-cas-guide-to-building-a-sim , GDC 2015 talk "Innovations in The Sims 4 Character Creator", Sri Nair (Electronic Arts) https://www.gdcvault.com/play/1022085/contactUs

## Spore Creature Creator [read 2 Nov; chrishecker.com was down]
Drag a spine, stretch it, drop and scale parts anywhere. Animations pick body parts by where they sit (Front/Center/Back, Left/Center/Right, Top/Center/Bottom, per the paper), not by bone name; the player shapes a clay-like torso holding the spine; the body is a graph from a spine; IK (working out joint angles from where a foot should land) places hands and feet. A creature is saved as a recipe of about 8 KB (Technology Review). Each part was rigged with joints and blend shapes, and its clips follow a strict naming rule (janeng.com). Weak point: parts are attached, not blended. Lesson: save a recipe of parts and numbers, not a mesh; the slot decides the role.
https://www.chrishecker.com/Real-time_Motion_Retargeting_to_Highly_Varied_User-Created_Morphologies (Hecker, Raabe, Enslow, DeWeese, Maynard, van Prooijen; SIGGRAPH 2008, ACM TOG 27(3) art. 27, confirmed in the PDF; the chrishecker.com pages were down on 2 Nov; PDF https://www.cse.chalmers.se/edu/year/2011/course/TDA361/Advanced%20Computer%20Graphics/027-hecker%20copy.pdf), https://chrishecker.com/How_To_Animate_a_Character_You%27ve_Never_Seen_Before , https://janeng.com/?p=143 , https://www.technologyreview.com/s/410281/creating-creatures/

## Normalizing a kit part (our recipe, no outside source)
1. Measure the part's box and attach-bone positions in its rest pose.
2. Scale per chain = standard bone length / part's bone length.
3. Move and scale the points into the standard skeleton's space.
4. Rewrite its inverse rest matrices.
5. Snap its connecting bone to the standard one ("only the connecting bone abstracted").

## Patterns to adopt
1. One skeleton, one rest pose, one size unit for every part; Normalize on import.
2. Bone-length sliders (the UMA DNA idea) first: they work on every part at once.
3. Shape sliders carried onto parts by nearest-point copying with smoothing; cages for loose clothing.
4. Sliders defined as data, makeable in the Studio.
5. Drag in the canvas, symmetry on, typed numbers with no max.
6. Save as a recipe, bake for play.

Weak points to design against: clipping at extremes, bridging in tight gaps, unweighted accessories ignoring sliders, slider data lost after hand edits, variety that is only color.
