# Review notes: forges and mmobuilder pages

**History (10 Oct 2026, engine v109).** This is the record of one review. The Forge files it names have moved to `public/creators/`, and the line numbers no longer match. For what exists now, read `forges-today.md`.

Review of the pages in `forges/` and `mmobuilder/`, read as a Blender artist and as a tools designer. SmokinGames code checked at commit `481b2a2`. mmobuilder was only read, never changed.

## What was checked

| Check | How many | Result |
|---|---|---|
| SmokinGames file:line citations | 16: `forge.html:45, 49, 85, 151, 155, 169`; `forge-ui.js:18-36, 21, 125, 128`; `forge-rig.js:19-34`; `flora-forge.js:63-68, 72-76, 112, 168-180`; `FloraForgeService.js:37-43, 343-345, 388, 525-531, 622, 653-657`; `packages/game-server/terrain.js:1-10`; `public/lib/releases/manifest.json:2` (current 109); `sg-terrain-manager.js:6, 4244` | All correct. The line counts (forge.html 293, forge-ui.js 130, forge-rig.js 1,238, tissue-forge-manager.js 10,927) also match |
| mmobuilder file:line citations | 14: `asset-creator.js:48, 280-310, 315-323, 1086, 1124-1126, 1171, 1180, 1201-1265, 2473-2541, 2515, 2529, 2688`; `AssetSystem.js:28-45, 116-122`; `genesis.js:11, 24, 38-96, 105, 111, 164, 422`; `UnifiedPhysicsManager.js:1-13, 96-111, 134-139`; `gameManager.js:593-600`; `commerceManager.js:158-167`; `unified-script-manager.js:70-93`; `asset-creator.html` | Four were wrong and are now fixed (see below) |
| Blender manual links | All 40+ links were fetched; 8 claims were read against the page text | 5 links were dead (404) and are now fixed. The 8 claims checked hold: Sapling (Weber and Penn, presets), Automatic Weights ("bone heat"), Bridge Edge Loops, Pose Library (Create Pose Asset, click a pose to apply it), Undo History, Adjust Last Operation (F9), Proportional Editing, and Menu Search (F3, which shows the menu each action lives in) |

## Corrections made

