# Building characters from parts

Research of 2 Nov 2026 for the Character Creator and Creature Creator. Owner request: there is no way to resize or normalize parts, and hundreds of bodies are the same Kenney body recolored. Topic: modular kits, fitting and resizing parts, sliders on bodies built from parts, and part catalogs.

Tags in every file: [S] from a search-result copy only, page not opened this pass; [K] prior knowledge or our own engineering, needs a source before anyone relies on it; [M] measured or read in the SmokinGames code (file:line, smokingames at e0b704b). [read 2 Nov] the page was opened on 2 Nov 2026 and says what we claim. Most outside sources were opened on 2 Nov; sources.md lists the few that refused us or were down.

Files:
- 01-modular-kits.md: Synty Sidekick, Quaternius, Kenney, Universal LPC: what a kit must share for parts to work together
- 02-fitting-parts-to-a-body.md: Roblox cages, BodySlide, Character Creator 4, Daz, three.js rebinding, Unreal's three methods, deformation transfer
- 03-sliders-on-part-bodies.md: MakeHuman, UMA, Unreal Mutable, The Sims 4, Spore; blend shapes, bone-length sliders, moving joints with the shape
- 04-weights-and-browser-speed.md: automatic weights (heat, bounded biharmonic) and draw-call, morph and merge costs in three.js
- 05-engine-today.md: what our engine has, measured, compared with the tools, and the eight gaps
- 06-build-plan.md: ranked build plan, each step with what the user sees, Studio control and default, and a test that fails first
- sources.md: every URL with its license and how it was checked

Owner rules for anything built from this: procedural only (no AI or ML generation, no learned data such as SMPL), our own code (GPL, AGPL and MPL code may be studied, never copied), no purchases, every feature a Studio control with a default, labels only, drag-or-type numbers with no max, American spelling.

Related notes, not repeated here: `../forges-today.md`, `../blender-rigging-animation.md`, `../../technology/procedural-humanoids/`, `../../technology/prop-creation/modular-building-kits.md`, `../../procedural/stylized-creatures/`.

Common conclusion: parts mix only when they share one skeleton, one rest pose and one unit of size. Variety then comes from shape (bone-length sliders, shape sliders carried onto every part, procedural taper and bulge), not from more recolors. Our engine already cuts, snaps and rigs parts; what it lacks is a Normalize step on import, sizing along one direction, and sliders that work on a body built from parts.
