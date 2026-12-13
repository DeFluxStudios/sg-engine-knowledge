# 6. Ranked build plan

Status 6 Dec 2026 (1f8cf6e, engine v203): steps 1 and 2 are built in part; 3, 4, 5 and 10 are not built. Steps 6 to 9 have no control by these names in the Character Creator. Details in 05-engine-today.md. Line numbers below are from 2 Nov.

Each step lists what the user sees, the Studio control and its default, and a test that must be shown failing before the fix. Numbers are drag-or-type with no max. Heavy work runs in a Worker.

## 1. Normalize on import (built in part)
- Built: Fit parts to body, on by default; sizing from the joints; the clamp removed. Not built: an off switch for each part, and scaling each bone chain.
- Sees: a dropped kit part arrives at the right size for the body, its connecting bone on the socket.
- Control: Parts > "Fit to body" switch, default On; a per-part "Fit to body" off switch (the CC4 idea). Replaces the hidden 0.2-5 clamp at `character-creator.js:1711` (only the true maths limit stays: above zero).
- How: the recipe in 03, with per-chain scale from bone lengths and rewritten inverse rest matrices.
- Test: take a Kenney arm and a base arm; assert after Normalize both chain lengths are within 3% of the body's arm chain. Not run. The fit is still one even scale per part.

## 2. Length and thickness for one part (built in part)
- Built: Length, Width and Depth numbers on the selected part. No Thickness number and no automatic copy to the other side were found.
- Sees: drag the end of a limb to lengthen it; a Thickness number in the inspector; the mirrored side follows.
- Control: inspector "Length" and "Thickness" (default 100%), "Mirror" default On.
- How: move child bone positions along the bone, scale points across the bone only; joints stay inside the mesh.
- Test: set Length 150% on an arm; assert the hand joint moved by 50% of the chain, the elbow is still inside the mesh, and the other arm matches. Not run.

## 3. Body sliders on a body built from parts
- Sees: the Character Build panel works after building from parts.
- Control: the existing five numbers, defaults 0.5.
- How: derive anchors from the fitted joints instead of the manifest `anchors`; remove the `_charEntry` early return (`character-creator.js:6929`, set at :6901).
- Test: build head, torso, arms and legs from three bases; set height 1.0; assert the measured height grows by the `RANGE` push. Fails today because `_applyChar` returns.

## 4. Rim matched to socket
- Sees: no step or gap at the shoulder or neck seam.
- Control: "Match seam" default On.
- How: scale the rim ring to the socket radius, blending back over the existing collar width (`blendCollar` :2449).
- Test: rim radius vs socket radius within 5% after placing a thin arm on a wide torso. Fails today.

## 5. Shape variants from one part
- Sees: Taper, Bulge, Length and Round numbers on any catalog part; "Make variant" saves it to the catalog with a new picture.
- Control: those numbers, defaults 0 (no change); a seed-based "Vary" button.
- How: the 12-triangle Kenney boxes must be subdivided first ("Smooth box parts", default On for Kenney Blocky).
- Test: from one Kenney torso, three variants with different Bulge give three distinct point sets and three distinct outline widths. Fails today.

## 6. Shape sliders carried onto parts
- Sees: any placed part follows Build, Muscle and the shape sliders, not just whole bases.
- Control: per-part "Follow body shape" default On.
- How: nearest-point movement copying (our own method; BodySlide shows conforming works but does not document how it matches points, so nothing is borrowed), smoothed, with a gap guard that refuses to copy across points whose surfaces face each other.
- Test: Muscle 1.0 on a part-built body; assert every part's points moved and no seam opens over 1% of height. Fails today.

## 7. Sliders as data
- Sees: Studio "New slider": sculpt a target, name it, and it appears in the panel; joints follow by our averaging recompute (03).
- Control: a slider list editor; defaults are the five built-in sliders.
- Test: create a slider from a sculpt, save, reopen; the value and effect survive (UMA's lost-DNA weak point). Fails today.

## 8. Automatic weights for unweighted parts
- Sees: a part with no bones is rigged on drop.
- Control: "Rig unweighted parts" default On.
- How: reuse the Person maker's heat-diffusion weights in a Worker and save the result.
- Test: drop a Kenney animal leg; assert every point has weights summing to 1 and the knee bends. Fails today (build-creature-parts carries no bones). This also lets mixed animals become players (gap 6).

## 9. Join parts for play
- Sees: nothing changes in the editor; in play, one draw call per character.
- Control: Scene > "Join character parts in play" default On.
- How (rewritten 2 Nov): Unreal's own merge page says a merged mesh keeps no morph targets and plays one animation at a time. So bake every slider result into the points first, then merge parts that share one skeleton and one atlas or palette texture. A character that still needs live shape changes in play stays unjoined (the switch falls back per character, not silently).
- Test: a 10-part character reports 1 draw call in play and 10 in the editor. Fails today.

## 10. More slots
Hands, feet, ears, horns and clothes as catalog slots, with roles named by position (the Spore idea) so four-legged bodies work. Test: a horn part snaps to a head socket. Fails today (six fixed slots at `character-rig.js:487-516`).

## Later
Inner and outer cages for loose clothing (the Roblox idea); deformation transfer for clothing between very different bodies.

## License rule for the catalog
Show the license per part; hide GPL-only and unknown-license parts by default ("Show all licenses" Off).
