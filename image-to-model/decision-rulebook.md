# Image to model with no AI: the decision rulebook

Status: design note, 11 Oct 2026. No new research went into it. It is built from the notes below and keeps their outside links. Links marked "search copy only" in those notes stay that way here. **Paths note (13 Dec 2026):** SmokinGames paths here are as of commit d076410 (engine v111). Engine v203 renamed them: `public/forge/tissue-forge-manager.js` is now `public/creators/character/character-creator.js`, `public/forge/forge-rig.js` is now `public/creators/character/character-rig.js`, and `public/flora-forge/flora-forge.js` is now `public/creators/flora/flora-creator.js`. See [forges-today.md](../forges/forges-today.md).

- [ai-tools-evaluated.md](ai-tools-evaluated.md) lists the decisions (D1 to D24, lines 159 to 205) and sorts them into three groups (line 207).
- [classical-methods.md](classical-methods.md) covers the methods, code, licenses and where each step runs.
- [procedural-characters.md](procedural-characters.md) covers bases, sliders and the quality bar.
- [procedural/rock-code/README.md](../procedural/rock-code/README.md) gives the rock size tiers, and [procedural/tree-generation.md](../procedural/tree-generation.md) covers trees.

- [tooling-environments.md](tooling-environments.md) shows why the AI tools are not usable here: their dependency chains include non-commercial or territory-limited parts (added after this note was first written).

Citations look like `ai-tools-evaluated.md:159`, which means file:line in this folder. Paths outside this folder start with `procedural/`. Anything about the SmokinGames code is marked **needs local check**, because that code is not in this repo.

---

## 1. Purpose and principles

**What this is.** AI image-to-3D tools such as Hunyuan3D, TRELLIS, TripoSR and Meshy, and AI auto-riggers such as UniRig and the Meshy and Tripo riggers, make about 24 hidden guesses on the way from a photo to a rigged model. A *rigged* model has a skeleton inside it, so it can be animated. This rulebook lists those guesses and gives each one a fixed, visible replacement. The result is a standard pipeline (a fixed chain of steps) that turns one or a few pictures into a game-ready GLB with no learned model anywhere. A GLB is the single-file form of the glTF 3D format.

**Principles**

1. **Determinism.** Same input images, same user choices and same seed must give a byte-identical GLB. A *seed* is the number that starts a repeatable random-number generator. The rock maker already shows this works in practice: its tests check "same seed and settings give byte-identical arrays" (procedural/rock-code/README.md:67). To keep the output identical:
   - All randomness goes through one seeded generator, the same mulberry32-on-hashed-seed idea as procedural/rock-code/rock.mjs:7-15.
   - No clock time or `Math.random`.
   - Floating-point work runs in a fixed order.
   - The GLB is written with sorted keys and no timestamps.
2. **Every AI guess becomes one of four things:**
   - **(a) Measurement**: a number read from the image, such as mask width, the symmetry score or medial-axis branch count.
   - **(b) Rule with a default**: a fixed formula with a stated number, such as "thicken anything under 2 voxels to 2".
   - **(c) Template choice**: a hand-made base for the category, with its parts, skeleton, UVs and weights.
   - **(d) Question to the user, with a default**: shown in plain words. Pressing "Next" accepts the default.
3. **Nothing is invented.** The pipeline never makes up surface or color it has no source for. Hidden areas come only from:
   - mirroring the visible side (symmetry),
   - the template's own geometry,
   - a second photo the user gave, or
   - a named fill rule: lathe, extrude depth, PatchMatch copy of visible texture (classical-methods.md:168), or flat per-part color.

   This is the opposite of the AI "learned prior" (ai-tools-evaluated.md:27).
4. **Provenance is recorded.** The output records which areas were seen and which were inferred, and how they were inferred. Every vertex and texel gets a source tag: `seen`, `mirrored`, `template`, `second_view`, `filled_rule`. A *texel* is one pixel of a texture. The tags go into a vertex color channel and a summary in the recipe, so an editor can show "inferred" areas tinted.
5. **Build once, ship the bake.** Generation happens at author time. The recipe and the baked GLB are saved, and a published game loads the bake and never re-runs the pipeline (procedural/models-without-ai.md:66; classical-methods.md:221).

---

## 2. The decision table (D1 to D24)

Notes on the table:

- *IoU* (intersection over union) is the overlap of two masks: shared pixels divided by pixels in either. 1.0 means identical.
- *Mask* means the black-and-white object cut-out.
- *Medial axis* is the stick-figure center line of a shape (classical-methods.md:114).
- "Kind" in the user-control column is the kind of control: toggle, slider, dropdown, click, paint, number or upload.

