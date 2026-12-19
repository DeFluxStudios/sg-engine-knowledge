# Rock maker (code)

A small JavaScript module that builds a game-ready rock from a **seed** (any number or word; the same seed always gives the same rock) and up to six settings. It follows the method picked in [rocks-cliffs-features.md](../rocks-cliffs-features.md) (procedural/rocks-cliffs-features.md:27): a ball of even triangles pushed in and out by noise, with flat cut patches, and the level-of-detail tiers 5,120 / 1,280 / 320 triangles (procedural/rocks-cliffs-features.md:62).

All code here is our own, with no dependencies and no three.js import. License: **MIT, SmokinGames Dev**.

Terms used once:
- **Mesh**: the triangles that make a 3D shape. **Vertex**: a corner point shared by triangles.
- **Normal**: the direction a surface faces; used for lighting.
- **UV**: a 2D coordinate on each vertex that says where a picture (texture) sits on the surface.
- **PRNG** (seeded random number generator): makes the same "random" numbers every time for the same seed.
- **fBm** (fractal noise): smooth random bumps added together at several sizes, big ones plus finer ones.
- **LOD** (level of detail): a lighter copy shown when the rock is far away.

## Files

| File | What it is |
|---|---|
| `rock.mjs` | The module: PRNG, 3D value noise with fBm, icosphere, rock shaping, normals, UVs, bounds |
| `tests/rock.test.mjs` | Node tests (`tests/package.json` points node at it, so the folder can be passed to `node --test` on Node 22) |
| `render-examples.mjs` | Tiny software renderer that writes the PNGs in `examples/` |
| `examples/*.png` | Four rendered rocks, 200 × 200 pixels, 4 to 11 KB each |

## Settings

All are numbers. Out-of-range values are clamped.

| Setting | Plain label | Range | Default | What it does |
|---|---|---|---|---|
| `size` | Size | > 0 (meters) | 1 | Scales the whole rock. Bounding radius grows exactly with it |
| `roughness` | Bumpiness | 0 to 1 | 0.5 | How far fractal noise pushes the surface in and out |
| `flatness` | Flatness | 0 to 1 | 0.3 | Squashes the up (Y) axis; 1 gives a slab about a third as tall |
| `cracks` | Cut faces | 0 to 1 | 0.4 | Number of seeded flat cuts (0 to 7). Each pulls the surface beyond a plane back onto it, giving broken-off flat patches |
| `sharpness` | Sharp edges | 0 to 1 | 0.3 | Blends in "ridged" noise, which makes crests and creases instead of soft lumps |
| `detail` | Detail tier | 0, 1, 2 | 0 | 0 = 5,120 triangles, 1 = 1,280, 2 = 320 |

## How it is built

