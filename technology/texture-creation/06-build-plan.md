# Ranked build plan

Every step: our own code, procedural only, a Studio control with a default, drag-or-type numbers with no max, and a check written and seen failing before the change. Ranked by value per effort for the owner's games (ground, props, creatures).

1. **Measure build time.** User sees: a "Built in N ms" label under the preview. Control: none. Check: a new gate builds every preset at 1024 and 2048 and records times in a report; it fails first because the maker returns no time field. Decides whether a GPU path is ever needed.

2. **Metal map.** User sees: a "Metal" channel beside height, roughness and color, and a Metal view. Control: layer channel choice "Metal", default 0 everywhere. Check: the Metal grid preset sets metal to 1 on the bars; the test reads mean metal above 0.5 on bar pixels, failing today because the map does not exist. The saved set gains a metal picture and the glTF material reads it.

3. **Download and export choices.** User sees: a Download button with Normal style (OpenGL default, DirectX), Pack (Separate default, "AO, roughness and metal in one picture"), Size (default the save size). Check: for DirectX the green channel equals 255 minus the OpenGL green on every pixel; for packed, red, green and blue equal the AO, roughness and metal pictures. Both fail first because there is no export.

4. **Curves.** User sees: a curve with drag points on the Levels layer, default a straight line. Check: a straight curve gives the same bytes as no layer, and a two-point S curve raises the brightness spread. Fails first because the setting is unknown.

5. **Warp by another layer.** User sees: "Warp by" (default None) and "Warp amount" on every layer. Check: with None the bytes match today; with a stripes layer warped by noise the stripe edges move, and TM2 tiling still passes (the warp source must wrap too).

6. **Edge, curvature and hollow masks.** User sees: new "Where" choices "Edges" and "Hollows", with "Width", default off. Check: on the Stone preset, "Edges" selects pixels where curvature is above its median and the count is non-zero; fails first because the choice is unknown.

7. **Color each piece (flood fill).** User sees: on bricks, plates and cells, "Color each piece" with "Spread", default 0. Check: every brick gets one flat value (spread inside a brick under 1%, between bricks near the set spread); fails first.

8. **Slope blur and one-direction blur.** User sees: the blur layer gains "Kind" (Even default, Along slope, One direction) and "Direction". Check: Even matches today's bytes; One direction makes across-direction detail higher than along-direction detail by a set ratio.

9. **Saved presets and pieces.** User sees: "Save as preset" and a "My presets" list; any group of layers can be saved and dropped into another recipe. The default library is today's presets, moved from code to data. Check: TM9 still equals the saved sets after the move; a saved piece inserted into an empty recipe builds the same bytes as its source; fails first.

10. **Reuse one layer in several places.** User sees: a layer may take "Input from" another layer (default: the layers above, as today), so one noise drives several layers. The list stays the editor; a graph view only if the owner asks. Check: every preset builds byte-equal (TM1); a recipe using one noise twice equals the same recipe with the noise copied. Rebuild only changed layers and those after them; check that changing the last layer does not re-run the first (count calls).

11. **Quick settings.** User sees: a star on any setting adds it to a short "Quick settings" list at the top; presets ship with three to five starred. Check: each preset has at least three quick settings and changing one changes the bytes.

12. **Break up repeats (in game).** User sees: Scene > Textures option "Break up repeats", default off, on for terrain grounds. Mikkelsen hex tiling, our own shader patch from the published paper, chained with ground-shader-code. Legal check: ask a lawyer whether the method is patented before this ships. Check: over a 16 x 16 tile area, the 8 x 8 brightness spread test (as TM12) at tile scale fails with the option off and passes on.

13. **Draw a shape.** User sees: "Draw shape" in scatter, a small canvas with points and curves saved as numbers in the recipe (not a picture, so TM5 purity holds). Check: a drawn square scatters filled squares and the recipe holds no picture data.

Later, only on measured need: GPU preview (CPU maker stays the reference), emissive and opacity maps, non-square sizes, painting on the model with procedural brushes (technology/smart-brushes/).

Never: AI or ML texture generation, upscaling or inpainting; copying Blender, Materialize or other GPL code; anything needing a purchase.

Owner decisions: none required; every step has a default.
