# Prop Creator: Sculpt, edible surfaces, Resculpt (19 Nov 2026, branch feat/resculpt e0fb85d, not deployed)

- Sculpt tab: `public/creators/prop/prop-sculpt.js` uses shared `sculpt-core.js` brushes. A stroke is saved as `part.sculpt` (encodeOffsets fmt 2, deflate packer, in the part's own rotation). `sg-prop-shapes.js` buildPart re-applies it (decodeSculpt, which mirrors sculpt-core; zlib inflateRawSync in node, fflate in the browser).
- Library model as a part: the hidden shape `model` (`public/lib/sg-prop-model.js`). The page registers the triangles after loading the GLB, and the recipe stores only src and detail (how many times triangles were split; auto picks at least 20k triangles).
- Shape helpers (`prop-shape-helpers.js`, pure): they move welded groups of points, so seams never open. Crimp needed a quarter-tooth phase because teeth lined up with the lathe side count (aliasing) and nothing moved.
- Edible looks are in `sg-prop-coat.js` (EDIBLE). Relief is baked into a normal picture (bakeHeight, then normalsFromHeight).
- Variants: `ResculptLibraryService`, `<data>/prop-library/resculpt/`, served at /sg-props-shared/resculpt/. Every save gets a new id. Catalog source `props-resculpt`.
- Traps: GLTFExporter (three r186) fails on DataTexture (drawImage); copy it onto a canvas first. Studio `updateSceneConfigInCode` returns early, recording no Undo step, when sceneEnabled is false.
- Gate: tools/prop-resculpt-test.js.
