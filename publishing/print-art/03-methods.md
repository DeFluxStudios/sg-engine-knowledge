# 3. Methods, maths and browser limits

Our engine runs three.js (MIT) in the browser, so every method here is written for that. Estimates not measured are marked [recall].

## 3.1 Rendering bigger than the screen: tiles

- WebGL caps one render target at `MAX_TEXTURE_SIZE` / `MAX_RENDERBUFFER_SIZE`, often 8192 or 16384.
- Method (the same idea as Ansel's tiled capture, procedural):
  1. For each tile, `camera.setViewOffset(fullW, fullH, x, y, tileW, tileH)`.
  2. Render into a `WebGLRenderTarget` of tileW x tileH.
  3. Read the pixels back (`readRenderTargetPixels`) and copy them into the output rows.
  4. Afterwards `camera.clearViewOffset()` and restore the renderer size and `camera.aspect`.
- The view offset splits the camera exactly, so tiles meet pixel for pixel.
- Reference: HSF Phoenix PR #738 (merged 8 Dec 2025) does exactly this: reads the max texture size, splits into tiles, renders each with `camera.setViewOffset()`, restores renderer and camera afterward [read 2 Nov]. Its bugs: `camera.aspect` not updated in Stretch mode (fixed by setting width/height during capture and restoring it); a black image on Windows 10 Firefox once a size check was removed, not confirmed fixed in the thread. Phoenix is Apache-2.0 [read 2 Nov: LICENSE file]. Apache-2.0 allows reading and reuse with notice and includes a patent grant; we write our own anyway, it is short. three.js-hr-export (npm) is MIT [read 2 Nov: npm registry; the yarnpkg page showed nothing]. We write our own anyway; it is short.
- Seam traps [recall]:
  - Screen-space effects (bloom, ambient occlusion passes, outline passes, vignette, grain) see only their own tile. Default: post effects off for print. Option: render each tile with an overlap margin and crop it.
  - Freeze level-of-detail choice to the full-size camera, raise shadow map size once for the whole capture.
  - Line widths and point sizes in pixels must be multiplied by the scale.
  - Pause animation so every tile shows the same moment.

## 3.2 Transparent background without fringes

- `renderer.setClearColor(0x000000, 0)`, a render target with alpha, `scene.background = null`, fog off, tone mapping off or applied before alpha is written.
- `readRenderTargetPixels` returns the bottom row first: flip vertically.
- The drawing canvas premultiplies alpha (color already multiplied by see-through amount), which darkens soft edges. Read raw pixels from the render target instead.
- Alpha snap for DTF: render at 2x, average each 2x2 block (box filter), then set alpha to 255 if at least the threshold (default 50%) else 0. Clean edges, no faint pixels, no white halo.
- Soft shadows and glows for DTF: either drop them (Shadow off), dither them into solid dots (3.6), or bake them against the shirt color.
- Antialiasing alternative: MSAA render targets (`samples: 4` in WebGL2).

## 3.3 Memory and streaming the PNG

- A 3600 x 4800 RGBA image is 69 MB: fine. 10,000 x 10,000 is 400 MB: risky in one array [recall].
- Canvas limits [recall]: Chrome about 268 million pixels per 2D canvas, each side at most 32767 px; Safari and iOS about 16.7 million pixels total. A full-front 300 DPI shirt does not fit one iOS canvas.
- So never build one giant canvas. Stream tile rows straight into a PNG writer.
- greggman/dekapng streams rows with `addRow` into many Blobs, built for 16000 x 16000 [read 2 Nov: no LICENSE file shown on the repo page, so all rights reserved, study the README only; its old 23170 px limit was removed]. We write our own instead: the browser's `CompressionStream('deflate')` plus our own CRC32 and chunk writer, about 200 lines, no outside code.
- Run compression in a Worker so the Studio does not freeze.
- Time [recall]: each tile costs about one frame plus readback; a 4096 x 4096 readback is 64 MB and tens of milliseconds. A full-front print is about 4 tiles of 2048 x 2048 at 1x, well under a second before compression.

## 3.4 Writing the DPI into the PNG (pHYs chunk)

- `canvas.toBlob` writes no physical size, so print programs read 72 or 96 DPI and show the wrong inch size [recall; the tabnews article opened 2 Nov only says a PNG without pHYs declares no physical size, it does not name toBlob or 72/96 DPI. The plan step does not change: a file without pHYs has no stated size either way].
- The pHYs chunk goes after IHDR, before the image data [read 2 Nov: W3C PNG spec; pHYs must come before the first IDAT; 9 data bytes]:
  - 4 bytes pixels per unit across, 4 bytes pixels per unit down, 1 byte unit (1 = meter, 0 = unknown, aspect ratio only), then CRC32 over type and data.
  - Pixels per meter = DPI x 39.3701, rounded. 300 DPI = 11811.
- Also write an sRGB chunk (1 byte, rendering intent 0 = perceptual; 1 relative colorimetric, 2 saturation, 3 absolute colorimetric) so the shop knows the colors are sRGB; it must come before IDAT [read 2 Nov]. An iCCP chunk with a full profile is the alternative; the spec says sRGB should not be present when iCCP is, and iCCP wins if both are [read 2 Nov].
- The PNG format and these chunks are an open W3C spec: free to implement.

## 3.5 Color: sRGB to CMYK, only when a shop asks

- Browsers do no CMYK conversion.
- lcms-wasm (Matt DesLauriers) is a WebAssembly build of Little-CMS; wrapper MIT and Little-CMS 2 MIT [read 2 Nov: README says the wrapper is MIT and the Little-CMS submodule is MIT; workers are stated as expected to work, not tested]. Runs in Workers.
- You must supply ICC profiles. FOGRA39 and GRACoL profiles come from standards groups with varied license terms; do not ship one we have not checked.
- jsColorEngine is plain JavaScript with optional WebAssembly; its speed claims (faster than lcms-wasm) are the author's own [read 2 Nov]. License: MPL-2.0 (Mozilla Public License 2.0) [read 2 Nov: README 1.4.4]. MPL-2.0 is file-level copyleft: its files stay MPL and their source must be shared if we change and ship them. Under our own-the-code rule: study only, do not copy its code.
- No-profile maths, for a rough on-screen preview only: K = 1 - max(R,G,B); C = (1-R-K)/(1-K), same for M and Y. Never print from this.
- Recommendation: the default stays sRGB PNG. CMYK is a later option, only when the user loads a profile file. Prefer porting the Little-CMS ideas into our own code if we ever ship it, or use lcms-wasm since MIT allows it (owner decision).

## 3.6 Halftone and dithering (screen print and DTF soft edges)

- Halftone dots (AM screening, dots of varying size): for each output pixel rotate its position by the screen angle t: u = x cos t + y sin t, v = -x sin t + y cos t. Scale by LPI / DPI, take the distance to the nearest cell center, and fill if it is under the dot radius for that ink coverage. Round dot: r = sqrt(coverage / pi) x cell size. Elliptical dot: different x and y scale. Runs in a fragment shader, one pass per ink.
- Floyd-Steinberg error diffusion (1976): pass each pixel's rounding error to neighbors with weights 7/16, 3/16, 5/16, 1/16. Public knowledge. Runs on stitched rows, which arrive in order, so no tile seams.
- Ordered (Bayer) dithering: compare against a small repeating number table; fast, seam-free, shader-friendly.
- Index separation: match each pixel to the nearest ink in a small palette and dither between inks. This is the procedural form of what screen printers call index separation.
- Time [recall]: error diffusion on 17 million pixels in a Worker, about 100 to 300 ms per channel.

## 3.7 Vector export

- Best route for flat or toon art: render a flat-color image (we already do, `sg-print-art.js:405-488`), then trace each color region. All our own code.
- three.js `SVGRenderer` (MIT) draws every triangle as a polygon: huge files with thin gaps between triangles. Not suitable.
- Potrace (Peter Selinger, GPL version 2 or later; the name "Potrace" is his trademark and ports may use the name only with his permission) [read 2 Nov: Debian README]. sketch-potrace is GPL-2.0 and builds on JavaScript ports of Potrace [read 2 Nov]. Never copy either. We must not call our tracer "Potrace". The paper ("Potrace: a polygon-based tracing algorithm", 20 Sep 2003, opened 2 Nov) may be studied: (1) walk the black-white pixel boundaries; (2) find the polygon with fewest corners that stays within half a pixel of the path; (3) fit Bezier curves at corners that are not sharp, using a corner-angle limit ("alphamax"). We may use these ideas, never the code.
- imagetracerjs (Andras Jankovics, Unlicense: public domain) [read 2 Nov: The Unlicense, public domain]: palette reduction, one layer per color, edge paths, then line and quadratic curve fitting where error is under about 1 px. Usable, but "own the code" favors our own rewrite.
- Curve fitting in plain words: fit a curve through a run of points, find the farthest point from it, split the run there if it is beyond the limit; repeat (the Ramer-Douglas-Peucker idea, which our simplifier already uses for straight lines).
- Each palette color as one SVG layer is already a screen-print separation. A white underbase layer = all shapes merged and grown 1 px outward.

## 3.8 Poses and turntables

- Pose: stop a clip at a chosen time with `action.time = t; mixer.update(0)`, or apply a saved bone pose. A "Print pose" is a saved pose plus a camera.
- Turntable: orthographic camera on a circle, position (R cos(2 pi k/N), h, R sin(2 pi k/N)), looking at the bounding-box center. Fit the frame from the bounding sphere plus a margin so nothing is cut off at any angle.
- Outputs: a sprite sheet; separate PNGs in a ZIP (an uncompressed "stored" ZIP is about 100 lines of our own code); animated PNG (APNG uses ordinary PNG chunks acTL, fcTL, fdAT, so our PNG writer covers it).
- Print look: orthographic camera, flat or toon materials (three.js `MeshToonMaterial` with a gradient map), outline by the inverted-hull method (draw back faces only, pushed out along normals). Outline width in pixels = mm x DPI / 25.4, converted to world units through the orthographic frustum, so thickness is the same at any print size. No screen-space outline pass, so no tile seams.

## 3.9 License table

| Tool | What it is | License | What we may do |
|---|---|---|---|
| three.js | 3D library we already use | MIT | Use |
| Blender | 3D renderer | GPL | Study docs only |
| GIMP, Krita, Inkscape | Image, paint, vector editors | GPL | Study docs only |
| Potrace | Bitmap-to-vector tracer | GPL-2.0 or later, name trademarked | Study the paper only |
| imagetracerjs | Tracer | Unlicense | Allowed; we still prefer our own |
| Little-CMS / lcms-wasm | Color conversion | MIT | Allowed |
| ImageMagick | Image toolkit | Apache-style | Allowed; we write our own |
| libvips | Image toolkit | LGPL | Avoid bundling; write our own |
| Phoenix | Tiled screenshot reference | Apache-2.0 | Allowed with notice; we write our own |
| three.js-hr-export, png-chunk-phys | Helpers | MIT (npm registry) | Allowed; we write our own |
| jsColorEngine | Color conversion | MPL-2.0 | Study only, do not copy |
| dekapng | Streaming PNG writer | no license file | Study the README only |
| Felzenszwalb distance transform (cs.brown.edu) | C++ code | none stated on page | Study the paper only |
| FOGRA39 / GRACoL ICC | Print profiles | varies | Do not ship unchecked |

Licenses for Blender, GIMP, Krita, Inkscape, ImageMagick and libvips are [recall]; check each before relying on it. All others above were read 2 Nov.

Legal check: no patents were named in any source here. Before shipping, have the Potrace trademark point and any CMYK profile license checked.
