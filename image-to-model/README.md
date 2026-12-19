# Image to model, with no AI in the pipeline

This folder works out how to turn a picture (or a few pictures, or a sketch) into a game-ready, rigged model **without** a machine-learning model anywhere in the pipeline. The approach: list every decision an AI image-to-3D tool makes, then replace each one with a measurement, a fixed rule, a template, or a plain question to the user, so the same inputs always give the same model.

Read in this order:

| File | What it holds |
|---|---|
| [ai-tools-evaluated.md](ai-tools-evaluated.md) | Hunyuan3D, TRELLIS, TripoSR/TripoSG, Meshy, ComfyUI, SF3D, InstantMesh, UniRig and other riggers: stages, licenses, hardware, failures, and the 24 decisions they make (D1 to D24) |
| [tooling-environments.md](tooling-environments.md) | What each AI tool needs installed, the license of every dependency, hosted API terms, costs, security, and why none is cleanly usable by a commercial engine |
| [classical-methods.md](classical-methods.md) | The non-AI method for each stage (cut-out, view, shape, parts, meshing, remeshing, UVs, texture, rigging, animation), with code and licenses |
| [procedural-characters.md](procedural-characters.md) | High-quality procedural humans and creatures: CC0 body bases with morph sliders, smooth surfaces, clean deformation, license red flags |
| [decision-rulebook.md](decision-rulebook.md) | The standard: every decision D1 to D24 mapped to a rule with defaults and a check, category templates, the stage-by-stage pipeline, the recipe format, quality gates, limits and build order |
| [smokingames-tools-today.md](smokingames-tools-today.md) | Inventory of the SmokinGames tools that matter for this pipeline |
| [mmobuilder-tools-today.md](mmobuilder-tools-today.md) | Inventory of the mmobuilder tools (none are needed by the pipeline) |
| [evaluation-against-our-tools.md](evaluation-against-our-tools.md) | The research checked against our code: what holds, what is already done, what is missing, and a corrected build order |
| [brief-for-cloud.md](brief-for-cloud.md) | One page of our functions, data shapes and engine rules for the cloud agent, plus its next task |
| [objects-from-photos.md](objects-from-photos.md) | Furniture, houses and objects from photos by classic geometry, with sources; a one-table summary is in [photo-to-object-modeling.md](../technology/animated-objects/photo-to-object-modeling.md) |
| [code/README.md](code/README.md) | Standalone code drafts for the first build steps (recipe, cut-out, measurements, closest base, quality gate), with tests |
| [data/parts-manifest-shape.md](data/parts-manifest-shape.md) | The real shape of the parts and creature manifests, plus the per-base table `character-bases.json` used by the code drafts |

All thresholds in the rulebook are proposed starting values, not measured results. Anything about the SmokinGames code is marked "needs local check".
