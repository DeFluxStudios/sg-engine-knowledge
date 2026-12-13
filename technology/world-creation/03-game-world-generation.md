# How games generate worlds (procedural, no machine learning)

## Minecraft 1.18 and later: "multi-noise" biomes [S]

Every spot samples five noise maps: temperature, humidity, continentalness (how far inland), erosion (how flat) and weirdness. Peaks-and-valleys is derived from weirdness and carves rivers between high ground. The biome is the nearest match in a table of value ranges. Height comes from continentalness and erosion, so biome and shape agree. Known issue: the noises are sampled at different scales, so systems can disagree (bug MC-239790).
https://minecraft.wiki/w/Terrain, https://minecraft.wiki/w/Tutorial:Custom_world_generation, https://bugs.mojang.com/browse/MC-239790

Lesson: a few named sliders (Warmth, Wetness, Inland, Flatness) that choose the biomes and drive the height are easy to explain in plain words, and can stand in for a node graph shown up front.

## Townscaper and Bad North (Oskar Stålberg) [S]

Both use wave function collapse: hand-made pieces declare which edges fit together, and a solver fills the grid like a jigsaw. Townscaper runs it on an irregular "wonky" four-sided grid for an organic look. Talk: "Wave Function Collapse in Bad North", Everything Procedural 2018.
https://www.gamedeveloper.com/game-platforms/how-townscaper-works-a-story-four-games-in-the-making, https://perso.telecom-paris.fr/kum/lecture/2020-21/igr205/WaveFunctionCollapse-EM.pdf

Reference code: mxgmn/WaveFunctionCollapse, MIT (LICENSE file read 2 Nov); many samples are by other people, so never ship them (see 04-methods.md).

Lesson: towns and buildings from pieces with edge rules, while free placement stays possible. See also `procedural/buildings-and-settlements.md`.

## Not researched yet (follow-up)

- Dwarf Fortress world history generation: https://dwarffortresswiki.org/index.php/40d:Advanced_World_Generation
- Valheim noise biomes, No Man's Sky planets, Dreams, Minecraft structures and jigsaw pieces.
