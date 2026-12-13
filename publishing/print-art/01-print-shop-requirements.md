# 1. What print shops ask for

This sets the targets our export must hit. Sources were opened on 2 Nov; lines tagged [read 2 Nov] were confirmed on the page. Several shop sites refused automated reading (too many requests or forbidden); those stay [search]. Shop guides are not standards, so every number here should be a Studio default the user can change.

## Resolution is counted at the final print size

- The usual target is 300 DPI at the real print size [read 2 Nov: printify, storyblok one-pager; castleink and dtfsheet would not open].
- Pixels needed = inches x DPI. A 12 x 16 in full-front shirt print at 300 DPI is 3600 x 4800 px (17.3 million pixels).
- A 1000 x 1000 px image is 300 DPI only at about 3.3 in. Stretched to 10 in, it drops to about 100 DPI.
- A 4 x 4 in design needs at least 1200 x 1200 px; a 12 in wide print needs 3600 px.

## DTF transfers

- Transparent PNG (shops call it PNG-24: full color plus see-through), 300 DPI at print size. Several shops say never JPEG, because JPEG has no see-through background [read 2 Nov: printify says never a standard JPEG; transfersuperstars, dtftransfersnow, kolormatrix would not open].
- The background must be fully clear: no white box, no half-clear shadows. Printify says keep every pixel fully solid or fully clear; the storyblok (Gelato) one-pager says avoid semi-transparent graphics and fuzzy edges, use solid shapes or halftones [read 2 Nov].
- Every pixel that is not fully clear gets white ink under it, even a faint glow, so soft edges and soft shadows print as white halos [read 2 Nov: inkthreadable says white is printed wherever a pixel is detected, whatever its transparency, and suggests halftones no smaller than 1 mm instead; printify agrees]. This is why an "alpha snap" option (each pixel fully on or fully off) matters.
- Some shops suggest 0.25 in of extra canvas on each side when the design reaches the edge [search; source page would not open, unconfirmed].
- White underbase: one guide says to extend the white layer slightly beyond the color edges (it calls this choking), so the white grows outward, and to confirm with the shop [read 2 Nov: diyprintz]. Most shops make this layer in their RIP, so we only need it as an option.
- Vector files are also accepted: printify lists PDF, TIFF, AI and EPS besides PNG [read 2 Nov]; t-shirt.ca would not open [search].
- Color: most say sRGB or RGB, because the RIP makes the CMYK and white layers. A few say CMYK [read 2 Nov: printify and the storyblok one-pager say sRGB; diyprintz says convert to CMYK; dtftransfersnow would not open]. Shops disagree, so the default is sRGB.

## Print on demand (Printful and similar)

- 150 to 300 DPI depending on product; 300 for small detailed items such as mugs [read 2 Nov: printful.com blog; help.printful.com would not open]. Printful calls 150 DPI the sweet spot for apparel and says not to go above 300.
- Color profile sRGB IEC61966-2.1; Printful converts to CMYK itself [read 2 Nov].
- PNG for transparency; a JPEG background prints white [read 2 Nov].
- Size the file to the product's print area; each product page lists exact sizes and templates. Upload limit 200 MB [read 2 Nov: printful.com blog].
- Fourthwall's artwork page gives no upload cap, only minimum sizes (inches x DPI) [read 2 Nov]. The earlier 40,000 x 40,000 px and 25 MB figure was not found; dropped.

## Sublimation

- No white ink. White parts of the art show the fabric color, [read 2 Nov: merchize]. It suits white or light polyester garments; the 60 to 70% polyester figure was not on merchize and quicktransfers would not open, so treat it as unconfirmed.
- 300 DPI or more at print size [read 2 Nov: merchize]. Merchize says use the supplier's template for bleed and gives no number; the 0.5 in bleed is unconfirmed, keep it only as an editable default.
- So the export must be flattened onto a background color (no see-through areas) with a bleed margin.
- The art must be mirrored, because it is pressed face down. jpplus says some programs and drivers have no mirror option, so flip in the design software (it does not name Ricoh; that claim is dropped). Mirroring inside Sawgrass PrintMate also mirrors the registration marks and breaks print-and-cut, so mirror in the design app and leave PrintMate's Mirror off [read 2 Nov: jpplus, silhouetteschoolblog]. But the University of Florida makerspace guide says the Sawgrass Print Utility already mirrors the image on Print [read 2 Nov: makerspace.uflib.ufl.edu]. So whether our file must be mirrored depends on the user's print software: mirroring twice prints backward.
- Sawgrass printers manage color with built-in profiles per media type; do not override them unless a custom ICC profile clearly does better [read 2 Nov: printablepress; heyletsmakestuff would not open].

## Screen print

- Two common methods [read 2 Nov: yoprint; the Spot Process manual PDF; solutionsforscreenprinters color-separation page would not open]:
  - Spot color: one screen per flat ink. Most common.
  - Simulated process: halftone dots in a few inks give the look of a photo. Needs a press with more color stations.
- Separations (one black-on-clear film per ink) go to film through the RIP. Each layer needs its halftone angle set to avoid moire (a wavy interference pattern).
- Halftone ruling, from shop guides and forums [read 2 Nov: t-biznetwork, signs101, adobe community, Spot Process manual]: t-biznetwork gives 35 LPI (simple spot with tints), 45 LPI (detailed spot), 55 LPI photo-real on a hand press, 65 LPI on an automatic press, and 25 degrees for every color in spot and simulated process; it says halftone dots are really small ellipses. The Spot Process manual says mesh count about 5 times the LPI (so 55 LPI wants about 275 mesh) and one single angle for all colors, 22.5 degrees recommended. signs101 quotes Scott Fresener using 25 degrees and another printer using 22.5. Correction: the earlier "45 LPI on 90 mesh, 60 LPI on 120 mesh" was not in any source and contradicts the 5x rule; dropped.
- Separation tools named by imprintnext: Separo, Spot Process Separation Studio, SimpleSeps, Ultraseps, Quikseps, YRGBK, Xerio Sep, EZ-screen, T-Seps [read 2 Nov]; it does not say which are paid. yoprint names a free one, InkSeps [read 2 Nov]. Correction: they are not all commercial, and FastFilms and Kothari Print Pro were not in the source. We do not buy any; we only learn what they produce.
- Weak point: game art arrives with soft shading and gradients that do not separate cleanly. A "few flat colors" export helps screen printers, and vector art is preferred where possible [search: t-shirt.ca, would not open].

## Heat-transfer vinyl (the owner's press today)

- Covered by v149 Print art: one solid color per vinyl layer, cut on a Cricut, pressed layer by layer [code: smokingames `docs/games/pastry-cats/business-plan.md:22-28`].
- Cricut Design Space reads SVG groups as layers and has its own Mirror switch on the mat screen [recall; stated only in our code comment at `public/lib/sg-print-art.js:35`]. Needs checking against Cricut's help pages.

## Summary of targets

| Method | File | Background | Size | Color | Mirror |
|---|---|---|---|---|---|
| DTF | PNG | fully clear, alpha snapped | 300 DPI at print size | sRGB | no |
| Print on demand | PNG | clear | 150-300 DPI, print-area size | sRGB IEC61966-2.1 | no |
| Sublimation | PNG | flattened, plus bleed (0.5 in default, unconfirmed) | 300 DPI | sRGB, printer manages color | yes, unless the print software mirrors |
| Screen print | one image per ink, or SVG layers | white film | 300 DPI, halftone 55 LPI | spot inks | no |
| Vinyl (HTV) | SVG groups | none | inches | flat colors | in Cricut |
