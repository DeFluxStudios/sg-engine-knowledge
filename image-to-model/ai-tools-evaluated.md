# AI image-to-3D and auto-rigging tools, stage by stage

Status: research note, 11 Oct 2026. Every outside link below was loaded on 11 Oct 2026 unless the line says "search copy only" (meaning the claim was only seen in a web search summary, not on the page itself). github.com pages could not be loaded from here, so READMEs and licenses are cited through their raw.githubusercontent.com copies.

**Why this note exists.** The repo plans a procedural image-to-model pipeline with no AI in it. To build that, we need to know what each AI tool actually *decides* at each step, so that we can replace each learned decision with something a person or a rule can supply. [procedural/models-without-ai.md section 1](../procedural/models-without-ai.md) already explains how Hunyuan3D, TRELLIS, TripoSR and Meshy work in general; this note does not repeat that. It goes stage by stage and ends with a numbered decision list (D1 to D24), which is the main output.

**About "irig".** The request said "irig". This note takes it to mean *auto-rigging tools* (UniRig, AccuRIG, Mixamo and similar). IK Multimedia's iRig is a range of audio interfaces for guitars and microphones ([iRig 2 product page](https://www.ikmultimedia.com/products/irig2/)) and has nothing to do with 3D.

License background for assets already in the project lives in [procedural/license-verification.md](../procedural/license-verification.md); its Mixamo paragraph (line 116) is the reference for Mixamo terms.

---

## 0. Words used throughout

- **Pipeline stage**: one step in the chain from picture to game-ready model. The stages used in this note are:
  - **S1 Background removal**: cut the object out of the photo (gives a *mask*, a black-and-white image saying which pixels belong to the object).
  - **S2 Multi-view generation**: invent pictures of the object from other angles (side, back, top).
  - **S3 Shape generation**: decide the 3D shape, usually as a *field* (a function that says, for any point in space, "inside" or "outside", or how far from the surface it is; an *SDF*, signed distance field, is the "how far" kind).
  - **S4 Mesh extraction**: turn that field into triangles (marching cubes or a relative such as FlexiCubes).
  - **S5 Texture / PBR generation**: paint colors, and for *PBR* (physically based rendering) also metalness, roughness and normal maps, which tell the renderer how shiny or bumpy each spot is.
  - **S6 Remeshing / retopology**: rebuild the triangles into a cleaner, smaller set; *retopology* means making edges flow along the shape, ideally in *quads* (four-sided faces).
  - **S7 UV unwrapping**: flatten the surface onto a 2D square so a texture image can be wrapped back onto it (like peeling an orange flat).
  - **S8 Rigging**: place a *skeleton* (joints and bones in a parent-child tree) inside the mesh.
  - **S9 Skinning**: give each vertex *skin weights* (how much each bone moves that vertex).
- **Diffusion / rectified flow**: model types that start from random noise and clean it up step by step into a result, guided by the input image. Rectified flow is a faster, straighter version of the same idea.
- **Transformer**: the network design used by most current models; it reads a sequence of tokens (small pieces of input) and predicts outputs.
- **Learned prior**: what a model "expects" because of the millions of examples it was trained on (for example: chairs usually have four legs; people are left-right symmetric). Every hidden-side guess an AI makes comes from this.
- **VRAM**: memory on the graphics card. A model must fit in it to run quickly.
- **Triangle soup**: a mesh straight out of marching cubes: many small, evenly sized triangles with no sense of where edges should run. Fine to render, bad to animate or edit.

---

## 1. Tool by tool

### 1.1 Tencent Hunyuan3D 2.0, 2.1, 2.5 and 3.0

