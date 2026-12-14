# Materials, UVs, painting and baking: Blender against the Forges

Written 10 Oct 2026. SmokinGames commit `481b2a2` (engine v109). mmobuilder was read and never changed.

**About the sources.** SmokinGames and mmobuilder claims cite `file:line` from the working copies. Blender claims link to the Blender manual ("latest" is the current 4.x/5.x manual). The links come from knowledge of the manual and were **not fetched this session**, so check each one before quoting it elsewhere. A later review fetched all of these links on 10 Oct 2026, replaced 5 that returned 404 at the time (two of them, Rigify and glTF, work again; see review-notes.md) and read 8 claims against the page text; see [review-notes.md](review-notes.md).

## Words used here (each explained once)

| Word | Plain meaning |
|---|---|
| Material | The "what is this made of" settings on a surface: color, shininess, metal or not, see-through or not. |
| Texture | A picture wrapped onto a surface, for example a bark photo. |
| UV map | The instructions for how a flat picture wraps around a 3D shape, like the pattern pieces of a sewn toy. U and V are the picture's left-right and up-down. |
| Unwrap | Making a UV map: cutting the shape open and laying it flat. |
| Seam | A line where the shape is cut open for unwrapping. |
| Island | One flat piece of the unwrapped shape. |
| Packing | Arranging the islands on the picture so little space is wasted. |
| Baking | Saving lighting or detail into a picture once, so the game doesn't have to work it out every frame. |
| Normal map | A picture that fakes small bumps (stitches, bark grooves) on a smooth surface. |
| AO (ambient occlusion) | Soft darkening in creases and corners, saved into a picture. |
| Shader nodes | Blender's way to build a material by joining boxes with wires. |
| Principled BSDF | Blender's one all-purpose material box (color, roughness, metallic and so on). It matches what glTF and three.js call a "standard" material. |
| Procedural texture | A pattern made by a formula (noise, wood rings, bricks) instead of a photo. |
| Material slot | One of several materials on a single model, each assigned to some of its faces. |
| KTX2 | A picture file format the graphics card keeps compressed, so it uses less memory. |
| Cut-out | A see-through edge made by throwing away pixels below an opacity line, as on leaf edges. |
| Draw call | One request to the graphics card to draw something. Each separate material on a model adds one. |

## What SmokinGames does today

| Area | What exists | Where |
|---|---|---|
| Compressed textures | Each library model gets a `<name>.ktx2.glb` side-car (Basis Universal ETC1S), listed in `ktx2-index.json`. The original file is never touched. Graphics card memory falls four to eight times, and the download grows. | `tools/build-texture-ktx2.js:1-28` |
| Texture option in Studio | Studio > Scene > Textures. The default is Compressed. Original keeps the uploaded files. | `public/lib/sg-scene-manager.js:1271-1281` |
| Blended or cut-out decided offline | The build reads each texture's opacity at 64 by 64 pixels, sampled the way the browser draws it, and decides whether it is blended or a cut-out. That keeps leaf edges crisp. | `tools/build-texture-ktx2.js:113-125` |
| Runtime blend fix-up | Materials marked blended that are really solid get switched to solid, or to a cut-out at 0.5. | `public/lib/sg-materials.js:66-78` |
| Character tints | Color zones are guessed from material names: hair, eyes, mouth, clothes, and skin for everything else. A textured material multiplies the color; a flat one replaces it. Materials are copied before tinting, so shared ones don't change. | `public/lib/sg-character.js:568-600` |
| Seeded random colors | A randomised character can get random tints (an opt-in). | `public/lib/sg-character.js:122-129` |
| Flora Forge materials | Each material in an imported plant is marked Bark or Leaf. There is a leaf cut-out slider, an optional leaf tint, and a texture size per detail level. The preview shows how much of each leaf texture survives the cut-out. | `public/flora-forge/flora-forge.js:153-175`, `:348-389` |
| Flora build | The build worker applies the leaf tint and the cut-out rules, then makes the KTX2 side-car. | `tools/flora-build-worker.mjs:22`, `:30-59` |
| Character Forge material | Bodies built from clay get one flat material (roughness 0.6, metalness 0.1). | `public/forge/tissue-forge-manager.js:452-453` |
| UV tools | **None.** No Forge can unwrap, cut seams, pack, or show a UV view. The word "seam" in the Forge code means body joins, not UV cuts (`tissue-forge-manager.js:1841`, `:2379`). | - |
| Painting, node materials, baking | **None** in any Forge (October). Since then a Texture Creator with seamless procedural presets exists; see [technology/texture-creation/05-engine-today.md](../technology/texture-creation/05-engine-today.md) and its [build plan](../technology/texture-creation/06-build-plan.md). | - |

