# 5. Our engine today [M]

## What changed since November (6 Dec 2026, smokingames 1f8cf6e, engine v203)

- **Parts are sized to the body's joints.** A leg is matched from hip joint to floor; an arm or head by its donor's torso span against this body's. The 0.2 to 5 clamp is gone (`_fitScale` and `_sizeToBody`, `public/creators/character/character-creator.js:1968`; rules at :1869-1886).
- **A switch:** Fit parts to body, on by default (`character-ui.js:53`). It affects the next part placed, not parts already there.
- **Numbers on a selected part:** Size, Length, Width and Depth in percent, plus Fit again and Reset to fit (`character-ui.js:137-141`; `setPartSize` :9777, `setPartAxis` :9787). These scale the whole part in one direction around its joint. Not tested: where the elbow or knee ends up after a stretch.
- **Height** for the whole body, in meters (`character-ui.js:50-52`).
- **Undo and Redo** for every edit (`character-history.js`).
- **Recolors grouped:** one tile per shape with a Color choice. The 108 Kenney Blocky parts show as 12 tiles (commit 476e8a7). The library still holds the same 308 parts.
- **Still missing:** sliders on a body built from parts (`_applyChar` :7441 still returns without a whole base), matching the rim to the socket, shape variants, and more slots (still six, `character-rig.js:549-579`).

Gates forge-parts-fit-test, forge-parts-fit2-test and forge-part-colors-test were green in the nightly run of 6 Dec.

# History: smokingames at e0b704b, 2 Nov 2026

Line numbers below have moved. `character-creator.js` has 12,369 lines now.

Paths are in the smokingames repo. Read in the code and counted from the manifests on 2 Nov 2026.

## Parts library
- `tools/cut-parts.js` (header :1-40) builds one sgPart v2 library, listed in `public/sg-assets/parts/manifest.json`. Skinned bases are cut by bone weights (they keep textures and their bone chain); Kenney models are cut at named meshes (node origin = attach point); hand plane cuts are made in the Creator. Every part is welded and its rim capped by ear clipping. A part carries an attach point, normal, up and footprint (rim size); a body part carries named sockets.
- Counted: 308 parts. Bases 60 (10 bodies, 10 heads, 40 limbs), Fox 7, Kenney animals 133 (24 bodies, 86 limbs, 8 tails, 10 wings, 5 heads), Kenney Blocky characters 108.
- **All 108 Blocky character parts are 12 triangles each**: the same boxes with 18 textures. The 24 Kenney animal bodies have 23 distinct triangle counts, so they really differ.
- 10 live whole bases in `public/sg-assets/characters/manifest.json` (20 listed, 10 retired), 658 to 15,386 triangles, 1.64 to 1.82 m tall; file units differ from rendered size by 0.1x to 20.5x (`public/lib/sg-character.js:37`).
- `tools/build-creature-parts.js` (:1-35) mixes Kenney animal parts (`--mix body=fox tail=lion legs=deer`) on one attach grid and atlas. Its header: these parts carry no bones, so the result is a roaming NPC, never a player with sliders.

## Fitting (`public/creators/character/character-rig.js`)
- `SLOTS` :487-516 (tail, wing, head, arm, leg, torso), `PLACEABLE_SLOTS` :519, `slotFromName` :606.
- `fitPart` :632-727 decides the type by name, then contained joint chains, then position on the body, then shape.
- `bodySockets` :729, `partContact` :796, `detailBones` :865, `fitHumanoid` :163, `templateHumanoid` :446, `fitQuadruped` :1063.

