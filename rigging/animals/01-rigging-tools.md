# 1. How leading tools and games rig and animate animals

Sources opened 2 Nov 2026 unless an entry says otherwise; see sources.md for each page's tag.

## Rigging tools inside a 3D program

**Blender Rigify** (bundled with Blender, GPL: study only, never copy the Python)
- The user adds a ready-made guide skeleton ("meta-rig"), moves its bones onto the mesh, then presses Generate Rig. Guides: Basic Human, Basic Quadruped, Human, Cat, Wolf, Horse, Shark. [read 2 Nov] https://docs.blender.org/manual/en/3.3/addons/rigging/rigify/basics.html
- Guides are built from reusable limb kinds (spine, neck, tail, `limbs.paw`, `limbs.front_paw`, `limbs.rear_paw`). An animal is a mix of limb kinds. `limbs.front_paw` adds IK limiting the shin-to-paw angle; `limbs.rear_paw` keeps thigh and paw nearly parallel. https://docs.blender.org/manual/en/3.5/addons/rigging/rigify/rig_types/limbs.html [read 2 Nov]
- Weak point: issue #53019 (Blender 2.78c) says turning off IK stretch broke cat, horse, wolf, basic quadruped and both paw kinds, from one missing "connected" flag on a helper bone. Fix not confirmed. https://projects.blender.org/blender/blender-addons/issues/53019 [search; page refused us, 403]
- Lesson: a small library of combinable limb kinds, fitted by hand, then generated.

**Auto-Rig Pro** (paid Blender add-on, listed as GPL with "multiple licenses"; Lite $25, Full $50; study only, no purchase)
- The product page names no species presets: animals are made by duplicating or removing limbs (spiders, centaurs), plus a Wings limb. A separate paid rig library ($16 to $24) adds 24 (bear, cat, crab, dog, dolphin, dragon, horse, snake, spider and others). https://superhivemarket.com/products/auto-rig-pro?variant=265 , https://bazaar.blendernation.com/listing/auto-rig-pro-rig-library/ [read 2 Nov]
- Its automatic "Smart" placement is for humanoids only (product page, [read 2 Nov]); animals are placed by hand. Tutorial pages refused us (403): https://www.classcentral.com/classroom/youtube-auto-rig-pro-tutorial-rigging-a-horse-208787 , https://www.classcentral.com/classroom/youtube-auto-rig-pro-tutorial-rigging-a-dog-208788
- Animal Rigger Pro, another paid GPL add-on ($29), rigs standing four-legged animals only (paw legs and hoofed legs; birds and cloven feet planned), and shows the same demand. [read 2 Nov] https://superhivemarket.com/products/animal-rigger-pro

**Advanced Skeleton for Maya** (free for non-commercial use by students and independent filmmakers; no license named; closed source) [read 2 Nov]
- The user places a bones-only guide (FitSkeleton), fits it, builds the rig, and can return to the guide, change it and rebuild at any time. https://marketplace.autodesk.com/apps/0c4ed61a-df53-4950-839b-4e2de21c879d
- Open-ended layouts: the "3 heads, 5 legs, 100 fingers" quote is NOT on the cited Unity publisher page (an empty profile), so it is unsourced. https://assetstore.unity.com/publishers/24867 . A course page names cat and horse but outlines a cat fit only; it says Advanced Skeleton ships four-legged templates. https://people.wku.edu/joon.sung/edu/anim/3d/rigging/advSkeleton.html [read 2 Nov]
- Lesson: rebuild from the guide without losing work, matching our rule that every choice stays editable.

