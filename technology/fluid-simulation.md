# Fluid simulation: ink, smoke and browser fluids

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation, except where a line says it was checked on 19 Dec 2026.

Rules of thumb from one bounded research pass, made after a Blender Mantaflow "ink in water" test came out as a soft blob with no filaments (thin threads). Manual claims (marked [M] below) are paraphrased from the Blender 5.3 manual ("latest"), with one short quotation marked as such; check your Blender version before relying on a field name. For water surfaces and oceans in the browser, see [ocean-and-water.md](ocean-and-water.md) and [ocean-implementations.md](ocean-implementations.md); for Blender volume render settings (bounces, step rate, denoising), see [blender-lighting-and-render.md](blender-lighting-and-render.md).

**Words used below.**
- **Mantaflow**: the fluid solver built into Blender, for gas (smoke, fire) and liquid.
- **Domain**: the box the simulation runs inside. Nothing exists outside it.
- **Voxel / grid cell**: one small cube of the domain. The solver stores one value per cell, so detail smaller than a cell cannot show.
- **Resolution Divisions**: how many cells fit along the domain's longest side.
- **Bake**: running the simulation once and saving every frame to disk, so rendering can read it back.
- **Advection**: carrying values (dye, smoke, speed) along with the flow.
- **Vorticity**: swirling. **Vorticity confinement** is a trick that adds swirl back after the solver blurs it away.
- **OpenVDB / VDB**: a standard file format for saved volumes (smoke, clouds, fluid grids).
- **Particles vs grid**: some methods track many moving points, some store values in fixed cells, some use both.

**How it was checked (18 Dec 2026).** Verified against primary sources: the PavelDoGreat defaults (`script.js` config: SIM_RESOLUTION 128, DYE_RESOLUTION 1024, PRESSURE_ITERATIONS 20, CURL 30). Added caveat: the script drops dye resolution to 512 on mobile or without linear filtering. Corrected: Ten Minute Physics license (GitHub reports no license file, so all rights reserved by default; read, do not copy). Blender manual pages returned HTTP 403 ("forbidden") online, so every [M] claim was then checked against a local copy of the Blender 5.3 HTML manual: all 15 verified, and the manual is confirmed as version 5.3. Corrected: "Blender liquid uses FLIP" (FLIP is the default of two methods; APIC is the other, confirmed in Blender 5.3.0). Nothing removed. See "Manual check" below.

Source key: [M] Blender manual; [W] Kim et al. 2008 wavelet turbulence; [R1] what the first test bake showed; [J] judgment, no source, test it.

## Mantaflow gas settings for ink

- Voxel size = longest domain side / Resolution Divisions [M]. Shrink the domain to the ink's path before raising divisions; cost grows roughly with the cube of resolution [J].
- Buoyancy Density: values above 0 rise, below 0 sink [M]. Ink is denser than water, so use a negative value (start around -0.6) [J]. The first test used +0.05 and the ink rose against a falling emitter [R1].
- Buoyancy Heat does nothing without a flow Initial Temperature [M]; leave it at 0 for ink.
- Vorticity: higher values give many small swirls [M]; the manual compares 0.0 and 0.2. The first test used 0.7 and boiled into blobs on a coarse grid [R1]. Start near 0.15 [J].
- Dissolve fades gas over the set frames [M]. Real ink does not fade in seconds: turn it off.
- CFL (the setting that trades time-step size against accuracy): higher numbers mean fewer steps but less accurate fast flow [M]. 1.0 to 2.0 suits a fast drop.
- Emitter Surface Emission is in voxels, not meters [M]. 0.02 is a fiftieth of a voxel [R1]; use about 1 to 2.
- Volume Emission is unpredictable on non-manifold meshes (meshes with holes or open edges, so no clean inside) [M]; emitters converted from curves or with beveled edges often are. Set it to 0 and shed from the surface.
- Initial Velocity Source 1 means the fluid moves at the source's speed [M]. For trailing ink, keep it well below 1 (about 0.3) [J].
- Shader: smoke scatters light, ink absorbs it. Keep Principled Volume Color (scatter) near black, put the hue in Absorption Color (the shadow tint [M]), and use high Density so thin threads read [J].
- Render: absorbing ink needs few volume bounces (0 or 1) but more samples before denoise, or the denoiser smears threads [J].