## Placing (`public/creators/character/character-creator.js`, 11,105 lines)
- Catalog: `refreshPartsCatalog` :3417, `setPartsSlotFilter` :3475, `_renderPartsCatalog` :3674, `_loadCatalogPart` :3817, `previewPart` :4081, `addBesideBody` :4162, `placeFromCatalog` :4210, search and source filters :8676 / :8681.
- Snapping: `snapDraggedPart` :1478, `_hostSockets` :1723, `_mountAt` :1820 (sinks 25% of the footprint), `placeConfigSet` :2704, `mirrorPart` :1959, `_attachOnRelease` :2136.
- Joining: `joinPart` :2999, `_skinPartTo` :3254, `_mountOnForgeRig` :3284, `blendCollar` :2449 (weight blend over 1-2.5 footprints), `closeRim` :2551, `_joinPlacedParts` :10203, `rigWholeBody` :8700.
- **The only resizing (2 Nov; replaced, see top):** `_sizeToBody` :1705-1721, one uniform scale matching the part's source body height to the target, clamped `Math.min(5, Math.max(0.2, ...))` at :1711, snapped to 100% within 2%; `_unitsPerMeter` :1692. Otherwise the free Scale tool (:9405-9410). `setSpineScale` / `setPelvicWidth` (:9901-9902) tune the skeleton fit, not the mesh.

## Body sliders (`public/lib/sg-character.js`)
- `AXES` :47 (height, build, shoulders, muscle, head size), 0 to 1 with 0.5 neutral; `RANGE` :52-58 (height 14%, build 22%, shoulders 18%, muscle 20%, head 12%); `signed()` :77 does not cap.
- Height scales the root; shape moves points only; the skeleton and inverse binds are never touched (header :12-31).
- `sgResolveAppearance` :114 (seed to body). Creator panel :9414-9435, `setCharAxis` :6963, `_applyChar` :6929.
- **Gap:** `_applyChar` returns unless `this._charEntry` is set, which happens only for a whole manifest base with measured anchors (:6900-6901; cleared :7856, :9110). A body built from parts gets no sliders.

## Person maker (`public/lib/sg-person-maker.js`)
A procedural person on the same 21-joint skeleton, made of closed all-quad region pieces (:57); face by thin-plate-spline warp, heat-diffusion weights, dual quaternion skinning; `LOOKS` :62, presets `PRESET_NUMBERS` :76, `normalize` :94, `skeleton(p)` :139. It has real per-region shape control, but does not use catalog parts. Plan: `../../technology/procedural-humanoids/plan.md`.

## Tests
- `tools/parts-v2-test.js`: the counts check passed this pass, `{"base":60,"fox":7,"kenney-animal":133,"kenney-character":108}` (the rest of the output was not kept).
- `tools/forge-rig-fit-test.js`: passed ("FORGE RIG FIT GREEN"), bar 6% of height; worst joint error 1.7% to 5.9% (arteart-female right hand); dropped arm 2.9-3.4%; torso alone 2.1-3.8%.
- Not run (they need a browser): `forge-parts-library-test.js`, `forge-rig-parts-test.js`, `character-warp-test.js`, `character-scale-test.js`.
- `tools/person-outfit-test.js` records the known shoulder clipping of the unwelded body in arm swings.

## Compared with the tools
| Pattern | Leading tools | Ours |
|---|---|---|
| One skeleton and rest pose | Synty, Quaternius, UMA | yes for fitted parts (21 joints); no Normalize on import |
| Size normalizing | built into kits | one uniform scale from the joints, no clamp (6 Dec) |
| Bone-length sliders | UMA DNA, Spore | none on parts |
| Shape sliders on every part | Synty, MakeHuman, BodySlide, CC4 | only whole bases |
| Fit on by default, per-item off | CC4 | on by default, one switch for all parts (6 Dec) |
| Sliders as data | MakeHuman | fixed `AXES` list |
| Drag in canvas + symmetry | Sims 4, Spore | drag to place; Mirror part exists |
| Recipe save, bake for play | Spore, Mutable | parts saved; no merge into one draw call |
| License per part | Universal LPC | `credit` field per part |

## The eight gaps
1. Sizing along one direction exists (Length, Width, Depth). Whether the joints stay inside a stretched limb is not tested.
2. The rim is not matched to the socket radius.
3. No library-wide normalizing to standard proportions.
4. No sliders on a part-built body (it needs anchors from the fitted joints).
5. No procedural variants (taper, bulge, length) of one source part; 108 parts are identical boxes.
6. Mixed animals have no bones.
7. Six fixed slots; no hands, feet, ears, horns or clothes on catalog parts.
8. ~~No switch or default for automatic sizing.~~ Fit parts to body, on by default.
