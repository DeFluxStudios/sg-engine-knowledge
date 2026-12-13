# Sources

Tags: [read 2 Nov] = page opened on 2 Nov 2026 and it says what our files claim (with corrections made where it did not); [search] = only a search summary seen; [403] = the site refused automated opening, so still unconfirmed; [recall] = from knowledge, not yet opened.

## Roblox
- https://create.roblox.com/docs/avatar/layered-accessories [read 2 Nov] inner and outer cage roles confirmed; no layer count and no "peeking through" quote on this page
- https://create.roblox.com/docs/art/accessories/caging-best-practices [read 2 Nov] mesh between cages deforms, outside is not deformed, inside the inner cage glitches, templates with UVs, identical cages break; it does not say the outer cage starts as a copy or name Blender or Maya
- https://create.roblox.com/docs/reference/engine/classes/WrapLayer [read 2 Nov] `Order` is a number property; the page does not say what it does
- https://create.roblox.com/docs/resources/beyond-the-dark/layered-clothing [read 2 Nov] cage naming, Hidden Surface Removal, 4 influences per vertex, Accessory Tool
- https://about.roblox.com/newsroom/2022/04/layers-genius-behind-layered-clothing [read 2 Nov] layers interact; no layer count or quote seen on the page (a search summary of the same page gives 6 layers at launch [search])
- https://gamedev.net/forums/topic/710688-cage-mesh-deformers-or-how-roblox-now-does-clothing [403]

## Patents (legal check before shipping steps that touch them)
- https://patents.google.com/patent/US12374067 [read 2 Nov] Roblox, layered clothing that conforms, granted 29 Jul 2025, active
- https://patents.google.com/patent/US11615601 [read 2 Nov] Roblox, same title, granted 28 Mar 2023, active
- https://patents.google.com/patent/US11145138 [read 2 Nov] corrected: Linden Research, not Roblox; virtual reality presentation of layers of clothing, granted 12 Oct 2021, active
- https://patents.google.com/patent/US12190427 [read 2 Nov] Roblox, hidden surface removal for layered clothing, granted 7 Jan 2025, active
- Claims text of all four was past the part of the page read; summaries come from each patent's abstract or summary section.

## Marvelous Designer
- https://support.marvelousdesigner.com/hc/ko/community/posts/48268039984921/comments/48268043539865 [403] numbers stay [search]
- https://support.marvelousdesigner.com/hc/ja/community/posts/48268912853529/comments/48268886088729 [403]

## Character Creator 4
- https://manual.reallusion.com/character-creator-4/content/enu/4.0/08_Cloth/Automatically_Hiding_Inner_Meshes.htm [read 2 Nov]
- https://manual.reallusion.com/Character-Creator-4/Content/ENU/4.0/08_Cloth/Using_Cloth_Conforming_Feature.htm [read 2 Nov] only says Calculate Collision lifts cloth off; the controls are on the next page
- https://manual.reallusion.com/character-creator-4/Content/ENU/4.0/08_Cloth/Conforming_Clothing.htm [read 2 Nov] Increase Size, Iteration, Subdivision Level, Margin, repeated Calculate Collision, Close-fitting, Smooth
- https://forum.reallusion.com/PrintTopic282687.aspx [read 2 Nov] May 2016

## Daz Studio
- https://www.daz3d.com/forums/discussion/comment/558955 [read 2 Nov] collision off by default, minimum displacement, Push 0.1-0.2 (2014, Studio 4.6)
- https://www.daz3d.com/forums/discussion/comment/334072 [read 2 Nov] smoothing workflows, collision iterations 5 in one user's setup
- https://www.daz3d.com/forums/discussion/comment/59068 [read 2 Nov] Fit To, morphs transfer with auto fit since 4.5
- https://www.daz3d.com/forums/discussion/comment/153672/ [read 2 Nov] one user advises collision 15; low-resolution meshes collide badly
- https://www.daz3d.com/forums/discussion/comment/638643 [read 2 Nov] smoothing is for small poke-through; collision object is the figure
- https://thinkdrawart.com/tips-and-tricks-for-daz-studio-beginners [read 2 Nov] collision iterations default 3; collision item can be another garment
- https://versluis.com/2015/03/how-to-turn-a-3d-object-into-conforming-clothing-in-daz-studio [read 2 Nov] Transfer Utility transfers morphs; does not mention weights, 4.5 or auto-follow