| File | Was | Now | Why |
|---|---|---|---|
| `mmobuilder/voxel-world-generators.md` | Button called "Generate World" | "Gen: Smooth World" button, `public/asset-creator.html:156` | The real label, in mmobuilder's own copy |
| `mmobuilder/voxel-world-generators.md` | Settings fields at `public/asset-creator.html:136` | `:144` | Line 136 is from the nested copy `mmobuilder/mmobuilder/public/asset-creator.html`. The page cites the top-level `public/` copy everywhere else |
| `mmobuilder/voxel-world-generators.md` | `simplex-noise.js` loaded at `asset-creator.html:491` | `:486`. Added that `libs/` has no such file, so the request fails | Same mix-up of the two copies; the missing file was checked by listing `libs/` |
| `mmobuilder/voxel-world-generators.md` | Perlin noise at `genesis.js:30-82` | `:38-82` | Lines 30-37 are the end of the Genesis color themes. Perlin starts at 38 |
| `mmobuilder/survey.md` | `commerceManager.js:156-165` | `:158-167` | The seller metadata object is at 158-167. The other pages already used that range |
| Several | `latest/addons/rigging/rigify/index.html` (404) | The 4.1 manual page | Corrected 13 Dec 2026: Rigify did not become a separate extension. It stays a core add-on bundled with Blender, and the latest manual page exists and says so, so the old 404 was only a moved address. The 4.1 links still work [checked 13 Dec 2026: https://docs.blender.org/manual/en/latest/addons/rigging/rigify/index.html, https://projects.blender.org/blender/blender/issues/121830] |
| `forges/blender-materials-uv.md` | `latest/addons/import_export/scene_gltf2.html` (404) | The 4.1 manual page | Corrected 13 Dec 2026: the glTF page does exist at that address in the latest manual; the 4.1 link still works [checked 13 Dec 2026: https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html] |
| Several | `latest/interface/controls/templates/operator_search.html` (404) | The 4.1 Menu Search page | The newer manual describes Menu Search under `interface/operators.html` |
| `forges/workspace-without-bloat.md` | `latest/interface/keymap/introduction.html` (404) | `latest/interface/keymap/index.html` | Page moved |
| `forges/blender-modeling.md` | `latest/modeling/meshes/tools/knife.html` (404) | `latest/modeling/meshes/editing/mesh/knife_topology_tool.html` | The Knife tool's current page |

## Points that hold up

- **Snow never appears** in the mmobuilder world generator. It's a real bug: the "above 70 %" test runs before "above 85 %" (top-level `asset-creator.js:1129-1130`).
- **The world seed is `Date.now()`**, the clock time (`asset-creator.js:1096`), so no world can be made again. Trees, ruins and stamps also use `Math.random`, which has no seed (`:1166`, `:1172`, `:1181`). A Block World forge needs every one of these switched to the seeded `Genesis` generator (`genesis.js:11-22`), not only the noise.
- **One physics box per block** on the server (`UnifiedPhysicsManager.js:96-111`). There is a comment there that admits it ("For now, simplicity: 1 Box Shape per Body").
- **`voxelSet` accepts any edit from anyone** (`gameManager.js:593-600`). The server checks no range or rights before it saves.
- **No attribution in mmobuilder.** The asset metadata holds a seller and nothing else (`commerceManager.js:158-167`). "Generous attribution" is an idea the owner wants, not code that can be reused. The pages already say this plainly.

## Does the mmobuilder code run?

- The top-level app starts with `node server/mmofactory.js` (`package.json`). It serves `public/` (`server/mmofactory.js:59`), and the Asset Creator page requires a login (`:50-51`). Nobody ran it for this review, so "works end to end" comes from reading the code, not from watching it work.
- **There are two copies of the code.** `mmobuilder/public/js/asset-creator.js` has 2,853 lines. The nested `mmobuilder/mmobuilder/public/js/asset-creator.js` has 2,852 and runs one line earlier. `forges/blender-geometry-nodes-and-flora.md` cites the nested copy (seed at `:1095`, tree at `:1179`); the `mmobuilder/` pages cite the top-level copy. Both are correct for their own copy. `AssetSystem.js`, `genesis.js` and `UnifiedPhysicsManager.js` are identical in both.
- **What reuse would take.** The code is written in plain browser globals (`window.Perlin`, `window.registerAsset`) and builds a separate cube mesh for every block (`addBlockToGroup`, `asset-creator.js:1197-1200`). A 128 x 128 world would make hundreds of thousands of meshes. So the ideas and the noise maths carry over, but the code itself would be rebuilt as shared modules. The pages already say "rebuilt, not copied". That fits the rule that mmobuilder is never changed.

## Do the proposals avoid clutter and jargon?

- The proposed labels are plain words: "Grow a tree", "Join two openings", "Save this pose", "Copy to other side", "Expressions", "Pattern". Extra settings sit under "More settings" or "More...". Terms such as NLA, UV, LOD and fBm appear only as Blender names or in notes for builders, never as labels on screen. That's acceptable.
- A watch point for whoever builds these: the material Pattern list ("Noise, Spots, Bricks, Veins, Wood rings") is fine, but "Noise" by itself means little to a non-expert. "Speckle" or "Patches" would be clearer.

## Are the browser claims realistic?

- Turning a pattern into a picture when saving, and making a tree from settings, are both realistic. Flora Forge already builds on the server with a queue (`FloraForgeService.js:37, 388`).
- "The same seed gives the same bytes in the browser and on the server" is realistic only if both run the same module and nothing calls `Math.random` (see above). The roadmap's Block World test (`forge-roadmap.md:223`) is the right guard.

## Still uncertain

- **Menu Search and mode.** The claim that F3 lists only actions valid in the current mode, so a search can come back empty, could not be confirmed from the manual text. Blender may show grayed-out entries instead. Treat it as unproven.
- **Quick Favorites (Q)** was not checked against the manual.
- **Search copies.** The links in `forge-roadmap.md` marked "search copy" were checked only for being live (all live, or fixed above). Their wording wasn't read against the page text.
- **Effort estimates** (for example "3 days" for the Poses drawer) are judgment, not measurement.
- **Not run.** No mmobuilder feature was run in a browser for this review.
