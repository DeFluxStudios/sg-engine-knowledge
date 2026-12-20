# Many small moving lights on WebGL 2 (three.js)

Checked 16 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

This note is about fireflies, sparks, candles and spells that should light nearby surfaces in a web game drawn with three.js's `WebGLRenderer`. The wider picture of lighting on the web (light probes, global illumination, what waits for WebGPU) is in [photoreal-lighting-web.md](photoreal-lighting-web.md) and [rendering-and-lighting.md](rendering-and-lighting.md); it is not repeated here. Fit for a browser game engine like SmokinGames, which draws with WebGL 2 (see [photoreal-lighting-web.md](photoreal-lighting-web.md)): not checked against the engine.

**Words used below.**
- **WebGL 2**: the older browser graphics interface. **WebGPU**: the newer one; three.js reaches it through `WebGPURenderer`.
- **Shader**: a small program the graphics card (GPU) runs for every surface point or pixel.
- **Compute shader**: a GPU program that does general number work instead of drawing. **Atomics** let many such programs add into the same memory spot safely. **Storage texture**: a picture a compute shader can write anywhere in. WebGL 2 has none of the three.
- **Transform feedback**: a WebGL 2 feature that saves the results of the vertex stage (the stage that places corners of shapes) into a buffer. It can only write each result in order, not to any chosen spot ("scattered writes").
- **3D texture**: a stack of pictures the GPU can read like a block of cells. **Render target**: a picture the GPU draws into instead of the screen.
- **Half float**: a 16-bit number (instead of the usual 32-bit) that holds decimals and negative values with less precision. `RGBA16F` is a texture format with four half floats per cell.
- **Additive blending**: drawing where each new color is added on top of what is already there, so overlapping lights sum up.
- **Instanced draw**: one draw call that repeats the same small shape many times with different settings.
- **Filtering**: the GPU blending neighboring cells smoothly when a read falls between them.
- **Frame cost**: milliseconds (ms) of work per frame. At 60 frames per second the whole frame has 16.7 ms.

Labels: **measured** = timed on one high-end desktop PC in Chrome 159. **source** = read in the three.js source, a spec or MDN. **estimate** = not tested. **No phone has been measured.**

## Short answer

