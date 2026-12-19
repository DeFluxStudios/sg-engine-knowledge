# Blender lighting and render settings for cinematic stills and clips

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

This note covers light and render cost in Blender's Cycles renderer for dusk and golden-hour shots rendered headless. It is about offline renders (stills and clips made ahead of time), not the live browser view. For the browser side of the same ideas (physical sky, fog, god rays, tone mapping) see [photoreal-lighting-web.md](photoreal-lighting-web.md) and [spec-exposure-lut-ao.md](spec-exposure-lut-ao.md). For Blender materials and baking see [../forges/blender-materials-uv.md](../forges/blender-materials-uv.md).

**Words used below.**
- **Cycles**: Blender's path-tracing renderer. It follows many light rays per pixel, so it looks real but is slow.
- **Headless**: Blender run from a command line with no window (`-b`), for scripted batch renders.
- **bpy**: Blender's Python interface. A "bpy name" is the exact name a script uses for a setting.
- **Enum**: a setting that takes one of a fixed list of named values.
- **RNA probe**: a small script that asks Blender to list its own settings, their defaults and their allowed values.
- **Sample**: one traced light path per pixel. More samples means less grain (noise) and a longer render.
- **Denoiser**: a filter that removes leftover grain after rendering, so fewer samples are needed.
- **Volume**: a 3D region of fog, smoke or haze that light scatters in, as opposed to a surface.
- **Bounce**: one time a light ray reflects off or passes through something before reaching the camera.
- **Firefly**: a single over-bright pixel from a rare, very bright light path.
- **BVH**: the search structure Cycles builds so rays can find what they hit quickly.
- **OCIO (OpenColorIO)**: the color-management system Blender uses; its config file lists view transforms and looks.
- **Displacement**: moving a surface's actual geometry by a texture, instead of only faking bumps with shading.

**How it was checked (18 Dec 2026).** Every bpy name, enum and default on this page was read from a local Blender 5.3 install (a `--factory-startup -b` RNA probe of `bl_rna.properties`, including defaults and enum items), from Blender's bundled Cycles add-on source (`cycles/properties.py`) and from the bundled OCIO config (`colormanagement/config.ocio`). The online API page [ShaderNodeTexSky](https://docs.blender.org/api/current/bpy.types.ShaderNodeTexSky.html) confirms the sky types (no `NISHITA`). Counts from that pass: 34 verified, 1 wrong and corrected (AgX looks are not contrast only), 4 corrected or sharpened caveats (sky `altitude` default is 100 m, `sun_disc` default on, `sample_clamp_indirect` 10 is already the default, denoiser names now confirmed plus DLSS found as viewport only), 6 still unverified (listed at the end). Settings marked "checked" were read from Blender 5.3 itself; the rest is general Cycles practice and is listed as unverified at the end.

## Sun and sky at dusk

