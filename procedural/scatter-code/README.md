# Scatter code (Poisson disc, clumping, crowding, masks, forest edge, gap filter, season tint)

Small JavaScript modules for placing trees and plants. They follow the controls and defaults in [../natural-scatter.md](../natural-scatter.md) (lines 40, 52, 72, 84). Plain ES modules (`.mjs`), no dependencies, no `fs` or `node:` imports, so they run in Node 22 and in a browser.

**Seed**: a number or string that fixes all the "random" choices. Same seed and same inputs give exactly the same points every time. All randomness comes from `rng.mjs`; `Math.random` is never used.

## Modules

| File | What it does | Inputs | Output |
|---|---|---|---|
| `rng.mjs` | Seeded random numbers (a mulberry32-style generator). `subRng(seed, salt)` gives each stage its own stream. | seed | function returning 0..1 |
| `poisson.mjs` | **Poisson disc placement**: random but even points where no two are closer than `minDistance` ("blue noise"). Method after Bridson 2007: keep a list of "active" points, try up to `maxTries` random spots in the ring 1-2 x `minDistance` around one, accept a spot if a background grid shows no neighbor too close, otherwise retire that point. | `{ width, height, minDistance = 3, seed, maxTries = 30 }` | `[{x, y}]` |
| `clump.mjs` | **Clumping**: picks seeded cluster centers and thins points far from them. Keep chance = `1 - c + c * exp(-d^2 / (2 r^2))`, where `d` is distance to the nearest center. | points, `{ width, height, clumping = 0.4, seed, clusterRadius = 12, clusterCount? }` | fewer points, grouped |
| `crowding.mjs` | **Crowding between species**: species go in priority order (highest first). A point is removed if a kept point of another species is closer than `max(radiusA, radiusB) * crowding`. Same-species spacing is left to Poisson. | `[{ name, radius, priority, points }]`, `{ crowding = 0.5 }` | same list, points filtered |
| `masks.mjs` | **Slope and wetness masks**. Slope (degrees) is measured from `heightAt(x,y)`. Keep chance is 1 on gentle ground, fades over 5 degrees, and is 0 at or above `steepness`. Wetness preference `-1` (dry) .. `0` (none) .. `+1` (wet) against `wetnessAt(x,y)` in 0..1. | points, `{ heightAt?, wetnessAt?, steepness = 35, wetness = 0, seed }` | filtered points |
| `edge.mjs` | **Forest-edge falloff**: `distanceToEdge(x,y)` gives meters inside the forest (negative = outside). Keep chance is 0 outside, then rises smoothly (smoothstep) to 1 at `edge` meters inside. | points, `{ distanceToEdge?, edge = 15, seed }` | filtered points |
| `gap.mjs` | **Minimum-gap filter** for one kind of plant. `createGapFilter` checks candidate spots one at a time against a grid whose cell size equals the gap, looking only at the 3x3 neighboring cells, so each check is O(1) ("constant time": cost does not grow with the number of plants). Gap 0 or unset accepts everything, exactly like no filter. `placeWithGap` draws candidates from the seeded generator (or your own `candidate(rand)` so the engine keeps its placement rules) and stops when `count` are placed or after `count * maxAttemptsFactor` tries. Same kind only: spacing between kinds is `crowding.mjs`. | `createGapFilter({ gap, width, height })`; `placeWithGap({ count, gap, width, height, seed, maxAttemptsFactor = 4, candidate? })` | filter: `{ tryPlace(x,y) -> boolean, placed, asked, points }`; helper: `{ points, placed, asked: count, attempts }` |
| `season.mjs` | **Season tint**: a color multiplier per plant kind (`deciduous`, `evergreen`, `fixed`) for a point in the year. Smooth cosine blend between four key dates, flat at each key and with no jump where the year wraps from 1 back to 0. | `seasonTint(yearProgress, kind, { southern = false, strength = 1 })` | `[r, g, b]` multipliers |
| `index.mjs` | `scatter(params)`: for each species, Poisson then clumping, then masks, then edge; finally crowding across species. Exports `DEFAULTS`. | see below | `[{ name, radius, priority, points }]` |

## Defaults (same names as natural-scatter.md)

