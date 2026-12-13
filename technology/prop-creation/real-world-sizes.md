# Real-world sizes for the Prop Creator kinds table

Read 6 Nov 2026. US residential and commercial practice. All numbers in meters (1 in = 0.0254 m). Height is floor to top as normally used; width is side to side seen from the front; depth is front to back. Tolerance is the range a real one falls within, so a size check can flag "outside real range" instead of demanding one exact number.

Labels, as in the rest of this repo:
- **[checked]** the number was read on the cited page on the date shown.
- **[search copy]** seen only in a search-result summary of that page; the page itself was not opened.
- **[standard]** a well-known code or trade value, cited to the code section that sets it; the section text could not be opened on 6 Nov (the ICC code site returned 403; the Access Board page was too long to reach the section). Reopen before treating it as checked.
- **[typical]** a common retail size from manufacturer listings and the dimensions.com library; no single page was opened for it. Use as a default, not a rule.

What already existed: `modular-building-kits.md` section 6 gives game-kit defaults (3 m wall, 0.9 x 2.1 m door cutter, 1.2 x 1.2 m window at 0.9 m sill, 0.2 m stair step from ProBuilder). Those are kit numbers, not real-world sources. Nothing else in the repo listed real object sizes.

## Building standards

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| ceiling (habitable room) | 2.44 | - | - | min 2.13 (7 ft); 2.44 to 2.74 common | IRC 2021 R305.1 [standard] https://codes.iccsafe.org/content/IRC2021P2/chapter-3-building-planning | 6 Nov 2026 |
| door, interior residential | 2.03 | 0.81 | 0.035 | width 0.61 to 0.91; 2.03 (80 in) standard, 2.44 tall | slab sizes [typical] | 6 Nov 2026 |
| door, exterior entry | 2.03 | 0.91 | 0.044 | egress door min 0.81 clear x 1.98 high | IRC R311.2 [standard] | 6 Nov 2026 |
| door, commercial | 2.13 | 0.91 | 0.044 | min 0.81 clear opening | 2010 ADA Standards 404.2.3 [standard] https://www.access-board.gov/ada/ | 6 Nov 2026 |
| window sill (above floor) | 0.91 | - | - | max 1.12 (44 in) for bedroom escape windows; below 0.61 (24 in) needs fall protection | IRC R310, R312.2.1 [standard] | 6 Nov 2026 |
| stair step, residential | 0.196 | 0.91 | 0.254 | rise max 0.196 (7.75 in); run min 0.254 (10 in); width min 0.91; headroom min 2.03 | IRC R311.7.1, R311.7.2, R311.7.5 [standard] | 6 Nov 2026 |
| stair step, commercial | 0.178 | 1.12 | 0.279 | rise 0.102 to 0.178; run min 0.279 (11 in) | IBC 1011.5.2; ADA 504.2 [standard] | 6 Nov 2026 |
| kitchen counter | 0.91 | per run | 0.64 | 0.86 to 0.97 high; 0.61 cabinet plus top overhang | NKBA Kitchen Planning Guidelines [search copy] https://kb.nkba.org/uploads/2022/05/Kitchen-Planning-Guidelines.pdf | 6 Nov 2026 |
| bar counter | 1.07 | per run | 0.30 to 0.46 | 1.02 to 1.12 | NKBA guidelines [search copy] | 6 Nov 2026 |
| upper cabinet | 0.76 | 0.30 to 0.91 | 0.30 | bottom 0.46 above counter (about 1.37 above floor); gap 0.38 to 0.61 | NKBA [search copy] https://crddesignbuild.com/blog/kitchen-dimensions-code-requirements-nkba-guidelines | 6 Nov 2026 |
| sales or service counter (commercial) | 0.91 | per run | 0.61 | accessible part max 0.91 high and 0.91 long | ADA 904.4 [standard] | 6 Nov 2026 |

