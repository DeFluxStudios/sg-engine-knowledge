# How character tools keep clothing outside the body

Findings were checked against the pages on 2 Nov; the tag per source is in sources.md. Four fixes recur:
- **Hide the skin** the clothing covers.
- **Keep a distance**: push the cloth out to a set gap.
- **Make clothing follow** the body's bones and shape.
- **Stack layers** so each garment wraps the one under it.

## Roblox layered clothing (commercial, closed)
- Up to 6 layers per avatar at launch [search only: the opened newsroom page did not show the number]; each stretches over the body and the items under it. (An earlier quote, "no more inner layers peeking through outer layers", is on none of the opened pages and is withdrawn.)
- Each garment ships two hidden "cage" meshes (a cage is a rough low-detail shell around the model). The **inner cage** marks where the garment wraps the body or the layer below; the **outer cage** is what the next layer wraps.
- The visible mesh must sit between the cages. Mesh between them is reshaped; mesh outside the outer cage is left alone; mesh inside the inner cage glitches.
- Defaults: you start from Roblox cage templates that include both cages with UVs set; do not edit cage UVs [read 2 Nov]. Cages are adjusted in an outside 3D app and refined in Studio with the Accessory Tool [read 2 Nov]. (Earlier claims that the outer cage starts as a copy of the inner one and that the apps are Blender or Maya are not on the pages; withdrawn.) `WrapLayer.Order` exists as a number property; the reference page does not describe it, so "sets stacking" is our reading [read 2 Nov].
- Outer cages that hug the clothing enable Roblox Hidden Surface Removal, which hides geometry covered by another layer; at most 4 bone influences per vertex [read 2 Nov].
- Mesh entirely outside its cages is rejected at upload [read 2 Nov].
- Weak points: identical inner and outer cages break fitting [read 2 Nov]; caging is manual expert work; the process is patented (see 03).
- https://create.roblox.com/docs/avatar/layered-accessories , https://create.roblox.com/docs/art/accessories/caging-best-practices , https://create.roblox.com/docs/reference/engine/classes/WrapLayer , https://about.roblox.com/newsroom/2022/04/layers-genius-behind-layered-clothing , https://create.roblox.com/docs/resources/beyond-the-dark/layered-clothing

