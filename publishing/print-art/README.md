# Print art export

Research of 2 Nov 2026. Owner request: fill the knowledge gap for exporting print art from the engine for merch. The owner owns a T-shirt press (heat-transfer vinyl today, per smokingames `docs/games/pastry-cats/business-plan.md:22`), and Print art (Cricut SVG) has been live since v149. This folder covers what else a print shop or press needs: DTF transfers, sublimation, screen print, print-size transparent PNGs, color spaces, vector files, poses and turntables.

Tags used in every file: [read 2 Nov] means the page was opened on 2 Nov 2026 and the claim checked against it; [would not open] and [dead] are explained in sources.md; [search] means taken from a search summary only; [recall] means prior knowledge, not checked this pass; [code] means read in the smokingames code at the file:line given (smokingames HEAD e0b704b, read only).

Terms, explained once:
- DPI (dots per inch): how many pixels land in one inch of the printed shirt. Print shops judge it at the final print size.
- DTF (direct to film): the art is printed on a clear film with a white ink layer behind it, then heat-pressed onto the shirt.
- Sublimation: ink turns to gas under heat and dyes polyester fibers. It has no white ink.
- Screen print: ink pushed through a mesh screen, one screen per ink color.
- Halftone: a picture made of dots of one ink, bigger dots for darker areas.
- sRGB and CMYK: the color system of screens (red, green, blue light) and of printing inks (cyan, magenta, yellow, black).
- ICC profile: a file that describes how one device shows color, so another device can match it.
- Bleed: extra art past the cut edge so no blank strip shows if the cut is a little off.
- RIP: the print shop's program that turns a picture into printer ink layers.

Files:
- 01-print-shop-requirements.md: what DTF, print-on-demand, sublimation and screen print shops ask for
- 02-engines-and-3d-tools.md: how Blender, CLO3D, Unreal, NVIDIA Ansel, game photo modes and character photo booths export pictures, and their weak points
- 03-methods.md: the maths and browser methods: tiled rendering, the PNG DPI chunk, alpha snapping, CMYK, vector tracing, halftones, dithering, poses, turntables, licenses
- 04-engine-today.md: what our engine has today (Print art v149, Store art, dev-only render tools), with file:line
- 05-build-plan.md: ranked build plan; each step gives what the user sees, the Studio control and default, and a test that fails first
- sources.md: every URL with how it was checked and its license where it matters

Owner rules for anything built from this: plain words, American spelling; procedural only, never AI or ML (so no AI upscaler such as Ansel RTX); our own code, no GPL code shipped (Blender, GIMP, Krita, Inkscape and Potrace may be studied from public docs and papers, never copied); no purchases; every option is a Studio control with a default; drag-or-type numbers with no max.

Main conclusion: v149 Print art solves one press method (vinyl cutting). The biggest gap is a full-color, print-size, transparent PNG with the DPI written into the file, rendered bigger than the screen in tiles. That one export serves DTF, print-on-demand shops and, flattened and mirrored, sublimation. Pose and camera presets, turntables, screen-print separations and curved vector paths come after it.
