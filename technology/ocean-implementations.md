# Ocean implementations we could learn from or lift

Written 9 Oct 2026. This page goes deeper than [ocean-and-water.md](ocean-and-water.md), which already covers poseidon, Three.js Water Free, jbouny/fft-ocean, Crest and dynamic-gaussian. It serves roadmap items 12 (Gerstner waves, shared height, buoyancy), 13 (depth color, refraction, shore foam) and 29 (FFT ocean tier) in [../roadmap/ranked.md](../roadmap/ranked.md).

**How this was checked.** github.com and its API could not be reached from the research machine. The github.com repository links below are kept as the projects' home pages, but they could not be loaded here. Licenses and package files were read from raw.githubusercontent.com (or gitee.com), and release dates came from the npm registry. Where a "last commit" date could not be read, it says so. Nothing downloaded was run. Claims about SmokinGames code were checked on 8 Oct 2026 against SmokinGames HEAD `2d9c5a4`; each carries a verdict (Confirmed / Wrong / Partly) with file:line.

Words used below:
- **License-compatible**: MIT, Apache-2.0, BSD or CC0. These let us copy code as long as we keep the copyright notice.
- **Compute shader**: a GPU program that does maths without drawing anything. WebGPU has them; WebGL2 does not.
- **Cascade**: one tile of FFT ocean at one size. Layering several sizes hides the repeating pattern.
- **Jacobian**: a number for how much the wave surface is squeezed. Where it drops low, the crest is folding over, so you paint foam there.
- **Deterministic**: the same inputs always give exactly the same output, on any machine.

## 1. Summary table