## Marvelous Designer / CLO (commercial, closed)
- **Skin Offset** on the avatar: distance kept from the body. **Add Thickness - Collision** on each pattern piece: space kept on collision. Staff advice: tune both; tight fit about 0.5 mm, lower to about 1 mm to stop floating. Avatar must be human scale.
- Lower layer collision values need a denser cloth mesh; one user reports jitter (user opinion, not the company's).
- Weak points: too low goes into skin, too high floats; it is a simulation, too costly per frame in a game.
- [search] only: both Marvelous Designer support threads refuse automated opening (403), so these numbers are unconfirmed; see sources.md.

## Reallusion Character Creator 4 (commercial, closed)
- **Auto Hide Mesh** hides body and inner clothing faces under outer layers, for the whole character at once and across several layers; reads the garment's opacity texture so skin stays visible under see-through cloth; keeps a ring of extra visible faces as a buffer. "Reset Content Settings" restores the maker's hiding [read 2 Nov].
- **Conform Clothing**: **Increase Size** pushes the whole garment out; **Iteration**, **Subdivision Level** and **Margin** set the collision check and gap; **Calculate Collision** can be pressed repeatedly to keep pushing cloth outward; **Close-fitting** and **Smooth** smooth the cloth [read 2 Nov, Conforming_Clothing page]. ("Does nothing if nothing is inside" is not on the pages; withdrawn.)
- Weak points (forum thread, May 2016): auto-hide "hides only certain parts of the mesh, not everything that's covered by cloth"; users set skin opacity to 0 or hand-paint an opacity map [read 2 Nov].
- https://manual.reallusion.com/character-creator-4/content/enu/4.0/08_Cloth/Automatically_Hiding_Inner_Meshes.htm , https://manual.reallusion.com/character-creator-4/Content/ENU/4.0/08_Cloth/Conforming_Clothing.htm , https://forum.reallusion.com/PrintTopic282687.aspx

## Daz Studio (free app, closed source)
- "Fit to" makes clothing follow the figure; since Studio 4.5 morphs transfer with auto fit, so the Transfer Utility is mostly needed before 4.5 [read 2 Nov, forum comment 59068]. The Transfer Utility transfers morphs from figure to object, with options for what is transferred, after which the object can be fitted to the figure [read 2 Nov, versluis.com]. (The word "auto-follow" is not on the opened pages.)
- Fix for cloth in skin: **Mesh Smoothing** with collision on (off by default in a new smoothing modifier; Enable Smoothing must be on), collision item usually the figure but can be another garment (pants for a belt), **collision iterations default 3**, raise it if poke-through remains [read 2 Nov, thinkdrawart.com]; one forum user advises 15 [read 2 Nov, comment 153672]. Setting "minimum displacement" from -0.10 to 0 fixed one user (2014, Studio 4.6). A **Push modifier** defaults to 1.00, "way too high": use 0.1, never more than 0.2 [read 2 Nov, comment 558955].
- Weak points: smoothing is for "small poke-through issues" [read 2 Nov, comment 638643]; strong shapes need a better garment; a low-resolution garment may be too coarse to collide [read 2 Nov, comment 153672]; high iteration counts slow posing.
- https://www.daz3d.com/forums/discussion/comment/558955 , https://versluis.com/2015/03/how-to-turn-a-3d-object-into-conforming-clothing-in-daz-studio

## MakeHuman / MakeClothes (open source, study only)
- Each clothing vertex is tied to a point on a body triangle (a triplet of body vertices, barycentric coordinates) plus a stored **offset**, saved in a `.mhclo` file; the offset is scaled per axis by the size of a chosen body part [read 2 Nov]. When the body changes, clothing is rebuilt from those ties. (Earlier claims of "Scale Offsets" on by default and "Uniform scaling" off are not on the pages; withdrawn.) Vertex groups named "Mid..." or "..._M" tie to a body edge so center-line points stay centered [read 2 Nov].
- **Delete group**: an empty group created on the human for body vertices hidden when the garment is worn; the docs warn to add a vertex only if all faces containing it are hidden [read 2 Nov].
- Rules: all four-sided faces, one material per item, each clothing vertex in exactly one group [read 2 Nov].
- Weak point: fitting happens when the shape is set, not every frame.
- License: code AGPL (LICENSE.CODE.md); bundled assets, including MHCLO clothes, CC0 1.0 [read 2 Nov, makehuman LICENSE.md].
- MB-Lab (archived on GitHub on 21 Jul 2024 [checked 13 Dec 2026: https://github.com/animate1978/MB-Lab]) proxy fitting: "Fit proxy" with **Influence** (default 500, lower removes distortion) and **Offset** (default 0, raise to reduce intersections); **Add mask vertgroup** hides body vertices too close to the proxy with a mask modifier [read 2 Nov]. License: Python code GPL-3.0, data files (meshes, images, JSON) AGPL-3.0, and models made with it AGPL-3.0 by default [read 2 Nov, MB-Lab license.txt]. Study only.
- https://static.makehumancommunity.org/assets/creatingassets/makeclothes/clothes.html

## Second Life Fitted Mesh (commercial, closed)
- Clothing is weighted to "collision bones" (26 in all: 19 original plus 7 added with Fitted Mesh, among them BELLY, CHEST, LEFT_PEC, RIGHT_PEC) so body sliders and physics reshape it [read 2 Nov].
- Weak points: shapes without a collision bone do not reshape; the wiki recommends alpha masks (layers that make covered skin see-through) to hide covered areas and avoid clipping [read 2 Nov]. ("No breast bone" was wrong: LEFT_PEC and RIGHT_PEC exist and take avatar physics. The Linden Lab blog post refuses automated opening.)
- https://wiki.secondlife.com/wiki/Mesh/Rigging_Fitted_Mesh , https://community.secondlife.com/blogs/entry/1095-making-mesh-garments-fit-better/

## Blender (GPL: study only, never copy code)
- **Shrinkwrap** with Offset (gap from the target), a vertex group to limit it, and "Above Surface" (Nearest Surface Point mode, only matters when Offset is not zero) [read 2 Nov].
- Common setup: tight clothing in the same Mesh Deform cage as the body, or Surface Deform onto the body; cloth simulation only in baggy areas [read 2 Nov].
- Weak point: strange results when garment volume differs a lot from the cage; fixes are an expanded copy of the deformer, or a simple stand-in mesh driving the detailed one [read 2 Nov].
- https://wiki.blender.jp/Doc:2.6/Manual/Modifiers/Deform/Shrinkwrap , https://blenderartists.org/t/making-a-poseable-character-with-cloth-simulated-clothing/570752/8

## VRoid Studio (free, closed)
- **Skin Mask** tab on the garment's Texture screen: black hides the body under that garment so it does not clip in motion; painting white brings skin back [read 2 Nov, itch.io comments].
- Weak point: a wrong mask makes arms or torso vanish [read 2 Nov, itch.io comments].
- https://kitekki.itch.io/vroid-coral-fish-swimwear/comments ; the Steam thread only suggests erasing skin under clothing [read 2 Nov]: https://steamcommunity.com/app/1486350/discussions/0/3077621289872920741

## MetaHuman add-ons (outside sellers, Unreal)
- Body-mask textures with ready regions (Upper Body, Arms, Hands, Feet, Full Body) exported at 1K-4K to hide the body where clothing covers it (Superhive product); another seller (FS Creations) claims shader World Position Offset masks that shrink skin under opaque clothing [read 2 Nov]. Seller claims only; nothing from Epic found, nothing on Chaos Cloth or Mutable.
- https://forums.unrealengine.com/t/fs-creations-cloth-designer-for-metahuman/2835152 , https://superhivemarket.com/products/metahuman-advanced-alpha-mask-creator

## What this means for us
1. Every product hides covered skin as well as fitting. A per-garment "hide body under this" region, filled automatically, is the cheapest strong fix.
2. A typed gap number is standard (Marvelous Designer 0.5-1 mm, Character Creator Margin, Daz Push, Blender Offset).
3. Bending clothing with the body's bones does not stop clipping at sharp bends by itself; bulky presets move most.
4. Repeated push-out passes (Daz collision iterations default 3; Character Creator Calculate Collision repeated) are simple and procedural.

None of the sources is ML-based.
