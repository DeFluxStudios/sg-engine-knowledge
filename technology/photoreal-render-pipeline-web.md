# Photoreal 3D scenes for the web: real materials, made models, browser check

Checked 17 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A working order for building a photoreal 3D scene in three.js so it reads as a real place and not as math noise. It answers a common failure: a scene in which every surface is procedural noise (patterns computed by formula) with no photo detail anywhere, so it looks drawn by a program rather than captured from a real place. Fit for a browser game engine like SmokinGames: not checked against the engine.

The research on photoreal ground and light is already written and is not repeated here: [photoreal-terrain-materials.md](photoreal-terrain-materials.md) and [photoreal-lighting-web.md](photoreal-lighting-web.md). The shortlist of free CC0 assets is [asset-shortlist.md](../procedural/asset-shortlist.md).

**Words used below.**
- **CC0**: a "no rights reserved" license; the asset can be used for anything, credit optional.
- **PBR (physically based rendering) set**: the group of pictures that describe a material to the renderer: color, normal (fine surface bumps), roughness (how blurry reflections are) and height.
- **HDRI**: a high-dynamic-range photo of a whole sky and surroundings, used as the scene's light and reflections.
- **Retopology**: rebuilding a model with fewer, cleaner faces so it is light enough for a browser.
- **Tone mapping**: squeezing the bright range of a rendered image into what a screen can show.

## The route

1. **Find what already exists.** Search the knowledge pages above and the asset catalogs below before making anything.
2. **Real materials from Poly Haven (CC0).** Use full PBR sets (color, normal, roughness, height), not color alone. Fetch the PBR maps directly, one request a second. ambientCG is the second CC0 source. A cached copy of the Poly Haven catalog held 876 assets on 17 Dec 2026 (unverified: not re-counted in a later review). Poly Haven's CC0 terms are checked in [license-verification.md](../procedural/license-verification.md).
3. **A real sky picture (HDRI) from Poly Haven** for light and reflections, matched to the time of day.
4. **What no catalog has, make in Blender:** shape and material, rendered from a few views as reference pictures.
5. **Then TRELLIS.2** (an image-to-3D model, run locally) turns those pictures into a full model. Retopology with Instant Meshes when a lighter mesh is needed. How the first TRELLIS works is described in [models-without-ai.md](../procedural/models-without-ai.md).
6. **Build in three.js** one system at a time: terrain, sky and light, then props. Start from a reusable set of sky, fog, sun, terrain and post effects (build one once and reuse it) rather than writing new shaders by hand for each scene.
7. **Check against real reference photos** in a real browser, per camera, and fix the biggest difference first. Two fix rounds per system, then change approach.

## Rules of thumb

- **Never ship math noise as a surface.** Noise is for mixing real materials (where crust meets basalt), not for being the material.
- **Check the catalogs before making anything.** The asset shortlist and the photoreal pages here often already cover what a new scene lacks.
- **Poly Haven has no lava, obsidian or glassy volcanic rock.** Its dark rocks (`dark_rock`, `dark_rock_02`) suit basalt and cooled crust; most other rock sets are mossy, grassy or brown. Glowing lava stays a shader over a real rock material; obsidian and glassy ropes come from Blender, then TRELLIS.2. (Checked from catalog thumbnails, 17 Dec 2026.)
- **TRELLIS.2 license:** parts of [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) depend on [nvdiffrast](https://github.com/NVlabs/nvdiffrast), whose [license](https://raw.githubusercontent.com/NVlabs/nvdiffrast/main/LICENSE.txt) is non-commercial. Use it only for non-commercial work; before anything is sold, find and replace every TRELLIS.2 model. Keep a list of where each one is used. (Not reopened during the adaptation; check the current license before relying on it.)
- **TRELLIS.2 timings on one high-end desktop graphics card:** load about 4 minutes, generate about 2 minutes, export under 20 s. A barrel came out at 186k faces, so plan a retopology step for the web. (One private test run; no public link.)
- **Software-rendered check shots are simulated.** Headless Chrome (Chrome with no window, run by a script) on SwiftShader (a software stand-in for a graphics card) looks flatter than a real GPU; say which one a result is.

## Sources

- TRELLIS.2 and its nvdiffrast dependency: links as given above, taken from earlier tool notes and not reopened during the adaptation.
- The Poly Haven catalog count and the rock thumbnail check come from a cached copy of the whole Poly Haven catalog taken on 17 Dec 2026; the textures part of it is at this [asset list](https://api.polyhaven.com/assets?t=textures). The TRELLIS.2 timings come from one test run and have no public link.
- Related pages here: [photoreal-terrain-materials.md](photoreal-terrain-materials.md), [photoreal-lighting-web.md](photoreal-lighting-web.md), [asset-shortlist.md](../procedural/asset-shortlist.md), [license-verification.md](../procedural/license-verification.md), [models-without-ai.md](../procedural/models-without-ai.md).

## Unverified

- The 876-asset count of the cached Poly Haven catalog (17 Dec 2026): not re-counted in the 18 Dec 2026 review.
