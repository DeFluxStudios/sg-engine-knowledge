# Tool cards

Checked 16 Dec 2026 (the date each card gives for its license and last-activity check). Adapted on 19 Dec 2026 from private research notes; links from the notes were not reopened during the adaptation, except where noted below.

Paid plans and store listings named in a few cards' caveats (for example Arize Phoenix, Laigter, Inochi2D Creator and DragonBonesJS) were taken from the source notes (Phoenix and Laigter from saved copies of their pages). Links to the pages behind those caveats (Opik, LoongBones, Steam, itch.io, Arize, GSAP) were added during adaptation and opened on 19 Dec 2026 to confirm the pages exist, but what the caveats say about plans and listings was not rechecked; treat it as unverified. The cards give no prices.

69 projects, open source or source-available where flagged non-osi, worth using or borrowing ideas from, one card each, grouped by area. Area numbers follow a longer list of areas, some of which have no cards here, so some numbers are skipped. Each card gives the project's link, where it is hosted, its license (and any license catch), when it was last active, a tier and a short note on what it does and what is worth borrowing.

**Words used on the cards.**
- **Tier**: how ready a project looks. **use-now**: worth trying as it is. **study**: worth reading for ideas to borrow. **watch**: worth tracking for later.
- **Last active**: the date of the project's latest activity on its repository at the time of the check.
- **VRAM**: memory on the graphics card; AI models need enough of it to load.
- **Copyleft**: a license that makes you share your changes under the same license if you ship them. GPL does this for shipped programs; AGPL also covers software offered over a network; LGPL (weak copyleft) mostly covers changes to the library itself.
- **OSI**: the Open Source Initiative, which keeps the list of approved open-source licenses.
- **Fine-tuning**: training an existing model a little further on your own examples so it gets better at one job.
- **LoRA**: a small add-on file that adjusts an AI model without retraining all of it. **GGUF**: a file format for running language models locally with llama.cpp.
- **1.5B**: 1.5 billion parameters, the learned numbers inside a model. More parameters usually means a bigger model that needs more memory.
- **Ollama** and **LM Studio**: desktop apps for downloading and running language models locally.
- **ComfyUI**: a node-graph app for running image and 3D AI models. Its add-ons are custom node packages, each adding new node types to the graph.
- **GLB / glTF**: the common file format for 3D models on the web and in many engines. **OBJ** and **FBX** are older 3D formats.
- **MCP (Model Context Protocol)**: a standard way for AI assistants to call outside tools.
- **YAML**: a plain-text settings format that uses indentation to nest values. **TSV**: tab-separated values, a plain-text table.
- **OpenAI-compatible server**: a local server that accepts the same web requests as OpenAI's API, so tools written for that API can talk to a local model.
- **Prefix caching**: reusing the work a model has already done on the shared start of many prompts (such as a long instruction block) instead of redoing it for each request.
- **Kanban**: a board of cards in columns such as to do, doing and done.
- **Theorem prover**: a program that checks whether logical statements hold; Z3 can also search for values that make a set of rules true.
- **CP-SAT**: the constraint solver in Google's OR-Tools; you state rules and goals, and it searches for values that satisfy them.
- **MAP-Elites**: a search method that keeps the best result found for each combination of chosen traits, so it returns many different good results instead of one.
- **Tracing and evals**: tracing records each step of a model call (input, output, timing); evals score the outputs against tests or graders.
- **Synthetic data**: training or test examples made by a model rather than collected from people. **Deduplication**: finding and removing repeated or nearly repeated items.
- **Reinforcement learning**: training by trial and error, where a program is rewarded for good results and learns to earn more reward.
- **Game theory**: the math of choices when several players affect each other's results. **Nash solvers**: programs that find a Nash equilibrium, a set of strategies where no player gains by changing only their own.
- **AlphaZero**: a method from DeepMind that learns a game by playing against itself, combining a neural network with a search through possible moves.
- **Parallax**: layers that move at different speeds as the view moves, which gives a sense of depth. A parallax map (as in Laigter) is a height image used to shift parts of a texture with the viewing angle, so a flat sprite seems to have depth.
- **NOASSERTION**: GitHub's label when it cannot match a repository's license to a standard one.
- **Texture atlas**: one large image that holds many small sprites or textures, so a game can load and draw them together.
- **Lottie**: a JSON-based file format for vector animations, often exported from Adobe After Effects.
- **Early Access**: Steam's label for games and software sold before they are finished.
- **Normal, specular and occlusion maps**: images that tell the lighting which way each pixel faces (normal), how shiny it is (specular) and how much surrounding light reaches it (occlusion). **PBR** (physically based rendering): materials described mainly by color, normal, roughness, metalness and occlusion maps, so they look right under any light. Specular maps belong mostly to the older specular workflow.
- **UV unwrap**: flattening a 3D model's surface onto a 2D image so a texture can be painted or baked onto it. **xatlas**: an open-source library that unwraps and packs UVs automatically.
- **Baking**: copying detail, color or lighting into texture images, often from a dense model onto a simpler one.
- **Camera-projection texturing**: texturing a model by generating images from several camera views and projecting them onto its surface.
- **Remesh** and **decimate**: remeshing rebuilds a model's surface as a new, tidier set of faces; decimating removes faces to make a model lighter while keeping its shape. **Booleans** (mesh): combining two shapes by joining them, cutting one out of the other or keeping only their overlap.
- **Artist-style mesh**: a mesh with fewer, well-placed faces, like one a 3D artist builds by hand, instead of the dense, uneven surface most generators output.
- **Rasterizer**: code that turns triangles into pixels in an image.
- **ShapeVAE**: the part of a 3D generator that packs a shape into a compact code and turns that code back into a shape (VAE stands for variational autoencoder).
- **Point cloud**: a 3D shape stored as loose points with no surface. **Gaussian splat**: a 3D scene stored as many small, soft, colored blobs instead of triangles.
- **SMPL**: a widely used body model whose shape and pose are set by a short list of numbers. **T-pose**: standing with arms straight out to the sides, the usual starting pose for rigging. **Skin weights**: numbers that say how strongly each bone moves each point of a mesh.
- **SDXL / SD2.1**: versions of the Stable Diffusion image model.
- **Python wheels**: ready-built Python package files that install without compiling anything.
- **BPT**: Blocked and Patchified Tokenization, a compact way to turn a mesh into tokens for a model ([arXiv 2411.07025](https://arxiv.org/abs/2411.07025), checked 19 Dec 2026).
- **bpy**: Blender's Python module for scripting Blender. **Type stubs**: files that describe a library's functions and types without its code, so editors can offer completion and catch mistakes.

**Flags.**
- `classic`: older but finished. A finished project gets `classic` in place of `stale`.
- `stale`: no activity in the last 18 months.
- `gpl`: GPL copyleft.
- `agpl`: AGPL copyleft, also over a network.
- `non-osi`: custom or source-available license, not an OSI-approved one.
- `nc-weights`: non-commercial or research-only model weights.
- `region-excluded`: the license excludes some regions.
- `watermark`: outputs are watermarked.
- `telemetry-on`: telemetry (usage reporting back to the makers) is on by default.
- `paid-upsell`: pushes a paid plan or trial.
- `auth-off-by-default`: the server has no login until you set one up.

## 1. Local model tinkering

| Name | Area | License | What it is |
|---|---|---|---|
| [axolotl](01-local-model-tinkering/axolotl.md) | 1. Local model tinkering | Apache-2.0 | Fine-tuning driven by one YAML config. |
| [kohya_ss](01-local-model-tinkering/kohya-ss.md) | 1. Local model tinkering | Apache-2.0 | A GUI for the sd-scripts image LoRA training scripts. |
| [llama-cpp-python](01-local-model-tinkering/llama-cpp-python.md) | 1. Local model tinkering | MIT | Python bindings for llama.cpp with an OpenAI-compatible server. |
| [lm-evaluation-harness](01-local-model-tinkering/lm-evaluation-harness.md) | 1. Local model tinkering | MIT | Runs standard benchmarks across models, including GGUF models through llama-server. |
| [mergekit](01-local-model-tinkering/mergekit.md) | 1. Local model tinkering | LGPL-3.0 | Merges fine-tuned models without further training. |
| [sd-scripts](01-local-model-tinkering/sd-scripts.md) | 1. Local model tinkering | Apache-2.0 | Image LoRA training scripts. |
| [SGLang](01-local-model-tinkering/sglang.md) | 1. Local model tinkering | Apache-2.0 | Serving engine with prefix caching (RadixAttention). |
| [smolagents](01-local-model-tinkering/smolagents.md) | 1. Local model tinkering | Apache-2.0 | Agent library where the model writes its actions as Python code; supports local transformers and Ollama models. |
| [Wan2.2](01-local-model-tinkering/wan2-2.md) | 1. Local model tinkering | Apache-2.0; models: Apache-2.0 | Open video generation models. |

## 2. Game studio tools

| Name | Area | License | What it is |
|---|---|---|---|
| [CastleDB](02-game-studio-tools/castledb.md) | 2. Game studio tools | ISC | Typed spreadsheet for game data, stored as one JSON file. |
| [Excalidraw](02-game-studio-tools/excalidraw.md) | 2. Game studio tools | MIT | Hand-drawn-style whiteboard. |
| [free-tex-packer](02-game-studio-tools/free-tex-packer.md) | 2. Game studio tools | MIT | Packs sprites into texture atlases, with export formats for pixi.js and Phaser among others. |
| [Grist](02-game-studio-tools/grist-core.md) | 2. Game studio tools | Apache-2.0 | Self-hostable spreadsheet database with Python formulas. |
| [Planka](02-game-studio-tools/planka.md) | 2. Game studio tools | PLANKA Community License v1.1 | Self-hosted Kanban boards. |
| [TagStudio](02-game-studio-tools/tagstudio.md) | 2. Game studio tools | GPL-3.0 | Tags and searches files in existing folders without moving them. |
| [Vikunja](02-game-studio-tools/vikunja.md) | 2. Game studio tools | AGPL-3.0 | Self-hosted task lists and boards. |

## 3. Procedural generation

| Name | Area | License | What it is |
|---|---|---|---|
| [clingo](03-procedural-generation/clingo.md) | 3. Procedural generation | MIT | Answer set programming solver: describe rules and constraints, and it finds or checks solutions. |
| [OR-Tools](03-procedural-generation/or-tools.md) | 3. Procedural generation | Apache-2.0 | Optimization suite that includes the CP-SAT constraint solver. |
| [pyribs](03-procedural-generation/pyribs.md) | 3. Procedural generation | MIT | Quality-diversity optimization library, including MAP-Elites, for search that keeps a spread of different good results. |
| [Sverchok](03-procedural-generation/sverchok.md) | 3. Procedural generation | GPL-3.0 | Parametric, geometry-node style add-on for Blender, with versions for Blender 5.1, 4.5, 3.6 and 2.8. |
| [Z3](03-procedural-generation/z3.md) | 3. Procedural generation | MIT | Theorem prover with Python bindings. |

## 4. Data systems for better AI

| Name | Area | License | What it is |
|---|---|---|---|
| [Argilla](04-data-systems-for-better-ai/argilla.md) | 4. Data systems for better AI | Apache-2.0 | Review and correct datasets and model outputs in a browser. |
| [Phoenix](04-data-systems-for-better-ai/arize-phoenix.md) | 4. Data systems for better AI | Elastic License 2.0 | Tracing and evals. |
| [datatrove](04-data-systems-for-better-ai/datatrove.md) | 4. Data systems for better AI | Apache-2.0 | Filtering and deduplication pipelines for large text sets. |
| [distilabel](04-data-systems-for-better-ai/distilabel.md) | 4. Data systems for better AI | Apache-2.0 | Pipelines that generate and grade synthetic data with models. |
| [Docling](04-data-systems-for-better-ai/docling.md) | 4. Data systems for better AI | MIT | Converts PDFs, Word and slide files into Markdown or JSON. |
| [DSPy](04-data-systems-for-better-ai/dspy.md) | 4. Data systems for better AI | MIT | Write model calls as modules with a metric, and its optimizers pick the prompts and examples that score best. |
| [Label Studio](04-data-systems-for-better-ai/label-studio.md) | 4. Data systems for better AI | Apache-2.0 | Labeling for text, images and audio. |
| [Langfuse](04-data-systems-for-better-ai/langfuse.md) | 4. Data systems for better AI | MIT, except the ee/ folders | Self-hostable traces, prompt versions and scores for model calls. |
| [Opik](04-data-systems-for-better-ai/opik.md) | 4. Data systems for better AI | Apache-2.0 | Tracing and evaluation under one Apache license. |

## 5. Styling and game feel

| Name | Area | License | What it is |
|---|---|---|---|
| [Depth Anything V2](05-styling-and-game-feel/depth-anything-v2.md) | 5. Styling and game feel | Apache-2.0; models: Small Apache-2.0; Base, Large and Giant CC-BY-NC-4.0 | Estimates a depth map from a single image, which can be used, for example, to split a painted background into parallax layers. |
| [dotLottie web](05-styling-and-game-feel/dotlottie-web.md) | 5. Styling and game feel | MIT | Player for Lottie vector animations. |
| [DragonBonesJS](05-styling-and-game-feel/dragonbonesjs.md) | 5. Styling and game feel | MIT | Skeletal animation runtime for JavaScript and TypeScript. |
| [GSAP](05-styling-and-game-feel/gsap.md) | 5. Styling and game feel | Standard “No Charge” GSAP License (effective 2025-04-30) | Timeline and easing library, free to use. |
| [Inochi2D Creator](05-styling-and-game-feel/inochi2d-creator.md) | 5. Styling and game feel | BSD-2-Clause | Rigging tool for 2D puppets built from layered art. |
| [Inochi2D Session](05-styling-and-game-feel/inochi2d-session.md) | 5. Styling and game feel | BSD-2-Clause | Plays Inochi2D puppets live. |
| [juicy-breakout](05-styling-and-game-feel/juicy-breakout.md) | 5. Styling and game feel | Zlib | A Breakout clone in ActionScript 3 (Flash) whose settings switch each feel effect on and off. |
| [Laigter](05-styling-and-game-feel/laigter.md) | 5. Styling and game feel | GPL-3.0 | Makes normal, parallax, specular and occlusion maps from a sprite, for dynamic 2D lighting. |
| [lottie-web](05-styling-and-game-feel/lottie-web.md) | 5. Styling and game feel | MIT | Player for Lottie vector animations. |
| [Motion](05-styling-and-game-feel/motion.md) | 5. Styling and game feel | MIT | Animation library for JavaScript, React and Vue with springs and gestures. |
| [OpenToonz](05-styling-and-game-feel/opentoonz.md) | 5. Styling and game feel | BSD-3-Clause | Full 2D animation suite. |
| [Rhubarb Lip Sync](05-styling-and-game-feel/rhubarb-lip-sync.md) | 5. Styling and game feel | MIT | Turns a recorded voice line into timed mouth shapes, output as TSV, XML, JSON or DAT. |
| [Rive web runtime](05-styling-and-game-feel/rive-wasm.md) | 5. Styling and game feel | MIT (runtime) | Plays Rive state-machine animations on the web. |
| [Spine runtimes](05-styling-and-game-feel/spine-runtimes.md) | 5. Styling and game feel | Spine Runtimes License Agreement | 2D skeletal runtimes, free to integrate. |
| [Synfig](05-styling-and-game-feel/synfig.md) | 5. Styling and game feel | GPL-3.0 | Vector animation with bones, for cutout characters. |
| [Theatre.js](05-styling-and-game-feel/theatre-js.md) | 5. Styling and game feel | Apache-2.0 core; AGPL-3.0 studio editor | Motion design editor with keyframes for web scenes. |

## 7. Game testing

| Name | Area | License | What it is |
|---|---|---|---|
| [Forge](07-game-testing/forge.md) | 7. Game testing | GPL-3.0 | Rules engine with an AI opponent and cards defined in script files. |
| [OpenSpiel](07-game-testing/openspiel.md) | 7. Game testing | Apache-2.0 | Library of games and algorithms for reinforcement learning, search and game theory, including Nash solvers and AlphaZero (docs/algorithms.md). |
| [RLCard](07-game-testing/rlcard.md) | 7. Game testing | MIT | Card-game environments and bots for reinforcement learning. |
| [XMage](07-game-testing/xmage.md) | 7. Game testing | MIT | Rules engine and client for a collectible card game, with computer opponents. |

## 9. 3D mesh cleanup

| Name | Area | License | What it is |
|---|---|---|---|
| [ComfyUI-GeometryPack](09-3d-mesh-cleanup/comfyui-geometrypack.md) | 9. 3D mesh cleanup | GPL-3.0-or-later | Remesh, decimate, fill holes, smooth, normals, UV unwrap, skeleton extraction and booleans as ComfyUI nodes, each with a backend dropdown (PyMeshLab, Instant Meshes, QuadriFlow, QuadWild, xatlas and more); this lets cleanup run in the same ComfyUI graph as generation. |
| [DeepMesh](09-3d-mesh-cleanup/deepmesh.md) | 9. 3D mesh cleanup | Apache-2.0 | Reinforcement-tuned artist-style mesh generation from a point cloud with normals; comparable with other mesh cleanup tools such as LATO.2. |
| [LATO.2](09-3d-mesh-cleanup/lato-2.md) | 9. 3D mesh cleanup | MIT (LATO.2); GPL-3.0 (ComfyUI-LATO2) | Makes a low-poly game mesh from a mesh or an image at a chosen vertex count (--vert_num); this brings generated models down to a target vertex count before UV unwrapping and baking. |
| [MeshAnythingV2](09-3d-mesh-cleanup/meshanythingv2.md) | 9. 3D mesh cleanup | S-Lab License 1.0 (GitHub shows NOASSERTION) | Turns a dense mesh or point cloud into an artist-style mesh. |
| [PartUV](09-3d-mesh-cleanup/partuv.md) | 9. 3D mesh cleanup | Apache-2.0, plus an NVIDIA non-commercial license for one folder (GitHub shows NOASSERTION) | Part-based UV unwrapping and packing (through Blender or UVPackMaster), an alternative to xatlas for generated meshes. |

## 11. Image-to-3D pipeline

| Name | Area | License | What it is |
|---|---|---|---|
| [ComfyUI-Hunyuan3DWrapper](11-image-to-3d-pipeline/comfyui-hunyuan3dwrapper.md) | 11. Image-to-3D pipeline | Tencent Hunyuan 3D 2.0 Community License (GitHub shows NOASSERTION) | Runs Hunyuan3D-2 inside ComfyUI, with Windows wheels for its custom rasterizer and BPT bundled. |
| [GVHMR](11-image-to-3d-pipeline/gvhmr.md) | 11. Image-to-3D pipeline | GVHMR Project Registration License (GitHub shows NOASSERTION) | Recovers world-grounded human motion from a video as SMPL motion. |
| [Hunyuan3D-Part](11-image-to-3d-pipeline/hunyuan3d-part.md) | 11. Image-to-3D pipeline | Tencent Hunyuan 3D-Part Community License (GitHub shows NOASSERTION) | Splits an existing fused mesh into parts (P3-SAM) and completes the hidden geometry of each part (X-Part). |
| [Make-It-Animatable](11-image-to-3d-pipeline/make-it-animatable.md) | 11. Image-to-3D pipeline | MIT | Rigs a humanoid mesh and puts it in a T-pose, with FBX or GLB output. |
| [MV-Adapter](11-image-to-3d-pipeline/mv-adapter.md) | 11. Image-to-3D pipeline | Apache-2.0 | Turns text, an image or a mesh into six consistent views for texturing (SDXL or SD2.1), with GLB in and out and a ComfyUI node. |
| [PartCrafter](11-image-to-3d-pipeline/partcrafter.md) | 11. Image-to-3D pipeline | MIT | Generates a chosen number of separate parts from one image (--num_parts), so parts come out apart for animation and swaps; built on TripoSG. |
| [Puppeteer](11-image-to-3d-pipeline/puppeteer.md) | 11. Image-to-3D pipeline | Apache-2.0 | Auto-rigs a mesh and animates it from a guide video, including animals and props that are not humanoid. |
| [SAM 3D Objects](11-image-to-3d-pipeline/sam-3d-objects.md) | 11. Image-to-3D pipeline | SAM License (GitHub shows NOASSERTION) | Reconstructs an object from a real photo and a mask, with pose and layout, as a Gaussian splat or mesh. |
| [SkinTokens (TokenRig)](11-image-to-3d-pipeline/skintokens.md) | 11. Image-to-3D pipeline | MIT | Predicts a skeleton and skin weights together as one token sequence, from the UniRig team; StableGen uses it for auto-rigging. |
| [StableGen](11-image-to-3d-pipeline/stablegen.md) | 11. Image-to-3D pipeline | GPL-3.0; models: Optional Qwen Image 2.1 (Qwen Research License) and Bria FIBO 2.0 (CC BY-NC 4.0) are non-commercial, per README; DINOv3 has its own license | One Blender panel that drives ComfyUI from prompt or image to a textured, rigged GLB: camera-projection texturing, TRELLIS.2 or LATO.2 meshes, SkinTokens rigging, PBR maps, baking and glTF export. |
| [TripoSG](11-image-to-3d-pipeline/triposg.md) | 11. Image-to-3D pipeline | MIT | A 1.5B image-to-GLB shape model with a face-count option (--faces), plus a scribble variant that takes a rough sketch and a text prompt. |

## 12. AI coding assistant workflow

| Name | Area | License | What it is |
|---|---|---|---|
| [blender-open-mcp](12-ai-coding-assistant-workflow/blender-open-mcp.md) | 12. AI coding assistant workflow | MIT | A Blender MCP (Model Context Protocol) server whose model backend can be local (Ollama, LM Studio or llama.cpp), with Poly Haven tools; this lets Blender automation run on a local model. |
| [fake-bpy-module](12-ai-coding-assistant-workflow/fake-bpy-module.md) | 12. AI coding assistant workflow | MIT | Type stubs for Blender's bpy API, per Blender version, for editor completion and to help AI coding assistants write correct Blender Python. |
| [MCP for Blender](12-ai-coding-assistant-workflow/mcp-for-blender.md) | 12. AI coding assistant workflow | GPL-3.0-or-later (MIT up to 2.3.4) | Lets an AI assistant drive a live Blender over a socket through MCP (Model Context Protocol), with a look tool so it can see its own work, scene info, Poly Haven and Sketchfab asset import, and a safe-mode sandbox (BLENDER_MCP_SAFE_MODE=1). |