**Cascadeur** (commercial; free edition bans commercial use; AutoPosing is ML and excluded)
- 2025.3 added a Quadruped tab to Quick Rigging: pick Humanoid or Quadruped, map joint slots, generate. Alpha, aimed at cats and dogs; horses called hard (CG Channel). Pro is named only for four-legged AutoPosing, not for rigging; no full-support date found (the 2026.1 and 2026.2 posts improve AutoPosing only). Cascadeur 2026.3 (late Nov 2026, about 26 Nov) adds IK Chains to "rig and pose spider legs, tails, tentacles" [checked 13 Dec 2026: https://cascadeur.com/blog/view/cascadeur-2026-3-mcp-facial-animation-creature-animation; date from https://www.cgchannel.com/2026/11/nekki-releases-cascadeur-2026-3-and-offers-40-off-for-black-friday/]. Indie $96/year, Pro $396/year. [read 2 Nov] https://cascadeur.com/blog/view/cascadeur-2025-3-new-inbetweening-quadrupeds , https://www.cgchannel.com/2025/11/nekki-releases-cascadeur-2025-3/

## One-click riggers online

- **Mixamo** (Adobe): two-legged bodies near a T-pose or A-pose only; animal auto-rigging requested since about 2010, never added (one user thread, closed). https://community.adobe.com/t5/mixamo/quadrupeds-in-mixamo/m-p/11771107 [read 2 Nov]
- **AccuRIG** (Reallusion): sources disagree on animal support, and both come from a competitor's blog. Unverified (page refused us, 403). https://www.tripo3d.ai/blog/ai-tools-for-rigging-and-animating-quadruped-or-non-humanoid-3d
- **Tripo, Meshy, Anything World**: ML riggers with a "quadruped" type. Excluded, listed for comparison only. Meshy gives four-legged models a walk only; its move library is for humanoids. https://docs.meshy.ai/en/webapp/guides/animate [read 2 Nov]
- **Cinevva Auto Rigger**: browser service that detects two or four legs and fits a skeleton; four legs get a walk baked in; credits, first download free, paid plans after. Claims read, not tested. https://app.cinevva.com/tools/rigger [read 2 Nov]
- Common weak point: animals are missing, limited to a few species, or ML guesses. Cinevva does pick two or four legs itself, but none shows a fit score or warns when neither fits. A plain "pick body type" step with a fit check beats silent guessing.

## Game engines at run time

**Unreal Control Rig** (Unreal license; study the design only)
- Two Bone IK per leg, CCDIK and FABRIK for longer chains, Full Body IK. (IK, inverse kinematics: given where the foot must go, work out the joint angles.) Each foot casts a ray to the ground and the solver bends the leg to the hit. Animals need extra shoulder and pelvis controls so front and back pairs work together. https://mocaponline.com/blogs/mocap-news/ue5-control-rig-guide [search; page refused us, 429]
- Usual advice: clips carry the motion; the rig only corrects (feet on the ground, body tilt on slopes). No stock gait tool; step timing is hand-built. Animal write-up (Springbound, a four-legged hero in Unreal): a sphere trace per foot, feet turned to the ground normal, front and back pairs corrected together, Full Body IK run twice (a second short pass) to fix locked knees, spring ears. https://brycetown.substack.com/p/deep-dive-rigging-and-animating [read 2 Nov]; biped sample with the same foot-target pattern: https://github.com/MoonLoaf/Procedural-Walk (UE5; no license, so all rights reserved: do not copy or read its code closely) [read 2 Nov].

**Unity Animation Rigging**: Two Bone IK and Multi-Aim are the usual parts. Not researched yet (searches returned nothing).

## Games known for animal motion

**Spore** (Maxis 2008), closest to our problem: animating bodies nobody has seen before.
- Paper: Hecker et al., "Real-time Motion Retargeting to Highly Varied User-Created Morphologies", SIGGRAPH 2008. https://www.chrishecker.com/Real-time_Motion_Retargeting_to_Highly_Varied_User-Created_Morphologies ; GDC 2007 talk: https://chrishecker.com/How_To_Animate_a_Character_You%27ve_Never_Seen_Before
- Moves are written against body-part descriptions rather than named bones; the code searches each body for parts matching the description (one, several or none), and the result feeds IK. Gait comes from leg count, leg lengths and symmetry (a "walking ratio" giving footfall timing). https://spectrum.ieee.org/engineering-spore [read 2 Nov]. The "keyed once, replayed on any creature" summary is the paper's, known by search; the paper's site was down on 2 Nov.
- Weak point: some creatures' legs "look weird" (same article); extreme bodies get special rule sets (no hand: use the mouth; no legs: inchworm crawl). The paper is method and maths, so we can write it ourselves.

**Rain World** (Videocult): the slugcat's limbs and tail are procedural, drawn over a two-ball body; the interview says nothing about foot stepping or prebuilt clips. https://unity.com/en/blog/exploring-procedural-design-rain-world [read 2 Nov]. GooCritter is a separate 2D Godot spider inspired by Rain World (not a rebuild of it): each leg has an ideal spot from move direction and gravity, lifts when enough other legs are planted and it has drifted out of range, is forced up when overstretched, and is a rope of elastic links. https://ash-k.itch.io/goocritter [read 2 Nov]. Floppy and alive: wrong for the cute, readable Pastry Cats style, right for creepy creatures.

**Talks**: Gwen Frey, "Animating Quadruped Characters in The Flame in The Flood" (GDC 2016; boar with a rigid spine, wolf with a procedural spine) https://gdcvault.com/play/1023209/Animating-Quadruped-Characters-in-The [read 2 Nov]; "Animating Four-Legged Beasts", Cathy Feraday Miller, 2012 (four key poses per walk, overlap and follow-through) https://gamedeveloper.com/art/animating-four-legged-beasts [read 2 Nov]; David Rosen, "Animation Bootcamp: An Indie Approach to Procedural Animation": a stride wheel of 4 (later 16) single-frame poses plus foot IK, as cited in a Godot devlog https://forum.godotengine.org/t/cgcodys-devlog/137374 [read 2 Nov] (Overgrowth and GDC 2014 are [recall], not on that page)

**Hobby work**: neither page describes stepping rules. Procedural legs: custom Unity IK with designer-set rest spots and which legs may ground https://forteller11.itch.io/procedural-leg-animations [read 2 Nov]; Strange Seed tried CCD IK on a tiger (limbs flipped, then a robotic stomp) and dropped it for standard IK clips https://telchior.itch.io/strangeseed/devlog/494498/devlog-1-procedural-madness [read 2 Nov]. The "step when too far" rule is supported by GooCritter above. Theses (both unopenable: a 403 and an unreadable Word file): https://oaktrust.library.tamu.edu/bitstream/1969.1/155261/1/SCHWARTZ-THESIS-2015.pdf , https://gradex.staffs.ac.uk/wp-content/uploads/2025/05/5117_Realtime-Procedural-IK-Animation.docx

## Patterns across the tools

1. Every tool starts from a template skeleton (a species, or combinable limb kinds). None guesses a whole animal without ML.
2. The user drags the guide onto the mesh, then generates; rebuilding from the guide is valued.
3. Dog or cat is the default animal everywhere. Horses (long hoofed legs) and paws and toes are the known hard cases.
4. Clips carry the motion, IK plants the feet. Fully procedural gaits appear in games (Spore, Rain World), not in stock tools.
5. Unfilled gaps: an editable gait table, a body-type fit check, more than four legs outside custom code (narrowing: Cascadeur 2026.3 IK Chains now cover spider legs, tails and tentacles).

Still not researched: Unity Animation Rigging, Red Dead Redemption 2 horse talks, Ubisoft and Naughty Dog animal talks, and ML systems such as mode-adaptive neural networks (only to rule them out).