## Furniture

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| dining table | 0.76 | 1.52 | 0.91 | height 0.71 to 0.76 | [typical] | 6 Nov 2026 |
| coffee table | 0.43 | 1.17 | 0.61 | height 0.38 to 0.46 | [typical] | 6 Nov 2026 |
| dining chair | 0.91 | 0.46 | 0.53 | seat 0.43 to 0.48 | [typical] | 6 Nov 2026 |
| counter stool (seat height) | 0.66 | 0.41 | 0.41 | seat 0.61 to 0.69 for a 0.91 counter | [typical] | 6 Nov 2026 |
| bar stool (seat height) | 0.76 | 0.41 | 0.41 | seat 0.74 to 0.81 for a 1.07 bar | [typical] | 6 Nov 2026 |
| kitchen island | 0.91 | 1.83 | 0.91 | about 1.07 walkway around it | NKBA [search copy] | 6 Nov 2026 |
| bookshelf | 1.83 | 0.91 | 0.30 | depth 0.25 to 0.41 | [typical] | 6 Nov 2026 |
| wall shelf | 0.02 | 0.91 | 0.25 | depth 0.20 to 0.30 | [typical] | 6 Nov 2026 |
| bed, queen (top of mattress) | 0.61 | 1.52 | 2.03 | US queen mattress 1.52 x 2.03 | [typical] | 6 Nov 2026 |
| bed, twin (top of mattress) | 0.61 | 0.97 | 1.91 | US twin mattress 0.97 x 1.91 | [typical] | 6 Nov 2026 |
| sofa, three seat | 0.86 | 2.13 | 0.94 | seat 0.43 to 0.48 | [typical] | 6 Nov 2026 |

## Kitchenware

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| mug | 0.095 | 0.08 (0.12 with handle) | 0.08 | 0.09 to 0.11 high | [typical] | 6 Nov 2026 |
| dinner plate | 0.025 | 0.27 | 0.27 | diameter 0.25 to 0.30 | [typical] | 6 Nov 2026 |
| side plate | 0.02 | 0.20 | 0.20 | diameter 0.18 to 0.22 | [typical] | 6 Nov 2026 |
| cereal bowl | 0.06 | 0.15 | 0.15 | diameter 0.14 to 0.18 | [typical] | 6 Nov 2026 |
| mixing bowl, large | 0.13 | 0.30 | 0.30 | diameter 0.25 to 0.36 | [typical] | 6 Nov 2026 |
| stock pot, 8 qt | 0.20 | 0.25 (0.38 with handles) | 0.25 | 0.18 to 0.30 high | [typical] | 6 Nov 2026 |
| frying pan, 10 in | 0.05 | 0.25 (0.45 with handle) | 0.25 | diameter 0.20 to 0.30 | [typical] | 6 Nov 2026 |
| kettle | 0.23 | 0.23 | 0.16 | 0.20 to 0.28 high | [typical] | 6 Nov 2026 |
| toaster, two slice | 0.19 | 0.28 | 0.17 | 0.18 to 0.21 high | [typical] | 6 Nov 2026 |
| stand mixer, tilt head | 0.36 | 0.22 | 0.36 | 0.33 to 0.42 high | manufacturer listings [typical] | 6 Nov 2026 |
| whisk, balloon (length as width) | 0.07 | 0.30 | 0.07 | 0.20 to 0.36 long | [typical] | 6 Nov 2026 |
| piping bag, flat (length as width) | 0.02 | 0.40 | 0.20 | 0.30 to 0.46 long | [typical] | 6 Nov 2026 |
| sheet pan, half sheet | 0.025 | 0.46 | 0.33 | US half sheet 18 x 13 in; full sheet 26 x 18 in | [typical] | 6 Nov 2026 |
| rolling pin (length as width) | 0.05 | 0.46 | 0.05 | 0.38 to 0.51 long | [typical] | 6 Nov 2026 |

## Bakery equipment (commercial)

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| deck oven, two deck on stand | 1.70 | 1.50 | 1.00 | 1.3 to 2.0 high | manufacturer listings [typical] | 6 Nov 2026 |
| proofer, roll-in cabinet | 2.03 | 0.81 | 0.84 | sized for full sheet pans | [typical] | 6 Nov 2026 |
| bakery display case | 1.22 | 1.52 | 0.91 | 1.07 to 1.37 high; 1.2 to 2.4 wide | [typical] | 6 Nov 2026 |
| bakery rack, sheet pan | 1.75 | 0.53 | 0.66 | 20 shelves for 0.66 x 0.46 full sheets | [typical] | 6 Nov 2026 |
| work bench, stainless | 0.91 | 1.83 | 0.76 | 0.86 to 0.97; accessible work surface 0.71 to 0.86 | ADA 902.3 [standard]; listings [typical] | 6 Nov 2026 |

## House cats (adult, standing)

Height is at the shoulder; depth is nose to tail base. The tail adds about 0.25 to 0.30 m behind.

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| cat, typical domestic shorthair | 0.25 | 0.12 | 0.46 | 0.23 to 0.25 high; 2.7 to 5.4 kg | Litter-Robot [search copy] https://www.litter-robot.com/uk/blog/how-big-is-a-maine-coon-cat/ | 6 Nov 2026 |
| cat, Singapura (smallest common breed) | 0.18 | 0.09 | 0.38 | 0.15 to 0.20 high; 2 to 3.6 kg | Petful [search copy] https://www.petful.com/cat-breeds/singapura-cat-size/ | 6 Nov 2026 |
| cat, Maine Coon (largest common breed) | 0.33 | 0.15 | 0.76 | 0.25 to 0.41 high; 4.5 to 11.3 kg | dimensions.com [search copy] https://dimensions.com/element/maine-coon-cat | 6 Nov 2026 |
| cat, Siamese or Oriental (slim) | 0.25 | 0.10 | 0.46 | 0.20 to 0.30 high | breed pages [typical] | 6 Nov 2026 |
| cat, Persian or British Shorthair (stocky) | 0.28 | 0.14 | 0.48 | 0.25 to 0.36 high | breed pages [typical] | 6 Nov 2026 |

