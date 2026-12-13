# Skin bending at joints

Research of 2 Nov 2026. Owner request: "start each one on its own workflow". Why now: Person maker clothing clips because the skin folds into itself at the armpit, hips and neck (smokingames branch `fix/person-quality`, commits c12a484 and d96b1ca).

Question: how do tools and games keep skin from folding into itself when a joint bends? The answers fall into four groups: better skinning maths, helper bones, corrective shapes, and smoothing or volume-keeping passes.

Tags in every file: [verified] or [read 2 Nov] read on the source page (every link was opened on 2 Nov; corrections are marked "corrected"); [search 2 Nov] the page refused our reader, so only a search summary was seen; [search] from a search summary or abstract only, the full source was not read; [recall] well-known practice or prior knowledge with no page checked this pass, verify before building on it; [inference] our own engineering reasoning.

Terms used throughout (each explained once here):
- **Skinning**: moving each mesh point (vertex) with the bones it is tied to.
- **Weight**: how much one bone moves one vertex; a vertex's weights add up to 1.
- **Linear skinning** (linear blend skinning): average the bones' full move-and-turn matrices by weight. What three.js does.
- **Dual quaternion skinning**: average the bones' turns and moves stored as 8 numbers, then rescale; keeps volume.
- **Helper bone**: an extra bone that no animation drives; a rule moves it from other bones.
- **Corrective shape** (morph target, blend shape): a stored set of vertex offsets that fades in at a given pose.
- **RBF** (radial basis function): a way to blend stored key poses by how close the current pose is to each.

Files:
- 01-skinning-methods.md: why linear skinning collapses; dual quaternion; centers of rotation; Delta Mush and Direct Delta Mush; heavier volume methods; browser cost of each
- 02-tools.md: Maya, Blender, Unreal and MetaHuman, Unity, Godot, Daz, Character Creator, Houdini, AAA games: what the user sees, defaults, weak points
- 03-helpers-and-correctives.md: twist bones, half-angle bones, push bones, pose-driven corrective shapes, making shapes procedurally, clothing that carries the body's fixes
- 04-engine-today.md: what our engine has (smokingames `fix/person-quality` d96b1ca and main tree e0b704b) and what is missing
- 05-build-plan.md: ranked build plan, each step with what the user sees, Studio control and default, and a check that fails first
- sources.md: every URL, its license, and how it was checked

Owner rules for anything built from this: procedural only (no AI or machine-learned shapes); our own code (GPL tools such as Blender studied from docs only, never copied; MIT code may be ported with credit); no purchases; every option a Studio control with a recommended default; plain labels, no capped sliders; American spelling.

Common conclusion: the biggest single fault is not a missing method but a mismatch. The Person maker poses with dual quaternion skinning in its own code and tests, but three.js r128 draws every character with linear skinning, so players very likely see the collapse the tests never measure (04-engine-today.md). Step 1 of the plan is to make the game draw what the tests check; then add helper bones, then centers of rotation, then baked corrective shapes for cheaper detail levels.
