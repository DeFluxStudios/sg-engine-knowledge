# What the engine has today (smokingames at a876127)

> **Out of date (13 Dec 2026):** by 8 Dec the Prop Creator had joints with Drive Swings or Opens and Breaks at force, and a working creator existed by 2 Nov, so missing items 5 (hinge and slide joints) and 7 (Prop Creator hand-off) may be partly built; re-check against current code. See [props-that-block-by-parts.md](../prop-creation/props-that-block-by-parts.md) and [the prop-creation index](../prop-creation/README.md).

## Reusable as-is
- **Photo intake:** `public/creators/creature/photo-prep-core.js` (cutout by chroma key or GrabCut strokes, scale, ground line, view). Shared with the server through `src/services/creators/CreatureCreatorService.js`. Nothing in it is animal-specific.
- **Photo slots UI:** `public/creators/creature/from-photos.js:51` `mountFromPhotos` (Side/Face/Top, Add/Remove, Undo/Redo, Facing). The Preset and Body type selects (about :76-79) and the landmark step need an object version.
- **Texture from photos:** `public/creators/creature/photo-coat.js` `P.paint({mesh, frames, photos})` works on any mesh.
- **Mask helpers:** `photo-shape.js` `maskFromRGBA` :52, `bbox` :57, `iou` :62, `clean` :84, `edt` :133, `silhouette` :1642 (draws the mesh back into photo pixels, which gives a fit score and a test gate).
- **Meshing:** `public/lib/sg-creature-maker.js:1388` `meshField` turns any signed field into a closed welded surface. A box, an extrusion or a three-view intersection can feed it.
- **Recipe path:** `creature-creator.js:274-387` (`recipe.asDrawn`) with Undo, Save, Open, piece picking (:622-674) and export userData (:1079).
- **Sculpt and Rig:** `creature-sculpt-rig.js` works on any built model: skeleton, painted weights, Pose, keyed moves, Save as model.
- **Rig core:** `public/creators/shared/rig-core.js` `autoWeights` :74, `buildSkinned` :179, `keyedClip` :205, `bonesFromJoints` :224, `fitPieces` :239 (one bone per piece), `fitChain` :264 (lamp neck), `fitDrawn` :292. `creature-rig.js:93` `rigFromSurface` and `public/creators/character/character-rig.js` `fitHumanoid` :163 / `fitQuadruped` :1063 can add arms and legs.
- **Prop Creator plan:** `docs/design/2026-10-30-prop-creator-plan.md` §3 parametric shapes (box, rounded box, lathe, plank, panel, prism, reusing `sg-pastry.js` `lathe` :129, `slab` :157, `prism` :193), §2 snap points and edge round, §6 34 furniture parts (18 parts, 16 whole pieces), §7 colliders, §8 rest check (:176), §9 a 6,000-triangle furniture budget (:182).

## Missing
1. **True-to-shape solids.** `as-drawn.js` `inflate` always builds a round section (H = sqrt(d(2R-d)), header :19, code about :121-136), so furniture comes out pillowy. Needed: straight extrusion, three-view intersection, and a per-piece Round / Flat / Lathe choice.
2. **Sharp corners.** Taubin smoothing and marching tetrahedra round every edge. Needed: kept edges, hard normals, low triangle counts.
3. **Front photo path for objects.** `fromPhotos` (`photo-shape.js:678`) is animal-template work, and `inflate` reads only side and top. Needed: side + front + top, and cut lines to split a photo into parts.
4. **Object body type.** `detectBodyType` (:638-676) falls back to Four legs; `SM.BODY_TYPES` and `fitDrawn` have no Object; landmarks (nose, paws) must be skipped.
5. **Personified rig.** No hinge or slide joints with limits, no volume-keeping squash root, no face on a rigid body, no rigid one-bone weights (`autoWeights` blends), no object moves (only `public/creators/character/fox-clips.js`).
6. **House scale.** No wall or roof extrusion, no door and window openings, no interior shell.
7. **Hand-off to the Prop Creator.** No link to snap points, colliders, the rest check or the library catalog; the plan has no photo section.
