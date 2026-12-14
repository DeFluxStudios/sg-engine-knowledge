# Prop creation: what other platforms offer, and what we take from it

Research pass of 2 Nov 2026 for the SmokinGames Prop Creator. Five topics, each in its own file, each written against the creator as it stood that day (`public/creators/prop/`, `public/lib/sg-prop-shapes.js`, `public/lib/sg-prop-starters.js`, `docs/design/2026-10-30-prop-creator-plan.md`: 20 shape kinds, 20 starter items, snap points, quick coat, breaks, Shared library). Every file went through a second verification pass the same day; each claim is marked as read on the source page, seen only in a search summary, or unverified.

That 2 Nov baseline is out of date: later files record more shapes and features, such as Pastry Loaf and Cake, Curtain, Container, joints that swing or open, and blocking by parts (see [real-world-sizes.md](real-world-sizes.md) and [props-that-block-by-parts.md](props-that-block-by-parts.md)).

The plan that uses this research is `docs/design/2026-11-02-prop-creator-plan.md` in the SmokinGames tree.

## Files

| File | Topic | What it settles |
|---|---|---|
| [modular-building-kits.md](modular-building-kits.md) | Wall, floor, door, window, roof and stair kits (Unity ProBuilder, Unreal Modeling Mode, Fortnite pieces, Kenney, KayKit, Tuily, Synty, Blender add-ons) | Grid sizes in use (1 m layout plus a fine grid), pivot and socket conventions, the 25-role minimum building set, mirror and array features, licenses |
| [02-in-world-building-uis.md](02-in-world-building-uis.md) | In-world building UIs (Roblox Studio, Fortnite Creative, Minecraft, The Sims 4, Dreams, Townscaper, Tiny Glade, skatepark editors) | The ten UI conventions every platform shares: on-object handles, snap as a modifier, cancel returns to start, duplicate by drag, picture catalog, empty start; grid and turn step numbers |
| [03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md) | Skatepark piece editors from 2000 to 2025 and the real-world ramp vocabulary | 24 piece terms with real sizes, shipped counts (651 in one catalog), smart pieces (sweep, lump, rail) as the parametric answer, rideable surface and grind edge data |
| [04-machinery-vehicles-mechanisms.md](04-machinery-vehicles-mechanisms.md) | Machine and vehicle parts (physics sandboxes, factory games, engine joint systems, gear and bolt generators) | Hinge, slider, spinner fields as the three engines expose them; gear, pipe, bolt, conveyor parameters; the one Joint tool with four kinds |
| [05-open-generators-and-libraries.md](05-open-generators-and-libraries.md) | Open code and papers we may rebuild (split grammars, Wave Function Collapse, Infinigen, FurnGen, ProceduralToolkit) and code we must not read (GPL, unlicensed) | License table, three new shape kinds (Wall piece, Ramp face, Gear/Pipe), counts to aim at |
| [props-that-block-by-parts.md](props-that-block-by-parts.md) | Props that block by their parts; lights, swings and gates that react (8 Dec 2026) | How part blocking works on the page and the game's server, the traps, and the tests |
| [real-world-sizes.md](real-world-sizes.md) | Real-world sizes for the Prop Creator kinds table (6 Nov 2026) | Building, furniture, kitchenware, bakery, cat and indoor flora sizes in meters |
| [sources.md](sources.md) | Every source across the five files, with its evidence mark | One place to check a claim |

## Findings that repeat across all five files

1. Every platform opens empty. Templates are a separate choice. None opens on a preloaded model.
2. Editing happens on the object: move, size and turn handles in the view, with a key for each. The side panel holds names and rare numbers only.
3. Snap is a modifier, not a mode. A held key frees the drag. Escape or right-click puts the piece back where it was picked up. Nothing studied moves a piece off its start and leaves it there.
4. Kits share one cell size (1 m, one tile, 5.12 m) plus a finer step. Our 0.01 m grid is a detail grid with no layout grid above it.
5. Parametric pieces beat fixed catalogs: three smart skatepark kinds replace a 651-piece menu; 25 building roles with sizes as fields replace a 200-card kit.
6. Procedural sources we may rebuild are MIT, BSD or public maths. Blender add-ons (GPL) and unlicensed repos are feature lists only; no code was read.
7. Trademarks never to appear in our UI, kit names or store text: Roblox, Fortnite, UEFN, Unreal, Minecraft, The Sims, Dreams, Townscaper, Tiny Glade, Tony Hawk, Pro Skater, Activision, Neversoft, ProBuilder, POLYGON, skate. We say skatepark pieces, building kit, block kit.

## Defaults the files still disagree on (open, 13 Dec 2026)

These are design choices with no single right answer, so they are listed here for the owner to settle rather than picked:

- Skatepark grid: 0.3 m with a 0.1 m fine grid ([modular-building-kits.md](modular-building-kits.md) section 10), or keep 0.01 m ([03-skatepark-pieces-and-ramp-editors.md](03-skatepark-pieces-and-ramp-editors.md) section 3).
- Turn step and keys: R turns 90 degrees (modular-building-kits.md), an Angle snap of 15 degrees (03), or Shift for 45 degrees with G, R and S as tool keys ([04-machinery-vehicles-mechanisms.md](04-machinery-vehicles-mechanisms.md)). So "R" means "turn 90 degrees" in one file and "Turn tool" in another.
- The ramp shape's name and fields: "Transition profile" (modular-building-kits.md), "Transition" (03) or "Ramp face" ([05-open-generators-and-libraries.md](05-open-generators-and-libraries.md)).
- Quarter-pipe height as a share of radius: 50 percent (modular-building-kits.md: 0.9 m high, 1.8 m radius), 75 percent (03), or about 37 percent (05: 2.4 m radius for a 0.9 m ramp). Wikipedia's range is 50 to 75 percent, with low ramps sometimes below 50 (cited in 03).

## Owner rules every recommendation follows

Procedural only (no AI generation); own the code (no GPL); no purchases; every feature a Studio control with a recommended default; labels only, no description blurbs; drag-or-type numbers with no maximum; American spelling; plain words; nothing minted that the Studio cannot make.

## Evidence marks used in the files

- [checked] / [READ] / [read]: the primary page was opened and the claim compared to its text.
- [search copy] / [SEARCH] / [search]: seen only in a search engine summary; check before quoting.
- [unverified]: a widely repeated figure with no primary page found, or a claim that turned out not to be on the cited page.