## Kitchen fixtures, linens and bakes (added 11 Nov 2026)

Short research for tooling plan step 3 (Gap 7, indoor flora). Every source below was seen only in a search-result summary on 11 Nov 2026 ([search copy]); none of the pages was opened. The engine rows built from this table are in `public/lib/sg-real-size.js` (kitchenSink, dishwasher, rangeHood, apron, dishTowel, croissant, loaf, cake, sheetPanLoaded); every row stays editable in Scene > Sizes.

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| sink base with tap (counter plus tap rise) | 1.22 | 0.91 | 0.64 | counter 0.86 to 0.97; single bowl sink 0.76 to 0.91 wide in a base 0.76 or wider; tap 0.25 to 0.40 above the counter | Rona "Kitchen renovation size requirements" [search copy] https://rona.ca/en/projects/Kitchen-renovation-size-requirements ; NKBA counter row above | 11 Nov 2026 |
| dishwasher, built in | 0.87 | 0.61 | 0.61 | opening 0.61 wide, 0.86 to 0.91 high, 0.61 deep | Maytag "standard dishwasher opening" [search copy] https://www.maytag.ca/en_ca/blog/kitchen/standard-dishwasher-opening.html ; Bob Vila dishwasher dimensions [search copy] https://www.bobvila.com/articles/dishwasher-dimensions.md | 11 Nov 2026 |
| extractor hood, wall chimney | 0.80 | 0.76 | 0.50 | 0.76 or 0.91 wide; bottom 0.61 to 0.76 above an electric cooktop, 0.76 to 0.91 above gas; chimney length varies (0.45 to 1.2 overall) | Room for Tuesday kitchen dimensions [search copy] https://roomfortuesday.com/the-kitchen-dimensions-every-designer-knows-and-you-should-save/ ; Rona [search copy] | 11 Nov 2026 |
| apron, bib (hanging length as height) | 0.86 | 0.76 | 0.02 | 0.71 to 0.97 long; 34 x 30 in most common, 34 x 34 and 38 x 30 also sold | WebstaurantStore bib apron listings [search copy] https://www.webstaurantstore.com/choice-gray-standard-bib-apron-with-2-pockets-34l-x-30w/160BIB2PKTGY.html | 11 Nov 2026 |
| dish towel, folded in four | 0.012 | 0.36 | 0.23 | flat 18 x 28 in (0.46 x 0.71) | Overstock and Walmart towel listings [search copy] https://www.overstock.com/Home-Garden/Solo-Cotton-Kitchen-Towel-18x28/42996187/product.html | 11 Nov 2026 |
| croissant | 0.04 | 0.12 | 0.06 | 0.09 to 0.14 long, 0.028 to 0.06 high (mini to standard) | La Lorraine product sheets [search copy] https://llbg.com/en-EU/products/5000648-mini-croissant-au-beurre ; https://qas-llbg.llbg.com/en-EU/products/5000655-croissant-au-beurre | 11 Nov 2026 |
| loaf, pan bread | 0.12 | 0.23 | 0.12 | 9 x 5 in pan (8.5 x 4.5 in the newer US size), about 2.5 in deep, the loaf domes over the rim | MasterClass "Loaf pan sizes" [search copy] https://www.masterclass.com/articles/loaf-pan-sizes | 11 Nov 2026 |
| cake, two layer round | 0.11 | 0.23 | 0.23 | 8 or 9 in pans, 2 in deep per layer | [typical] (search did not return a pan page) | 11 Nov 2026 |
| sheet pan of pastries | 0.05 | 0.46 | 0.33 | half sheet 18 x 13 in (row above) with croissants on it | half sheet row above | 11 Nov 2026 |
| whisk, piping bag, sheet pan | - | - | - | rows in "Kitchenware" above (6 Nov) cover them | - | - |

## Indoor flora sizes (added 11 Nov 2026)