## Why low resolution gives blobs

- A thread thinner than about two grid cells cannot exist on the grid [J].
- Stable Fluids (Stam, SIGGRAPH 1999) is unconditionally stable because it advects by tracing back along the flow; the price is a little blur every step, so small swirls die fast on a coarse grid.
- Vorticity confinement (Fedkiw, Stam, Jensen 2001) puts swirls back; too much on a coarse grid is boiling noise.
- First test: 160 divisions over 3.2 m gave about 2 cm voxels, so the thinnest part of the emitter was 5 to 7 voxels across: enough to show the shape, too few to shed threads [R1].
- Real ink fingers come from denser fluid sinking into lighter fluid (density-driven flow), so a sinking setup matters more than noise (unverified, see the end).

## Noise limits

- Noise upres is wavelet turbulence (Kim, Thuerey, James, Gross, SIGGRAPH 2008): it adds high-frequency detail on a finer grid where the base sim lacks it, as post-processing [W].
- It refines motion the base sim already has; it does not change large-scale shape. A blob base gives a detailed blob [W].
- Upres Factor is coupled to Resolution Divisions; Strength raises turbulence, Scale makes vortices larger [M]. Lower strength (about 0.8) keeps threads rather than fuzz [J].

## Cache and bake order

- REPLAY bakes while playing in the viewport [M]; fragile in a headless render (Blender run from a command line with no window) with a timeout [R1].
- MODULAR: Bake Data first, then Bake Noise, then render [M]. ALL bakes everything in one tool [M].
- Use OpenVDB; precision Full 32-bit, Half 16-bit or Mini 8-bit [M]. Half is a fair default [J].
- Bake as its own step, not inside the render timeout. Time a short bake (for example 30 frames) before the full run.
- Smallest useful test: a thin domain, 256 divisions, 40 frames, one shape. If no threads appear there, more resolution will not save the full scene [J].

## Browser fluid options