- **Input / output.** Single image (all versions), several views (the 2mv model, front/left/back/right), and text through a separate text-to-image step. Output is a textured mesh (GLB/OBJ). ([2.0 README](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/README.md), news list lines 37 to 56)
- **Stages.** S1 background removal -> S3 shape diffusion ("Hunyuan3D-DiT") in a learned latent space -> S4 marching cubes on the decoded SDF -> optional face reduction -> S5 Hunyuan3D-Paint: multi-view image diffusion conditioned on the mesh's normal and position renders, then back-projection into a texture -> S7 an automatic UV unwrap before painting. There is no rigging. ([paper 2501.12202](https://arxiv.org/abs/2501.12202))
- **Versions.**
  - 2.0 (21 Jan 2025): shape 1.1B parameters, paint 1.3B. Later additions: 2mini (0.6B), 2mv (multi-view), Turbo and Fast distilled versions (fewer steps), FlashVDM fast decoding.
  - 2.1 (13 Jun 2025): fully open including training code; the texture model now outputs PBR (base color, metallic, roughness) instead of plain color ([2.1 README](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/README.md) line 47; [paper 2506.15442](https://arxiv.org/abs/2506.15442)).
  - 2.5 (report June 2025): new shape model "LATTICE", up to 10B parameters, with PBR texture; described in a [technical report](https://arxiv.org/abs/2506.16504). No open weights were found for 2.5 (the Hugging Face page `tencent/Hunyuan3D-2.5` returned 401, which is what Hugging Face returns for a missing repo).
  - 3.0 (late 2025): launched on Tencent's hosted Hunyuan 3D platform and API, and in ComfyUI as a paid "Partner Node"; open weights not confirmed ([Notebookcheck](https://www.notebookcheck.net/Tencent-s-new-Hunyuan-3D-3-0-brings-realistic-AI-model-generation-to-developers-and-creators.1116964.0.html); the "open-source planned as Hunyuan 3D Omni" claim was search copy only on 11 Oct). Hunyuan3D-Omni is not open 3.0 weights: it is a controllable model built on Hunyuan3D 2.1, released 25 Sep 2025, and its weights (about 25.7 GB) are public on Hugging Face under its own Tencent Hunyuan 3D Omni Community License, which has the same territory exclusions as the licenses below; open 3.0 weights are still not confirmed [checked 13 Dec 2026: https://huggingface.co/tencent/Hunyuan3D-Omni/tree/main]. The [ComfyUI README](https://raw.githubusercontent.com/comfyanonymous/ComfyUI/master/README.md) line 42 lists Hunyuan3D among Partner (closed) nodes.
- **What it decides.** S3: the whole hidden back side, depth from the camera, thickness, whether the object is symmetric, and which thin parts exist at all (all from the learned prior; the image only constrains the visible side). S5: colors of unseen sides; in 2.1+ also which pixels are metal and how rough they are, guessed from color and context. S4/S6: face count (a user setting, `max_facenum`-style reduction).
- **License.** Tencent Hunyuan 3D 2.0 / 2.1 Community License ([2.0 LICENSE](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/LICENSE), [2.1 LICENSE](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/LICENSE); both texts are the same apart from the version name and date):
  - Line 3: "THIS LICENSE AGREEMENT DOES NOT APPLY IN THE EUROPEAN UNION, UNITED KINGDOM AND SOUTH KOREA". "Territory" (line 18) is worldwide minus those three.
  - Line 39 (section 5c): you must not "use, reproduce, modify, distribute, or display" the model, **its Output** or results outside the Territory. So a model made with Hunyuan3D may not even be displayed to players in the EU, UK or South Korea under this license.
  - Line 32: if your products had more than **1 million monthly active users** in the month before the version's release date, you must ask Tencent for a separate license.
  - Line 38: outputs may not be used to improve any other AI model.
  - Line 44: "Tencent claims no rights in Outputs You generate."
  - Effect for a browser game with EU/UK players: Hunyuan3D outputs are not safely usable. This is the strongest reason to avoid it.
- **Hardware and speed.** 2.0: 6 GB VRAM for shape, 16 GB for shape plus texture ([2.0 README](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/README.md) line 126). 2.1: 10 GB shape, 21 GB texture, 29 GB both ([2.1 README](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/README.md) line 81). Turbo shape models run in seconds; the texture stage is the slow part (tens of seconds to minutes on a big card; no exact figure in the README).
- **Topology.** Marching-cubes triangle soup, typically hundreds of thousands of faces before reduction; the demo reduces to tens of thousands. No quads.
- **Failure modes.** Back side made up and sometimes inconsistent with the front; thin parts (straps, fingers, antennae) merged or dropped; texture seams where views meet; in RGB 2.0, lighting and shadows from the photo painted into the color.
- **Browser-game fit.** Server-side only (needs a CUDA GPU). Territory clause makes it unsuitable for a game served in the EU/UK.

### 1.2 Microsoft TRELLIS and TRELLIS.2

- **Input / output.** TRELLIS: single image (also a tuning-free multi-image mode) and text (text models are weaker; the README recommends text-to-image first). Output: mesh, 3D Gaussians or radiance field, exported as GLB ([TRELLIS README](https://raw.githubusercontent.com/microsoft/TRELLIS/main/README.md) lines 24 to 33). TRELLIS.2: single image to textured mesh with full PBR; also texturing of an existing shape ([TRELLIS.2 README](https://raw.githubusercontent.com/microsoft/TRELLIS.2/main/README.md) lines 15 to 33, 185).
- **Stages.** S1 background removal -> S3 first flow model picks which cells of a sparse voxel grid are filled -> second flow model fills features in each cell -> S4 FlexiCubes mesh decoder -> S5 color baked from the Gaussian or radiance output onto the mesh -> S6 simplification (`simplify=0.95`, i.e. remove 95% of triangles, in the README example, line 170) -> S7 automatic UV unwrap. TRELLIS.2 replaces the field with "O-Voxel", a "field-free" sparse voxel structure, and generates shape then material (PBR) in two flow passes ([paper 2512.14692](https://arxiv.org/abs/2512.14692); original [paper 2412.01506](https://arxiv.org/abs/2412.01506)).
- **What it decides.** Occupancy of every voxel cell (= overall shape and hidden side), surface detail, color of unseen parts; TRELLIS.2 also metal/rough per voxel and whether surfaces are open (single sheets such as cloth or leaves, which it explicitly supports).
- **License.** MIT for models and most code ([TRELLIS LICENSE](https://raw.githubusercontent.com/microsoft/TRELLIS/main/LICENSE); [TRELLIS.2 README](https://raw.githubusercontent.com/microsoft/TRELLIS.2/main/README.md) line 314). Some submodules (diffoctreerast, modified FlexiCubes, NVIDIA nvdiffrast) carry their own, often non-commercial, licenses (TRELLIS README lines 329 to 333); those are tools used while running, not part of the output mesh. The most permissive of the open generators.
- **Hardware and speed.** TRELLIS: at least 16 GB VRAM, tested on A100/A6000 (README line 41); roughly 10 to 30 s per asset (no README figure; general reports). TRELLIS.2 (4B parameters): at least 24 GB; on an H100 about 3 s at 512³, 17 s at 1024³, 60 s at 1536³ (TRELLIS.2 README lines 23 to 27, 60).
- **Topology.** Triangle soup; decoded meshes often several hundred thousand faces, simplified before export.
- **Failure modes.** Thin structures broken into floating bits; "hallucinated" back detail; texture blur on the hidden side; the original TRELLIS bakes some lighting into color.
- **Browser-game fit.** Server-side only. License fine; GPU cost is the issue.

### 1.3 TripoSR, TripoSG and the hosted Tripo service (VAST)

- **TripoSR** (March 2024, with Stability AI): single image -> transformer predicts a triplane -> marching cubes -> vertex colors. Under 0.5 s on an A100, about 6 GB VRAM, MIT license ([TripoSR README](https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/README.md) lines 11, 27, 41; [LICENSE](https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/LICENSE); [paper 2403.02151](https://arxiv.org/abs/2403.02151)). By default it gives vertex colors only, but the README also documents a `--bake-texture` option (with `--texture-resolution`) that unwraps UVs and bakes a texture image; there is still no PBR [checked 13 Dec 2026: https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/README.md]. Being a *regression* model (it predicts one answer, no sampling), the back side comes out smooth and averaged.
- **TripoSG** (2025): shape only. A 1.5B-parameter rectified-flow transformer that outputs an SDF; at least 8 GB VRAM; MIT ([TripoSG README](https://raw.githubusercontent.com/VAST-AI-Research/TripoSG/main/README.md) lines 17 to 36, 85; [Hugging Face card](https://huggingface.co/VAST-AI/TripoSG) says `license: mit`; [paper 2502.06608](https://arxiv.org/abs/2502.06608)). A face-count limit option exists (README line 68). A "scribble" variant takes a sketch plus text.
- **Tripo hosted service.** Image/text/multi-view to textured model, plus auto-rigging. Rigging model versions are now v1.0-20240301 (the default, biped), v2.5-20260210 (non-humanoid) and v3.0-20260909 (recommended for humanoids; it adds an "others" rig type and ActorCore, Unity, Unreal and VRM skeleton names). Rig types include biped, quadruped, hexapod, octopod, avian, serpentine and aquatic; skeleton names can follow Tripo's or Mixamo's naming; GLB or FBX; the price is $0.25 per rig task, stated in dollars rather than credits [checked 13 Dec 2026: https://developers.tripo3d.ai/en/models/rig]. This note first said `rig-v2.0` / v2.5 at 25 credits. A free "rig check" first returns the recommended rig type ([Tripo rig docs](https://developers.tripo3d.ai/en/models/rig); on 11 Oct the details were search copy only because the page loads its text by script). Tripo's terms page returned 403 to a plain request, so output ownership was not checked.
- **What it decides.** TripoSR: depth and back shape in one shot (no randomness). TripoSG: full SDF, sharp edges, hidden side. Tripo rig: creature class (which template), joint placement, weights.
- **Failure modes.** TripoSR: blobby backs, melted thin parts, colors from the photo including shadows. TripoSG: no texture at all.
- **Browser-game fit.** TripoSR is small enough to run on a modest server GPU or even CPU (slowly); it is the most realistic self-hosted option, but quality is low.

### 1.4 Meshy (hosted service)

- **Input / output.** Image to 3D, multi-image to 3D, text to 3D; plus separate Remesh, UV Unwrap, Retexture, Rigging, Animation APIs ([Image to 3D API](https://docs.meshy.ai/en/api/image-to-3d) navigation list).
- **Stages and the switches that expose decisions** ([Image to 3D API](https://docs.meshy.ai/en/api/image-to-3d)):
  - `model_type`: `standard` (high detail), `smart-topology` with model `meshy-t2.5` (now the default; face count 100 to 30,000, default 15,000). On 11 Oct this read `meshy-t2` (face count 100 to 15,000, default 4,000) plus a `lowpoly` type due to be retired on 30 Oct 2026; that date has passed and `smart-topology` replaces it. `latest` now points to Meshy 7.1 [checked 13 Dec 2026: https://docs.meshy.ai/en/api/image-to-3d].
  - `should_remesh`, `topology` (`quad` = quad-dominant, or `triangle`), `target_polycount` (100 to 300,000, default 30,000), `decimation_mode` (adaptive levels).
  - `symmetry_mode` (off/auto/on) is now marked "deprecated ... no longer affects output", meaning symmetry is decided inside the model with no user control.
  - `pose_mode` (`a-pose`, `t-pose`): asks the model to produce a character in a rest pose ready for rigging.
  - `enable_pbr`: adds metallic, roughness, normal and emission maps.
  - `geometry_resolution`: 2k or 4k "Ultra" pass at 2048³ / 4096³.
- **Rigging.** Works well with standard humanoid (bipedal) characters that have "a clearly defined limb and body structure", and with four-legged animals; not suitable for untextured meshes or for assets that are neither humanoid nor four-legged. The limit is 380,000 triangles ("a quad counts as 2"); larger models must be remeshed first to 300,000 or fewer, or 150,000 or fewer with quad topology [checked 13 Dec 2026: https://docs.meshy.ai/en/api/rigging; Meshy's own limit was 320,000 faces and humanoid only in October, and this note earlier said 300,000]. Takes `height_meters` (default 1.7 for a biped) as a scale hint; error 422 "Pose estimation failed" when it cannot find the body ([Rigging API](https://docs.meshy.ai/en/api/rigging)). So Meshy first *detects a pose* (finds head, hands, feet in the model), then fits a fixed skeleton template (humanoid or four-legged).
- **Cost.** Prepaid credits; an image-to-3D task with default options estimated at 30 credits, texturing 10, auto-rigging 5, animation 3 per action, remesh 5, UV unwrap 5 ([Meshy API pricing](https://docs.meshy.ai/en/api/pricing)).
- **Ownership** ([Terms of Use](https://www.meshy.ai/terms-of-use), last updated 4 Dec 2026, section 3.2; the 19 Sep 2026 date given here before belongs to the 3D-printing addendum [checked 13 Dec 2026 on the Czech translation of the Terms, the newest copy that could be read: https://www.meshy.ai/cs/terms-of-use]): free-plan users: "Meshy owns all right, title, and interest ... in and to the Customer Output" and gives it to them under **CC BY 4.0** (attribution required); paid-plan users "own their Customer Output". Community outputs are licensed to the public as CC0, and other community content as CC BY-NC. Meshy also gets a license to use uploaded content to run the service, and since the 4 Dec 2026 update (section 2.9) it may train and improve its services on non-Enterprise customers' inputs and outputs unless they opt out by email.
- **Failure modes.** Fused fingers and joined legs on characters (seen in user reports, not documented), baked lighting without PBR, rig failure on non-human shapes.
- **Browser-game fit.** Fully server-side SaaS; per-asset credit cost; must keep a paid plan for clean ownership. Not usable at runtime in the player's browser.

### 1.5 ComfyUI and its 3D node packs

- **What it is.** ComfyUI is **not a model**. It is a program that runs *node graphs*: boxes ("nodes") wired together, each doing one job (load image, remove background, run model X, save mesh). It schedules them, manages GPU memory and offers a local API ([ComfyUI README](https://raw.githubusercontent.com/comfyanonymous/ComfyUI/master/README.md) lines 38, 67 to 69). License GPL-3.0 ([LICENSE](https://raw.githubusercontent.com/comfyanonymous/ComfyUI/master/LICENSE)). GPL applies to ComfyUI's code, not to meshes it produces; each model inside keeps its own license.
- **ComfyUI-3D-Pack** (MIT, [LICENSE](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/LICENSE)) wraps InstantMesh, CRM, TripoSR, TripoSG, TRELLIS, Hunyuan3D 2.0/2.1, Stable3DGen and more ([README](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/README.md) lines 4, 71 to 121). The kijai Hunyuan3D wrapper nodes are a popular alternative (their raw README returned 404 from here; not checked).
- **What it decides.** Nothing by itself. It is useful for us as a *model of the pipeline*: a node graph is exactly the shape a procedural pipeline should take, with each node's settings being the "decisions" a user can see.
- **Browser-game fit.** A server tool; GPU needed for the 3D nodes.

### 1.6 Stability AI: Stable Fast 3D (SF3D) and SPAR3D

- **SF3D** (Aug 2024): built on TripoSR but trained to give clean meshes, a fast UV unwrap, *delit* color (lighting removed from the photo's colors) and predicted material values (roughness, metallic) plus normal maps, in about 0.5 s; about 6 GB VRAM ([SF3D README](https://raw.githubusercontent.com/Stability-AI/stable-fast-3d/main/README.md) lines 23, 80; [paper 2408.00653](https://arxiv.org/abs/2408.00653)). Options: `--remesh_option` none / triangle (Botsch-Kobbelt remesher) / quad (Instant Meshes, then split to triangles for GLB) with a rough target vertex count (README lines 82, 111 to 119). Note: these remeshers are classic, non-AI algorithms, directly reusable in our pipeline.
- **SPAR3D** (Jan 2025): two stages: a small *point diffusion* model first samples a sparse point cloud (a few thousand dots in 3D) for the whole object, then a regression model makes the detailed mesh from points plus image ([paper 2501.04689](https://arxiv.org/abs/2501.04689)). The point cloud is an editable middle step: a person can move points before the mesh is built. 10.5 GB VRAM (about 7 GB in low-VRAM mode) ([SPAR3D README](https://raw.githubusercontent.com/Stability-AI/stable-point-aware-3d/main/README.md) line 48).
- **License.** Stability AI Community License ([SF3D LICENSE.md](https://raw.githubusercontent.com/Stability-AI/stable-fast-3d/main/LICENSE.md), dated 5 Jul 2024): free for research, non-commercial use and commercial use by organizations under **US$1,000,000 annual revenue**; commercial users must register; above that the license ends and an enterprise license is needed (line 22). SPAR3D's README points to the same license (the Hugging Face cards needed a login and returned 401, so not checked there).
- **What it decides.** Hidden side (SPAR3D: in the point cloud), what part of the color is lighting versus material, roughness/metal per surface.
- **Failure modes.** Simple, rounded backs; flat thin parts; low texture resolution.

### 1.7 InstantMesh (Tencent ARC)

- **Stages.** S2 multi-view generation with a fine-tuned **Zero123++** (six views on a white background) -> S3 a sparse-view *LRM* (large reconstruction model: a transformer that turns a few views into a triplane) -> S4 FlexiCubes -> vertex colors or a texture. About 10 s per asset ([paper 2404.07191](https://arxiv.org/abs/2404.07191); [README](https://raw.githubusercontent.com/TencentARC/InstantMesh/main/README.md) lines 56, 112 to 136).
- **License.** InstantMesh code and weights Apache-2.0 ([LICENSE](https://raw.githubusercontent.com/TencentARC/InstantMesh/main/LICENSE); [model card](https://huggingface.co/TencentARC/InstantMesh) `license: apache-2.0`). But the Zero123++ weights it depends on are **CC BY-NC 4.0** ([Zero123++ README](https://raw.githubusercontent.com/SUDO-AI-3D/zero123plus/main/README.md) line 33): "you cannot use the model ... in a commercial product pipeline, but you can still use the outputs ... freely".
- **What it decides.** S2 is the key: the multi-view model invents the back and sides as *pictures*; reconstruction then only has to agree with those pictures. Inconsistent views give doubled or smeared parts.
- **Hardware.** Commonly reported around 16 GB VRAM (not stated in the README).

### 1.8 Auto-riggers

| Tool | What it takes | What it decides | License / cost | Notes |
|---|---|---|---|---|
| **UniRig** (VAST, SIGGRAPH 2025) | Any mesh (GLB/FBX/OBJ) | Skeleton tree (number of bones, their places and parent links), predicted as a token sequence by a GPT-like transformer ("Skeleton Tree Tokenization"); then per-vertex skin weights and bone attributes (e.g. for spring physics) via "Bone-Point Cross Attention" | MIT ([LICENSE](https://raw.githubusercontent.com/VAST-AI-Research/UniRig/main/LICENSE); [model card](https://huggingface.co/VAST-AI/UniRig)) | Released checkpoint is trained on Articulation-XL2.0, not yet the paper's Rig-XL/VRoid model; 8 GB VRAM for inference ([README](https://raw.githubusercontent.com/VAST-AI-Research/UniRig/main/README.md) lines 40 to 68, 394; [paper 2504.12451](https://arxiv.org/abs/2504.12451), Rig-XL has 14,000+ rigged models). Successor "SkinTokens" was announced in README line 13 and has since been released: MIT checkpoints (TokenRig plus FSQ-CVAE) on Hugging Face, needing at least 14 GB VRAM [checked 13 Dec 2026: https://huggingface.co/VAST-AI/SkinTokens/blob/main/README.md]. UniRig's own released checkpoint is still the Articulation-XL2.0 one. Works on animals, anime figures, objects; joint names are not standard, so animations need retargeting. |
| **RigNet** (2020) | Mesh with 1K to 5K vertices (remesh first) | Joint positions (by clustering predicted points), which joint is root, bone connections, skin weights | GPL-3.0 ([README](https://raw.githubusercontent.com/zhan-xu/RigNet/master/README.md) lines 55, 73, 112) | Research code; uses *volumetric geodesic distance* (distance measured through the inside of the body) between vertices and bones as an input to skinning, a non-AI quantity we can compute ourselves ([paper 2005.00559](https://arxiv.org/abs/2005.00559)). |
| **Meshy auto-rig** | Textured humanoid or four-legged GLB, height in meters | Pose landmarks, fixed humanoid or four-legged skeleton fit, weights | Paid credits (5 per rig) | See 1.4. Humanoids and four-legged animals only. |
| **Tripo rigging** | Tripo model or upload | Creature class (biped, quadruped, hexapod, octopod, avian, serpentine, aquatic), then a template skeleton | $0.25 per rig task (was listed as 25 credits; see 1.3) | See 1.3. |
| **Mixamo** (Adobe) | Humanoid mesh (FBX/OBJ) plus the user clicking markers for chin, wrists, elbows, knees, groin | Joint positions from the markers, skin weights; fixed 65-bone-style "mixamorig" skeleton | Free with an Adobe ID; characters and animations royalty-free for commercial games; raw character/animation files may not be redistributed as the product ([Mixamo FAQ](https://helpx.adobe.com/au/creative-cloud/faq/mixamo-faq.html); full analysis in [license-verification.md](../procedural/license-verification.md) line 116) | Bipedal humanoids only; extra loose parts break it (FAQ). The community FAQ also bars using Mixamo content to train ML models (search copy only). The marker step is a model for our own "user clicks the joints" input. |
| **Reallusion AccuRIG** (1.x and 2) | Humanoid mesh, user can adjust guide points; hand rig options | Joint placement (with user correction), finger joints, weights | Free; export needs a free ActorCore account; staff say rigging your own characters for a commercial game is fine ([Reallusion forum, AccuRIG 2 EULA](https://discussions.reallusion.com/t/question-about-accurig-2s-eula/15034); search copy only) | Desktop app, Windows; good fingers. |
| **Anything World "Animate Anything"** | Low-poly models: humanoids, animals, vehicles | Category, skeleton template, animation set | Credit plans; free tier was 3 models a month in 2023 ([CG Channel](https://www.cgchannel.com/?p=150924)); current prices search copy only | Hosted. Category-first approach, like Tripo. |

Typical rigging failures: joints placed outside the mesh in thin limbs; fingers fused into one bone or missed; skirts and capes weighted to the legs; weights bleeding between touching parts (arm into torso), because the mesh has no gap there.

---

## 2. Stage x tool matrix

Key: **L** = a learned model does this stage; **A** = a classic, non-AI algorithm does it; **U** = user input steers it; **-** = not done.

| Stage | Hunyuan3D 2.x | TRELLIS / .2 | TripoSR | TripoSG | Tripo (hosted) | Meshy | SF3D | SPAR3D | InstantMesh | UniRig | RigNet | Mixamo | AccuRIG | Anything World |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| S1 Background removal | L | L | L | L | L | L | L | L | L | - | - | - | - | - |
| S2 Multi-view generation | L (paint stage only) | - | - | - | L (inferred) | L (inferred) | - | - | L (Zero123++) | - | - | - | - | - |
| S3 Shape | L | L | L | L | L | L | L | L (points then mesh) | L | - | - | - | - | - |
| S4 Mesh extraction | A (marching cubes) | A/L (FlexiCubes) | A | A | A | A | A/L | A/L | A/L (FlexiCubes) | - | - | - | - | - |
| S5 Texture / PBR | L (2.1+: PBR) | L (.2: PBR) | vertex color, or baked texture with `--bake-texture` | - | L | L (PBR optional) | L (delit + material) | L | vertex color / L | - | - | - | - | - |
| S6 Remesh / retopology | A (face reduction) | A (simplify) | - | A | L/A | L (smart topology) / A, U target | A (quad/triangle), U target | A | - | - | A (pre-step) | - | - | - |
| S7 UV | A | A | A (only with `--bake-texture`) | - | A | A | A (fast unwrap) | A | A | - | - | - | - | - |
| S8 Rigging | - | - | - | - | L (category + skeleton) | L (humanoid or four-legged) | - | - | - | L | L | U markers + L | U + L | L |
| S9 Skinning | - | - | - | - | L | L | - | - | - | L | L | L | L | L |
| License | Tencent community (no EU/UK/KR, 1M MAU) | MIT | MIT | MIT | SaaS terms (not checked) | SaaS; paid = you own | Stability community (< $1M revenue) | Stability community | Apache-2.0 + Zero123++ CC BY-NC | MIT | GPL-3.0 | Adobe, royalty-free use | free, EULA | SaaS credits |
| Min VRAM | 6 / 16 GB (2.0), 10 / 29 GB (2.1) | 16 GB / 24 GB | 6 GB | 8 GB | hosted | hosted | 6 GB | 7 to 10.5 GB | ~16 GB (reported) | 8 GB | small | hosted | desktop | hosted |

Which exact background-removal and UV tools each open repo calls was not checked line by line in its code; the matrix records only that the stage exists and is classic (A) or learned (L). "Inferred" means the stage is not published by the vendor and is guessed from features (as in models-without-ai.md section 1).

Browser-game summary: none of these can run inside a player's browser today; all are server-side or desktop. By their own licenses the open ones that look usable are TRELLIS/TRELLIS.2, TripoSR, TripoSG and UniRig (MIT). **Correction (11 Oct 2026):** their install chains change that. TRELLIS and TRELLIS.2 need NVIDIA nvdiffrast (research or evaluation only), nvdiffrec and diffoctreerast; TripoSG needs diso (CC BY-NC 4.0); UniRig's Blender step is GPL. Only TripoSR is MIT all the way down. Details and sources: [tooling-environments.md](tooling-environments.md). That is a reason to own the pipeline ourselves. **Update (13 Dec 2026):** ComfyUI's native TRELLIS.2 nodes (31 Aug 2026) drop nvdiffrast and nvdiffrec and need no compiled CUDA extensions, and they add a UV unwrap node and normal and AO bakes, so the NVIDIA blocker no longer applies on that route; ComfyUI itself is GPL-3.0, which is fine for an in-house tool [checked 13 Dec 2026: https://blog.comfy.org/p/trellis2-and-pixal3d-are-now-native]. See [tooling-environments.md](tooling-environments.md) section 7.

---

## 3. The decisions (D1 to D24)

For each decision: **stage**; **what is decided**; **what the AI uses** (always, in the end, a learned prior from its training set: Objaverse-style collections of hundreds of thousands to millions of 3D models, plus rigged sets such as Rig-XL); **what a non-AI system needs instead**.

**D1. Object mask (what is the object).** Stage S1. Decides which pixels belong to the subject and which are background, including hair, holes between legs and soft edges. AI: a segmentation network trained on labeled photos. Non-AI: ask for a plain or known-color background (chroma key, i.e. "green screen" style color cut), a transparent PNG, or let the user paint/lasso the outline; flood fill from the borders on flat backgrounds.

**D2. Object class / category.** Before S3 and again at S8 (Tripo's rig type, Anything World's category, Meshy's "humanoid only"). Decides "this is a biped / quadruped / chair / sword", which then steers every later guess. AI: implicit in the image encoder (CLIP/DINO-style features) or an explicit classifier. Non-AI: the user picks a template from a list (humanoid, four-legged, bird, prop, building ...). This one choice unlocks most of the rules below.

**D3. Camera and viewpoint.** S3. Decides the camera angle and field of view of the photo (front, three-quarter, from above) so the silhouette can be placed in 3D. AI: learned from rendered training images (most models assume a roughly level, front-ish view with a fixed field of view). Non-AI: require a standard view (front orthographic, i.e. no perspective), or the user states "front / side / three-quarter" and a field of view preset.

**D4. Real-world scale.** S3 and S8 (Meshy's `height_meters`). Decides how big the object is. AI: mostly not decided (models output a unit cube); Meshy asks the user. Non-AI: user enters height, or the template has a default (1.7 m human, 0.9 m chair).

**D5. Depth of the visible surface.** S3. Decides how far each visible pixel is from the camera (the bulge of a face, the depth of a nose). AI: learned shape prior; shading cues. Non-AI: rules such as "inflate the silhouette" (depth grows with distance from the outline, as in sketch-based modeling), a second side-view silhouette, or a user-painted depth/height map; for flat props, a fixed extrusion.

**D6. Thickness (front-to-back extent).** S3. Decides how deep the object is when only its front is shown. AI: class prior (a book is thin, a barrel is round). Non-AI: a side-view silhouette from the user, a per-template depth ratio, or a single "thickness" slider.

**D7. Hidden back side shape.** S2/S3. Decides everything not visible: the back of a head, the far legs, the inside of a cup. AI: the biggest learned guess; multi-view diffusion (InstantMesh, Hunyuan paint) draws it as images, shape models (TRELLIS, Hunyuan DiT, TripoSG) sample it directly, regression models (TripoSR, SF3D) average it into a smooth blob. Non-AI: mirror the front (D8), use the template's back, use a user-supplied back photo, or revolve the profile for round things (lathe).

**D8. Symmetry.** S3 (Meshy's now-hidden `symmetry_mode`). Decides whether the object is left-right (or radially) symmetric, and where the symmetry plane is. AI: learned prior plus a detected axis. Non-AI: user toggle plus a plane placed through the silhouette's center line; templates default to symmetric for creatures, radial for pots and wheels.

**D9. Part decomposition.** S3/S6 (Meshy T2 "natively separated parts"; UniRig's skeleton). Decides which regions are separate parts (head, arms, blade versus handle), where one part ends and the next starts. AI: learned from part-labeled or multi-object training meshes. Non-AI: the template's part list, plus the user drawing boundary lines or clicking part centers on the image; color regions in the image as hints.

**D10. Thin parts: keep, thicken or drop.** S3/S4. Decides whether straps, fingers, antennae, sword tips, chair legs survive. AI: limited by grid resolution and training data; often merges or drops them. Non-AI: a minimum thickness rule (thicken anything thinner than N voxels to N), and parts added from a kit (tubes, planks) rather than from the field.

**D11. Separation of touching parts (fused fingers, joined legs, arms against body).** S3/S4 and S9. Decides whether two touching regions are one solid or two. AI: guess from the prior; frequently wrong. Non-AI: require a pose with gaps (T/A pose, Meshy's `pose_mode`), build parts separately (D9) and join them only at known joints.

**D12. Open versus closed surfaces.** S3/S4 (TRELLIS.2 supports open surfaces). Decides whether a leaf, cape or flag is a single sheet or a closed solid. AI: learned. Non-AI: per-part flag in the template ("sheet" versus "solid").

**D13. Surface resolution and detail level.** S4 (`geometry_resolution`, voxel size 512³ to 1536³). Decides how fine the grid is, hence how small a detail can be. AI: fixed by model size; user picks a level. Non-AI: a rule tied to the polygon budget (D17) and object size.

**D14. Color of hidden areas.** S2/S5. Decides what the back and sides look like. AI: multi-view image diffusion conditioned on the front. Non-AI: mirror the front texture across the symmetry plane, extend colors from the nearest visible region, use a per-part flat color sampled from the image, or a user back photo.

**D15. Lighting removal (delighting).** S5 (SF3D's "illumination disentanglement"). Decides which part of a pixel's color is the material and which is shadow or highlight from the photo. AI: learned from renders with known lighting. Non-AI: require flat, even lighting in the photo; simple rules (divide by a blurred brightness map, clamp highlights); or per-part single colors, which avoids the problem.

**D16. Material properties from color (PBR).** S5. Decides metalness, roughness and normal detail for each spot (is this gray metal or gray stone? shiny or matte?). AI: learned link between appearance and material. Non-AI: per-part material preset chosen by the user ("metal", "wood", "cloth", "skin") from a library; roughness and normal maps from procedural noise (see models-without-ai.md section 2.6).

**D17. Polygon budget.** S6 (`target_polycount`, SF3D target vertex count, TripoSG face limit). Decides how many triangles the final model gets. AI: user number, or an adaptive guess (Meshy `decimation_mode`). Non-AI: a rule per asset type and use (for example: hero character X, crowd character Y, prop Z, set by the engine's performance budget).

**D18. Edge flow and quad layout (retopology).** S6. Decides where edges run (around eyes, along limbs, loops at joints so they bend cleanly). AI: Meshy smart topology learns this; others use classic remeshers. Non-AI: generate the mesh from the template's parts so edge loops are built in (tubes have rings), or run a classic field-aligned quad remesher (Instant Meshes) with the joint positions as guides.

**D19. UV seams and layout.** S7. Decides where the surface is cut to lay flat and how islands are packed. AI: usually not learned; classic xatlas or SF3D's fast unwrap. Non-AI: per-part UV from the primitive (cylinder strip, box cross), or xatlas-style automatic unwrap. Already a solved, non-AI problem.

**D20. Rest pose.** Before S8 (Meshy `pose_mode`, Mixamo/AccuRIG expect T or A pose). Decides the neutral pose the mesh is built in. AI: generated on request, or estimated (Meshy "pose estimation"). Non-AI: fixed by the template (always A-pose).

**D21. Skeleton topology (which bones exist and how they connect).** S8. Decides number of spine bones, fingers, tail segments, extra limbs. AI: UniRig predicts the tree as tokens; RigNet clusters; Tripo/Meshy/Mixamo use a fixed template per class. Non-AI: a skeleton template per category (D2), with counts (fingers, tail length) as user options.

**D22. Joint positions.** S8. Decides where each joint sits inside the mesh (elbow, knee, hip, wrist). AI: learned from rigged sets (RigNet, UniRig) or from detected landmarks (Meshy). Non-AI: user clicks on the image or model (Mixamo's marker step), or rules: joint at the narrowest cross-section between two parts, centerd inside the volume (medial axis, i.e. the center line of the shape); template proportions as defaults.

**D23. Joint orientation and naming.** S8. Decides each bone's roll and axis and its name, which controls whether animations can be shared. AI: implied by the template (Mixamo names) or left non-standard (UniRig). Non-AI: one fixed naming and axis convention for every template, so the animation library always fits.

**D24. Skin weights.** S9. Decides how much each bone moves each vertex, and where the blend between bones happens (elbow, shoulder, hips). AI: learned (UniRig cross-attention, RigNet). Non-AI: classic methods: rigid per-part binding (each part follows its own bone), heat diffusion or geodesic distance through the volume (as RigNet's input), with blend widths set per joint in the template. Part-based building (D9) makes this nearly trivial.

**How to read the list.** D1, D3, D4, D13, D17, D19, D23 are already easy without AI (user setting or classic algorithm). D2, D8, D9, D20, D21 become easy once the user picks a template. The hard, truly "learned" ones are D5, D6, D7, D10, D11, D14, D15, D16, D22, D24; for each, the non-AI answer is "ask for one more piece of information" (side view, back photo, part clicks, material picks) or "constrain the input" (plain background, flat lighting, A-pose, standard view).