### Good bones in mmobuilder

| What | Where | Use for SmokinGames |
|---|---|---|
| Material presets by name: metal, glass, neon (glowing), concrete, marble, water. Each is a color plus roughness, metalness, glow or see-through settings. | `mmobuilder/public/js/asset-creator.js:315-323` | A short list of named presets is the right idea, and the values make a starting table. |
| Small procedural pictures drawn in code: grass speckle, sand, gold and coal ore, brick, concrete noise, marble veins. Pixels stay crisp, not smoothed. | `mmobuilder/public/js/asset-creator.js:280-310` | A seed for a "Pattern" choice. It uses `Math.random`, so it needs a seed to give the same result twice. It also carries no attribution data. |
| Noise with a roughness setting, used for terrain | `mmobuilder/public/js/asset-creator.js:1091-1111` | The same noise can drive a pattern such as moss or rust patches. |

## Gaps, and how each would look in a plain Forge

The effort figures here are this page's own guesses on its own scale; [forge-roadmap.md](forge-roadmap.md) holds the one estimate to plan by.

Design rules for every row:
- One **Surface** panel per Forge.
- Sections stay closed until clicked, so the advanced settings only appear when someone asks for them.
- Every button has a word on it.
- A working default, so most people never open the advanced part.
- A preview that changes while you drag.