| Project | Method | License | Notes |
|---|---|---|---|
| [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | 2D grid, stable-fluids style, curl term | MIT | Defaults: solve at 128, dye at 1024, 20 pressure iterations, curl 30 (verified in `script.js`, 18 Dec 2026); dye falls to 512 on mobile. Coarse solve, fine dye: the best fit for an ink look. README claims it works on mobile. (Link not reopened on 19 Dec 2026.) |
| [matsuoka-601/WebGPU-Ocean](https://github.com/matsuoka-601/WebGPU-Ocean) | 3D MLS-MPM (Moving Least Squares Material Point Method: particles that carry the fluid, with a grid to compute forces), SPH variant | MIT | README: about 100,000 particles on integrated graphics, 300,000 on good GPUs. Water, not ink. (README checked 19 Dec 2026 from a stored copy.) |
| [matsuoka-601/waterball](https://github.com/matsuoka-601/waterball) | MLS-MPM on a sphere | MIT | README: WebGPU in Chrome and Edge, Safari behind a flag. (README checked 19 Dec 2026 from a stored copy.) |
| Ten Minute Physics (Matthias Mueller, [matthias-research/pages](https://github.com/matthias-research/pages); not reopened on 19 Dec 2026) | FLIP, Eulerian and more, plain JavaScript | None stated (corrected 18 Dec 2026: matthias-research/pages has no license file per the GitHub API, so default copyright applies) | Teaching code for learning to write a small sim; read, do not copy. |

Methods in short: grids (Mantaflow gas, stable fluids) suit smoke and dye; FLIP/PIC (particles plus a grid) keeps splashy liquid detail and is Blender liquid's default method (APIC is the other choice) [M]; SPH (particles only) suits water blobs, poor for dye; MLS-MPM handles water and soft solids. WebGL works on every current browser, so the WebGL dye sim is the lowest-risk start. Performance figures above are the authors' claims, not measured in this research.

Fit for a browser game engine like SmokinGames: the WebGL dye sim is the lowest-risk start for a live ink or smoke effect; the WebGPU particle projects would need WebGPU (not checked against the engine).

## When stock footage or EmberGen beats simulation

- Real ink in a tank makes filaments at a scale no 160 to 400 voxel grid reaches. For a background plate, licensed stock or a home shoot (clear tank, black card, pipette, 60 fps or faster) beats any affordable bake. It cannot form a chosen shape, such as a logo, without compositing (layering it with other footage afterward).
- [EmberGen](https://jangafx.com/software/embergen) (JangaFX) is a real-time GPU tool for fire, smoke and explosions that exports VDB and EXR, PNG or TGA sequences (product page checked 19 Dec 2026 from a stored copy); Blender can render its VDB. Good for fast iteration on a few seconds of hero smoke. Liquids are a separate product (LiquiGen).
- Simulate when the fluid must interact with the scene's own shapes, the camera moves around it, or it must be re-timed many times.

## Still open

Real bake and render times at 256 and 384 divisions on a desktop GPU; Cycles volume step rate and bounces from the manual; Adaptive Domain and Guides; EmberGen price and whether its smoke can read as ink; measured browser frame rates on PC and phone; a WebGPU support table.

## Unverified claims (and why)

- Density-driven sinking (a Rayleigh-Taylor style instability) as the cause of ink fingers: general physics knowledge, no source fetched.
- Stam 1999 (Stable Fluids): cited from the source notes, no link recorded.
- Fedkiw, Stam, Jensen 2001: the paper PDF returned 403.
- Kim et al. 2008 (wavelet turbulence): cited from the source notes, no link recorded.
- Zhu and Bridson 2005 (FLIP), Mueller et al. 2003 (SPH), Hu et al. 2018 (MLS-MPM): cited from memory and repo links, not opened.
- Mantaflow authorship (Thuerey, TUM): the project site failed its TLS (secure connection) check.
- Cost growing with the cube of resolution, the samples and bounces advice, and every [J] number: judgment.
- Browser performance figures: the authors' claims, not measured.
- EmberGen price: not checked.

## Manual check (checked against a local Blender 5.3 HTML manual, 18 Dec 2026)

The online manual returned 403, so these were read from a local copy of the official Blender 5.3 HTML manual (its index reads "Blender 5.3 Reference Manual"). Links are the matching online pages.

Verified:

- Voxel size from longest side and Resolution Divisions: https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/settings.html ("The dimension used as the base division is the longest dimension of the objects bounding box"; the size formula is arithmetic on that).
- CFL trade-off (fewer steps, less accurate fast flow): https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/settings.html
- Buoyancy Density sign, Buoyancy Heat depending on flow Initial Temperature, Vorticity (small swirls; 0.0 and 0.2 compared), Dissolve Time in frames: https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/settings.html (Gas panel)
- Surface Emission in voxels, Volume Emission unpredictable on non-manifold meshes, Initial Velocity Source 1 means the source's speed: https://docs.blender.org/manual/en/latest/physics/fluid/type/flow.html
- Absorption Color as the volume shadow tint: https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/volume_principled.html
- Upres Factor coupled to Resolution Divisions, Strength more turbulent, Scale larger vortices: https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/gas/noise.html
- Replay, Modular (Bake Data stores the base, noise is added on top), All in one tool, OpenVDB precision Full 32-bit, Half 16-bit, Mini 8-bit: https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/cache.html and https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/settings.html
- Blender 5.3 as the manual version: index page of the local copy.

Corrected:

- "Blender liquid uses FLIP" now reads "Blender liquid's default method (APIC is the other choice)": https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/settings.html lists FLIP and APIC; Blender 5.3.0 run with --factory-startup reports simulation_method default FLIP, options FLIP and APIC.

Correct but not needed for ink (kept for reference):

- Replay only works when Playback Sync is "Play Every Frame" (https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/cache.html).
- Mini precision falls back to 16-bit where 8-bit is not possible (https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/cache.html).
- APIC keeps vortices in liquid better than FLIP (https://docs.blender.org/manual/en/latest/physics/fluid/type/domain/settings.html); liquid only, not used for ink.

Still unverified: none of the [M] claims.
