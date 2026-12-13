# 5. Ranked build plan

Every step: what the user sees, the Studio control and its default, and a test that is shown failing once before the code lands. All code is ours (no GPL, no AI), no purchases. Numbers are drag-or-type with no max. Labels only, no description text under controls. Steps 1-4 make the first full-color export; the rest can follow in any order.

## 1. One shared defaults module

- Sees: nothing new; Creature Creator settings now follow the creature to other browsers.
- Control: none. Defaults move into `sg-print-art.js` (one place); Studio and Creature Creator read them; Creature Creator saves its settings with the creature, not local storage.
- Test: PA13 changes a default in the library and checks both panels show it; fails today because `studio.html:10793` and `creature-print.js:11` keep their own copies.

## 2. Print picture (PNG) with DPI written in

- Sees: Print art gets a Kind choice: Cut file (SVG, today) or Print picture (PNG). Print picture saves a full-color, shaded picture at the set size.
- Controls: Kind, default Cut file (keeps today's behavior). Width 10 in, Height 12 in, DPI 300, Background Clear.
- Method: our own PNG writer (CRC32, chunks, `CompressionStream('deflate')`), pHYs (11811 per meter at 300 DPI) and sRGB chunks (03-methods.md 3.3, 3.4).
- Test: PA14 saves a 10 x 12 in picture and parses the PNG: size must be 3000 x 3600, pHYs must read 11811, sRGB chunk present, corner pixel alpha 0. Fails first because no PNG export exists.

## 3. Tiled render past the graphics card limit

- Sees: any size works, for example a 16 x 20 in poster at 300 DPI, with a progress line.
- Control: none new; size comes from step 2. Post effects off for print.
- Method: `setViewOffset` tiles streamed row by row into the PNG writer in a Worker; restore camera aspect and size afterwards; pause animation; freeze LOD (03-methods.md 3.1).
- Test: PA15 forces a tile size of 512 and saves 3000 x 3600; compares against a single render of a small scene at the same scale and requires every pixel within 1 level, and no seam rows. Fails first because the render is clamped to maxTextureSize (`sg-print-art.js:413-416`).

## 4. DTF clean edges

- Sees: no white halos on pressed transfers.
- Controls: Edges: Hard (default) or Soft. Edge cutoff 50%. Supersample 2. Shadows: Off (default) or Dots.
- Method: render at 2x, box-average, threshold alpha; Dots uses Floyd-Steinberg on the shadow alpha (3.2, 3.6).
- Test: PA16 counts pixels with alpha strictly between 0 and 255; must be 0 with Hard. Fails first on a plain transparent render with antialiasing.

## 5. Print presets

- Sees: a Preset list: DTF shirt front (12 x 16 in, clear, hard edges), Pocket (4 x 4 in), Sublimation shirt, Sublimation shirt (print software mirrors), Mug wrap (8.5 x 3.5 in), Poster, Sticker, Vinyl cut (today's). Each preset only fills the fields; the user can change any value and save a new preset.
- Control: Preset, default DTF shirt front for Print picture, Vinyl cut for Cut file. Open-ended: users add their own.
- Test: PA17 picks Pocket and checks saved size is 1200 x 1200. Fails first with no preset list.

## 6. Sublimation output

(Rewritten 2 Nov: the UF makerspace guide says the Sawgrass Print Utility mirrors on its own, so a file we mirror would print backward there. Both cases are now presets.)

- Sees: picture flattened onto a chosen color with a bleed margin, mirrored unless the user's print software mirrors.
- Controls: Background Color (default white) when a Sublimation preset is used; Bleed 0.5 in (not confirmed by any source; editable); Mirror (sublimation). Two presets: Sublimation (Mirror on, the default) and Sublimation, print software mirrors (Mirror off).
- Test: PA18 checks no pixel has alpha under 255, the size includes bleed (10 x 12 in plus 0.5 in each side = 3300 x 3900), and a marker placed on the left appears on the right. Fails first.

## 7. Pose and camera presets

- Sees: choose Current view, a cinematic shot, or a named camera (Front, Three-quarter, Hero, Card); choose an animation and a moment, or a saved pose.
- Controls: Camera, default Front (orthographic, framed from the bounding sphere plus 5% margin). Pose: default Rest. Moment 0 s.
- Test: PA19 renders Front twice after moving the Studio camera and requires identical pictures; fails first because print art uses the current view only.

## 8. Turntable sheet

- Sees: one sheet with the model from N angles, or separate PNGs in a ZIP, or an animated PNG.
- Controls: Angles 8, Output Sheet (default), Files, Animated PNG.
- Method: orthographic camera on a circle; our own stored ZIP and APNG writer (3.8).
- Test: PA20 checks 8 frames, that frame 0 and frame 4 are mirror-like for a symmetric test model, and that the APNG has acTL with 8 frames. Fails first.

## 9. Print look options

- Sees: flat or toon shading and an even outline at any print size.
- Controls: Shading: As in game (default), Flat, Toon (bands 3). Outline 0 mm, color black.
- Method: `MeshToonMaterial` and inverted-hull outline sized in mm (3.8); no screen pass, so no tile seams.
- Test: PA21 measures outline width at 150 and 300 DPI and requires the same mm within 0.1 mm. Fails first.

## 10. Screen-print film pages

- Sees: one black-on-white PNG per ink plus an underbase page, with registration marks, named by ink color.
- Controls: Kind adds Screen print films. Inks 4 (no max), Halftone Off (default for flat art) or Dots, Lines per inch 55, Angle 25 (22.5 is the Spot Process manual's choice; both are common), Dot Round or Ellipse, Underbase on, Underbase grow 1 px.
- Method: reuse `quantize()` and masks; halftone shader; underbase = merged masks grown (3.6, 3.7).
- Test: PA22 checks page count = inks + 1, every page is pure black or white, and the underbase covers every ink pixel. Fails first.

## 11. Curves in the cut file

- Sees: smaller SVGs with smooth curves; Cricut cuts smoother.
- Control: Curves on (default), Corner angle 60 degrees.
- Method: our own curve fitting after the Potrace paper's ideas (study only) and split-at-farthest-point (3.7).
- Test: PA23 traces a 30 mm circle: path must use C commands, have fewer than 20 segments, and stay within 0.1 mm of the true circle; fails first because output is M/L/Z only.

## 12. Print art in the Prop Creator and for selected objects

- Sees: a Print art button in the Prop Creator, same panel as the Creature Creator.
- Control: same shared panel and defaults.
- Test: PA24 clicks it in a scratch game and checks a saved file. Fails first with no button.

## 13. Measured limits

- Sees: nothing; the docs gain real numbers.
- Test: a timing run saving 3600 x 4800 and 10,000 x 10,000 records time and peak memory in reports; it fails if the bigger one runs out of memory or takes over 60 s.

## 14. CMYK (only if a shop needs it)

- Sees: Color: sRGB (default) or CMYK with a profile file the user uploads.
- Method: MIT lcms-wasm or our own port; never ship an unchecked profile; save CMYK TIFF.
- Test: converts known patches with a test profile and checks within 2 units. Owner decision first: only build when a shop actually asks.

## Owner decisions

1. Should Mirror for cutting default on (the plan) or off (the code, because Cricut mirrors)? Recommended: keep off; both stay a choice.
2. Is DTF (ordered from a shop) or sublimation the next press method? Recommended: build both; DTF preset is the default.
