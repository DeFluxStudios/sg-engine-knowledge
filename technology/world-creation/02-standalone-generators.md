# Standalone terrain generators

All commercial; studied from docs and forums only, nothing bought. All [S].

| Tool | License and price | Strength | Weak point |
|---|---|---|---|
| World Machine | Free non-commercial version; paid licenses | Node graph; erosion "devices"; selectors (masks by height or slope); famous erosion | Interface widely called dated or clunky |
| Gaea 3 (QuadSpinner; this note first described Gaea 2, and the strengths and weaknesses here come from Gaea 2 reviews) | Perpetual licenses with paid major upgrades; free Community Edition is non-commercial only; Windows x64 only [checked 13 Dec 2026: https://quadspinner.com/FAQ] | Praised erosion and node interface | Some users report bugs; mostly CPU, some nodes on the GPU |
| World Creator (BiteTheBytes) | No Community Edition is listed any more; an Individual license for up to $200K annual revenue, a Company license with pricing on request, and a perpetual license with 12 months of updates; World Creator 4 is in Early Access [checked 13 Dec 2026: https://www.bitethebytes.com/products/world-creator/pricing] | Runs fully on the GPU: filters, erosion and sculpting show almost at once | Shallower node control than Gaea or Houdini |
| Houdini heightfields (SideFX) | Commercial; free Apprentice version | Full procedural control; separate thermal, hydraulic and precipitation erosion | Steep learning curve [K] |

Sources: World Machine https://planetside.co.uk/forums/index.php?msg=255434, https://forum.world-machine.com/t/gaea-2-vs-worldmachine/7183/2, https://cgpress.org/archives/world-machine-updated-with-speed-boosts-and-a-new-ui.html. Gaea https://quadspinner.com/Support/FAQ/Licensing, https://quadspinner.com/FAQ, https://polycount.com/discussion/comment/2702143. World Creator https://www.bitethebytes.com/products/world-creator/pricing (the old https://www.world-creator.com/en/buy.phtml address now redirects there), https://www.tripo3d.ai/blog/best-3d-terrain-generators-for-game-development (a vendor blog; treat as soft).

## Houdini's order of work, worth copying as our default order

Block out the shapes, then erode, then scatter (https://www.sidefx.com/docs/houdini/model/terrain_workflow.html, https://www.sidefx.com/docs/houdini/heightfields/erosion.html):
1. Start with a low-resolution field.
2. Run Heightfield Erode, then Remap to squash it vertically.
3. Repeat the pass at several scales.

The default erode settings remove a lot of ground, and lowering Flow Force is the usual fix. Lesson: gentle defaults. Heightfield Scatter uses masks and scatters in levels so small items avoid big ones. Erode was rewritten in version 21.

## The weak point all four share

They export a heightmap plus mask pictures that must be re-imported into the game engine. The round trip is slow and the engine never knows the recipe, so any later change means going back to the outside tool. A creator inside the Studio that keeps the recipe, re-runs it, and keeps hand edits on a separate layer avoids this.