`Spacing 3` m, `Clumping 0.4`, `Crowding 0.5`, `Wetness 0`, `Steepness 35` degrees, `Edge 15` m, plus `maxTries 30` (Bridson's suggested value). In code they are lower-case: `spacing, clumping, crowding, wetness, steepness, edge`. These are starting suggestions from the research, not measured values (natural-scatter.md:26).

## Example

```js
import { poissonDisc } from './poisson.mjs';
poissonDisc({ width: 10, height: 10, minDistance: 3, seed: 42 }).slice(0, 3);
// [{x:7.21,y:1.94},{x:4.72,y:4.55},{x:6.75,y:8.09}]

import { scatter } from './index.mjs';
const result = scatter({
  width: 120, height: 120, seed: 'valley',
  species: [{ name: 'pine', spacing: 4, priority: 2 }, { name: 'bush', spacing: 1.5, priority: 1 }],
  distanceToEdge: (x, y) => y,          // forest starts at y = 0
});
// pine: 381 points, bush: 1741 points
```

Per species you may set `spacing`, `priority`, `wetness`, `steepness`; anything left out uses the scene value or default. A 200 x 200 m area at 3 m spacing gives 2786 points in about 23 ms on the test machine.

## Season tint table

`yearProgress` 0 = 1 Jan, northern hemisphere; `southern: true` adds 0.5 (half a year). `strength` 0..1 blends toward `[1, 1, 1]` (0 = no tint). Unknown kinds act as `fixed`. Values between keys are blended smoothly. This is a simple artistic model, not botanical data; the colors are picked by eye.

| Key (yearProgress) | deciduous | evergreen | fixed |
|---|---|---|---|
| Jan (0) - winter, dull | [0.85, 0.82, 0.75] | [0.92, 0.95, 0.92] (darkest) | [1, 1, 1] |
| Apr (0.25) - spring, fresh light green | [0.95, 1.12, 0.85] | [0.98, 1.02, 0.98] | [1, 1, 1] |
| Jul (0.5) - summer, neutral | [1, 1, 1] | [1, 1, 1] | [1, 1, 1] |
| Oct (0.75) - autumn peak, orange/red | [1.25, 0.85, 0.55] | [0.97, 0.98, 0.96] | [1, 1, 1] |

The keys sit at exact quarters of the year (so "Apr" is about 1 Apr, day 91). natural-scatter.md suggests a per-instance color shift driven by a global season value (../natural-scatter.md:108, ../natural-scatter.md:156).

## Porting into the engine

The library needs only these callbacks from the engine, all optional:

- `heightAt(x, y)` - terrain height in meters at a point (same units as x, y).
- `wetnessAt(x, y)` - 0 (dry) to 1 (wet), e.g. read from a wetness map.
- `distanceToEdge(x, y)` - meters inside the forest boundary, negative outside.

Coordinates are meters from the rectangle's corner (0..width, 0..height); the engine adds its own tile offset. For a stable world, derive each tile's seed from the world seed plus the tile coordinates. How the SmokinGames terrain, map and Studio code expose these values is **needs local check**: the engine code is in a separate private workspace and was not read for this note.

Gap filter: natural-scatter.md suggested a minimum-gap check inside the existing Biome Painter placement loop (../natural-scatter.md:156); `createGapFilter` with the engine's own spots fed to `tryPlace`, or `placeWithGap` with a `candidate` callback, was meant for that. The engine has had its own minimum gap (`minGap`) by v203 (../natural-scatter.md:9), so this module is now a reference rather than a planned engine change. Season tint: the sky already works out a season name (../natural-scatter.md:150); turning that into a 0..1 year progress and multiplying it into the foliage color is **needs local check**.

## Tests

Run from the repo root:

```
node --test 'procedural/scatter-code/tests/*.test.mjs'
```

(`node --test procedural/scatter-code/tests/` with a bare folder does not work on Node 22.22: it tries to load the folder as one file and fails with `MODULE_NOT_FOUND`. Use the glob above.)

What is checked: same seed gives identical output and a different seed gives different output (every module); Poisson minimum distance over all pairs; Poisson count between `area / (4 r^2)` and the hexagonal-packing limit; Poisson and the full chain finish 200 x 200 m at 3 m in under 1 s; a clustering statistic (variance-to-mean ratio of counts in 20 m cells) rises at each Clumping step 0, 0.25, 0.5, 0.75, 1; no cross-species pair is closer than the crowding rule; no kept point is steeper than Steepness; wet-preferring species land mostly on wet ground; density is zero outside the edge, lower in the first 10 m, and full deep inside. Gap filter: no accepted pair closer than the gap (all pairs), same/different seed, `placed <= asked` and `attempts <= count * 4`, gap 0 accepts every candidate, a custom candidate function is used, 20 000 candidates in under 200 ms. Season: `fixed` always 1s, the table values at the four keys within 1e-6, no jump across the 0/1 wrap or anywhere else, strength 0 gives 1s, southern shift by half a year, all values finite and within [0, 2].

Result on Node v22.22.0:

```
# tests 33
# suites 0
# pass 33
# fail 0
# canceled 0
# skipped 0
# todo 0
# duration_ms 694.394949
```

## Source

Robert Bridson, "Fast Poisson Disk Sampling in Arbitrary Dimensions", SIGGRAPH 2007 sketch: https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf. The code here is written from the description of the method, not copied from any library.

## License

MIT, SmokinGames Dev
