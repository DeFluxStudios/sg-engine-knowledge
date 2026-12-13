# Layered clothing that stays outside a moving body

Research of 2 Nov 2026 for the Person maker in the Creature Creator. Owner report: shirts go into the skin when the person moves; the chunky preset is the worst. This folder covers how other character tools keep clothing outside the body, the procedural methods and maths behind them, what our engine does today (measured at smokingames e0b704b), and a ranked build plan.

Tags in every file: [read] the source page was opened; [search] only a search summary was seen; [recall] prior knowledge, must be fetched before relying on it; [measured] run against our code this pass. Sources were first gathered as [search] or [recall]; on 2 Nov the pages were opened and tags changed to [read 2 Nov] where the page confirmed the claim. `sources.md` lists each URL and how it was checked, including links that could not be opened.

Files:
- 01-character-tools.md: Roblox, Marvelous Designer, Character Creator 4, Daz Studio, MakeHuman, Second Life, Blender, VRoid Studio, MetaHuman add-ons
- 02-methods.md: eight procedural methods (hide the body, copy weights, bind to the surface, push-out shapes, cages, dual quaternions, depth tricks, cloth physics), with maths and browser cost
- 03-layers-and-licenses.md: stacking several garments, and the license and patent status of every source
- 04-engine-today.md: our outfit code with file:line, and the clipping counts measured per preset and pose
- 05-build-plan.md: ranked steps, each with what the user sees, Studio control and default, and a test that fails first
- sources.md: every URL with how it was checked

Owner rules for anything built from this: procedural only (no ML garment methods such as neural cloth), our own code (GPL and AGPL tools studied, never copied), no purchases, every option a Studio control with a default, drag-or-type numbers with no max, labels only, American spelling.

Common conclusion: no tool relies on one fix. Every one hides the skin under clothing, keeps a set gap, makes clothing follow the body's bones and shape, and stacks layers in order. Our engine only keeps the gap, once, in the rest pose.
