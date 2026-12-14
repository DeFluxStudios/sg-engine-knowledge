# Parts and creature manifests: their real shape

Measured on SmokinGames at commit `546bb56` (engine v112), 10 Oct 2026, by reading the files with Node. Nothing was changed there.

## Parts: `public/sg-assets/parts/manifest.json`

**It is a flat array**, not an object keyed by slot. It holds 326 entries. Every entry has `v: 2`.

### Fields

Every field below is on all 326 entries, except `sockets`.

| Field | Type | What it holds |
|---|---|---|
| `id` | string | Part id, for example `arteart-female-arm-L` |
| `file` | string | GLB file name in the same folder, for example `arteart-female-arm-L.glb` |
| `v` | number | Format version, always 2 |
| `source` | string | Where the part was cut from: `base`, `fox`, `kenney-animal` or `kenney-character` |
| `base` | string | The model it was cut from. For `source: "base"` this is a character manifest `id` (13 of the 20 bases). Otherwise an animal or Kenney model id such as `fox`, `kenney-deer` or `kenney-character-a` |
| `baseLabel` | string | That model's label |
| `slot` | string | `arm`, `head`, `leg`, `torso`, `tail` or `wing` |
| `side` | string or null | `"L"`, `"R"` or `null`. **There is no empty string, no `.L` and no `left`** |
| `pos` | string or null | `"front"`, `"back"` or `null`. Four-legged donors have front and back legs on each side |
| `kind` | string | `limb` (arm and leg), `head`, `body` (torso), `tail` or `wing` |
| `tris`, `bytes` | number | Triangle count and file size |
| `refHeight` | number | Height in meters of the model the part was cut from |
| `mount` | object or null | `{point:[x,y,z], normal:[x,y,z], up:[x,y,z]}`: where the part joins the body. `null` on torsos |
| `footprint` | number or null | Size of the joining cut. `null` on torsos |
| `loops`, `openEdges`, `donorOpen`, `donorOpenEdges` | number | Counts of the cut's edge loops and open edges, on the part and on the donor |
| `credit` | object | `{title, author, licence, url}`, sometimes with `note` (the real key is spelled `licence`, as in the entries below) |
| `sockets` | array of strings | **Torsos only** (56 entries): the CANON joints other parts join at, for example `["neck","shoulder.L","shoulder.R","upLeg.L","upLeg.R"]` |

### How slot, side and kind combine

| slot | side | kind | Entries |
|---|---|---|---|
| arm | L | limb | 31 |
| arm | R | limb | 31 |
| leg | L | limb | 76 |
| leg | R | limb | 76 |
| head | null | head | 37 |
| torso | null | body | 56 |
| tail | null | tail | 9 |
| wing | L | wing | 5 |
| wing | R | wing | 5 |

### Three real entries

An arm (sided, with a mount):

```json
{
  "id": "arteart-female-arm-L", "file": "arteart-female-arm-L.glb", "v": 2,
  "source": "base", "base": "arteart-female", "baseLabel": "Female — textured",
  "slot": "arm", "side": "L", "pos": null, "kind": "limb",
  "tris": 1192, "bytes": 397472, "refHeight": 1.66,
  "mount": { "point": [0.05626, 1.29211, -0.07849], "normal": [-0.61506, -0.44025, 0.65413], "up": [-0.30158, 0.89788, 0.32073] },
  "footprint": 0.0747, "loops": 1, "openEdges": 0, "donorOpen": 1, "donorOpenEdges": 26,
  "credit": { "title": "Base Female - Game Ready - Rigged - Low Poly", "author": "arte_art", "licence": "CC Attribution", "url": "https://sketchfab.com/3d-models/base-female-game-ready-rigged-low-poly-5fcef75a94be4ee3a996a0ea91106e4d" }
}
```

A torso (no side, no mount, has sockets):

