# Known issues (13 Dec 2026)

These came up in the 13 Dec 2026 check for repeated and out-of-date facts and were not fixed, because they need the studio's private code, a decision by the studio owner, or a source that could not be read. Everything else the check found was fixed in place.

## Needs the studio's private code

- Line numbers that disagree for the same commit: NPC path modes and clearance (technology/animation-ai-and-world.md vs physics-and-navmesh.md), sg-story-rules and studio.html (narrative/), and four different line counts for one file (image-to-model/).
- Which of the three.js r128 caveats in rigging/skin-bending still apply, and whether the feat/resculpt branch moved to three.js r186 (forges/prop-resculpt.md).
- Which three.js version the engine serves at v203. Pages say r184 was served in October (smokingames/engine-today.md:50); the newest release is 0.187.0 [checked 13 Dec 2026: https://registry.npmjs.org/three/latest].
- Whether the ground shader now uses normal and height maps (technology/photoreal-terrain-materials.md).
- The "Studio > Loading" vs "Studio > Game > Loading" menu path, and the repeated "rule files byte for byte" passages.
- Status at v203 for gravity fields, collectables, smart brushes and the other creators; the sculpting, slope and preset counts in smokingames/engine-today.md.
- Which input plan steps shipped (technology/input/plan.md), and whether WebView2 exposes WebHID.
- Which mmobuilder copy is live, and its line ranges and grid size (mmobuilder/).
- The character-bases data: the three fuse-* bases should be removed from image-to-model/data/character-bases.json, which needs a rerun of build-character-bases.mjs against the engine.

## Needs a decision by the studio owner

- Kenney download policy (technology/prop-creation/modular-building-kits.md and roadmap/ranked.md disagree).
- Removing the three Fuse characters that procedural/license-verification.md says must go.
- Skatepark grid, turn step, ramp-shape names and quarter-pipe proportions (listed as open defaults in technology/prop-creation/README.md).

## Could not be checked from here

- DINOv3 and RMBG-2.0 in the TRELLIS.2 pipeline: only a third-party card says so.
- The current Xbox Accessibility Guidelines address: devdocs.xbox.com redirects to the docs home page in automated reads, and the Microsoft Learn copy calls itself an archive.
- A citable page for the WebKitGTK license; the steamworks.js last commit date; the Blender 3.5 notes section on hair assets; IRC 2024 stair and ceiling values; the Godot CSG quotes.
- The character-replacements date (8 or 9 Oct) in procedural/character-replacements.md.
- Perspective error ("several percent" vs "not measured") in technology/prop-creation/.
