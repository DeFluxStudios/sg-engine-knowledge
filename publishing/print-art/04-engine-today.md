# 4. What our engine has today (smokingames e0b704b, read 2 Nov 2026)

Short answer: the engine makes vinyl cut files. Print art shipped in v149 and is live, but only for heat-transfer vinyl (HTV) cut on the owner's Cricut: flat colors and cut outlines. Nothing exists for DTF, sublimation, screen-print separations, print-size transparent PNGs, CMYK or ICC color, poses or turntables. The test file defines checks but no saved results or timings were found.

## 4.1 Owner intent

- Shirts printed on the owner's own press, no new equipment: `docs/games/pastry-cats/business-plan.md:10`.
- "Press: heat-transfer vinyl (HTV) (owner, 30 Oct)": `business-plan.md:22`.
- Print art spec: `business-plan.md:25-28`. Own tracer, no AI, no outside tracer. Options: Colors (no max), Size 10 x 12 in, Smallest piece 2 mm (the code stores it as 2 square mm, `smallestMm2`), Thinnest line 1.5 mm, Outline, Mirror for cutting, Registration marks (on). SVG with one group per color for Cricut Design Space, plus a shirt preview PNG. DXF left out unless asked.
- Kickstarter tiers include a backer-made Pastry Cat we press: `business-plan.md:35-37`.
- Print art (Cricut SVG) live in v149: `docs/open-tasks/2026-10-30-handoff.md:8`, `docs/games/pastry-cats/2026-10-30-game-plan.md:51,84`.
- Prop print art planned after the Prop Creator plan: `docs/design/2026-11-02-prop-creator-plan.md:246`. Not built.
- Mismatch: the plan says Mirror for cutting is on by default; the code default is `mirror: false` because Cricut has its own mirror switch (`public/lib/sg-print-art.js:35`).

## 4.2 Library `public/lib/sg-print-art.js` (504 lines, our own code)

- In frozen engine releases: `public/lib/releases/manifest.json:9841,9888`.
- API (`:15-18`, `:502`): `sgPrintArt.make({renderer, scene, camera, objects, ...})` returns `{svg, previewPng, layers, widthIn, heightIn, mmPerPixel}`; `process(rgba,w,h,o)` works from pixels; helpers `trace`, `simplify`, `simplifyRings`, `toSvg`, `quantize`, `preview`, `render`.
- Defaults (`:26-39`): colors 4, widthIn 10, heightIn 12, smallestMm2 2, thinnestMm 1.5, outlineMm 0, outlineColor #ffffff, shirtColor #000000, mirror false, registration true, detail 2400 px on the long side, smoothing 1 px. Registration margin 12 mm, mark arm 4 mm (`:41`).
- Flat render `render()` (`:405-488`): temporary unlit flat material per mesh, color times the texture's average (8x8 downsample, `:391-404`); lights, tone mapping, shadows, fog and background off, clear background (`:467-469`); alpha cutouts kept (`:428-433`); vertex colors converted on a stand-in geometry (`:451-465`); shader materials, mostly see-through materials, points, lines, sprites and helpers dropped (`:438-445`). Renders into a render target and reads back (`:420,470-474`). Size capped to `maxTextureSize`, 4096 if unknown (`:413-416`). No antialiasing (`samples: 0`, `:420`).
- Colors `quantize()` (`:59-93`): 5-bit buckets merged smallest-first to the target count, weighted 2:4:3 distance; alpha under 128 is background. sRGB 8-bit only.
- Cleanup: `dropSmall()` (`:97-115`); exact distance transform after Felzenszwalb-Huttenlocher (`:119-135`) feeding `dilate`/`erode` (`:137-148`) and `thicken()` (`:151-161`).
- Tracing `trace()` (`:167-198`): marching squares on pixel edges, outer rings clockwise, holes the other way.
- Simplifying `simplifyRings()` (`:207-276`): shared Douglas-Peucker over all rings, puts points back where edges would cross. Straight lines only, no curves.
- Fit to shirt `process()` (`:303-351`, `:290-296`); outline layer under the others (`:330-336`).
- SVG `toSvg()` (`:367-376`): size in inches, viewBox in mm, one `<g id="color-#rrggbb">` per color with registration marks; mirror flips x and adds `data-mirrored="1"`.
- Preview `preview()` (`:379-387`): PNG on the shirt color at 4 px/mm (about 102 PPI). Look-only, not print-ready.

## 4.3 Where the owner reaches it

- Studio, Scene Options > Print art: `src/views/developer/studio.html:3319-3320`; print art comment `:10775`, defaults `:10793` (adds `what: 'view'|'selected'`); layout `:10805-10824` with drag-or-type numbers, Preview, Save SVG, Save preview picture. Saved in game config as `printArt` (`:6152`, `:9327`, `:10107`, `:10242`). Upload to `/api/developer/games/<slug>/assets/upload` (`:10849-10864`).
- Work runs in the preview iframe: `public/lib/sg-scene-manager.js:4969`, `:5585-5601` (`sg:printArt` / `sg:printArtReady`, 120 s wait).
- Creature Creator `public/creators/creature/creature-print.js` (98 lines): Print art button beside Save (`:87-96`), creature mesh only (`:25`), upload with CSRF (`:30-38`), Download link (`:56`). Gap: settings live only in browser local storage (`:10-14`).
- Defaults copied in three places: `sg-print-art.js:26`, `studio.html:10793`, `creature-print.js:11`.

## 4.4 Test `tools/print-art-test.js`

- PA1-PA8 library checks on a made-up 100 mm scene (speck dropped, ring with hole within 3%, thin line thickened, mirror, marks, inches and mm, closed paths, color count and outline order). PA9-PA10 Studio by clicking only; PA11 Creature Creator; PA12 no page errors. Header `:1-30`, harness `:31-40`.
- No stored results, timings or memory figures found.

## 4.5 Related, not print art

- Store art (`studio.html:10692-10774`): PNGs at editable sizes (Steam sizes by default, up to 3840 x 1240) from the view or a cinematic camera (`:10728-10737`), saved via `sg:captureThumb`. No DPI, no alpha option, no print size.
- Dev-only, not in the Studio: `tools/character-sheet.js` (posed bases, `preserveDrawingBuffer` `:76`, 400 x 700 tiles `:240`); `tools/creature-photo-render.js:49-81` (clear canvas, outline from alpha, PNG plus mm per pixel). Proves the transparent render path exists.

## 4.6 Gaps against the topic

| Need | Today | Gap |
|---|---|---|
| Full-color transparent PNG at print size and DPI | none | whole feature |
| Bigger than screen | capped at maxTextureSize | tiled render |
| DPI in file | none | pHYs chunk |
| Sublimation | none | flatten, bleed, mirror raster |
| Color | sRGB average per mesh | sRGB chunk; CMYK option later |
| Screen print | flat-color SVG layers only | film pages, halftone, underbase |
| Curves | straight lines only | Bezier fitting |
| Poses, turntables, camera choice | current view only | presets, turntable sheet |
| Props | planned | Prop Creator button |
| Shared settings | local storage, 3 copies of defaults | one defaults module, saved with the creature |
| Measured limits | none | timing and memory test |
| Text on shirts | 3D text only | later |
