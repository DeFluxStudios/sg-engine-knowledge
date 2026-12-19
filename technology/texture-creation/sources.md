# Sources (2 Nov 2026)

Every URL below was opened on 2 Nov. Tags: [read 2 Nov] = the page opened and says what our files claim; [corrected] = opened, our claim changed to match; [403] or [too large] or [timeout] = could not be opened, the claim keeps its search or recall tag; [wrong link] = the page is about something else.

## Licenses of the tools
| Tool | License (checked 2 Nov) | May we |
|---|---|---|
| Substance 3D Designer, Sampler | Closed, subscription | Read public docs for ideas |
| Filter Forge | Closed, one-time non-expiring license, $12 to $409 | Read public docs for ideas |
| InstaMAT | Closed; free Pioneer license with attribution, paid seats | Read public docs for ideas |
| Material Maker | MIT (LICENSE.md); README: "unless otherwise specified" | Study and reuse with credit, check each file header |
| Blender | GPL | Study behavior only, never copy |
| Cycles | Apache 2.0 (GitHub mirror listing; LICENSE file timed out) | Readable; reuse with notice |
| ArmorPaint / ArmorLab | zlib/libpng (license.md); builds paid, $19 minimum on itch.io; AI parts out of scope; source now lives in armory3d/armory under /paint, license unchanged [checked 13 Dec 2026: https://github.com/armory3d/armory] | Study layout only |
| Materialize (Bounding Box) | GPL version 3 (LICENSE file) | Study behavior only, never copy |
| three.js NormalMapShader | MIT | Already in our stack |
| Ashima / Gustavson webgl-noise | MIT (LICENSE: Ashima Arts 2011, Stefan Gustavson 2011-2016) | Shippable with the notice |
| Shadertoy snippets | Default CC BY-NC-SA unless stated [recall] | Do not ship; reimplement from articles |
| JCGT papers (Burley, Mikkelsen) | Published maths; Mikkelsen's reference code (mmikk/hextile-demo) is MIT [checked 13 Dec 2026: https://raw.githubusercontent.com/mmikk/hextile-demo/main/LICENSE]; Burley's sample code license still unknown | Our own code from the paper; legal check on patents before step 12 ships |

## License files opened
- https://raw.githubusercontent.com/RodZill4/material-maker/master/LICENSE.md [read 2 Nov] MIT
- https://raw.githubusercontent.com/armory3d/armortools/main/license.md [read 2 Nov] zlib/libpng (old repo; the source moved)
- https://github.com/armory3d/armory [checked 13 Dec 2026] ArmorPaint is now the /paint folder there; its license.md is still zlib/libpng
- https://raw.githubusercontent.com/ashima/webgl-noise/master/LICENSE [read 2 Nov] MIT
- https://raw.githubusercontent.com/BoundingBoxSoftware/Materialize/master/LICENSE [read 2 Nov] GPL 3
- https://github.com/blender/cycles [read 2 Nov] Apache-2.0; https://projects.blender.org/blender/cycles/raw/branch/main/LICENSE [timeout]

## Opened and confirmed or corrected
- https://experienceleague.adobe.com/en/docs/substance-3d-designer/using/substance-graphs/output-size [read 2 Nov]
- https://experienceleague.adobe.com/en/docs/substance-3d-designer/using/substance-graphs/publishing-substance-3d-asset-files-sbsar [read 2 Nov]
- https://github.com/RodZill4/material-maker [read 2 Nov; buffer-node claim not on the page]
- https://www.materialmaker.org/ [read 2 Nov]
- https://threejs.org/docs/pages/module-NormalMapShader.html [read 2 Nov]
- https://community.adobe.com/questions-50/output-at-lower-resolutions-or-editing-parameters-on-multiple-nodes-626297 [corrected: 4096 was one user's own setting, not a default]
- https://community.adobe.com/questions-50/need-help-change-uv-scale-in-substance-designer-for-all-maps-at-once-625649 [read 2 Nov]
- https://www.linuxlinks.com/material-maker-procedural-texture-authoring-3d-painting-tool/ [read 2 Nov]
- https://alternativeto.net/software/substance-designer [read 2 Nov; this is the real source for PixPlant "discontinued"]
- https://superhivemarket.com/products/seamlesstex-procedural-to-seamless-pbr/docs [read 2 Nov; $9.99]
- https://alternativeto.net/software/filter-forge/about [read 2 Nov]
- https://mac.filehorse.com/download-filter-forge/ [corrected: maps are diffuse, bump, specular, normal; 12,955 user filters]
- https://www.daz3d.com/filter-forge-100-professional-win [read 2 Nov; 6,900 textures in version 10]
- https://armorpaint.org [corrected: AI features and the 6 GB figure are on this page]
- https://armory.itch.io/armorpaint [read 2 Nov; $19 minimum, zlib]
- https://alternativeto.net/software/armor-paint/about [read 2 Nov]
- https://lebottinlinux.vps.a-lec.org/Bottin_0-C_files/ArmorPaint___ArmorLab-16293.html [corrected: no video memory figure here]
- https://beforesandafters.com/2024/07/09/instamat-provides-alternative-to-substance-3d-tools-for-texturing-and-material-and-asset-creation/ [read 2 Nov]
- https://abstract3d.com/?p=3896 [read 2 Nov; InstaMAT prices]
- https://alternativeto.net/software/substance-alchemist/ [corrected: does not mention PixPlant or Materialize; no longer cited for them]
- https://experienceleague.adobe.com/en/docs/substance-3d-sampler/using/home [corrected: no photo or easier-to-learn claim; lists AI Image to Material]
- https://unity.com/vn/blog/engine-platform/procedural-stochastic-texturing-in-unity [corrected: three samples confirmed; hex grid not on the page]
- https://arxiv.org/html/2502.13945v1 [read 2 Nov] "GPU-Friendly Laplacian Texture Blending": blends using mipmap levels, no precomputation; a possible later alternative for step 12
- https://github.com/mrdoob/three.js/blob/master/examples/webgl_materials_normalmap.html [read 2 Nov; half float is for the composer target]
- https://discourse.threejs.org/t/using-shader-material-as-texture/30042 [read 2 Nov; render to target, use target.texture]
- https://discourse.threejs.org/t/webgl-normal-map-issue/2531 [read 2 Nov; normal map artifacts, fine detail and precision, no fix]
- https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-22-baking-normal-maps-gpu [read 2 Nov; baking high-poly to low-poly by ray casting, not height to normal]

## Wrong link
- https://godotengine.org/asset-library/asset/edit/2158 [wrong link: asset 2158 is "MusicPlayer", not Material Maker]

## Could not open
- https://helpx.adobe.com/substance-designer/using/nodes-overview.html [403]
- https://polycount.com/discussion/comment/2271526 [403]
- https://polycount.com/discussion/comment/2275632 [403]
- https://polycount.com/discussion/comment/2273790 [403]
- https://opengameart.org/forumtopic/seamlessly-tiled-procedural-texture-generation [403]
- https://opengameart.org/node/4508 [403]
- https://forums.luxcorerender.org/viewtopic.php?p=24917 [403]
- https://www.scitepress.org/Papers/2021/102046/102046.pdf [too large]
- https://www.jcgt.org/published/0008/04/02/paper.pdf [too large; title, authors and 1D tables confirmed by search]
- https://jcgt.org/published/0011/03/05/paper.pdf [too large; title, author and method confirmed by search]