1. **Icosphere** (a ball made from a 20-sided shape): each step splits every triangle into 4, and a midpoint cache keeps vertices shared. This gives exactly **20 × 4ⁿ** triangles: n = 4, 3, 2 gives 5,120, 1,280, 320. (This is not three.js's own `IcosahedronGeometry`, which gives 20 × (detail+1)² and needs detail 15 / 7 / 3 for the same counts, procedural/rocks-cliffs-features.md:21.)
2. **Shape**: for each vertex direction, radius = 1 + bumpiness × fBm; a seeded stretch on X and Z; seeded cut planes flatten patches; flatness squashes Y; size scales.
3. The shape depends only on the seed, the settings and the point's direction on the ball, never on the tier. So the distance version samples the very same surface and keeps the same outline (the 12 starting corners are bit-identical in every tier).
4. **Smooth normals** are recomputed after shaping (area-weighted sum of face normals).
5. **UVs**: spherical projection from the undisplaced direction. There is a **seam** on the −X side where U jumps from 1 back to 0 (shared vertices, so the triangles crossing it stretch the texture), and the poles pinch. These UVs are fine for baking with a proper unwrap later or for rough tests; for real materials use **triplanar** shading (texture projected from three sides, no UVs needed) or unwrap with xatlas as the rocks note suggests (procedural/rocks-cliffs-features.md:66).

## Output and use in three.js

`makeRock(seed, settings)` returns:
`{ positions: Float32Array, normals: Float32Array, uvs: Float32Array, indices: Uint16Array (Uint32Array if over 65,535 vertices), triangleCount, boundingRadius, collisionBox: {min:[x,y,z], max:[x,y,z]}, settings, seed }`.
`makeRockLOD(seed, settings, detail = 2)` is the distance version; `makeRockSet(seed, settings)` returns all three tiers.

```js
import { makeRock } from './rock.mjs';
const r = makeRock('boulder-12', { size: 1.2, roughness: 0.6 });
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.BufferAttribute(r.positions, 3));
g.setAttribute('normal', new THREE.BufferAttribute(r.normals, 3));
g.setAttribute('uv', new THREE.BufferAttribute(r.uvs, 2));
g.setIndex(new THREE.BufferAttribute(r.indices, 1));
```

`boundingRadius` is a sphere around the origin; `collisionBox` is an axis-aligned box around all vertices (a rough collider; slightly loose for rounded rocks).

## Tests

Run from the repo root: `node --test procedural/rock-code/tests/`

They check: same seed and settings give byte-identical arrays, a different seed differs; exact triangle counts 5,120 / 1,280 / 320; every index is in range; no NaN; normals have length 1; UVs in [0, 1]; bounding radius triples when size triples; the 320-triangle version's mean radius is within 3% of size of the full version's.

Output on Node 22.22.0, 10 Oct 2026:

```
ok 1 - same seed and settings give byte-identical arrays
ok 2 - different seed gives different positions
ok 3 - exact triangle counts per tier
ok 4 - indices in range, no NaN, unit normals, UVs in [0,1]
ok 5 - bounding radius scales with size
ok 6 - distance version keeps the silhouette (mean radius within 3% of size)
# tests 6
# pass 6
# fail 0
```

## Example pictures

Made with `node procedural/rock-code/render-examples.mjs` (our own software renderer: straight-on orthographic view turned about 29° and tilted about 26°, one flat color per triangle, light from the upper left, PNG written with `node:zlib`). Gray-brown rock on a pale gray background.

1. **`examples/boulder.png`**: seed 7, size 1.2, bumpiness 0.5, flatness 0.2, cut faces 0.3, sharp edges 0.2, 5,120 triangles. A rounded, potato-like boulder, wider than tall, with gentle lumps all over and fine grainy faceting; its lower front is in shadow.
2. **`examples/cracked-slab.png`**: seed 21, size 1.5, bumpiness 0.4, flatness 0.8, cut faces 1 (all 7 cuts), sharp edges 0.3. A low, flattened stone with a smooth curved top and a large flat sheared face across the front that meets the top in a crisp straight edge, like a broken-off block.
3. **`examples/jagged.png`**: seed 3, size 1, bumpiness 1, flatness 0.1, cut faces 0.6, sharp edges 1. A chunky, blocky rock with several flat cut planes meeting at angles and a craggy, pitted upper surface; the most "broken" looking of the four.
4. **`examples/boulder-far-320.png`**: the same seed and settings as picture 1 but detail 2 (320 triangles). The same outline and bulk as picture 1; you can see the individual large triangles and the fine grain is gone, which is what you want at distance.

## Porting into the Flora Forge

These are suggestions; every SmokinGames detail here **needs local check** (the SmokinGames code is not in this repo).

- The rocks note proposes a "Rock" recipe beside the tree recipe (procedural/rocks-cliffs-features.md:79-89) and asks whether the Flora Forge recipe step accepts a new recipe kind. The rocks note answers it at procedural/rocks-cliffs-features.md:97: "Partly". The recipe step (public/flora-forge/flora-forge.js:168-179) has no kind field, so a rock works today only as a model with no leaf parts, and a real "Rock" kind is new code on both sides.
- Copy `rock.mjs` in as one file; call `makeRockSet(seed, settings)` and name the results `LOD0`, `LOD1`, `LOD2` as the note's output plan says (procedural/rocks-cliffs-features.md:89). Save seed plus the six values as the recipe so the rock can be rebuilt.
- If the server already builds LOD tiers from one model (src/services/FloraForgeService.js:323-331 and :505-511, cited at procedural/tree-generation.md:105; the rocks note confirms up to 3 tiers from one model at procedural/rocks-cliffs-features.md:98), skip that step for rocks and use these tiers directly, since they share one outline.
- Use `collisionBox` or `boundingRadius` for the physics collider and culling.
