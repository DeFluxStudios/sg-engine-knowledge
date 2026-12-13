# Commercial tools

## Adobe Substance 3D Designer (closed source, subscription)
- The user sees a node graph, a 2D view of the selected node and a 3D view of the finished material. [search]
- Two levels of node: atomic nodes (blend, levels, transform, gradient map, the FX-Map scatter node) and library nodes built from them (noises, patterns, tile generators, edge detect, slope and directional blur). [search; the overview page https://helpx.adobe.com/substance-designer/using/nodes-overview.html refused the fetch with 403 again on 2 Nov]
- Output size: powers of two on a log scale (7 = 128 pixels, 13 = 8192). Graphs default to "Relative to parent", nodes to "Relative to input", bitmap nodes to "Absolute"; relative offsets run -12 to +12. Adobe's publishing guide says graphs should stay relative so the host app picks the size, and bitmap nodes should be absolute or the picture is saved at 256 x 256; the Publish dialog shows a yellow warning for a graph that is not relative. [read 2 Nov: https://experienceleague.adobe.com/en/docs/substance-3d-designer/using/substance-graphs/output-size, https://experienceleague.adobe.com/en/docs/substance-3d-designer/using/substance-graphs/publishing-substance-3d-asset-files-sbsar]
- 4096 x 4096 is not a Designer default: one forum user had set their own graph to 4096 x 4096 through an absolute input. [read 2 Nov: https://community.adobe.com/questions-50/output-at-lower-resolutions-or-editing-parameters-on-multiple-nodes-626297; corrected]
- Presets: the author exposes chosen settings as graph inputs and saves named presets. The graph is published as a sealed .sbsar file that keeps those controls (static settings are hidden after publishing); Painter, Unity and Unreal can regenerate it at runtime. [exposed and static settings read 2 Nov on the publishing page; presets and runtime regeneration still search]
- Export: one picture per map (base color, normal, roughness, metallic, height, ambient occlusion) or the .sbsar file. [search]
- Tiling: seamless by default because generators wrap at the edges. There is no single material-wide tiling control; a community expert's answer is one Transform 2D node per output, or doubling the parent size. [read 2 Nov: https://community.adobe.com/questions-50/need-help-change-uv-scale-in-substance-designer-for-all-maps-at-once-625649]
- Complaints (forum reports, may be older versions): changing an early control rebuilds everything after it; switch nodes still compute the ignored branch; color nodes about twice as slow as grayscale; heavy grunge noises are slow; big graphs become a tangle of wires. Steep learning curve and subscription price. [recall; the three Polycount threads in sources.md refused the fetch with 403 on 2 Nov]

## Adobe Substance 3D Sampler (closed, subscription)
- Adobe's home page says Sampler lets you "capture, process and augment your materials, models and lights" and calls it accessible; it does not name photos or scans and makes no easier-to-learn claim. [read 2 Nov: https://experienceleague.adobe.com/en/docs/substance-3d-sampler/using/home; corrected]
- Works as a stack of filters on a photo or base material, not a graph. [recall; not on the home page] This is the model our layer list already follows.
- Lists "Image to Material (AI Powered)". [read 2 Nov] Out of scope under owner rules; noted only so we do not copy it.

## Filter Forge (closed, one-time license, Windows and Mac, Photoshop plugin)
- Sold for a single payment with a non-expiring license, $12 to $409 by edition. [read 2 Nov: https://alternativeto.net/software/filter-forge/about]
- Library size depends on who counts: about 6,700 free effects (AlternativeTo), 6,900 textures in version 10 (Daz listing), 12,955 user-made filters and 14,093 in the version 13 trial (FileHorse). [read 2 Nov: https://alternativeto.net/software/filter-forge/about, https://www.daz3d.com/filter-forge-100-professional-win, https://mac.filehorse.com/download-filter-forge/]
- Any filter opens in a node Filter Editor to examine and change, no coding. Outputs diffuse, bump, specular and normal maps; "all are anti-aliased and most are seamlessly tiled". Version 14 adds WEBP and AVIF import and export. The Daz listing adds PBR packing for Unity and Unreal. [read 2 Nov: FileHorse, Daz; corrected, the page lists diffuse, bump, specular and normal, not albedo and roughness]
- Lesson: most users pick a preset and tweak it. A large, openable preset library drives use. [inference]
- Renders on the main processor, slow at large sizes. [recall]

## InstaMAT (closed)
- Free "Pioneer" license for individuals and small businesses, commercial use allowed with attribution; paid seats from $8 a month or $489 perpetual. [read 2 Nov: https://beforesandafters.com/2024/07/09/instamat-provides-alternative-to-substance-3d-tools-for-texturing-and-material-and-asset-creation/, https://abstract3d.com/?p=3896; exact eligibility not stated on either page]
- A Substance-style rival: material graphs, over 1,000 procedural materials, layer-based texturing, painting that survives mesh and UV changes, batch automation, and "Materialize Image" (photo to editable procedural material). [read 2 Nov: same two pages]

## What to take
- One master size; every step relative to it.
- Named presets with a short list of exposed sliders.
- One picture per map plus engine material setups.
- Avoid: full rebuilds on every change, computing ignored branches, no whole-material tiling control, wire tangles.
