# Texture creation

Research of 2 Nov 2026 for the Texture Creator. Owner request: "start each one on its own workflow"; the Texture Creator had no research behind it. Covers procedural texture tools (Substance 3D Designer and Sampler, Material Maker, Blender texture nodes, Filter Forge, ArmorPaint and ArmorLab, InstaMAT, photo-to-texture tools), the methods under them, and a ranked build plan.

Tags in every file: [read 2 Nov] = opened and read on the source page (older [verified] tags were replaced); [search] = from a search summary only; [recall] = prior knowledge, still to be checked; [inference] = our own engineering judgment. SmokinGames claims cite files in the smokingames workspace (read only, at e0b704b).

Files:
- 01-commercial-tools.md: Substance 3D Designer, Sampler, Filter Forge, InstaMAT: what the user sees, presets, tiling, export, complaints
- 02-open-tools.md: Material Maker (MIT), Blender texture nodes (GPL; Cycles Apache 2.0), ArmorPaint and ArmorLab (zlib/libpng), photo-to-texture tools (Materialize is GPL 3), photo-to-texture tools, runtime generation in games
- 03-methods.md: how a node texture tool runs, step families, the maths in plain words
- 04-tiling-and-browser-speed.md: seamless results, hiding repeats (hex tiling), GPU baking in three.js, memory, export
- 05-engine-today.md: what our Texture Creator has today and what is missing
- 06-build-plan.md: ranked build plan, each step with what the user sees, Studio control and default, and a check that fails first
- sources.md: every URL with how it was checked, and the license of each source

Owner rules for anything built from this: procedural only, never AI or ML generation; our own code (GPL tools studied, never copied); no purchases; every feature a Studio control with a default; labels only; drag-or-type numbers with no max; plain words; American spelling.

Common conclusion: every leading tool is a graph of small picture steps (generators, scatter, adjustments, blends, map makers), seamless by default, with one master size, a library of editable presets and one picture per map on export. Our maker already has the seamless core and presets as a layer list. The biggest gaps are a metal map and export choices, more filters (warp, curves, slope blur, edge and distance), and a way to reuse and branch steps.