## MakeHuman and MB-Lab
- https://static.makehumancommunity.org/assets/creatingassets/makeclothes/clothes.html [read 2 Nov] triangle plus offset, Delete group, quads, one material, one group per vertex; no defaults for offset scaling
- https://static.makehumancommunity.org/assets/creatingassets/makeclothes/controlling_the_result_with_vertex_groups.html [read 2 Nov] Mid / _M groups tie to an edge
- https://static.makehumancommunity.org/oldsite/documentation/mhblendertools_makeclothes.html [read 2 Nov] per-axis offset scaling by body part
- https://raw.githubusercontent.com/makehumancommunity/makehuman/master/LICENSE.md [read 2 Nov] code AGPL, assets CC0 1.0
- https://mb-lab-docs.readthedocs.io/en/latest/proxy.html [read 2 Nov] Fit proxy, Influence 500, Offset 0, Add mask vertgroup
- https://raw.githubusercontent.com/animate1978/MB-Lab/master/license.txt [read 2 Nov] Python GPL-3.0, data AGPL-3.0
- https://blenderartists.org/t/why-are-proxies-distorted-using-proxy-fitting-with-mblab-1-7-8-in-blender-2-93/1319202 [read 2 Nov] proxy fitting distorted; user switched to weight transfer

## Second Life
- https://wiki.secondlife.com/wiki/Mesh/Rigging_Fitted_Mesh [read 2 Nov] corrected: 26 collision bones (19 original plus 7), pec bones exist; alpha masks recommended
- https://community.secondlife.com/blogs/entry/1095-making-mesh-garments-fit-better/ [403]

## Blender
- https://wiki.blender.jp/Doc:2.6/Manual/Modifiers/Deform/Shrinkwrap [read 2 Nov]
- https://wiki.blender.org/index.php/User:Jaguarandi/SummerOfCode2008/Shrinkwrap moved; now https://archive.blender.org/wiki/2015/index.php/User:Jaguarandi/SummerOfCode2008/Shrinkwrap [read 2 Nov]
- https://blenderartists.org/t/making-a-poseable-character-with-cloth-simulated-clothing/570752/8 [read 2 Nov]
- https://blenderartists.org/t/rigging-clothes-is-hard/495201 [read 2 Nov] corrected: does not describe a tight/loose split; our method C blend is our own design

## VRoid Studio
- https://steamcommunity.com/app/1486350/discussions/0/3077621289872920741 [read 2 Nov] app 1486350 is VRoid Studio; only suggests erasing skin under clothing
- https://kitekki.itch.io/vroid-coral-fish-swimwear/comments [read 2 Nov] Skin Mask tab, black hides, white restores, arms and torso vanished

## MetaHuman add-ons
- https://forums.unrealengine.com/t/fs-creations-cloth-designer-for-metahuman/2835152 [read 2 Nov] shader World Position Offset body masks (seller claim)
- https://superhivemarket.com/products/metahuman-advanced-alpha-mask-creator [read 2 Nov] region masks exported as textures; no shader shrinking

## Weight transfer
- https://www.dgp.toronto.edu/~rinat/projects/RobustSkinWeightsTransfer/ [read 2 Nov] authors at Epic Games, SIGGRAPH Asia 2023 Technical Communications, code link
- https://www.dgp.toronto.edu/~rinat/projects/RobustSkinWeightsTransfer/preprint.pdf [read 2 Nov] corrected: 0.05 of the target bounding-box diagonal and 35 degrees; Dirichlet plus Laplacian energy
- https://github.com/rin-23/RobustSkinWeightsTransferCode LICENSE [read 2 Nov] MIT, Copyright 2024 Rinat Abdrashitov
- https://github.com/yamahigashi/MayaTransferInpaintWeights [read 2 Nov] MIT
- https://awesome.ecosyste.ms/projects/github.com%2Fyamahigashi%2Fmayatransferinpaintweights [403] replaced by the GitHub page above
- https://github.com/sentfromspacevr/robust-weight-transfer LICENSE [read 2 Nov] GPL-3.0: study only, never copy

## Other
- https://godotshaders.com/shader/depth-adjustment-for-clipping-protection/ [read 2 Nov] code CC0; author's limits confirmed
- https://github.com/gkjohnson/three-mesh-bvh LICENSE [read 2 Nov] MIT, Copyright 2018 Garrett Johnson
- https://github.com/libigl/libigl LICENSE.MPL2 [read 2 Nov] MPL-2.0
- [recall, not opened] Ju, Schaefer, Warren 2005 (mean value coordinates); Joshi et al. 2007 (harmonic coordinates); Lipman, Levin, Cohen-Or 2008 (Green coordinates); Kavan et al. 2007 (dual quaternions); Muller et al. 2007 (position-based dynamics); Ericson, Real-Time Collision Detection; three.js `applyBoneTransform`.
