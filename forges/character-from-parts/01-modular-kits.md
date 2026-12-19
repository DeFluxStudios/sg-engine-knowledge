# 1. Modular kits: what parts must share

## Synty Sidekick (Fantasy Knights and others) [search copy only; the store page (429) and the Fab listing (403) refused us on 2 Nov]
License: Synty commercial EULA. Study only.
- About 119 parts per pack; base human parts are a separate pack.
- Attach points: head, face, back, shoulders, elbows, knees, hips.
- Body blend shapes (stored point movements that a slider mixes in): masculine to feminine, skinny to heavy, muscular. Face blend shapes for brows, eyes, nose, cheeks, jaw and tongue, ARKit-compatible for expressions and lip sync.
- Extra joints that swing on their own for capes, hair and beards.
- Unity editor tool: colors, presets, save and load; runtime API for in-game customizing; can bake the result into one prefab. The Fab (Unreal) listing says the Sidekick creator tool plugin is a separate download and that the parts fit the Unreal Mannequin skeleton (search copy).
- Lesson: every part shares one skeleton, and every part carries the same body blend shapes, so parts follow the body sliders.
- https://syntystore.com/products/fantasy-knights-sidekick-modular-character-pack , https://www.fab.com/listings/45ae01f4-9825-4058-a2c4-ef9a8641a81d

## Quaternius Universal Base Characters and Modular Outfits [read 2 Nov]
License: the Modular Character Outfits - Fantasy page says CC0 1.0 Universal. Other Quaternius packs may use a "Quaternius Asset License (QAL v1.0)" [K, not opened]; check each pack. Unresolved (13 Dec 2026): the itch.io pack pages still say CC0, while quaternius.com/license.html gives only the Quaternius Asset License (QAL) v1.0 of 28 Aug 2026, says nothing about CC0, and says changes do not apply to assets obtained under an earlier version. Treat a new download as QAL until its own license file says otherwise; see [buildings-and-settlements.md](../../procedural/buildings-and-settlements.md) [checked 13 Dec 2026: https://quaternius.com/license.html].
- Fantasy outfits: 12 outfits from 62 parts (the same page also says "82 total modular parts" in its download notes; it contradicts itself). The page says they fit the Universal Base Character heads (from version 2.0, with just the base head). The page now also lists a v3.0 update that adapted the outfits to the "Characters - Fantasy Races" proportions, so check the base-head fit against the current version before relying on it; it is still CC0 [checked 13 Dec 2026: https://quaternius.itch.io/modular-character-outfits-fantasy].
- A third-party blog [read 2 Nov] says every mesh in all four packs is rigged to the same 65-joint UE5-style skeleton with the same joint names and bind poses, so no retargeting is needed. Quaternius does not document it. Verify it ourselves before relying on it.
- https://quaternius.itch.io/modular-character-outfits-fantasy , https://app.cinevva.com/blog/2026-05-10-open-world-browser-part-25-universal-characters

## Kenney [K] and [M]
Usually CC0 [K]; our manifests credit Blocky Characters and Cube Pets as CC0 [M]. The Blocky Characters are one box body with 18 textures (see 05-engine-today.md). The kit gives color variety only.

## Universal LPC Spritesheet Generator (2D, a catalog model) [read 2 Nov]
Each layer has its own license (CC0, CC-BY, CC-BY-SA, OGA-BY, GPL), listed per image in one CREDITS.csv. The generator code itself is GPL-3.0 (repo LICENSE): study only, never copy. Lesson: a license and credit per part in the catalog, feeding the planned credits page; never ship GPL-only layers.
https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator

## How users browse parts [K]
Tools group parts by slot (head, hair, torso, arms, legs, accessories), show a picture grid per slot and swap parts in place. Color is a separate channel (material swap or overlay). Presets and saved recipes sit on top. This matches our parts-by-slot model.

## The contract a kit needs (our synthesis)
1. Same bone names.
2. Same rest pose (bind pose: the pose the part was modeled and weighted in). A part weighted in a T-pose on a skeleton resting in an A-pose twists.
3. Same unit of size and origin. Kits arrive in different units; this is the "normalize" step we lack.
4. Shared shape sliders, or parts break when the body is reshaped.

Weak points common to kits: parts made for one body break when it is reshaped unless every part carries the same blend shapes; and hundreds of characters become recolors of one outline.
