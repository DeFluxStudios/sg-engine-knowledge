# Rigging and animating animals

Research of 2 Nov 2026 for the Creature Creator and the running game. Why now: FoxCraft 2.0 (fox and raccoon heroes, herds) and Pastry Cats need animals that walk well. The 22 Sep finding said the whole pipeline was one 21-joint two-legged skeleton. That is out of date: animals now have one fixed 22-joint four-legged skeleton copied from the Khronos Fox, and nothing more (see `04-engine-today.md`).

Tags in every file: [read 2 Nov] means the page was opened on 2 Nov 2026 and says what we claim; [search] means taken from a search summary only (some pages refused us; see sources.md); [recall] means prior knowledge, verify before relying on it; [inference] means our own engineering estimate; [code] means read in the smokingames workspace at commit e0b704b, with file:line.

Files:
- 01-rigging-tools.md: Rigify, Auto-Rig Pro, Advanced Skeleton, Cascadeur, one-click riggers (Mixamo, AccuRIG, ML riggers), Unreal Control Rig, Spore, Rain World
- 02-auto-rigging-methods.md: skeleton templates as data, Pinocchio fitting, the fit score, heat and inside-the-body weights, skeletons with no template
- 03-gaits-feet-and-solvers.md: gait tables, stride by distance, gait choice by speed, foot placement, body tilt, spine and tail springs, leg solvers, browser cost
- 04-engine-today.md: what our engine has today, compared against the above (feet, tilt, springs, blending and gaits updated 6 Dec 2026, v203)
- 05-build-plan.md: ranked build plan; each step says what the user sees, the Studio control and default, and a check that fails first
- sources.md: every URL, its license and how it was checked

Owner rules for anything built from this: procedural only (no ML riggers such as RigNet, UniRig, Meshy, Tripo, Anything World, or Cascadeur AutoPosing); our own code (GPL tools such as Rigify and CGAL may be studied, never copied); no purchases; every option is a Studio control with a default; drag-or-type numbers with no max; plain words, American spelling.

Common conclusion: every serious tool starts from a template skeleton made of reusable limb kinds; the user fits it and the tool generates. Motion comes from clips plus foot placement at run time. The two gaps nobody fills well are an editable gait table (walk, trot, gallop timing as numbers) and a check that the chosen body type matches the mesh. Both are cheap for us. Spore (Hecker et al. 2008) is the best single model for animating bodies nobody has seen before.
