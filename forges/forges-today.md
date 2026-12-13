# The Creators today (once called the Forges)

Read 6 December 2026 at SmokinGames commit `1f8cf6e` (engine v203). Nothing was run for this page; test results are from the nightly run of 6 December on that commit. It replaces the 10 October inventory (engine v109), whose file names are gone. The old page, with its click counts and word-by-word control lists, is in this repo's history at commit 9425c00.

A **gate** is an automated test under `tools/` that fails if the result is wrong.

## 1. All the Creators

The Studio lists them in one Creators group (`src/views/developer/studio.html:22405-22415`). The Character Creator opens over the Studio; the others open in their own tab.

| Creator | Address | Code |
|---|---|---|
| Character | `/studio/character` | `public/creators/character/` |
| Flora | `/studio/flora` | `public/creators/flora/` |
| Creature | `/studio/creature` | `public/creators/creature/` |
| Music | `/studio/music` | `public/creators/music/` |
| Texture, and Effect | `/studio/texture`, `/studio/texture?builder=1` | `public/creators/texture/` |
| Prop | `/studio/prop` | `public/creators/prop/` |
| World | `/studio/world` | `public/creators/world/` |
| Picture | `/studio/picture` | `public/creators/picture/` |

Each page's HTML is `src/views/developer/<name>-creator.html`. Shared code is in `public/creators/shared/`.

**Old names**

| Old | Now |
|---|---|
| `public/forge/tissue-forge-manager.js` | `public/creators/character/character-creator.js` (12,369 lines) |
| `public/forge/forge-rig.js` | `public/creators/character/character-rig.js` (1,318 lines) |
| `public/forge/forge-ui.js` | `public/creators/character/character-ui.js` (146 lines) |
| `src/views/developer/forge.html` | `src/views/developer/character-creator.html` (285 lines) |
| `public/flora-forge/flora-forge.js` | `public/creators/flora/flora-creator.js` (605 lines) |
| `src/views/developer/flora-forge.html` | `src/views/developer/flora-creator.html` (278 lines) |

The old folders are gone, but old links still work: `/studio/forge` sends the visitor on to `/studio/character` (`src/routes/viewRoutes.js:116-119`), and the old script addresses are served from the new files (`gameserver.js:668-681`). The class `TissueForgeManager`, the `forge-*` gates and `FloraForgeService.js` keep the old name.

## 2. Character Creator

Stages: Sculpt, Assemble, Skeleton, Skin, Animate. The way you start decides which of them show (`MODES`, `character-creator.js:8840-8848`):

| Mode | Stages |
|---|---|
| Character (default) | Assemble, Skeleton, Skin, Animate |
| Edit a base (`?load=`) | Assemble, Skin, Animate |
| Sculpt (`?mode=sculpt`) | all five |
| Import (`?mode=import`), Animal rig | Assemble, Skeleton, Skin, Animate |

What changed since October:

- **Undo and Redo** cover every edit, kept within 64 MB (`character-history.js:1-26`). October's page said placements only.
- **New asks first** when there is work to lose (`askNew`, `character-creator.js:3294`), and leaving the page warns. The Reset button is gone.
- **Open model file**, or drop a file on the view.
- **Parts fit the body:** Fit parts to body, Size, Length, Width, Depth, Fit again, Reset to fit, and Height in meters. See `character-from-parts/05-engine-today.md`.
- **Colors:** one tile per shape with a Color choice, plus Custom color.
- **Pastries** can be held, worn as a hat or worn as the body (`character-ui.js`, `inspectorPreview`).
- **Plainer words:** Fit skin to bones (was Auto-Weight), Bone reach (Skin influence), Attach to body (Join), Skeleton for the whole body (Rig Whole Body), Download model file (Download GLB).

Behind Show all tools (`data-advanced` in `character-creator.html`): Download model file, Skeleton for the selected part, Draw Spine, Define Muscle Group, Soft skeleton, Person skeleton free-form, Find joints from the shape, Refit skeleton to body, Legs, Spine size and Hip width, Connect Bones, Build skeleton. Two more groups are in the Sculpt and Animate panels (`character-creator.js:10691`, `:10772`).

Still missing: body sliders on a body built from parts. The Animate stage plays, adds and removes moves; no keyframe timeline was found in its panel (`refreshAnimationUI`, `:10704`). UV editing, texture painting and named views were not checked again.

Gates: 32 `forge-*` gates ran on 6 December and all were green, including those left unproven in October.

## 3. Flora Creator

It now makes plants as well as importing them. Tabs (`flora-creator.html`): From photo, Draw, Parts, Texture and Finish. It opens on Draw.

- **Parts:** a preset, a seed and a list of parts to add, move and delete, with handles in the view.
- **Texture:** color set, and a leaf or flower shape you draw.
- **Finish:** runs the checks and saves to your library.
- **Import** keeps the six steps of October: Source (Sketchfab search for CC0 and CC BY, or upload with a license), Recipe, Preview, Build, Checks, Add. Plainer words here too: Near triangles, Picture sharpness, Leaf edge, Detail level. The number fields have no fixed ceiling.
- **Undo and Redo** are on the toolbar.

Server: `src/services/FloraForgeService.js` (975 lines) behind `/api/flora-forge`. Limits (`:37-41`): 3 waiting builds per developer, 16 textures, 60 MB per model, 64 files in a zip, 200 MB unzipped.

Gates on 6 December: flora-forge-ui-test and flora-forge-undo-test green. **flora-forge-server-test red:** check FS5 saw two builds running at once. The cause was not looked into.

## 4. The other Creators

Not inventoried here. See `prop-resculpt.md` (Prop), `../rigging/animals/04-engine-today.md` and `../procedural/stylized-creatures/05-engine-today.md` (Creature), and `../technology/creator-usability-rules.md` (rules for all).
