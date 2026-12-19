# Tiling and browser speed

## Seamless from the start
- Make every step wrap: noise uses mod(cell, period); blur and distance read across the edges. Material Maker and Substance tile by design. [recall for both; neither the Material Maker site nor repo page says it in those words, read 2 Nov]
- Edge blending of a finished picture (SeamlessTex) is a repair, not a method; ours wraps at the source, which is better. [inference]

## Hiding repeats over large areas
- Heitz and Neyret 2018: split the ground into a hex grid, give each cell a randomly offset copy, blend three copies per pixel with a histogram-preserving blend so contrast stays. [read 2 Nov: the Unity write-up https://unity.com/vn/blog/engine-platform/procedural-stochastic-texturing-in-unity confirms three samples per pixel and cites the Heitz and Neyret HPG 2018 paper, but does not mention a hex grid; the hex grid stays search]
- Burley 2019 (JCGT): small lookup tables made at load instead of heavy preparation. Paper: Burley, "On Histogram-preserving Blending for Randomized Texture Tiling", JCGT 8(4). The tables are 1D, built on texture load. [search 2 Nov: https://www.jcgt.org/published/0008/04/02/paper.pdf, the PDF is over the fetch size limit; the earlier "verified" tag was wrong]
- Mikkelsen 2022 (JCGT): hex tiling with no preparation, works for normal maps. Paper: Mikkelsen, "Practical Real-Time Hex-Tiling", JCGT 11(2), 2022, Unity: three samples, a variance-preserving blend, no precomputation, normal maps the main use and tile rotation allowed; color textures lose some quality. [search 2 Nov: https://jcgt.org/published/0011/03/05/paper.pdf, over the fetch size limit; the earlier "verified" tag was wrong; an earlier version of this note called the license of his sample code unknown; his reference HLSL code (mmikk/hextile-demo) is MIT [checked 13 Dec 2026: https://raw.githubusercontent.com/mmikk/hextile-demo/main/LICENSE]. For the fuller write-up of Heitz and Neyret and of Mikkelsen, see section 1.4 of [photoreal terrain materials](../photoreal-terrain-materials.md).] Legal check: Unity research methods may be patented; ask a lawyer before shipping step 12.
- Recommendation: a "Break up repeats" material option using the Mikkelsen method, 3 samples per pixel, off by default, on for terrain. Published maths; our own code. Ties to technology/photoreal-terrain-materials.md and technology/ground-shader-code/. [inference]

## Baking on the GPU with three.js [recall unless marked]
- Run each step or joined group as one rectangle covering a WebGLRenderTarget and read renderTarget.texture. A three.js forum answer gives the same recipe (plane with the shader, render to a target, use target.texture) and points to the webgl_rtt example. [read 2 Nov: https://discourse.threejs.org/t/using-shader-material-as-texture/30042]
- Use HalfFloatType for height and anything sloped into normals; 8-bit height gives stair steps in normals. The three.js normal map example makes a WebGLRenderTarget with HalfFloatType, though for its post-processing composer, not for height baking. [read 2 Nov: https://github.com/mrdoob/three.js/blob/master/examples/webgl_materials_normalmap.html]
- Memory: a 2048 x 2048 RGBA half-float picture is 32 MB. Free pictures as soon as nothing needs them; keep only the viewed step and the outputs.
- Joining per-pixel steps into one shader cuts passes about tenfold. [inference]
- Preview at 512, bake at 1024, 2048 or 4096 on export; recompile only changed groups; cache shaders by settings (each compile 10 to 100 ms); use KHR_parallel_shader_compile where present.
- Jump flooding at 2048 is 11 passes, likely well under 100 ms on mid-range cards. [estimate; measure]
- Big blurs: two passes (across, then down) or a chain of halved pictures.
- Reading pixels back stalls the GPU; do it on export only, async where three.js offers readRenderTargetPixelsAsync. [check version]
- Run in a worker with OffscreenCanvas, like our other creators. WebGPU compute is a later path; WebGL2 stays the default.

## CPU or GPU for us [inference]
Our maker is plain JavaScript on float arrays in a worker (05-engine-today.md). That keeps it deterministic and testable byte for byte, which the gates rely on. A GPU path makes byte-equal results across cards hard. Keep the CPU maker as the reference, measure its time at 1024 and 2048 first, and add a GPU preview only if the measured time is too slow.

## Export
- PNG 8-bit, 16-bit height through our own encoder, then the existing KTX2 copies.
- A glTF material with the pictures, and the recipe JSON beside it so any texture can be rebuilt.
- Channel packing choice (glTF puts AO, roughness and metal in red, green and blue). [recall]