| D | Decision | What AI does | Standard replacement (method) | Default | User control (plain label, kind) | Data recorded in the recipe | Quality check (automatic test) |
|---|---|---|---|---|---|---|---|
| D1 | Object mask (ai-tools-evaluated.md:159) | Segmentation network | (a) If the 8 px image border has one color cluster covering ≥ 90% of border pixels in Lab, chroma-key it with tolerance ΔE 12. Otherwise GrabCut with a box plus keep/remove scribbles. Both are in OpenCV.js, Apache-2.0 (classical-methods.md:33). | Auto chroma key. If it fails, GrabCut with a box at the 5% inset | "Cut-out": box drag, keep/remove paint brush, "Edge softness" slider (0-3 px feather) | Method, key color, tolerance, box, scribble strokes as point lists, SHA-256 of the final mask PNG | Mask is one connected region (holes allowed) and fills 5-95% of the image. The outline touches the image edge at ≤ 2% of border pixels; otherwise warn "object cut off" |
| D2 | Category (ai-tools-evaluated.md:161) | Image-encoder or classifier guess | (d) User picks from the 10 categories in section 3. The rule-based *suggestion* comes from silhouette measurements (section 3.2) | Suggested category, pre-selected and labeled "suggestion" | "What is it?": dropdown with pictures | `category`, `category_suggested`, the measurements behind the suggestion | Category is set. If the user overrode the suggestion, log both. The template fit (D22) must reach IoU ≥ 0.80 or the user sees "this template does not fit well" |
| D3 | Camera and view (ai-tools-evaluated.md:163) | Learned camera prior | (b) Treat the photo as orthographic, meaning no perspective (classical-methods.md:41), and (d) ask which view it is. Vanishing points only for boxy props (classical-methods.md:43) | Front, orthographic | "Photo taken from": front / side / back / top / three-quarter; optional "Draw 2 parallel lines" tool for props | View per image, optional vanishing-line pairs, solved focal length | Second view: its mask height must match the front mask height within 5% after scaling, or ask "are these the same object and size?" |
| D4 | Real-world scale (ai-tools-evaluated.md:165) | Unit cube; Meshy asks height | (c) Template default height; (d) user number | Humanoid 1.70 m, quadruped 0.8 m at shoulder, bird 0.3 m, rock 1.0 m (procedural/rock-code/README.md:30), tree from species preset, props 0.5 m | "Real height (m)": number | `height_m` | Final bounding-box height equals `height_m` within 1 mm |
| D5 | Depth of visible surface (ai-tools-evaluated.md:167) | Learned shape prior | Category method: inflate with height = k·√(distance to outline) (classical-methods.md:58); lathe radius = mask half-width; extrude = constant; template = template depth | k = 1.0 (gives round cross-sections); extrude depth from D6 | "Puffiness": slider 0.3-1.5 for inflate; for advanced users a "Depth paint" brush (+/-) | `inflate_k`, depth-paint strokes | Re-rendered front silhouette IoU against the input mask ≥ 0.95 (inflate, extrude, lathe) or ≥ 0.85 (template) |
| D6 | Thickness (ai-tools-evaluated.md:169) | Class prior | (a) From a side photo if given (visual hull, classical-methods.md:70); else (c) template depth ratio; else (b) default ratio | Depth/width: humanoid template, prop-flat 0.08, prop-boxy 1.0, blob 0.6, rock from the seeded stretch (procedural/rock-code/README.md:40) | "Thickness": slider 0.02-2.0 × width, or "Add side photo": upload | `depth_ratio` or side-image hash and mask hash | Depth > 0 everywhere. If a side view exists, side-silhouette IoU ≥ 0.90 |
| D7 | Hidden back side (ai-tools-evaluated.md:171) | Multi-view diffusion or sampled field | In priority order: back/side photo (second_view), mirror front to back (prop-flat, blob), lathe (round), template back (creatures), inflate symmetric about the image plane | Per category (section 3) | "Back side comes from": dropdown (mirror front / template / my back photo / plain fill) | `back_source`; per-vertex provenance tags | Each vertex has a provenance tag. The recipe reports % inferred; warn the user if > 50% is inferred and the source is "plain fill" |
| D8 | Symmetry (ai-tools-evaluated.md:173) | Hidden learned toggle (Meshy marks it deprecated) | (a) Test vertical axes x = cx ± 10% of width in 1 px steps. Mirror the mask about each and take the best IoU against the original. **Accept if IoU ≥ 0.92**; between 0.80 and 0.92 ask; below 0.80 asymmetric. Radial symmetry for prop-round: the left and right half-profiles must match at IoU ≥ 0.92 | Creatures and humanoids symmetric, plane through the best axis; props from the test | "Mirror left/right": toggle plus a draggable axis line | `symmetry: {type, axis_x, score}` | After building, the mesh's mirror self-distance (mean distance from each mirrored vertex to the surface) is ≤ 0.5% of height when symmetry is on |
| D9 | Part decomposition (ai-tools-evaluated.md:175) | Learned part segmentation | (c) Template part list. (a) For non-template shapes, cut at concave "neck" points where the outline turns inward by more than 35° and the local width is ≤ 60% of both neighbors (minima rule, classical-methods.md:116) | Template parts | "Parts": click to confirm or move cut lines; "Join/Split" buttons | List of parts with outline ranges and the cut points | Every mask pixel belongs to exactly one part. Each part's area is ≥ 0.5% of the mask |
| D10 | Thin parts (ai-tools-evaluated.md:177) | Lost to grid resolution | (b) Minimum thickness rule: any region under 2 voxels thick (distance transform < 1 voxel) is either thickened to 2 voxels or, if longer than 6 voxels, replaced by a kit tube along its medial-axis segment | Thicken. Tube for straps, antennae, sword tips | "Thin bits": dropdown (thicken / make tube / remove) per thin region, highlighted | List of thin regions and the action taken for each | No disconnected pieces (one connected component per part). No wall thinner than 2 voxels |
| D11 | Touching parts (ai-tools-evaluated.md:179) | Prior guess, often fused | (b) Build parts separately (D9) and join only at template joints. For characters, require an A-pose input with gaps (template rest pose, D20) | Separate parts | "These touch but are separate": paint a gap line | Gap strokes | Weight bleed test: vertices of part A have weight ≤ 0.05 on any bone not in A's chain |
| D12 | Open or closed surface (ai-tools-evaluated.md:181) | Learned (TRELLIS.2) | (c) Per-part flag in the template: `sheet` (cape, leaf, flag, ear membrane) or `solid` | Solid, except template sheet parts and tree leaf cards (procedural/tree-generation.md:12) | "Is this a thin sheet?": toggle per part | `parts[i].surface` | Solids are watertight. Sheets carry an allowed-opening list and use double-sided material |
| D13 | Detail level (ai-tools-evaluated.md:183) | Fixed grid size | (b) Grid = 96³ for budgets ≤ 5k triangles, 128³ above (surface nets, classical-methods.md:130, :213). Dual contouring for prop-boxy (classical-methods.md:131) | From D17 | "Detail": low / medium / high (96 / 128 / 160³) | `grid_res`, `mesher` | Mesh extraction time ≤ 2 s in a worker at 128³. No non-manifold edges after extraction |
| D14 | Color of hidden areas (ai-tools-evaluated.md:185) | Multi-view diffusion paints it | Project the photo onto front-facing surfaces whose normal is within 75° of the camera (classical-methods.md:165). Mirror for symmetric objects (classical-methods.md:166). Then fill: PatchMatch copy from visible texture (classical-methods.md:168) or a flat color per part (median of that part's visible pixels) | Mirror if symmetric, else per-part median color | "Hidden colour": dropdown (mirror / copy texture / flat part color / my back photo) | Fill method per part; texel provenance mask stored as an extra PNG | Every texel has a value (no alpha holes). The texel provenance mask exists. Filled texels are never labeled `seen` |
| D15 | Delighting (ai-tools-evaluated.md:187) | Learned split of light from material | (b) Divide color by the luminance blurred with a Gaussian σ = 8% of image size, clamp to [0.6, 1.4], clamp highlights above L* 95 (classical-methods.md:171). Per-part flat color avoids it | On, strength 0.5 | "Remove photo lighting": slider 0-1 | `delight_strength`, blur σ | After delighting, the standard deviation of luminance across a flat-color part is lower than before. Report the before/after numbers |
| D16 | Material (PBR) (ai-tools-evaluated.md:189) | Learned metal/rough per pixel | (d) Material preset per part from a library: wood, metal, cloth, skin, stone, plastic, fur. Normal map from luminance height through a Sobel filter (a 3×3 slope filter), strength 0.3 (classical-methods.md:174-175) | Per-category default (skin for humanoid, stone for rock, wood/bark for tree) | "Material": dropdown per part, picture swatches | Preset id and version per part | Metalness is 0 or 1 per part (no grays from guessing). Roughness is in [0.05, 1]. Normal map is in tangent space and normalized |
| D17 | Polygon budget (ai-tools-evaluated.md:191) | User number or adaptive guess | (b) Table by category and LOD (*LOD*, level of detail, is a lighter copy for distance). Characters and creatures: LOD0 15-30k (heroes up to 40k), LOD1 ~8k, LOD2 ~3k, LOD3 < 1k (procedural-characters.md:85). Rock: 5,120 / 1,280 / 320 (procedural/rock-code/README.md:35). Props: 2k / 800 / 200. Trees: from species preset (procedural/tree-generation.md:63) plus billboard | Category table, "standard" tier | "Detail budget": crowd / standard / hero | `budget: {lod0, lod1, lod2, lod3}`, achieved counts | Each LOD is ≤ its budget and ≥ 80% of it (rock: exact count). LOD silhouette IoU against LOD0 ≥ 0.90 |
| D18 | Edge flow (ai-tools-evaluated.md:193) | Learned smart topology | (c) Template topology with hand-placed loops, 3 loops per bending joint (procedural-characters.md:51). Tubes have rings by construction. Otherwise isotropic remesh (classical-methods.md:141) at publish time, or Instant Meshes on the server (classical-methods.md:143) | Template; else isotropic remesh | "Surface": smooth / hard-edged | `topology_source`, remesher name and version | Rigged categories: ≥ 3 edge loops within ±10% bone length of each template bending joint. Triangle aspect ratio ≥ 0.2 for ≥ 95% of triangles |
| D19 | UV seams and layout (ai-tools-evaluated.md:195) | Not learned; xatlas | (b) Template UVs; else xatlas (MIT, classical-methods.md:155) with padding 4 px at 1024². A second planar UV set carries the photo for baking (classical-methods.md:157) | Template or xatlas | "Texture size": 512 / 1024 / 2048 | `uv_source`, xatlas options, atlas size | No overlapping UV islands (except mirrored halves explicitly allowed). All UVs in [0,1]. Texel density within 0.5-2× of the median across islands |
| D20 | Rest pose (ai-tools-evaluated.md:197) | Generated or estimated | (c) Fixed by template: A-pose (arms 45° down) for humanoids, standing for quadrupeds, wings half-spread for flyers | Template pose | None (fixed). The input photo should show a similar pose; the help text says so | `rest_pose` id | The template rest pose loads with zero bone rotation from bind |
| D21 | Skeleton topology (ai-tools-evaluated.md:199) | UniRig predicts the tree; others use a template | (c) One skeleton per category (section 3). Counts as user options: fingers 0/3/5, tail segments 0-12, spine 3-6 | Category default | "Fingers", "Tail segments": number steppers | Skeleton template id and version, counts | Bone tree has a single root, no cycles, names in the standard list |
| D22 | Joint positions (ai-tools-evaluated.md:201) | Learned or landmark detector | (a) Fit template sliders to the mask by minimizing 1 - IoU (Nelder-Mead, max 400 steps, classical-methods.md:92-96) with pull terms from optional landmark clicks. Then push each joint to the center of the local cross-section (medial axis). Medial-axis branch ends are candidates, but the user labels which end is which (classical-methods.md:119) | Template proportions, then fit | "Mark joints": click head, hands, feet, tail tip; drag a joint to fix it | Landmarks, fitted slider values, final joint positions | Every joint is inside the mesh (inside test along 6 rays). Fit IoU ≥ 0.85 |
| D23 | Joint orientation and naming (ai-tools-evaluated.md:203) | Template names or non-standard | (b) One convention for all templates: Y along the bone, Z forward, right-handed, `.L`/`.R` suffixes as in the engine's own joint list, which also resolves other naming styles automatically, so exact names are not needed (corrected 13 Dec 2026 from `_L`/`_R`; see [evaluation-against-our-tools.md](evaluation-against-our-tools.md) section 5, item 1). This lets `SkeletonUtils.retarget` work (classical-methods.md:201) | Fixed | None | Convention version | Every bone name is in the list. A standard idle clip retargets with no missing bones |
| D24 | Skin weights (ai-tools-evaluated.md:205) | Learned (UniRig, RigNet) | (c) Template weights carried through morphs (procedural-characters.md:57). For non-template meshes, geodesic voxel binding: distance through the inside of the body, our own code (classical-methods.md:191, :195). Blend width per joint from the template; rigid binding for kit parts on sockets | Template; else geodesic voxel | "Joint softness": slider per joint group (0.5-2× template blend width) | Weight method, blend widths | Each vertex's weights sum to 1 ± 1e-4. Max 4 influences. No weight below 0.01 is kept (pruned and renormalized). Deformation poses pass (section 5) |

Coverage: D1 to D24 are all present, one row each.

---

## 3. Categories and their templates

### 3.1 The ten categories

The idea in each: pick the shape method, skeleton and part list once per category, so most rows above become automatic (ai-tools-evaluated.md:207; classical-methods.md:213).

| Category | Shape method | Skeleton | Part sockets | Defaults |
|---|---|---|---|---|
| **Humanoid** | Template fit of the MakeHuman/MPFB2 CC0 morph base (procedural-characters.md:21, :27), using sliders such as Age, Build and Height (procedural-characters.md:80) | Forge-compatible biped, 21 joints (procedural-characters.md:58; classical-methods.md:97; **needs local check** `public/forge/forge-rig.js`). The engine writes sides as `.L`/`.R`, not `_L`/`_R`; see [evaluation-against-our-tools.md](evaluation-against-our-tools.md) section 5 | `head_top`, `hand_L/R`, `back`, `hip_L/R` | 1.70 m, symmetric, A-pose, skin |
| **Quadruped** | Template fit of an own-made CC0 base: canine, hoofed or sprawl (procedural-characters.md:31, :82) | Spine 4-6, 4 legs (plantigrade, digitigrade or unguligrade per base, procedural-characters.md:37), neck, head, tail 0-12 | `head_top_L/R` (horns, ears), `back`, `tail_tip` | 0.8 m shoulder height, symmetric, fur |
| **Bird / flyer** | Template fit: body ellipsoid, wing sheets (D12 `sheet`), legs as tubes | Spine 3, neck 3, wing 3 per side, legs 3 per side, tail 1 | `head_top`, `wing_tip_L/R` | 0.3 m, symmetric, wings half-spread |
| **Serpent / fish** | Sweep a tube along the medial axis. Radius = distance transform along the axis. Fins as extruded sheets | Chain of 8-24 spine bones along the axis | `head`, `fin_*` | Length from the mask, radial cross-section, scales |
| **Tree / plant** | Not reconstructed: grown from a species preset. The image only gives height, crown outline and leaf color (procedural/tree-generation.md:41, :94) | None, or wind weights in vertex color (procedural/tree-generation.md:102) | None | Species preset plus 6 sliders (procedural/tree-generation.md:83-92) |
| **Rock** | Seeded rock maker. Settings fitted to the mask: flatness from height/width, bumpiness from outline roughness (procedural/rock-code/README.md:28-35) | None | None | Tiers 5,120/1,280/320, stone |
| **Prop-round (lathe)** | Revolve the half profile about the D8 axis (three.js `LatheGeometry`, classical-methods.md:60). Handles are added as kit tubes | None, or 1 root bone | `top`, `side` (handle) | 48 radial segments, mirror color |
| **Prop-flat (extrude)** | Extrude with bevel (`ExtrudeGeometry`, classical-methods.md:66) | 1 root bone | `back` | Depth 0.08 × width, bevel 2% |
| **Prop-boxy** | Visual hull from front + side (+ top), meshed with dual contouring (classical-methods.md:70, :131). With one view only: extrude to depth = width | 1 root bone; doors and lids as hinge bones if the user adds them | Hinge points chosen by the user | Depth 1.0 × width, hard edges, wood |
| **Blob / sketch (inflate)** | Silhouette inflation in the style of Teddy and Monster Mash (classical-methods.md:54-58) | Pruned medial axis turned into bones. The user labels the ends | Chosen by the user | k = 1.0, symmetric front/back |

### 3.2 How the category is chosen

The user always picks the category. The pipeline pre-selects a **suggestion** labeled "suggestion, not a guess about what it is". It comes from these mask measurements:

- **Aspect** = mask height / width.
- **Convexity** = mask area / convex hull area. The *convex hull* is the outline you get by stretching a rubber band around the shape.
- **Branches** = number of medial-axis branches longer than 8% of mask height, after pruning (classical-methods.md:114).
- **Mirror IoU**: the D8 score.
- **Straightness**: the share of outline length in straight runs longer than 5% of the perimeter.
- **Profile match**: the left/right half-profile IoU about the D8 axis.

Rules, checked top to bottom. The first match is suggested:

1. Convexity ≥ 0.85, straightness ≥ 0.6: **prop-boxy**.
2. Profile match ≥ 0.92, convexity ≥ 0.7, branches ≤ 2: **prop-round**.
3. Convexity ≥ 0.80, straightness < 0.3, branches ≤ 2, aspect 0.4-1.5: **rock**.
4. Aspect ≥ 1.4, branches 4-6, mirror IoU ≥ 0.85: **humanoid**.
5. Aspect 0.4-1.0, branches 5-7 with ≥ 4 branch ends below the centroid: **quadruped**.
6. Aspect ≤ 0.6, branches 3-5, two long branches roughly horizontal: **bird/flyer**.
7. Aspect ≥ 4 or ≤ 0.25, branches ≤ 2: **serpent/fish**.
8. Many branches (≥ 8) in the upper half and one trunk below: **tree/plant**.
9. User says "flat" in D6, or convexity ≥ 0.9 with a thickness of 0: **prop-flat**.
10. Otherwise **blob/sketch**.

These thresholds are starting values, to be tuned on a test set of about 50 labeled silhouettes (see build item B3). The measurements are always shown to the user next to the suggestion.

---

## 4. The pipeline

### 4.1 Stages

Where things run: the browser main thread for interactive steps, a Web Worker for heavy browser work (a *worker* is a background thread), a server for heavy or GPL/LGPL tools (classical-methods.md:188-193), and publish time for the final bake (classical-methods.md:209-221).

| # | Stage | Input | Output | Runs in | Failure: what the user sees, and which control fixes it |
|---|---|---|---|---|---|
| P0 | Load | 1-4 images (PNG/JPEG/WebP) | RGBA8 arrays, SHA-256 per image, EXIF orientation applied, longest side resized to 1024 | Browser | "Image too small (< 256 px)": upload a larger one |
| P1 | Cut-out (D1) | RGBA | Mask (Uint8 0/255), outline polygon | Worker (OpenCV.js) | "Object touches the edge" or "more than one object": box and brush |
| P2 | View and scale (D3, D4) | Masks | Per-image view and `height_m` | Browser | "Side view does not match front height": view dropdown, or re-cut |
| P3 | Measure and suggest (D2, D8) | Mask | Measurements, suggested category, symmetry axis and score | Worker | Symmetry score 0.80-0.92: question "Is it left/right symmetric?" |
| P4 | Category confirm (D2, D20, D21) | Suggestion | Template id + version, skeleton counts | Browser | None; it is a choice |
| P5 | Parts and landmarks (D9, D11, D22) | Mask, template | Part regions, landmarks | Browser | "Could not find 4 legs": click the feet |
| P6 | Shape (D5, D6, D7, D10, D12) | Masks, template, parts | Float32 SDF grid (a signed distance field: distance to the surface at each grid point), or a template mesh with fitted slider values | Worker; server for photogrammetry | Fit IoU < threshold: "Template does not fit: try another category or mark joints" |
| P7 | Mesh (D13) | SDF grid | Indexed triangle mesh (Float32 positions, Uint32 indices) | Worker | Non-manifold or more than one piece: "Thin bits" control |
| P8 | Remesh and LOD (D17, D18) | Mesh | LOD0..3 meshes | Worker (meshoptimizer WASM, classical-methods.md:142); publish/server for Instant Meshes | Budget miss: "Detail budget" |
| P9 | UV (D19) | Meshes | UV0 (atlas), UV1 (planar photo) | Worker (xatlas WASM) | Overlap: retried with padding 8. If that still fails: "Texture size" |
| P10 | Texture (D14, D15, D16) | Photo, UV1, mask, provenance | Base color, normal and ORM PNGs (ORM: occlusion, roughness and metalness packed into one image), provenance PNG | Worker; PatchMatch in a worker or on the server | Visible seams: "Hidden colour" dropdown |
| P11 | Rig and skin (D21-D24) | LOD0, skeleton | Joints, Uint16 joint indices ×4, Float32 weights ×4 | Browser for template rigs; server for BBW (classical-methods.md:190) | Deformation test fails: "Joint softness", or drag a joint |
| P12 | Quality gates | Everything | Gate report JSON | Worker; full set again at publish | List of failed gates, each linked to its control (section 5) |
| P13 | Bake and save | All | GLB, plus the recipe embedded in `asset.extras.sg_recipe` and as a side file `.recipe.json`; KTX2 textures (classical-methods.md:177) | Publish time | Hash mismatch on re-run: blocked, "build is not repeatable", reported as an engine bug |

### 4.2 Recipe JSON

Stored inside the GLB (`asset.extras.sg_recipe`) and next to it. Field types: `string`, `number`, `int`, `bool`, `array`, `object`. Hashes are lowercase hex SHA-256 strings.

| Field | Type | Meaning |
|---|---|---|
| `schema` | string | `"sg-image-to-model/1"` |
| `engine_version` | string | Pipeline version. A bake is only expected to repeat on the same version |
| `seed` | int (uint32) | Single seed for every random choice |
| `inputs[]` | array of {`sha256`, `view`, `width`, `height`} | Source images (by hash, not embedded) |
| `mask` | {`method`, `params`, `strokes`, `sha256`} | D1 |
| `scale` | {`height_m`: number} | D4 |
| `measurements` | {`aspect`, `convexity`, `branches`, `mirror_iou`, `straightness`, `profile_iou`} | P3 |
| `category` | {`chosen`, `suggested`, `template_id`, `template_version`} | D2 |
| `symmetry` | {`type`: "none" or "mirror" or "radial", `axis_x`, `score`} | D8 |
| `shape` | {`method`, `inflate_k`, `depth_ratio`, `back_source`, `grid_res`, `mesher`, `sliders`: object, `thin_parts`: array} | D5-D7, D10, D13 |
| `parts[]` | {`name`, `surface`: "solid" or "sheet", `material`, `hidden_fill`} | D9, D12, D14, D16 |
| `landmarks` | object name → [x, y] in image px | D22 |
| `texture` | {`size`, `delight_strength`} | D15, D19 |
| `budget` | {`tier`, `lod`: [int, int, int, int], `achieved`: [int, ...]} | D17 |
| `rig` | {`skeleton_id`, `counts`, `convention`, `weight_method`, `blend_scale`: object} | D20-D24 |
| `provenance` | {`seen_pct`, `mirrored_pct`, `template_pct`, `second_view_pct`, `filled_pct`} | Principle 4 |
| `gates` | {gate id → {`pass`: bool, `value`: number}} | Section 5 |
| `output_sha256` | string | Hash of the GLB written with this recipe field left empty |

Example (shortened):

```json
{
  "schema": "sg-image-to-model/1",
  "engine_version": "0.1.0",
  "seed": 48211,
  "inputs": [{"sha256": "9f2c...", "view": "front", "width": 1024, "height": 768}],
  "mask": {"method": "chroma", "params": {"key_lab": [88, -40, 35], "tol": 12}, "strokes": [], "sha256": "a1b0..."},
  "scale": {"height_m": 0.45},
  "measurements": {"aspect": 1.62, "convexity": 0.81, "branches": 1, "mirror_iou": 0.96, "straightness": 0.12, "profile_iou": 0.95},
  "category": {"chosen": "prop-round", "suggested": "prop-round", "template_id": "lathe", "template_version": 1},
  "symmetry": {"type": "radial", "axis_x": 512, "score": 0.95},
  "shape": {"method": "lathe", "segments": 48, "back_source": "lathe", "grid_res": null, "mesher": null, "sliders": {}, "thin_parts": []},
  "parts": [{"name": "body", "surface": "solid", "material": "ceramic", "hidden_fill": "mirror"}],
  "landmarks": {},
  "texture": {"size": 1024, "delight_strength": 0.5},
  "budget": {"tier": "standard", "lod": [2000, 800, 200, 0], "achieved": [1920, 768, 192]},
  "rig": {"skeleton_id": "none"},
  "provenance": {"seen_pct": 48.1, "mirrored_pct": 51.9, "template_pct": 0, "second_view_pct": 0, "filled_pct": 0},
  "gates": {"budget": {"pass": true, "value": 1920}, "silhouette_iou": {"pass": true, "value": 0.97}, "determinism": {"pass": true, "value": 1}},
  "output_sha256": "c03e..."
}
```

---

## 5. Quality gates

A model can be used only when every gate passes. Each failure names the control that fixes it.

| Gate | Test | Pass rule |
|---|---|---|
| G1 Closed surface | Every edge is shared by exactly 2 triangles. Exception: edges on parts flagged `sheet`, or on listed openings (e.g. a cup rim) | 0 boundary edges outside allowed openings. 0 non-manifold edges (edges shared by 3 or more triangles) |
| G2 One piece per part | Connected components per part | Exactly 1 |
| G3 Triangle budget | Count per LOD against D17 | ≤ budget and ≥ 80% of it. Rock tiers exact: 5,120/1,280/320 (procedural/rock-code/README.md:67) |
| G4 UV overlap | Rasterise UV islands at 1024² | 0 overlapping texels, except declared mirrored islands. All UVs in [0,1] |
| G5 Texel density | Texels per meter per triangle | 90% of the area within 0.5-2× of the median. Median within the category target (default 512 texels/m standard, 1024 hero) |
| G6 Skin weights | Per vertex | Sum = 1 ± 1e-4. ≤ 4 influences. Every weight ≥ 0.01 or exactly 0 |
| G7 Deformation poses (rigged only) | The 12-pose set from procedural-characters.md:86 (arms up, squat, elbow and knee at 140°, wrist twist 90°, neck 70°; for quadrupeds a gallop and a sleep curl), at slider extremes | No flipped triangles. Volume near each joint ≥ 85% of rest |
| G8 Front silhouette | Render the front orthographic silhouette at input resolution | IoU against the input mask ≥ 0.95 (inflate, lathe, extrude, rock), ≥ 0.85 (template fit), ≥ 0.75 (tree; it is grown, not traced) |
| G9 Side silhouette (if side photo) | Same from the side | IoU ≥ 0.90 |
| G10 LOD outline | LODn silhouette against LOD0, 3 views | IoU ≥ 0.90 |
| G11 Determinism | Re-run the whole pipeline from the recipe in a fresh worker | SHA-256 of the GLB equals `output_sha256` |
| G12 Provenance | Every vertex and texel tagged | 100% tagged. `seen_pct` matches the front-facing share within 1% |
| G13 License | Template, material presets and kit parts each carry CC0 or own-work license data (procedural-characters.md:89) | All present |
| G14 Standard bones (rigged) | Names and axes match the convention. A test idle clip retargets | 0 missing bones |

---

## 6. Honest limits

| What AI can do that this cannot | Why | Mitigation |
|---|---|---|
| Plausible back side of an irregular, asymmetric object from one photo (a gnarled stump, a sculpture) | There is no source for the back, and principle 3 forbids invention | Ask for a second photo (back or side, which also enables visual hull). Otherwise accept a symmetric or inflate guess, labeled "inferred" in the provenance view |
| Shapes outside the 10 categories (a bicycle, an octopus) | Templates cover only their class (classical-methods.md:95) | Blob/inflate with manual parts. Build from kit parts. Add a new template (L effort) |
| Concave details on the front (eye sockets, the inside of a cup) | Silhouettes carry no concavity (classical-methods.md:56, :73) | Depth-paint brush. Template detail. Lathe handles cup insides |
| Fine detail and material realism | Rule-based PBR "looks plausible, not correct" (classical-methods.md:163) | Material presets. Photometric stereo from 3 lit photos for real normal maps (classical-methods.md:83-86) |
| Hidden-side texture content (a logo on the back, a face on the back of the head) | Fill can only copy what is visible (classical-methods.md:170) | Back photo, or a flat color fill, clearly tagged |
| Fused or touching parts in casual photos | No learned guess about separation | Require gaps in the pose (A-pose help text). Gap paint tool |
| Speed of "one click" | The user answers 2-6 questions | Every question has a default, so Next-Next-Next still works |
| Hair, fur and soft edges in the cut-out | GrabCut gives a hard mask (classical-methods.md:28) | Plain backdrop advice, edge feather, fur shells added from the template (procedural-characters.md:47) |

In return for these limits: no license traps (compare ai-tools-evaluated.md:46-51), no GPU server for the main path, repeatable bakes, and every inferred area is labeled.

---

## 7. Build order for SmokinGames

Smallest useful first. Effort: S = days, M = 1-3 weeks, L = more than 3 weeks. All SmokinGames file paths **need local check**.

| # | Item | Effort | Unlocks |
|---|---|---|---|
| B1 | Recipe schema, seeded generator, deterministic GLB writer, G11 hash re-run test | S | Every later step |
| B2 | Cut-out: chroma key plus GrabCut box and brush in a worker (OpenCV.js custom build) | M | D1 |
| B3 | Measurements and symmetry test (D8), category suggestion rules, plus about 50 labeled test silhouettes | S | D2, D8 |
| B4 | Prop-flat (extrude) and prop-round (lathe) end to end with projection, mirror and flat-fill texture, xatlas, meshoptimizer LODs, gates G1-G5, G8, G10-G12 | M | First usable output |
| B5 | Rock from image: fit the rock maker's settings (procedural/rock-code/) to the mask | S | Rocks |
| B6 | Blob/inflate with surface nets and the thin-part rule | M | D5, D10, D13 |
| B7 | Prop-boxy: visual hull from 2-3 views plus dual contouring | M | D6 side view |
| B8 | Tree: image to species preset, height and crown outline, handed to the Flora Forge recipe (procedural/tree-generation.md:103-105; **needs local check** of `public/flora-forge/flora-forge.js`) | S | Trees |
| B9 | Humanoid template fit on the MPFB2 CC0 base with Forge bone names, landmark clicks, G6, G7, G14 (**needs local check** `public/forge/forge-rig.js`) | L | Rigged people |
| B10 | Geodesic voxel skinning for blob and serpent meshes | M | D24 without a template |
| B11 | Quadruped and bird templates (own CC0 bases, procedural-characters.md:82). The engine already has a 22-joint four-legged rig, so the evaluation rates the quadruped part M and only the bird part L (see [rigging/animals](../rigging/animals/README.md)) | L | Animals |
| B12 | PatchMatch fill, delighting, material preset library | M | D14-D16 quality |
| B13 | Server/publish extras: Instant Meshes, BBW, optional photogrammetry path (Instant Meshes gets little upkeep: its last push was in early 2022 (2022-01-03 per a search copy; GitHub would not show the date); consider AutoRemesher or Blender QuadriFlow) [checked 13 Dec 2026: https://github.com/wjakob/instant-meshes] | M | Hero quality |