```json
{
  "id": "arteart-female-torso", "file": "arteart-female-torso.glb", "v": 2,
  "source": "base", "base": "arteart-female", "baseLabel": "Female — textured",
  "slot": "torso", "side": null, "pos": null, "kind": "body",
  "tris": 1610, "bytes": 468964, "refHeight": 1.66,
  "mount": null, "footprint": null,
  "sockets": ["neck", "shoulder.L", "shoulder.R", "upLeg.L", "upLeg.R"],
  "loops": 4, "openEdges": 0, "donorOpen": 5, "donorOpenEdges": 144,
  "credit": { "title": "Base Female - Game Ready - Rigged - Low Poly", "author": "arte_art", "licence": "CC Attribution", "url": "https://sketchfab.com/3d-models/base-female-game-ready-rigged-low-poly-5fcef75a94be4ee3a996a0ea91106e4d" }
}
```

A tail from an animal donor:

```json
{
  "id": "fox-tail", "file": "fox-tail.glb", "v": 2,
  "source": "fox", "base": "fox", "baseLabel": "Fox",
  "slot": "tail", "side": null, "pos": null, "kind": "tail",
  "tris": 70, "bytes": 42484, "refHeight": 0.7982,
  "mount": { "point": [-0.00062, 0.45064, -0.44455], "normal": [0, 0.20528, 0.9787], "up": [0, 0.9787, -0.20528] },
  "footprint": 0.0916, "loops": 1, "openEdges": 0, "donorOpen": 0, "donorOpenEdges": 0,
  "credit": { "title": "Fox", "author": "tomkranis (rigging and animation), @AsoboStudio and @scurest (glTF conversion); model by PixelMannen (CC0)", "licence": "CC BY 4.0", "url": "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox" }
}
```

### What this means for the code drafts

- `closest-model.mjs` already accepts a flat array and turns `null` into `''` (closest-model.mjs:122). That is enough for `side`.
- **`pos` is ignored.** A four-legged donor has four legs: L front, L back, R front, R back. The picker keeps one part per slot and side, so it can only choose one pair of legs. The recipe has no `pos` field either, and `sanitizeImageRecipe` drops a second `leg` `L` part as a duplicate (recipe.mjs:81-82). Add `pos` (`''`, `front`, `back`) to the part key in both.
- **No base in the character manifest is four-legged.** All 20 have `family` `realistic`, `stylized` or `textured`. The four-legged models are only part donors (`source` `fox` and `kenney-animal`) and the creature manifest below. The `QUADRUPED_FAMILY` word list (closest-model.mjs:35) therefore never matches a base. A four-legged result has to be assembled from parts, or start from a creature.

## Creatures: `public/sg-assets/creatures/manifest.json`

**It is a flat array of 6 entries.** The entries have **no `id`** field, so the `file` is the key.

| Field | Type | What it holds |
|---|---|---|
| `file` | string | GLB in the same folder, for example `brush-wolf.glb` |
| `label` | string | Plain name, for example `Brush wolf` |
| `tags` | array of strings | Always `["animal","animated","creature"]` |
| `mixedFrom` | object | Which donor gave each region: keys among `body`, `head`, `legs`, `tail` and `wings`; the values are short Kenney animal names |
| `credit` | object | `{title, author, licence, url, note}` (key spelled `licence`) |

All six:

| file | label | mixedFrom |
|---|---|---|
| brush-wolf.glb | Brush wolf | body fox, tail lion, legs deer |
| marsh-stalker.glb | Marsh stalker | body giraffe, legs deer, tail monkey |
| dune-hog.glb | Dune hog | body hog, legs polar, tail beaver |
| ridge-cat.glb | Ridge cat | body tiger, legs lion, tail cat, head cow |
| reef-darter.glb | Reef darter | body fish, wings penguin, tail parrot |
| thicket-hare.glb | Thicket hare | body bunny, legs cat, tail fox |

One real entry:

```json
{
  "file": "brush-wolf.glb", "label": "Brush wolf",
  "tags": ["animal", "animated", "creature"],
  "mixedFrom": { "body": "fox", "tail": "lion", "legs": "deer" },
  "credit": { "title": "Cube Pets", "author": "Kenney", "licence": "CC0", "url": "https://www.kenney.nl", "note": "License.txt shipped with the pack" }
}
```

It has no joints, heights or proportions, so `pickClosestModel` cannot score creatures from it as it stands.