| Project | License | Last activity (how found) | three.js | Published speed | Best parts to lift |
|---|---|---|---|---|---|
| [owenyuwono/poseidon](https://github.com/owenyuwono/poseidon) (FFT, WebGPU, TSL) | MIT ([LICENSE](https://raw.githubusercontent.com/owenyuwono/poseidon/main/LICENSE)) | Not readable (GitHub blocked). Copyright year is 2026 in the LICENSE. | 0.184.0, pinned exactly ([package.json](https://raw.githubusercontent.com/owenyuwono/poseidon/main/package.json)); npm says 0.184.0 came out 16 Apr 2026 ([npm registry](https://registry.npmjs.org/three)) | None found in the README | Cascade sizes (1024 / 144 / 24 m) and Jacobian foam that builds up and fades ([README](https://raw.githubusercontent.com/owenyuwono/poseidon/main/README.md)) |
| [theyn/WaterThreeJS](https://gitee.com/theyn/WaterThreeJS) (Gerstner, WebGL2) | MIT (shown on the gitee page) | Created and last updated 3 Aug 2026 (gitee page). 0 stars, 1 fork. | Not confirmed: its package.json did not load from gitee | None published | CPU wave height function, buoyancy bodies, depth-based shore foam and Beer-Lambert color. Closest match for items 12 and 13. |
| [luma.gl SpectralOceanSimulation](https://luma.gl/docs/api-reference/experimental/spectral-ocean-simulation) (FFT, WebGPU, not three.js) | MIT ([luma.gl LICENSE](https://raw.githubusercontent.com/visgl/luma.gl/master/LICENSE)) | `@luma.gl/experimental` last changed 19 Sep 2026, latest 9.4.2 ([npm registry](https://registry.npmjs.org/@luma.gl/experimental)) | Not three.js | Memory, not speed: up to about 96 MiB at 1024 resolution (docs) | Seeded, deterministic spectrum; time-based phase; the way it orders its GPU passes |
| [2Retr0/GodotOceanWaves](https://github.com/2Retr0/GodotOceanWaves) (FFT, Godot compute) | MIT ([LICENSE](https://raw.githubusercontent.com/2Retr0/GodotOceanWaves/main/LICENSE)) | Not readable. Copyright 2024. | Not three.js (Godot) | None in the README | Ideas only: the transpose trick for the FFT, updating one cascade per frame, foam that grows steadily and fades exponentially ([README](https://raw.githubusercontent.com/2Retr0/GodotOceanWaves/main/README.md)) |
| [SBCODE Gerstner Water tutorial](https://sbcode.net/threejs/gerstnerwater/) | Page shows MIT text | Not known | three.js, version not checked | None | A small Gerstner vertex-shader example for three.js. Good for teaching. |
| [Barth Paleologue: WebTide](https://github.com/BarthPaleologue/WebTide) (FFT, WebGPU, Babylon.js) | **Unknown**: the LICENSE did not load from raw.githubusercontent | Not known | Babylon.js, not three.js | None found | Read [his write-up](https://barthpaleologue.github.io/Blog/posts/ocean-simulation-webgpu/) only. Don't copy code until a license is confirmed. The repository name comes from search results (search copy only). |

Leads checked and dropped: the three.js forum shader [unlit water with foam](https://discourse.threejs.org/t/unlit-water-shader-with-foam/11641) states no license. [jklintan/Procedural-Water](https://github.com/jklintan/Procedural-Water) is for Unity and its license was not confirmed (search copy only).

## 2. Each one in more detail

### WaterThreeJS: best fit for items 12 and 13
Its README (read from the [gitee page](https://gitee.com/theyn/WaterThreeJS)) says it has:
- A Gerstner field of "dozens of waves", where longer waves travel faster than shorter ones, as real deep-water waves do.
- `Ocean.js`, which holds the surface mesh, the water shader and a **CPU height function**. The project uses that function to tell when the camera is under the water, so the CPU and GPU must already agree on height. That is exactly the shared height that item 12 needs.
- `FloatingBodies.js`: objects bob, tilt to the slope of the wave and are sub-stepped (several small physics steps per frame). They are also slowed against the water's own speed, "so bodies ride a rising wave instead of being flung off it".
- Refraction based on depth, with Beer-Lambert absorption (light fading with distance through water). A foam band at the shore that reads from the depth of the water column. Both use a pass that renders color and depth before the water draws. That is the same plan as upgrade 2 in [ocean-and-water.md](ocean-and-water.md).
- It runs on WebGL2 and GLSL only, with no WebGPU.

Cautions: the repo is new, with one author and no stars. Gitee is a mirror, so the original may be somewhere else. Read the LICENSE file before copying anything.
**Could lift:** the CPU height function and its shader twin, the buoyancy damping idea, and the depth-pass shore foam.

### poseidon: reference for item 29 (already listed, new details)
The README gives three cascades of 1024, 144 and 24 m on separate wavelength bands, plus foam where the Jacobian folds, with build-up and fading ([README](https://raw.githubusercontent.com/owenyuwono/poseidon/main/README.md)). The package is named `fft-ocean-claude` and is pinned to three 0.184.0 ([package.json](https://raw.githubusercontent.com/owenyuwono/poseidon/main/package.json)). Our three.js version must match before any TSL code is lifted. **Checked (SmokinGames HEAD `2d9c5a4`): Wrong to assume a match.** SmokinGames pins three `^0.182.0` (`package.json:43`), installed 0.182.0, served from `/cdn/three/build/three.module.min.js` (`src/views/developer/studio.html:7917`). That is two releases behind poseidon's 0.184.0, and the engine uses the WebGL renderer only, so the TSL/WebGPU path is not there. **Correction (13 Dec 2026):** the version part of this check was wrong. The engine serves its own three.js copy, which is r184, the same version as poseidon's pin; only `package.json` and `node_modules` say 0.182.0 (see [captured-scenery.md](captured-scenery.md), `public/lib/three/build/three.core.js:6`). The real blocker is that the renderer is WebGL only.

### luma.gl SpectralOceanSimulation: cleanest FFT design to copy
From the [docs](https://luma.gl/docs/api-reference/experimental/spectral-ocean-simulation):
- It runs only on WebGPU. It uses a seeded Phillips spectrum, and "the same physical parameters and seed produce the same initial frequency field".
- `time` is absolute, so "pausing or seeking does not accumulate integration error". Wave shape depends only on time, never on frame history. Only the foam uses `deltaTime` (the time since the last frame).
- Each frame runs four steps: one dispatch (a single compute-shader run) to move the spectrum forward in time, three inverse FFTs (height, X shift, Z shift), and one pass that builds normals, the Jacobian and foam history.
- It never reads data back to the CPU, so gameplay height still needs the Gerstner set (see section 3).

It is not three.js, so the WGSL code (WebGPU's shading language) would need porting into TSL or a raw compute node. This is a port, not a drop-in.

## 3. One wave height for browser and game server

Goal: the server and every browser must get the same `height(x, z, t)`, with nothing sent but a seed and a clock. This is safe because the Gerstner formula is plain maths: a sum of sines and cosines of `k·x - ω·t + φ` ([GPU Gems ch.1](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models)). In that formula, `k` is the wave direction and size, `ω` is its speed, and `φ` is its starting offset.

Recipe:
1. **Seed to wave list.** The water body stores `seed`, wind speed and wave count. A small seeded random number generator written by us (not `Math.random`, which cannot be seeded) picks each wave's direction, wavelength, amplitude and phase. The same seed gives the same list everywhere. Set the speed from the deep-water rule ω = √(g·k), as WaterThreeJS and luma.gl both do. Then nothing else needs to be stored.
2. **Shared clock.** Use server time in seconds since the room started, not each browser's own clock. Browsers correct for the delay using the clock sync the netcode already has. **Checked (SmokinGames HEAD `2d9c5a4`): Partly.** There is no wall-clock sync (no server time offset or round-trip measure anywhere in `public/lib/sg-server-client.js`). What exists: the server owns the world clock (`packages/game-server/worldclock.js:45-50`) and pushes it as `skyTick` (`packages/game-server/game-server.js:443`), which the client applies (`public/lib/sg-server-client.js:68-76`); and movement uses input numbers acknowledged by the server (`public/lib/sg-server-client.js:396-424`). A seconds-since-room-start clock would have to be added.
3. **One source file.** Put `sgWaterHeightAt(x, z, t)` in the shared rules code that both server and client load. The shader copy must be generated from, or tested against, that same wave list. **Checked (SmokinGames HEAD `2d9c5a4`): Confirmed there is a pattern.** Shared rules are one file kept in two places byte for byte, `public/lib/sg-<name>.js` for the browser and `packages/game-server/<name>.js` for the server, with a parity test keeping them equal (`packages/game-server/stat-rules.js:4-8`, `packages/game-server/story-rules.js:5`). Wave code would follow the same pattern.
4. **Gerstner moves points sideways.** The height at a point `(x, z)` is not the height of the wave whose starting point was `(x, z)`. Run 2 or 3 correction steps (guess, move, correct) on the CPU, or accept a small error for gameplay.
5. **Floating-point limits.** The GPU uses 32-bit floats; JavaScript uses 64-bit. Big `t` or big coordinates lose precision on the GPU first. Wrap time to a repeat period and use positions relative to the camera, so the shader stays close to the CPU. The ECMAScript standard lets each engine approximate `Math.sin` in its own way ([ECMA-262, Math.sin](https://tc39.es/ecma262/#sec-math.sin)). So Chrome, Safari and Node may differ in the last few digits. That is fine for display. For gameplay the **server's answer is the truth**, and clients only predict it.
6. **Never trust a reported height.** The server works out the height itself (already a rule in [ocean-and-water.md](ocean-and-water.md)).
7. **FFT is visual only.** An FFT sea is a large GPU calculation, and luma.gl never reads it back. Keep the Gerstner set as the "gameplay sea" and treat FFT as extra detail on top, as upgrade 8 in [ocean-and-water.md](ocean-and-water.md) says.

## 4. Things to check locally (SmokinGames)
- The three.js version the engine pins, compared with poseidon's 0.184.0 and the TSL/WebGPU renderer path. **Wrong to assume a match:** WebGL only (`src/views/developer/studio.html:7917`). The version does match: the served copy is r184 (corrected 13 Dec 2026, see [captured-scenery.md](captured-scenery.md)); only `package.json:43` says 0.182.0.
- Whether `public/lib/sg-water-manager.js` still matches the line numbers cited in [ocean-and-water.md](ocean-and-water.md). **Confirmed:** the file is 603 lines and last changed in `c001eb9` (7 Oct), before that page was written; spot checks match (`sg-water-manager.js:4-10` tier notes, `:36` normal map maker, `:429` point-in-polygon test).
- Where shared server/client rules code lives, and whether the netcode has a shared clock. **Shared rules: Confirmed** (`packages/game-server/stat-rules.js:4-8`). **Shared clock: Partly** - server-owned world clock only (`packages/game-server/game-server.js:443`), no wall-clock sync.
- Whether the content security policy (the browser rule list for what a page may load and run) allows WebGPU compute pipelines and generated shader code. **Partly (SmokinGames HEAD `2d9c5a4`):** the site policy allows `'unsafe-eval'` in scripts and `blob:` workers (`gameserver.js:167-197`). WebGPU and shader source strings are not governed by the content security policy at all, so the policy is not the blocker; the blocker is the three.js version and renderer above.