| kind | height m | width m | depth m | tolerance | source | date read |
|---|---|---|---|---|---|---|
| herb pot | 0.14 | 0.16 | 0.16 | 4 to 6 in pots (0.10 to 0.15); basil and mint want 6 in | Gardening Channel "pot size for herbs" [search copy] https://www.gardeningchannel.com/pot-size-for-herbs/ | 11 Nov 2026 |
| window box | 0.15 | 0.61 | 0.18 | 24, 30 or 36 in long; about 6 to 8 in deep and tall | Pennington window box listing (24.0 x 6.9 x 6.0 in) [search copy] https://www.domyown.com/pennington-window-box-heartwood-with-planter-guard-24-in-p-9570.html | 11 Nov 2026 |
| bud vase | 0.20 | 0.10 | 0.10 | 2 to 8 in tall; an 8 in vase has about a 2 in opening | Fifty Flowers 8 inch bud vase [search copy] https://fiftyflowers.com/products/8-inch-sabrina-bud-vase | 11 Nov 2026 |

## Kitchenware and food as procedural shapes: what was built (11 Nov 2026)

This closes research item 6 of the tooling plan (looks-and-fill-in.md section 4 had the method; this records what the engine now does).

- **Every prop is Prop Creator parts**, so Open recipe edits it: rounded boxes, four-sided lathes (a square vessel is a 4-sided lathe turned 45 degrees), swept curves, cylinders, curtains and the Pastry shape. No boolean cuts: a sink top is four strips round the basin's hole, a hollow basin is a lathe vessel.
- **Sink with tap**: cabinet on a kick strip, top in four strips, a stainless square basin stretched to 0.52 x 0.40, a swept spout arching 0.3 m over the counter, lever and doors.
- **Dishwasher**: body on a kick strip, front door with Container on (opening front, hinged, the door is the lid), control strip, bar handle; height counter minus 5 cm.
- **Extractor hood**: canopy band, a four-sided lathe slope, filter plate, a chimney to the ceiling; 0.76 m wide.
- **Whisk**: turned handle, four swept wire loops (eight wires) crossing at the tip, the loops set a half step off vertical so two wires rest on the counter; the whole whisk is tipped so the handle end and the loops' belly both touch the floor (a resting whisk is not level).
- **Piping bag**: a flattened tapered sweep, a twisted top, a metal tip.
- **Apron**: a curtain shape gathered at the bib on a hook board with a foot, pocket, neck loop and peg.
- **Folded cloth**: a rounded box 0.36 x 0.23 with a woven band.
- **Pastry shape**: Kind adds Loaf (a superellipse slab domed over the pan line with three scored slashes pressed in) and Cake (two sponges with the inside between, icing over the top running down the side in drips), both prop only so the Creature Creator keeps its twenty kinds; Toppings (None, Sprinkles, Chips, Berries, Sugar, Drizzle) scatter onto the upward faces of the top layer by area. A layer a kind does not have is now an empty part, not a second copy of the base.
- **Sizes are measured, not judged**: each new piece's built height sits inside its kind's range and its longest side within 25 percent of the kind's (tools/crumb-step3-props-test.js T2).

## Indoor flora and kitchen textures: what was built (11 Nov 2026)

- **Flora Creator Pot** gains Shape Vase (belly a third of the way up, neck at 0.42 of the belly, lip turned out) and Window box (flat walls, rim lip, inner walls to the soil) with Length (m), shown only for a Window box. Presets: Parsley in pot, Windowsill box (three herbs spaced along a 24 in box), Cut flowers in vase (daisies and poppies fanning from the neck, water where the soil would be). Basil, Mint and Rosemary in pot already existed.
- **Texture Creator Tiles layer**: Pattern (Tile with grout, Butcher block, Checkerboard), Layout (Grid, Brick), Tiles across, Tiles down, Grout width, Edge round, Tile color, Grout color or Second color, Tone variation, Wood grain, Height, Tile roughness, Grout roughness. Grout width is the gap itself (the color edge is softened over one pixel); Edge round only shapes the height. The grout share then equals 1 - (1 - A g)(1 - D g) for A by D tiles and gap g (measured within 10 percent). A Brick layout's rows and a Checkerboard's counts are rounded to even numbers, the only way such a pattern repeats. Butcher block strips each have two end joints so the board that crosses the tile's edge is one board. Presets: Kitchen tile, Subway tile, Butcher block, Checkerboard, Flour dusting (butcher block with flour patches, grains inside the patches, and the flour duller).

## Gaps and next checks

- No row is [checked] yet. The building rows name their code sections; reopen them in a browser before size checks depend on them.
- [typical] rows have no single page; swap in a manufacturer spec page when a prop is built from that row.
- A size check should flag a prop only outside its tolerance range, and every row stays editable by the owner (Scene > Sizes on feat/real-size already has an editable kinds table).