| Gap | Blender | What SmokinGames has | Plain-Forge design | Effort | Value |
|---|---|---|---|---|---|
| Automatic unwrap | Smart UV Project cuts by angle and lays the islands out in one click ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/uv.html#smart-uv-project)). | Nothing. It relies on the imported file's UVs. Clay bodies have none worth painting on. | Most people never see a button. When a model has no usable UV map, the Forge unwraps it on save and adds one line to the facts list: "Picture layout: made automatically". A "Redo picture layout" button sits in the closed Advanced section. | Medium (an unwrap library such as xatlas, compiled to run in the browser) | High: everything below needs it |
| Seams | Mark Seam on edges, then Unwrap ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/uv/unwrapping/seams.html)). | None | Advanced only: a "Cut here" mode. Click edges, the cut lines show in one color, then press "Lay flat". The automatic layout stays the default. | Medium | Low to medium: only needed for hand-painted faces |
| Packing | Pack Islands, with margin and rotation settings ([manual](https://docs.blender.org/manual/en/latest/modeling/meshes/uv/editing.html#pack-islands)). | None. The KTX2 build keeps the original layout. | Runs automatically after any unwrap, with a fixed safe gap between pieces. The gap stops colors bleeding between pieces on far detail levels. One slider in Advanced: "Space between pieces". | Small once unwrap exists | Medium |
| Seeing the UV map | The UV Editor, beside the 3D view | None | A "Show picture layout" switch that draws a checkerboard on the model, so stretching shows at a glance, plus an optional flat view. No separate workspace. | Small | Medium |
| Texture painting | Texture Paint mode, with brushes, strength and falloff ([manual](https://docs.blender.org/manual/en/latest/sculpt_paint/texture_paint/index.html)). | Only whole-zone tints (`sg-character.js:568-600`) and the leaf tint (true at v109). A Texture Creator for procedural textures now exists, but painting on a model is still listed there as later work; see [texture-creation/06-build-plan.md](../technology/texture-creation/06-build-plan.md). | A "Paint" tab with Color, Brush size, Softness and Erase. Paint goes on a new layer over the original picture, so the original is never lost and "Clear paint" is one button. Undo uses the Forge's undo. No brush library at first. | Large | High for characters (scars, freckles, dirt) and props |
| One material box | Principled BSDF ([manual](https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html)) | The three.js standard material underneath, but nothing to edit it with. The Character Forge fixes it at 0.6 / 0.1. | A "Surface" section for each material: Color, Picture, **Shine** (roughness, reversed so right means shinier), **Metal** (an on/off switch, then an amount), **Glow**, and **See-through** (Solid / Cut-out edges / Blended). Bump strength appears only when the model has a normal map. These are glTF's own fields, so nothing new is invented. | Small to medium | High |
| Presets | Material libraries in the Asset Browser | Only the Flora Bark/Leaf roles | Start with a short named list taken from the mmobuilder table (`asset-creator.js:315-323`): Plain, Metal, Glass, Glowing, Stone, Polished stone, Water. Picking one fills the Surface fields. Changing any field turns it into "Custom". | Small | High |
| Mixing materials | Mix Shader, blended by an amount or a mask ([manual](https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/mix.html)) | None | No node graph. An "Add a second surface" button with "Where: painted areas / by a pattern / top faces (moss, snow)". That covers the usual cases (wear, moss, snow) without any wires. | Medium | Medium |
| Procedural textures | Noise, Voronoi, Wave, Brick and more ([manual](https://docs.blender.org/manual/en/latest/render/shader_nodes/textures/noise.html)) | None in SmokinGames in October; a Texture Creator with procedural presets now exists ([technology/texture-creation/06-build-plan.md](../technology/texture-creation/06-build-plan.md)). mmobuilder has simple drawn patterns (`asset-creator.js:280-310`) and noise (`:1091-1111`). | A "Pattern" choice beside Picture: Noise, Spots, Bricks, Veins, Wood rings. Each has Size, Contrast, two Colors and a Seed. The pattern is **turned into a picture on save**, so the game loads an ordinary texture that goes through KTX2 and isn't recalculated every frame. | Medium | Medium |
| Baking normal maps | Bake Normal from a detailed model onto a simple one ([manual](https://docs.blender.org/manual/en/latest/render/cycles/baking.html)) | The LOD builder (it makes simpler copies of a model for viewing at a distance) simplifies the shape but loses the detail. | Automatic on the far detail levels. When the LOD builder makes a simpler copy, it bakes the lost detail into a normal map for that copy, and a facts line says "Detail kept as a bump picture". The off switch is in Advanced. | Large | Medium to high: far trees and characters keep their look |
| Baking AO | Bake Ambient Occlusion (same manual page) | None | One tick box in Surface > Advanced: "Darken creases (saved once)". On by default for props and buildings. Off for characters that bend, because saved crease shadows look wrong when a joint moves. | Medium | Medium |
| Baking color | Bake Diffuse or Combined color into one picture (same manual page) | None. A model with several materials keeps them all. | A "Combine into one picture" button on save. It flattens all the material colors, tints and paint into one texture. Fewer materials means fewer draw calls. Offered when a model has more than three materials. | Large (unwrap and packing come first) | Medium |
| Material slots | A slots list, and assigning faces to a slot ([manual](https://docs.blender.org/manual/en/latest/render/materials/assignment.html)) | Slots only come from the imported file, and tints guess the zone from the slot name (`sg-character.js:575-584`). | A plain list, "Materials on this model", with each slot's name and its zone (Skin, Hair, Eyes, Mouth, Clothes) in a dropdown. A wrong guess can then be corrected instead of staying hidden. "Assign to selected faces" only in Advanced. The Flora Forge's Bark/Leaf list (`flora-forge.js:153-160`) already works this way, so reuse it. | Small | High: fixes wrong tints on oddly named bases |
| Export and compression | The glTF exporter ([manual](https://docs.blender.org/manual/en/4.1/addons/import_export/scene_gltf2.html)) | The KTX2 side-cars and the Studio texture option already fit the game better than Blender's export does. | Keep it as it is. Every feature above must write normal glTF fields and pictures, so the KTX2 build and the detail levels keep working unchanged. | - | - |
| Attribution on pictures | Not built in | Attribution is planned for models (an auto-generated credits page). | Painted layers, baked pictures and patterns record what they were made from (the original model and its license), so a CC BY base keeps its credit after painting. | Small | Required for license safety |

## Suggested order

1. The Surface section with presets, and the editable Materials list. Both are small and high value, and need no UV work.
2. Automatic unwrap, packing and the checkerboard view. These unlock everything else.
3. The Paint tab, on its own layer.
4. Patterns turned into pictures, and the second surface for wear, moss and snow.
5. Baking: normal maps for the far detail levels, crease darkening, and combining into one picture.

**What to leave out:** a node graph, a full UV editing workspace and a brush library. They're what make Blender's material tools hard to learn, and the cases above cover what games here need.