- **Sky texture names changed (checked).** In 5.3 the Sky Texture types are `SINGLE_SCATTERING`, `MULTIPLE_SCATTERING`, `PREETHAM` and `HOSEK_WILKIE`. The old "Nishita" is gone by that name; old scripts that set `sky_type = "NISHITA"` will fail. Parameters: `sun_elevation`, `sun_rotation`, `sun_size`, `sun_intensity`, `sun_disc`, `altitude`, `air_density`, `aerosol_density` (was "dust"), `ozone_density`. Verified: the 5.3 enum is exactly those four, default `MULTIPLE_SCATTERING`; `dust_density` is absent. Defaults: `sun_elevation` 0.2618 rad (15 degrees), `sun_size` 0.0095 rad, `sun_disc` on, `altitude` 100 m, air, aerosol and ozone density 1.0 each ("urban city" level per the tooltips). Source: local probe and [API](https://docs.blender.org/api/current/bpy.types.ShaderNodeTexSky.html).
- **Pair the sky with a Sun light.** Use the sky for the ambient color and the sky dome, and turn its `sun_disc` off, then add a Sun light at the same elevation and rotation for clean, easy-to-sample direct light and crisp shadows. A sky disc alone is a tiny bright spot in the world map and is noisier to sample (unverified, see the end).
- **Golden hour is sun height, not a color.** About 2 to 8 degrees above the horizon gives long shadows and a warm physical sky without a tint. With a physical sky, leave the Sun light close to white and let the atmosphere warm it; a strongly orange Sun on top of an orange sky goes muddy. With a hand-made gradient world (no physical sky), a warm Sun color of roughly 2500 to 3500 K is what sells it. (All three are artistic practice, unverified.)
- **Sun angle sets shadow softness.** The real sun is about 0.5 degrees (0.009 rad; the Sun light `angle` default in 5.3 is 0.00918 rad, tooltip "Angular diameter of the Sun as seen from the Earth", verified [SunLight](https://docs.blender.org/api/current/bpy.types.SunLight.html)). Smaller is crisper; 1 to 2 degrees reads as hazy late light.
- **Raise aerosol density for dust.** For a desert, more aerosol gives the pale, low-contrast horizon; keep `altitude` near 0 for ground-level shots. Caveat: the default is 100 m, so a script must set it; and aerosol 1.0 is already "urban" haze, so "raise" means above 1 for desert dust (amount unverified, tune by eye).

## Atmospheric haze: three ways, by cost

1. **Compositor fog from the Mist pass (cheapest).** The Mist pass is an extra image Blender can output that stores how far each pixel is, from 0 (near) to 1 (far). Turn it on, set its start and depth in world settings (`world.mist_settings.start`, `depth`, `falloff`; defaults 5 m, 25 m, `QUADRATIC`; verified [WorldMistSettings](https://docs.blender.org/api/current/bpy.types.WorldMistSettings.html)), and in the compositor (Blender's after-render image editor) mix a haze color over the image by the mist value. Almost free. No light shafts, and it does not scatter the sun, so it looks flat when the sun is in frame.
2. **A volume box around the set (middle).** A cube with a Principled Volume shader, sized to the scene. Gives real in-scattering (light bouncing into the camera from the haze) and shafts, bounded so rays to the sky are not swallowed. Keep density low and `volume_bounces` at 0 or 1.
3. **World volume (most expensive).** A Volume shader on the World output fills all space. It is the slowest choice and it affects every ray, including rays to the sky; with a large or distant scene the sky can wash out to haze color (unverified, see the end). Use it only when the shot needs volumetric light everywhere.

Rule of thumb: start with option 1, move to 2 only if the shot needs visible light shafts. A volume of any kind can double or triple frame time (estimate, unverified).

## Samples, denoising and adaptive sampling

- **Adaptive sampling is the main lever (checked names).** Adaptive sampling stops adding samples to a pixel once it is clean enough. Settings: `cycles.use_adaptive_sampling`, `adaptive_threshold` (noise target; 0.01 is the default class, 0.02 to 0.05 is fine for a denoised clip) and `adaptive_min_samples`. With it on, the sample count becomes a ceiling. Verified: adaptive sampling is on by default, threshold default 0.01, min samples 0 (automatic), `samples` default 4096 ([CyclesRenderSettings](https://docs.blender.org/api/current/bpy.types.CyclesRenderSettings.html)).
- **Denoise with OpenImageDenoise on the GPU for finals.** `denoiser`, `denoising_input_passes` (albedo, meaning plain surface color, and normal, meaning surface direction), `denoising_prefilter`, `denoising_quality` and `denoising_use_gpu` all exist in 5.3 (checked). OpenImageDenoise (OIDN) gives the cleaner, more stable result; the OptiX denoiser is faster and suits previews (practice, unverified). For animation, denoising frame by frame can shimmer on fine detail like sand ripples; more samples (128 to 256) and a lower threshold reduce it.
  - Settled: the final-render `denoiser` enum is `OPTIX` and `OPENIMAGEDENOISE` (bundled `cycles/properties.py`, `enum_denoiser`). It is built at runtime, which is why a background probe saw it empty. OptiX appears only when an OptiX device is configured, so a headless script should set the device in preferences first.
  - Defaults: input passes `RGB_ALBEDO_NORMAL`, prefilter `ACCURATE`, quality `HIGH`, `denoising_use_gpu` off (turn it on).
  - Also found: 5.3 has `DLSS` (NVIDIA Ray Reconstruction), but only in the viewport preview denoiser list, not for final renders.
- **Clamp indirect** (`sample_clamp_indirect`, checked) around 5 to 10 stops fireflies from the sun glinting on grains, at a small cost in bounce brightness. Note: 10 is already the 5.3 default, so this only matters if a script lowered or zeroed it.
- **Light tree** (`use_light_tree`, checked) helps scenes with many lights; for a single sun and sky it adds little. It is on by default in 5.3 (verified).

## Light paths for volumes

- `volume_bounces` 0 or 1 for haze (checked name; default 0, verified). Each extra bounce costs a lot and adds little at low density.
- `volume_step_rate`: higher means fewer steps and faster, coarser volumes; 2 to 4 is fine for thin haze (default 1.0, range 0.01 to 100, verified; the 2 to 4 figure is practice, unverified). Only matters for textured (non-uniform) volumes; a uniform-density volume is sampled without stepping (unverified, see the end).
- `volume_max_steps` caps the worst case (checked name; default 1024).
- Total bounces of 4 to 6 is enough for an open outdoor scene; diffuse 2 to 3, glossy 2, transmission only if there is glass. For scale, 5.3 defaults are total 12, diffuse 4, glossy 4, transmission 12 (verified), so these are cuts from the default.

## Color: AgX

AgX is a view transform: the curve that turns the renderer's unlimited brightness values into what a screen can show. The browser has an AgX tone curve too; see [spec-exposure-lut-ao.md](spec-exposure-lut-ao.md).

- AgX is the default view transform (verified: a factory scene reports `AgX`) and handles bright sun and saturated sunset colors without the hue skew of the old Filmic or Standard.
- **Corrected:** an earlier version of these notes said its looks change contrast only. Not all do. The bundled OCIO config lists AgX looks Punchy ("A darkening punchy look"), Greyscale ("A Black and White Look", removes color) and seven contrast steps, Very Low to Very High with Base Contrast in the middle. Punchy and Greyscale change more than contrast; the seven contrast looks are the safe choice for a sunset. Pick one by eye on a test frame.
- Expose down rather than letting the sun disc clip (turn flat pure white and lose all detail).

## Displacement and adaptive subdivision

Adaptive subdivision splits a surface into more triangles where they show on screen and fewer elsewhere. "Dicing" is Cycles' word for that splitting.

- **Adaptive subdivision lives on the Subdivision modifier in 5.3 (checked).** The modifier has `use_adaptive_subdivision`, `adaptive_space`, `adaptive_pixel_size` and `adaptive_object_edge_length`; the scene keeps `cycles.dicing_rate`, `offscreen_dicing_scale` and `max_subdivisions`. There is no Experimental feature set switch any more (`cycles.feature_set` is absent in 5.3).
- It dices finely near the camera and coarsely far away, so a large landscape with fine ripples costs far less memory than uniform subdivision.
- Materials need `displacement_method` set to `DISPLACEMENT` or `BOTH`, and in 5.3 also have `max_vertex_displacement` (checked; default 0.0, `displacement_method` default `BUMP`, so both must be set), which should be at least the tallest displacement so bounds are right.
- With a moving camera, set the dicing camera (`cycles.dicing_camera`, verified; tooltip says it avoids crawling artifacts) to a fixed camera, or accept that the triangle split changes frame to frame (can shimmer).

## Render time

- Levers in rough order of payoff: drop or bound volumes; adaptive sampling with a looser threshold; fewer samples plus denoise; render at 1920x1080 and upscale for previews; fewer bounces; `use_persistent_data` (checked) for animations, which keeps the BVH and textures between frames.
- Persistent data helps most when geometry is static and only the camera moves. Particles and changing dicing force rebuilds anyway (unverified, see the end).
- Rough numbers on a high-end desktop graphics card for a 4K outdoor frame (estimates, not measured): a clean surface-only scene at 128 samples with adaptive sampling and OIDN, about 20 to 60 s; add a bounded haze volume, about 1 to 2 minutes; a world volume plus particles, 2 to 4 minutes. Measure on one frame before committing to a long run.

## Worked example: a desert dune shot at dusk

These settings pull the findings above together for a typical first attempt that uses a hand-made gradient world and an unbounded world volume. They were suggested, not rendered.

1. Replace the hand gradient world with a Sky Texture, `sky_type` `MULTIPLE_SCATTERING`, `sun_elevation` about 0.09 rad (5 degrees) to match the Sun, `sun_disc` off, `aerosol_density` raised for desert dust.
2. Sun light: with the physical sky, color closer to white (for example 1.0, 0.85, 0.7) and `angle` about 0.009 to 0.02; keep the low elevation and orient it from the same direction as the sky sun.
3. Remove the world Principled Volume (a low density in an unbounded world). Use the Mist pass plus a compositor haze mix; if light shafts are wanted later, use a bounded volume cube around the set instead.
4. Turn on adaptive subdivision on the Subdivision modifier (`use_adaptive_subdivision`, pixel size about 1 for finals, 2 for tests) instead of fixed `render_levels` on a dense grid, and set `max_vertex_displacement` on the sand material a little above the tallest dune.
5. Render: `use_adaptive_sampling` on, `adaptive_threshold` 0.02, samples 128 to 192 as a ceiling, OIDN with albedo and normal passes on the GPU, `sample_clamp_indirect` about 10, `use_persistent_data` on.
6. Keep `volume_bounces` 1 only if a volume stays; otherwise it no longer matters.
7. Test order: one 960x540 frame, then one 4K frame timed, then the clip. Removing the world volume should cut render time a good deal; measure before saying how much.

## Where each option fits

Every option studied stays on this page. These are offline-render choices; for a browser game engine like SmokinGames they matter for pre-rendered stills, backgrounds and trailers, not for the live view (not checked against the engine).

- Physical sky (Multiple or Single Scattering): any outdoor dusk or golden-hour shot. Preetham and Hosek-Wilkie: older, cheaper models; could fit quick look tests or stylized scenes.
- Hand gradient world plus warm Sun: stylized or non-Earth scenes, where a physical sky does not apply.
- Mist pass haze: first choice for outdoor haze; also cheap depth for any wide shot.
- Bounded volume cube: when light shafts are wanted; also fits smoke and interior god rays.
- World volume: a fully foggy scene with nothing reaching the sky.
- OptiX denoiser: previews and look renders. OIDN: finals.
- Light tree: night or interior scenes with many lights; little use with one sun.
- Adaptive subdivision: any large displaced terrain or rock close-up.
- Persistent data: every animated clip with static geometry and a moving camera.

## Unverified

Still open after the 18 Dec 2026 pass, each with why it could not be checked:

- Sun height 2 to 8 degrees for golden hour, 2500 to 3500 K Sun color, orange-on-orange "goes muddy": artistic practice; no primary source states these, and nothing was rendered.
- "A sky disc alone is noisier to sample than a Sun light": general Cycles practice; not measured.
- `volume_step_rate` 2 to 4 for thin haze and "uniform volumes are not stepped": the 5.3 tooltip only says it scales the automatic step size; the uniform-volume claim needs the Cycles kernel source, not read in this pass.
- Persistent data keeping the BVH between frames and "particles force rebuilds": the tooltip says only "keep render data around"; the detail needs the manual (it returned HTTP 403, "forbidden", to the fetcher) or the source.
- Volume "doubles or triples frame time" and the render timings: estimates; no render run.
- OIDN steadier than OptiX for animation flicker: practice, not measured.

Earlier open items, kept as written, with what the 18 Dec pass settled:

- Default values, tooltips and behavior: defaults and tooltips settled by the RNA probe; behavior detail still open. The Blender manual pages returned HTTP 403, so only property names, defaults and tooltips were checked (from Blender 5.3 itself), not their exact meaning.
- World volume washing out the sky with distance: from general Cycles experience, not tested.
- Render time numbers: estimates; nothing was rendered.
- OIDN versus OptiX quality and flicker claims: common practice, not measured. The denoiser enum list came back empty in a factory-startup background probe; settled since (see the denoising section: `OPTIX`, `OPENIMAGEDENOISE`). The quality claim is still unverified.
- AgX look names: the look list was empty in the background probe; settled since from the bundled `config.ocio` (see the AgX section).

## Sources

- Local Blender 5.3 install: RNA probe with defaults and enum items, run 18 Dec 2026 with factory startup (Sky Texture, Cycles scene, Subdivision modifier and material settings).
- Blender's bundled `cycles/properties.py` (denoiser enums) and `colormanagement/config.ocio` (views and looks), from the same install.
- Blender Python API, current: [ShaderNodeTexSky](https://docs.blender.org/api/current/bpy.types.ShaderNodeTexSky.html) (fetched 18 Dec 2026; lists `SINGLE_SCATTERING` and `MULTIPLE_SCATTERING`, no `NISHITA`). The other API links on this page ([SunLight](https://docs.blender.org/api/current/bpy.types.SunLight.html), [WorldMistSettings](https://docs.blender.org/api/current/bpy.types.WorldMistSettings.html), [CyclesRenderSettings](https://docs.blender.org/api/current/bpy.types.CyclesRenderSettings.html)) follow the same address pattern and were checked against the local probe, not fetched.