- WebGL 2 has no compute shaders, atomics or storage textures. The three.js pull request [#35999](https://github.com/mrdoob/three.js/pull/35999) (`ManyLights`, `LightBins`), open when checked, needs them, so upgrading three.js does not bring it to WebGL 2. `WebGPURenderer`'s WebGL 2 fallback does not either: it emulates simple compute with transform feedback, with no scattered writes (source).
- Its idea does work on WebGL 2: add every light into a small 3D grid, then let each surface read the grid 3 times. The surface cost stays the same however many lights there are.
- **A few hundred lights, phones included:** fill the grid in JavaScript and upload it as a half-float 3D texture. It needs no extensions (optional WebGL features a browser may or may not offer).
- **Thousands on desktop:** let the GPU fill the grid by drawing small quads (flat squares) with additive blending.
- Keep ordinary lights for lamps that matter. The grid gives soft diffuse light only: no highlights, no shadows, and it leaks through walls.

## Measured cost

Grid 24 x 12 x 24, each light reaching 2 cells. Three runs, 200 to 400 loops each, after a warm-up.

| Work | Time per frame |
|---|---|
| JavaScript fill, 0 lights (clearing and half-float packing only) | 0.12 to 0.19 ms |
| JavaScript fill, 300 lights | 0.27 to 0.33 ms |
| JavaScript fill, 2,000 lights | 0.96 to 1.10 ms |
| GPU scatter, 10,000 lights (50,000 quads into three 144 x 48 half-float targets) | 0.075 to 0.080 ms |
| GPU scatter, 50,000 lights (250,000 quads) | 0.36 to 0.40 ms |
| Three filtered grid reads per pixel at 640 x 360 | under 0.01 ms |

The GPU rows are synthetic: 5 quads per light, outside a real scene. Count the slices your lights really touch. A phone is far slower than this desktop, so measure one before choosing.

## Which method

| Method | Good for | Watch out for |
|---|---|---|
| Grid filled in JavaScript | Hundreds of lights, widest device support | Main-thread time on phones; a Web Worker (a background JavaScript thread) can take it, one frame late (estimate) |
| Grid filled by the GPU | Thousands and up on desktop | Needs a half-float render target extension |
| Merge lights into cells first, then fill the grid | Dense swarms of tens of thousands | The glow can shift as lights cross cells |
| Clustered lighting (the screen and depth split into boxes, each listing the lights that touch it) | Hundreds of distinct lights with highlights | Cost grows with lights per pixel; a lot of shader work to add |
| 4 to 8 `PointLight`s following the swarm | Fallback, or added on top for highlights up close | Popping when a light changes target; fade it |
| One top-down 2D light map | Swarms near the ground, outdoors | Fails with several floors |
| Additive sprites (flat glowing pictures) | The visible glow of the light itself | Does not light surfaces |
| `LightProbeGridWebGL` | Baked or slowly changing bounce light | Not for moving lights: 6 scene renders per probe (source). More on it in [photoreal-lighting-web.md](photoreal-lighting-web.md), section 6 |

A good mix is the grid for the whole swarm plus a few nearby lights promoted to `PointLight`s. Take a promoted light's share out of the grid as it fades in, or it counts twice.

## How the grid works

1. Each cell holds 4 numbers per color: overall brightness and a direction (x, y, z). This is first-order spherical harmonics, a compact way to store light arriving from all around a point as one average plus one main direction.
2. Store red, green and blue as three blocks stacked along the texture's depth, in one `RGBA16F` 3D texture: 24 x 12 x 72 for the grid above, about 162 KB.
3. Every frame, clear it and add each light into the cells it reaches.
4. In the surface shader, read the three blocks at the surface's position and weigh each by the surface normal (the direction the surface faces).

For a GPU fill, lay the depth slices out side by side in one 2D target with three color attachments (three output pictures written by one draw). One instanced draw then fills everything. Reading that layout needs two reads per color, blended by hand, or a copy into a 3D texture.

## Pitfalls

- **Color bleeding between the stacked blocks.** Smooth filtering at a block's edge reads the next color. Clamp the lookup to the centers of the block's first and last cells (as #35999 does), or add padding slices (as `LightProbeGridWebGL` does) (source).
- **Use half floats, not 32-bit.** Smooth filtering of 32-bit floats needs `OES_texture_float_linear`, which [MDN's data](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/OES_texture_float_linear.json) lists as iPadOS only on iOS (source).
- **Directions are negative numbers.** `R11F_G11F_B10F` and plain `RGBA8` cannot hold them.
- **Half floats stop at 65,504.** Limit light strength so a dense swarm cannot overflow.
- **Blending into 32-bit targets needs `EXT_float_blend`.** Neither r160 nor r187 asks for it at start-up, so request it yourself (source).
- **`WebGL3DRenderTarget` ignored its texture options in r160.** Set type and filters on `.texture` afterwards. r187 applies them (source).
- **Grid that follows the camera:** move it in whole cells, or still lights shimmer.
- **Timing the GPU:** `gl.finish()` did not wait in Chrome and gave 0 ms. Read back one pixel after many loops instead, and warm JavaScript up first (measured).

## Corrections made to an earlier draft

- It gave GPU times as "under 0.1 ms". The recorded values were exactly 0, because `gl.finish()` did not wait. The table above is a new measurement; the conclusion held.
- It called half-float packing a hidden bottleneck at 2.3 to 2.6 ms, with 300 lights slower than 2,000. That was JavaScript warming up over 5 loops. Packing and clearing take under 0.2 ms here, so WebAssembly or a lookup table is not a first step.
- It left out bleeding between the stacked blocks.
- Its light limits for phones were estimates, so they are not repeated here.

## Still open

- Times on a real iPhone and a mid-range Android phone.
- The cost of the three reads inside `MeshStandardMaterial` in a full scene.
- How visible the leaking through thin walls is in a real level.

## Sources

- three.js: [#35999](https://github.com/mrdoob/three.js/pull/35999), [LightProbeGridWebGL r187](https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/jsm/lighting/LightProbeGridWebGL.js), [WebGLBackend r187](https://raw.githubusercontent.com/mrdoob/three.js/r187/src/renderers/webgl-fallback/WebGLBackend.js), WebGLExtensions [r160](https://raw.githubusercontent.com/mrdoob/three.js/r160/src/renderers/webgl/WebGLExtensions.js) and [r187](https://raw.githubusercontent.com/mrdoob/three.js/r187/src/renderers/webgl/WebGLExtensions.js), WebGL3DRenderTarget [r160](https://raw.githubusercontent.com/mrdoob/three.js/r160/src/renderers/WebGL3DRenderTarget.js) and [r187](https://raw.githubusercontent.com/mrdoob/three.js/r187/src/renderers/WebGL3DRenderTarget.js)
- Khronos: [WebGL 2.0](https://registry.khronos.org/webgl/specs/latest/2.0/), [EXT_color_buffer_float](https://registry.khronos.org/webgl/extensions/EXT_color_buffer_float/), [EXT_float_blend](https://registry.khronos.org/webgl/extensions/EXT_float_blend/)
- MDN browser data: [OES_texture_float_linear](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/OES_texture_float_linear.json)
- Related pages here: [photoreal lighting on the web](photoreal-lighting-web.md), [three.js r184 to r186](three-r184-to-r186.md)
