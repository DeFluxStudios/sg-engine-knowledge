# Meshy's humanoid stages and our procedural version

> Shorter copy of [Meshy-style humanoids versus procedural](../../comparisons/meshy-humanoids-procedural.md); that page is the one kept up to date.

Meshy facts come from the sources at the end; Meshy's stages run on learned models, and we re-implement each one with plain geometry, no AI. The "Our version" column is our proposal. Every stage ends up as a Studio control with a recommended default.

| Stage | What Meshy does | What it solves | Our version |
|---|---|---|---|
| Preview | Text or a picture gives an untextured mesh first | Check the shape cheaply before texturing | A live gray body driven by sliders, rebuilt as you drag |
| Pose | `pose_mode`: A-pose or T-pose | Rigging needs a neutral, symmetric pose | Build the body straight in its rest pose. A or T, default A |
| Refine | A second pass textures the chosen preview | Keeps shape and look separate | The Coat tab; a coat-only edit never rebuilds the shape |
| Remesh | `target_polycount` 100 to 300,000 (default 30,000), quad or triangle | Generated meshes come out messy and dense | Our template is all quads from the start. A face-count number with no max runs our existing simplifier |
| Texture | Color plus roughness, metal and normal maps | Realistic surfaces | Procedural skin and cloth; color and bump baked from the same noise so they match |
| Rig | Humanoids and four-legged only. Markers on chin, shoulders, elbows, wrists, groin, knees, ankles. Symmetry on, height in meters. In the web app, a model over 300,000 faces must be remeshed first; the rigging API takes at most 380,000 triangles (a quad counts as 2) [checked 13 Dec 2026: https://docs.meshy.ai/en/api/rigging]. No face bones or tails. Mixamo skeleton, FBX or GLB | Finding the joints on an unknown mesh | We build the body, so every joint is known exactly. For model files you open: Mixamo-style markers with a first guess from mesh slices |
| Animate | Walk and run on the Mixamo skeleton | Reuse motion on any body | Output our 21-joint biped with the existing bone names, so every library move plays; a retarget map for outside skeletons |

## Known Meshy faults and how we avoid them
Fault list below is from user reports and the rigging explainer in the sources, not tested by us.
- **Fused fingers, gear merged into the body:** each finger is its own chain; clothes and gear are separate parts by slot.
- **Lighting baked into the color:** our color maps carry no light. The Coat tool can add a "remove shading" step for photo coats.
- **Bodies that all look alike:** our sliders have no cap.
- **Rigging fails on odd proportions or broken meshes:** weights come from our own skeleton, not from fitting one to a mesh.

## Other tools
- **Mixamo:** you place markers, a template skeleton is fitted, then weights are added.
- **Tripo:** claims a T-pose, Mixamo-ready rig with preset moves (vendor claim, not checked).
- **Rodin:** quad 4K to 50K faces or triangle 2K to 500K, T or A pose switch, PBR textures.
- **MakeHuman:** closest in spirit: one all-quad base mesh (about 14,766 faces, figure not re-checked against MakeHuman's files) plus blended shape targets limited by region. Its code is AGPL, but its core assets are CC0, a public-domain dedication (since 2020 that includes the base mesh and targets, per MakeHuman's license FAQ, read from a stored copy: https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html); an earlier version of this note called the targets AGPL. We still write our own code and copy none of its code [checked 13 Dec 2026: https://static.makehumancommunity.org/about/license.html].
- **VRoid, Ready Player Me:** not researched in depth; generally a template body with slider shapes and swappable parts on one fixed skeleton, like our parts by slot.

## Sources
[Meshy text-to-3D API](https://docs.meshy.ai/en/api/text-to-3d), [Meshy rigging guide](https://docs.meshy.ai/en/webapp/guides/3d-model/rigging), [Meshy rigging API](https://docs.meshy.ai/en/api/rigging), [Atlas Cloud Meshy listing](https://www.atlascloud.ai/models/meshy-v7/text-to-3d), [arXiv 2508.08467](https://arxiv.org/pdf/2508.08467), [CG Channel on Mixamo](https://www.cgchannel.com/2012/06/mixamo-makes-auto-rigger-free-for-low-poly-meshes), [rigging explainer](https://app.cinevva.com/guides/automatic-rigging-explained), [Tripo blog](https://www.tripo3d.ai/blog/rodin-alternative-all-in-one-workflow), [Scenario Rodin guide](https://help.scenario.com/en/articles/rodin-hyper3d-models-the-essentials/), [Runware Rodin topology](https://runware.ai/docs/models/hyper3d-rodin-gen-2/guides/topology-and-polygon-budget.md), [MakeHuman targets](https://static.makehumancommunity.org/assets/creatingassets/maketarget/targets.html)
