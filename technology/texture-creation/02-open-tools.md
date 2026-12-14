# Open and free tools

## Material Maker (free, MIT, built on Godot)
- License: LICENSE.md is the plain MIT License; the README adds "Unless otherwise specified, files in this repository are licensed under the MIT license", so check each file's header before reusing it. [read 2 Nov: https://github.com/RodZill4/material-maker, https://raw.githubusercontent.com/RodZill4/material-maker/master/LICENSE.md]
- "Over 200 nodes"; new nodes by grouping nodes or writing GLSL. [read 2 Nov: https://www.materialmaker.org/] The node groups (noise, pattern, SDF, transform, filter, math, workflow) and Godot's GraphEdit are [recall]. The site does not say "GPU" in words; GLSL nodes imply shaders. [read 2 Nov]
- Joins per-pixel nodes into one shader and stores a picture ("buffer" node) only where a node must read its neighbors (blur, warp). [recall; not on the repo front page; check in the source before relying on it] This is the model we should follow.
- Export: pictures plus material setups for Blender, Godot, Unity, Unreal 4 and Unreal 5; batch export of .ptex files from the command line. [read 2 Nov: https://www.linuxlinks.com/material-maker-procedural-texture-authoring-3d-painting-tool/; the official site names Godot, Unity and Unreal]
- Experimental painting with procedural brushes; a Community Library of hundreds of shared materials, nodes, brushes and environments. [read 2 Nov]
- About 221 issues listed on GitHub at fetch time. [read 2 Nov]

## Blender texture nodes (free, GPL)
- Noise, Voronoi, Wave, fractal (Musgrave, merged into the Noise node in Blender 4.1), Brick, Checker, Gradient, ColorRamp, Math, Mix; evaluated live in the renderer and baked to pictures for games. [recall]
- The noises do not tile. The old fix is the 4D loop: map (x, y) to (sin x, cos x, sin y, cos y) and sample 4D noise, which loops both ways; a cylinder bake tiles one way only and a torus bake stretches. [search; both OpenGameArt pages refused the fetch with 403 on 2 Nov: https://opengameart.org/forumtopic/seamlessly-tiled-procedural-texture-generation, https://opengameart.org/node/4508]
- The paid SeamlessTex add-on ($9.99, Blender 4.2 LTS and later) blends the edges over about 5 to 10% of the size (default border 64 pixels), falls back to Mirror Tile (always seamless, four times the memory) and reports the measured seam error before and after. [read 2 Nov: https://superhivemarket.com/products/seamlesstex-procedural-to-seamless-pbr/docs] Paid, so study only.
- License: Blender is GPL; study behavior, never copy code. The Cycles renderer is Apache 2.0. [read 2 Nov: https://github.com/blender/cycles lists Apache-2.0; the projects.blender.org LICENSE file timed out]

## ArmorPaint and ArmorLab (source zlib/libpng, builds $16 to $20)
- ArmorPaint paints on the model; source under "The zlib/libpng License", which allows commercial reuse. Binaries are paid: $19 minimum on itch.io, about 16 euros as a one-time donation per AlternativeTo. [read 2 Nov: https://raw.githubusercontent.com/armory3d/armortools/main/license.md, https://armory.itch.io/armorpaint, https://alternativeto.net/software/armor-paint/about] The source has since moved to the armory3d/armory repo, under its /paint folder, with the same zlib/libpng license; itch.io still lists the $19 minimum, and the newest version shown is 12alpha [checked 13 Dec 2026: https://github.com/armory3d/armory, https://armory.itch.io/armorpaint].
- The AI parts (text or photo to texture, inpainting, upscaling, run locally) are now listed on armorpaint.org itself, which recommends at least 6 GB of video memory for them; the Bottin page lists the same AI tools under ArmorLab but gives no memory figure. Out of scope under owner rules; only the node and painting layout may be studied. [read 2 Nov: https://armorpaint.org, https://lebottinlinux.vps.a-lec.org/Bottin_0-C_files/ArmorPaint___ArmorLab-16293.html; corrected, the 6 GB figure is from armorpaint.org]

## Photo-to-texture tools
- PixPlant (paid, listed as discontinued) made photos seamless and made 3D maps from them. [read 2 Nov: https://alternativeto.net/software/substance-designer; corrected source, the Substance Alchemist page cited before does not mention PixPlant]
- Materialize (Bounding Box Software) made height, normal, smoothness and AO from a photo, one slider page per map. Its LICENSE file is the GNU General Public License version 3. [read 2 Nov: https://raw.githubusercontent.com/BoundingBoxSoftware/Materialize/master/LICENSE; corrected, it was listed only as "free"] GPL: study behavior only, never copy its code.
- These match our existing "From photo" features; the procedural steps (height from brightness, removing large shading, edge blend) need no AI.

## Runtime generation in games [recall]
- Demoscene tools (.kkrieger, Farbrausch's werkkzeug) built all textures from small step graphs at load time.
- Substance's engine regenerated .sbsar materials inside Unity and Unreal.
- Both prove "ship the recipe, make the pixels on the player's machine". We already store the recipe next to the maps.
