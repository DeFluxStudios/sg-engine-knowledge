# How Meshy makes humanoids, and how we do each step procedurally

Researched 30 Oct 2026. Rule: procedural maths only, no learned models, our own code (no GPL copied). Every step below is a Studio control with a recommended default.

## Meshy pipeline, stage by stage

| Stage | What Meshy does | Problem it solves | Our procedural version (Studio control, default) |
|---|---|---|---|
| Preview | Text or image makes an untextured mesh first, so the shape can be judged before paying for texture ([text-to-3D API](https://docs.meshy.ai/en/api/text-to-3d)) | Cheap shape check | Live gray body from parametric sliders, updates as you drag (default: on) |
| Pose | `pose_mode`: A-pose or T-pose ([API](https://docs.meshy.ai/en/api/text-to-3d)) | Rigging needs a neutral, symmetric pose | Build the body in rest pose from the skeleton itself; choice A-pose / T-pose (default A-pose, arms ~45 degrees, better shoulder weights) |
| Refine | Second pass textures a finished preview ([API](https://docs.meshy.ai/en/api/text-to-3d)) | Separate shape from look | Coat step on its own tab (already planned: photo projection + painted parts) |
| Remesh | `should_remesh`, `target_polycount` 100 to 300,000, default 30,000; quad-dominant or triangle ([API](https://docs.meshy.ai/en/api/text-to-3d), [Atlas Cloud listing](https://www.atlascloud.ai/models/meshy-v7/text-to-3d)) | Learned meshes are messy and dense | Our bodies are made from a quad template, so topology is clean by construction; a Face count number (no max) runs our existing simplifier for lower tiers (default 20,000 triangles, plus the 15/30 m tiers) |
| Texture / PBR | Base color, plus roughness/metal/normal maps | Real-looking surfaces | Procedural skin (subsurface tint, pore normal noise), cloth weaves; maps baked from the same noise so color and bumps match |
| Rig | Humanoid and Quadruped Dog, plus Smart Rig (Beta) for other models, which has no markers, no animation library and exports GLB only [checked 13 Dec 2026: https://docs.meshy.ai/en/webapp/guides/3d-model/rigging, from a stored copy of 27 Oct]. That is the web app; the rigging API says it works well with standard humanoid characters and four-legged animals, up to 380,000 triangles (see [ai-tools-evaluated.md](../image-to-model/ai-tools-evaluated.md)). For humanoids: markers on chin, shoulders, elbows, wrists, groin, knees, ankles; symmetry on; Height in meters; over 300,000 faces must remesh; no face bones, no tails; Mixamo skeleton template default; FBX or GLB ([rigging guide](https://docs.meshy.ai/en/webapp/guides/3d-model/rigging)) | Joints must be found on an unknown mesh | Since we build the body, joints are known exactly: no guessing. For opened model files: marker placement like Mixamo, with automatic first guess from cross-section slices (see below) |
| Animations | Walk/run library on the Mixamo skeleton, retarget by bone names ([rigging guide](https://docs.meshy.ai/en/webapp/guides/3d-model/rigging)) | Reuse motion on any body | Our 21-joint biped already plays the library; retarget by name map + rest-pose rotation offset + limb length scale |

## Known Meshy faults and why ours avoid them

- **Fused fingers, merged gear:** a learned mesh is one closed skin; hands and props blend into it. Ours: hands built as separate finger chains; clothes and gear are separate parts by slot.
- **Baked lighting in the texture:** shadows painted into the color map look wrong under our sky. Ours: color maps carry no light; the Coat tool should offer a "remove shading" step (divide by a blurred brightness).
- **Same silhouette for every result:** learned models drift toward an average body. Ours: sliders have no cap, so any build is reachable.
- **Rig fails on odd proportions or open/split meshes:** reported in Meshy's troubleshooting and in [arXiv 2508.08467](https://arxiv.org/pdf/2508.08467). Ours: weights come from our own skeleton, not a fit.

## Other tools

- **Mixamo:** you place markers on chin, wrists, elbows, knees, groin; a template skeleton is fitted, then weights painted ([CG Channel](https://www.cgchannel.com/2012/06/mixamo-makes-auto-rigger-free-for-low-poly-meshes), [explainer](https://app.cinevva.com/guides/automatic-rigging-explained)). The pages above do not publish a bone count; [ai-tools-evaluated.md](../image-to-model/ai-tools-evaluated.md) describes the result as a fixed, roughly 65-bone "mixamorig" skeleton, and its Mixamo FAQ source says Mixamo works only on bipedal humanoids.
- **Tripo:** T-pose, Mixamo-ready skeleton, preset animations (vendor claim) ([Tripo blog](https://www.tripo3d.ai/blog/rodin-alternative-all-in-one-workflow)).
- **Rodin:** quad 4K to 50K faces or triangle 2K to 500K, T/A-pose switch, PBR ([Scenario guide](https://help.scenario.com/en/articles/rodin-hyper3d-models-the-essentials/), [Runware topology](https://runware.ai/docs/models/hyper3d-rodin-gen-2/guides/topology-and-polygon-budget.md)).
- **MakeHuman:** the model to copy in spirit: one all-quad base mesh (about 14,766 faces), blended morph targets (height, weight, age, muscle), targets limited to regions ([target docs](https://static.makehumancommunity.org/assets/creatingassets/maketarget/targets.html)). License is split: the code is AGPL (MPFB2 code is GPL), but the core assets are CC0, and since the 2020 license change that includes the base mesh and targets, so they may be used [checked 13 Dec 2026: https://static.makehumancommunity.org/about/license.html; https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html, stored copy].
- **VRoid / Ready Player Me:** template body + slider morphs + part swaps (hair, outfits) on one fixed skeleton. Same idea as our parts-by-slot.

## Plan for our Human Creator (procedural, like the animals)

1. **Skeleton first.** Our 21-joint biped, with lengths from sliders (height in meters, leg ratio, arm span, shoulder and hip width). Rest pose A or T.
2. **Body from the skeleton.** Sweep a ring of points along each bone; ring shape from a few control radii (front/side), smooth-blended at joints (shoulder, hip, neck) with signed-distance smooth union, then turn into an all-quad mesh. Same method as the animals.
3. **Morph sliders.** Our own targets: weight, muscle, age, belly, chest, face shapes. Each is a vertex offset field on the template, blended by adding.
4. **Hands and head.** Fingers as separate chains (no fusing); head from a parametric face (jaw, cheek, brow, nose, ear controls).
5. **Weights.** Known bone per ring, so weights are exact; blend zones smoothed by geodesic distance (heat-style falloff) at joints.
6. **Opened models (not ours).** Auto-guess joints: slice the mesh horizontally; crotch = where one slice becomes two; armpits = where arm slices split off; knees/elbows at half length; chin from the neck's thinnest slice. Then show Mixamo-style markers to drag, symmetry on.
7. **Clothes and gear by slot,** separate meshes on the same skeleton.
8. **Faces count and tiers** with our simplifier; export GLB.

Every slider is drag-or-type with no max; defaults give an average adult in A-pose.
