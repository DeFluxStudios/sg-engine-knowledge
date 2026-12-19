# Ocean and water: what the best engines do, and what SmokinGames should build

Written 8 Oct 2026. Outside claims are linked. SmokinGames claims point to `public/lib/sg-water-manager.js` (shortened to `water.js` below) by line number.

## 1. The techniques, in plain words

| Technique | What it is | What it does for a game maker |
|---|---|---|
| **Gerstner waves** | You add up a few sine waves, and each one also moves the surface points sideways in circles, so crests come out sharp and troughs wide. ([GPU Gems ch.1](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models)) | Cheap and easy to control. The same maths runs on the CPU, so boats and swimmers can ask "how high is the water here". |
| **FFT ocean (Tessendorf)** | Instead of a handful of waves, you build thousands from an ocean statistics model, then turn them into a height map each frame with a Fast Fourier Transform (a fast way to add up very many waves at once). ([Tessendorf, "Simulating Ocean Water"](https://people.computing.clemson.edu/~jtessen/reports/papers_files/coursenotes2004.pdf)) | The open sea looks like film-quality ocean. The pattern tiles, so you blend several tile sizes ("cascades") to hide the repeat. |
| **Phillips / JONSWAP spectra** | A spectrum is a recipe for how much wave energy sits at each wavelength and direction. Phillips is the simple one from Tessendorf. JONSWAP is a measured North Sea recipe that takes wind speed and "fetch" (how far the wind has blown over open water). ([Horvath 2015, Empirical directional wave spectra](https://dl.acm.org/doi/10.1145/2791261.2791267); its abstract, search copy only, names TMA, a version of JONSWAP adjusted for water depth, plus a "swell" setting. How it uses wind speed and fetch was not checked, because the full paper is blocked) | The designer sets "wind 12 m/s, fetch 100 km" and gets a believable sea, from calm to storm. |
| **Foam and whitecaps** | Where the sideways movement folds the surface over (measured by the "Jacobian", a number for how much the surface stretches or squeezes), you paint foam and let it fade slowly. Shore foam comes from the water depth over the seabed. | Breaking crests and foam trails without hand painting. |
| **Shoreline waves** | Waves slow down, get taller and line up with the coast as the water gets shallow. Usually done with a distance-to-shore field that drives a separate wave set. | Surf that rolls onto beaches. |
| **Buoyancy** | Sample the water height at a few points on an object ("pontoons") and push each one up in proportion to how deep it sits. | Floating boats, barrels and bodies. |
| **Caustics** | The bright moving net of light on the seabed, made by waves focusing sunlight. Usually a projected animated texture, or worked out from the wave normals. | Shallow water looks sunlit and alive. |
| **Refraction and depth color** | Read the scene behind the water, bend it by the wave normal, and tint it by how much water the light passes through (Beer-Lambert absorption: light fades exponentially with distance traveled). | Clear shallows, dark deep water, things visible under the surface. |
| **Flow maps** | A texture of arrows telling the surface which way to slide. Two offset copies are cross-faded so the stretching never shows. ([Vlachos, Valve, SIGGRAPH 2010](https://alex.vlachos.com/graphics/Vlachos-SIGGRAPH10-WaterFlow.pdf)) | Rivers that bend around rocks, eddies and whirlpools. |

## 2. What the big engines ship

### Unreal Engine: Water plugin
- Water Body actors: **Ocean** (runs to the horizon and shapes the landscape shore), **Lake** (closed spline), **River** (spline with width, depth and speed along it), **Custom** (any mesh). ([Epic: Water Body Actors](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-body-actors-in-unreal-engine))
- Waves are **Gerstner** by default, set up in a reusable Water Waves Asset ([Epic: Water Waves Asset](https://dev.epicgames.com/documentation/en-us/unreal-engine/simulating-waves-using-the-water-waves-asset-in-unreal-engine)). Each water body then sets the depth below which waves die down and an offset for its maximum wave height ([Epic: Water Body Actors](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-body-actors-in-unreal-engine)).
- Water bodies cut into the landscape automatically and rivers carry a flow speed ([Epic: Water Body Actors](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-body-actors-in-unreal-engine)). A Buoyancy Component that uses spheres ("pontoons") comes with the plugin ([Epic: Water Buoyancy Component](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-buoyancy-component-in-unreal-engine), search copy only). There is no built-in FFT ocean (as of UE 5.7; UE 5.9 came out about 11 Dec 2026 and was not re-checked for this [checked 13 Dec 2026: https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license/]); it comes from community plugins or your own compute shader ([StraySpark UE5 water guide](https://www.strayspark.studio/blog/ocean-water-simulation-ue5-guide), Mar 2026).

### Crest (Unity; Crest Water 4 is open source under MIT; its README points to Crest Water 5 on the Unity Asset Store, whose price was not checked)
([Crest README](https://raw.githubusercontent.com/wave-harmonic/crest/master/README.md), [license](https://raw.githubusercontent.com/wave-harmonic/crest/master/LICENSE))
- **FFT and Gerstner** waves with an "equalizer" spectrum editor (one slider per wavelength) ([Crest docs: Waves](https://crest.readthedocs.io/en/stable/user/waves.html)). Waves can be kept in step across a network ([Crest quick start](https://crest.readthedocs.io/en/stable/user/quick-start-guide.html)).
- Foam simulated from waves and shorelines, a flow simulation, reflection, refraction, scattering and approximate caustics, plus a dynamic ripple simulation on top of the FFT ([80.lv on Crest](https://80.lv/articles/crest-ocean-system-for-unity-m11), [Crest quick start](https://crest.readthedocs.io/en/stable/user/quick-start-guide.html)).
- The key design idea is **detail rings around the camera**: every effect (waves, foam, flow, depth) is written into nested textures that cover more ground with less detail the further out they go. One system handles both close-up detail and the horizon.

### Godot
- No built-in ocean; community add-ons fill the gap. Not covered further here.

## 3. Browser and WebGPU work worth learning from (2024-2026)

WebGPU is the new browser graphics interface. It adds **compute shaders** (GPU programs that do maths without drawing anything), which a fast FFT needs.

| Project | What it shows | Note |
|---|---|---|
| [owenyuwono/poseidon](https://github.com/owenyuwono/poseidon) | Tessendorf ocean in three.js, **three FFT cascades** as WebGPU compute, written in TSL (three.js Shading Language, the node-based shader system that compiles to both WebGPU and WebGL). | WebGPU only, no WebGL fallback (Chrome/Edge 113+, Safari 18+ per its README; WebGPU is on by default only from Safari 26, see [rendering-and-lighting.md](rendering-and-lighting.md) section 2 [checked 13 Dec 2026: https://github.com/gpuweb/gpuweb/wiki/Implementation-Status]). Best reference for our stack. |
| [Barth Paleologue: Ocean Simulation with FFT and WebGPU](https://barthpaleologue.github.io/Blog/posts/ocean-simulation-webgpu/) | Step-by-step write-up of the spectrum, the FFT passes and normals in WebGPU (Babylon.js, March 2024). | Good teaching source. |
| [SamG-Coder/dynamic-gaussian](https://github.com/SamG-Coder/dynamic-gaussian) | FFT ocean with **refracted seabed caustics** in three.js WebGPU. | The FFT and the caustics are both written in CUDA (NVIDIA's GPU language, compiled to run in the browser), so only the ideas are useful to us, not the code. MIT license. |
| [Three.js Water Free](https://baditaflorin.github.io/threejs-water-free/) | A complete FFT ocean for three.js WebGPU, written in TSL, with a live demo, refraction, caustics and buoyancy. | MIT license; falls back to WebGL2 automatically. |
| [jbouny/fft-ocean](https://github.com/jbouny/fft-ocean) | Older WebGL FFT ocean for three.js (r72) using render-to-texture passes. | Shows FFT works on plain WebGL (WebGL 1 with float textures) without compute shaders, so WebGL2 can do it too. That is our fallback path. |
| [three.js forum: real ocean progress](https://discourse.threejs.org/t/good-progress-in-developing-a-real-ocean/55834) | Community ocean (Attila Schroeder, Sept 2023 to Apr 2024): rings of detail around the camera that blend smoothly, FFT moved from WebGL2 render targets to WebGPU compute. The author notes it had no foam yet. | Ideas only. |

## 4. What SmokinGames water has today

| Area | Today | Where |
|---|---|---|
| Tiers | Low: flat shader with summed-sine normals, a view-angle shallow-to-deep blend and a sun glint. Medium/High: three's stock `Water` (planar mirror reflection) at 512 or 1024 px. | `water.js:4-10`, `water.js:89-143`, `water.js:145-187` |
| Shape of the surface | **Flat.** Low uses a 1x1-segment plane (`water.js:125`). Waves exist only in the lighting normals; the surface never moves up and down. | `water.js:125`, `water.js:146` |
| Depth color | Faked from the viewing angle ("steeper look = deeper column"). No depth read. | `water.js:166-182` |
| Refraction | None. The stock shader only reflects. | `water.js:145-187` |
| Foam | Opt-in High-tier ring that follows the **rectangle's edge**, not the shoreline. Polygon bodies skip it. | `water.js:189-227`, `water.js:274-285` |
| Sea to horizon | The ocean plane is stretched out to the camera's far distance. | `water.js:246-252` |
| Polygon shapes | Drawn outlines replace the rectangle. | `water.js:229-237`, `water.js:264-271` |
| Tide | High tier rises and falls slowly (default 0.4 m over 90 s). | `water.js:295-305`, `water.js:520-525` |
| Underwater | Point-in-polygon test, an event, and denser fog with depth. | `water.js:429-471` |
| Flow | One number, `flowSpeed`, that speeds up time. No direction, no flow map. | `water.js:512-515` |
| Sun | Pulled from the sky each frame. | `water.js:67-75` |
| Quality | Player setting overrides; `auto` guesses from the GPU name. | `water.js:77-86`, `water.js:256-258` |

In short: a good-looking **flat mirror**. No moving surface, no shared wave height for gameplay, no real depth, no refraction, no shore-aware foam, no river direction.

## 5. Upgrades, in order

Effort: S = a day or two, M = about a week, L = several weeks. Each should be a Studio choice with a sensible default, and should land in an engine release so published games pinned to older engines do not change.

| # | Upgrade | What players see | Effort | What it takes |
|---|---|---|---|---|
| 1 | **Shared Gerstner wave set (shader + CPU)** | Real moving swells; swimmers and boats bob on the same surface. | M | A camera-centerd grid that gets coarser further out; move vertices in the shader; a matching `sgWaterHeightAt(x, z, t)` in plain JS. The game server needs the same function so it agrees on heights: put it in shared rules code, the way stat rules are shared. Studio "Waves" panel with presets (Calm, Choppy, Storm). |
| 2 | **Depth color, refraction and shore foam from the depth buffer** | Clear shallows, dark deep water, foam where water meets land and rocks, on any polygon. | M | Render the solid scene's depth and color to textures before the water draws. The shader compares scene depth with water depth to get water thickness, and uses it for absorption color, refraction offset and contact foam. Replaces the rectangle ring (`water.js:189-227`), which the code itself calls a stopgap (`water.js:279-280`). |
| 3 | **Buoyancy** | Floating crates, boats, bodies. | S once #1 exists | A cannon-es force per pontoon point using `sgWaterHeightAt`. Studio "Floats" option with pontoon count and density. Server-run objects use the same height function. |
| 4 | **River flow maps** | Rivers that bend, eddy and carry things along. | M | A spline river body like Unreal's: strip mesh along the spline, spline direction baked into a flow texture, Valve's two-phase cross-fade. The same flow vector pushes floating objects and swimmers. |
| 5 | **Caustics** | Light ripples on seabeds and on swimmers in shallow water. | S | A tiled animated caustic texture projected from the sun onto anything below the surface, faded by depth. Generate it in code to stay CSP-safe, like the water normals today (`water.js:36-65`). |
| 6 | **Whitecaps** | Foam on crests in rough sea. | S after #1 | Work out how squeezed the Gerstner surface is; paint foam above a threshold; fade it over time. |
| 7 | **JONSWAP presets for Gerstner** | Designers pick wind and fetch, not wave numbers. | S | Sample 6 to 12 Gerstner waves from a JONSWAP curve. Same CPU heights as #1. |
| 8 | **FFT ocean tier ("Ultra")** | Film-like open sea. | L | WebGPU compute with three cascades as in poseidon, written in TSL, with a slower WebGL2 render-to-texture FFT as fallback (jbouny's approach). Needs the WebGPU renderer path in the engine, a larger project of its own. Gameplay heights: FFT is hard to repeat on the CPU, so keep #1's Gerstner set as the "gameplay sea" (server truth) and add FFT only as visual detail, or read back a small height patch near floating objects. |
| 9 | **Shoreline surf** | Waves rolling onto beaches. | M | Bake distance-to-shore from the terrain heightmap on save. A second wave set travels along that field, height scaled by shallowness. |
| 10 | **Camera-ring data textures (Crest idea)** | Close detail and a huge sea, one system. | L | Later restructure: waves, foam, flow and depth written to nested textures around the camera. Only if #1-#9 hit a limit. |

### Traps to remember
- The "sea to horizon" trick makes one huge plane (`water.js:246-252`). Moving vertices (#1) needs a camera-following grid, or far vertices end up meters apart.
- The underwater test uses the flat level plus tide (`water.js:437-453`). Once waves exist it must use `sgWaterHeightAt`, or swimmers flicker in and out of "underwater" in every trough.
- A refraction pass on top of reflection doubles the extra render passes. Low tier must stay pass-free and keep working on software rendering (`water.js:80`).
- Server authority: the game server must agree with the browser on wave height for swimming and floating, and must never trust a height the browser reports.
