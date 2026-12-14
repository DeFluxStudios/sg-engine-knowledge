# Image-to-3D and auto-rigging tools: what you must install, and what the licenses allow

Status: research note, 11 Oct 2026. This page is about the **environments** (the software you have to install and run) and the **dependency chains** (the other packages each tool pulls in) behind the AI image-to-3D and auto-rigging tools. What the models actually do is covered in [ai-tools-evaluated.md](ai-tools-evaluated.md) and in [../procedural/models-without-ai.md](../procedural/models-without-ai.md) (section 1, lines 5-14), and is not repeated here.

All install files below were read from the raw files on GitHub (`raw.githubusercontent.com`), Hugging Face (`huggingface.co/<org>/<model>/raw/main/README.md`) and PyPI (`pypi.org/pypi/<package>/json`) on 11 Oct 2026. No downloaded code was run or installed. Where a fact could only be read from a search-engine copy, the line says **(search copy only)**. All links were opened on 11 Oct 2026; every one answered except the four tripo3d.ai pages, which refuse scripted requests (HTTP 403) and were checked only from search copies.

Terms used on this page, explained once:

- **Python environment**: a separate folder of Python packages for one tool, made with *conda* or *venv*, so tools needing different versions don't clash.
- **PyTorch**: the machine-learning library all these tools are built on.
- **CUDA**: NVIDIA's toolkit for running code on NVIDIA graphics cards (GPUs). A tool built for "CUDA 12.4" needs an NVIDIA GPU and matching drivers. **ROCm/HIP** is AMD's equivalent.
- **VRAM**: the memory on the graphics card. If a model needs 24 GB of VRAM, a 16 GB card cannot run it.
- **Compiled extension**: a piece of C++/CUDA code that has to be built (compiled) on your machine during install. These often fail to build, and each has its own license.
- **Rasteriser**: code that turns 3D triangles into pixels; here used to paint and bake textures.
- **Weights**: the trained numbers that make a model work, downloaded separately from the code, often under a different license.
- **Copyleft (GPL / AGPL)**: licenses that let you use the code freely, but if you *distribute* a program containing it you must release your program's source under the same license. AGPL also counts *letting people use it over a network* as distribution.
- **Non-commercial (NC)**: licenses that forbid use for making money, directly or indirectly.
- **Docker image**: a ready-made, sealed box containing an operating system plus a tool and its dependencies.

---

## 1. Self-hosted tools, one by one

### 1.1 Tencent Hunyuan3D 2.0 and 2.1

| Item | Hunyuan3D 2.0 | Hunyuan3D 2.1 |
|---|---|---|
| Python / PyTorch / CUDA | Not pinned; `setup.py` lists loose versions ([setup.py](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/setup.py)) | Python 3.10, PyTorch 2.5.1 + CUDA 12.4 ([README](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/README.md), line 95) |
| VRAM (per README) | 6 GB for shape, 16 GB for shape + texture ([README](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/README.md), line 126) | 10 GB for shape, 21 GB for texture, 29 GB for both (2.1 README, line 81) |
| OS | README says macOS, Windows, Linux (line 165) | Same claim (line 92); the texture step needs CUDA, so in practice Linux or Windows with an NVIDIA GPU |
| Compiled extensions | `custom_rasterizer` and a mesh painter, both inside the repo | Same: `hy3dpaint/custom_rasterizer` (`pip install -e .`) and `DifferentiableRenderer/compile_mesh_painter.sh` (2.1 README, lines 100-104) |
| Notable packages | pymeshlab, xatlas, rembg, onnxruntime, diffusers, transformers, gradio ([requirements.txt](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/requirements.txt)) | Adds pinned `pymeshlab==2022.2.post3`, `bpy==4.0` (Blender as a Python module), `open3d==0.18.0`, `cupy-cuda12x`, `realesrgan`, `basicsr`, `deepspeed`, and two extra package mirrors in China (Tencent and Aliyun) ([requirements.txt](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/requirements.txt)) |
| Extra download | — | A Real-ESRGAN upscaler file `RealESRGAN_x4plus.pth` fetched with `wget` (2.1 README, line 107). `.pth` files are Python *pickle* files; see section 5 |
| Docker | Community Windows bundles only (README lines 330-331) | Official [Dockerfile](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/docker/Dockerfile): `nvidia/cuda:12.4.1-devel-ubuntu22.04`, conda Python 3.10, and `apt-get install ... libcgal-dev` (line 16). CGAL is a geometry library whose main packages are GPL ([CGAL license](https://www.cgal.org/license.html)) |
| Code + weights license | [Tencent Hunyuan 3D 2.0 Community License](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2/main/LICENSE) | [Tencent Hunyuan 3D 2.1 Community License](https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/LICENSE); the [model card](https://huggingface.co/tencent/Hunyuan3D-2.1/raw/main/README.md) says `license: other`, `tencent-hunyuan-community` |

The Tencent license is the deciding factor, not the code. In plain words (2.1 LICENSE):

- **Territory**: "THIS LICENSE AGREEMENT DOES NOT APPLY IN THE EUROPEAN UNION, UNITED KINGDOM AND SOUTH KOREA" (line 3; "Territory" defined on line 18). Line 40 adds that you must not use "the Tencent Hunyuan 3D 2.1 Works, Output or results ... outside the Territory". So *outputs* (the generated models) may not be used in the EU, UK or South Korea either. A browser game is played wherever its players are, so a game shipped into those markets cannot contain these outputs under this license.
- **Size cap**: if your products had more than 1 million monthly active users at the release date, you must ask Tencent for a separate license (line 32; same clause in 2.0 LICENSE line 32).
- An Acceptable Use Policy also applies (line 22).

**Newer Hunyuan3D versions.** Versions 2.5, 3.0 and 3.1 are offered through Tencent's cloud API rather than as open weights; the Tencent Cloud API docs list "3.0 or 3.1" as model versions for the Pro job ([Tencent Cloud API doc](https://www.tencentcloud.com/document/product/1284/75281), search copy only). See section 2.3.

### 1.2 Microsoft TRELLIS and TRELLIS.2

| Item | TRELLIS | TRELLIS.2 |
|---|---|---|
| Python / PyTorch / CUDA | Python 3.10, PyTorch 2.4.0, CUDA 11.8 by default; AMD ROCm 6.1 path also in the script ([setup.sh](https://raw.githubusercontent.com/microsoft/TRELLIS/main/setup.sh)) | Python 3.10, PyTorch 2.6.0, CUDA 12.4 (or ROCm 6.2.4) ([setup.sh](https://raw.githubusercontent.com/microsoft/TRELLIS.2/main/setup.sh)) |
| VRAM | "at least 16GB", tested on A100 and A6000 ([README](https://raw.githubusercontent.com/microsoft/TRELLIS/main/README.md), line 41) | "at least 24GB", tested on A100 and H100 ([README](https://raw.githubusercontent.com/microsoft/TRELLIS.2/main/README.md), line 60) |
| OS | "tested only on Linux"; Windows "not fully tested" (line 40) | "tested only on Linux" (line 59) |
| Compiled / special packages | xformers, flash-attn, spconv, kaolin, **nvdiffrast**, **diffoctreerast**, **mip-splatting's diff-gaussian-rasterization**, vox2seq, utils3d | flash-attn 2.7.3, **nvdiffrast v0.4.0**, **nvdiffrec** (renderutils branch), CuMesh, FlexGEMM, o-voxel |
| Other packages | rembg, onnxruntime, trimesh, open3d, xatlas, pyvista, **pymeshfix**, **igraph**, transformers (`--basic`) | trimesh, transformers, gradio 6.0.1, kornia, timm, pillow-simd |
| Code + weights license | MIT ([LICENSE](https://raw.githubusercontent.com/microsoft/TRELLIS/main/LICENSE)); weights MIT ([model card](https://huggingface.co/microsoft/TRELLIS-image-large/raw/main/README.md)) | MIT ([LICENSE](https://raw.githubusercontent.com/microsoft/TRELLIS.2/main/LICENSE)); weights MIT ([model card](https://huggingface.co/microsoft/TRELLIS.2-4B/raw/main/README.md)) |
| Docker | None official | None official |

TRELLIS itself is MIT, but its README warns that some sub-parts have their own licenses (TRELLIS README lines 329-333; TRELLIS.2 README lines 316-320). Reading those licenses:

- **diffoctreerast** is a derivative of Inria's Gaussian-splatting rasteriser and keeps its terms: use "for research purposes ... non-commercially" ([diffoctreerast LICENSE](https://raw.githubusercontent.com/JeffreyXiang/diffoctreerast/master/LICENSE), lines 27-29). The mip-splatting rasteriser installed by `--mipgaussian` comes from the same Inria code ([diff-gaussian-rasterization LICENSE](https://raw.githubusercontent.com/graphdeco-inria/diff-gaussian-rasterization/main/LICENSE.md), lines 34-35). Both are needed only to render Gaussian-splat or radiance-field previews, not to get a mesh.
- **nvdiffrast** (used for texture baking in the demo) and **nvdiffrec** (TRELLIS.2's material renderer) are NVIDIA non-commercial; see section 3. A second route now avoids both: ComfyUI's native TRELLIS.2 nodes (31 Aug 2026) remove nvdiffrast and nvdiffrec, need no compiled CUDA extensions, and add a UV unwrap node and normal and AO bakes [checked 13 Dec 2026: https://blog.comfy.org/p/trellis2-and-pixal3d-are-now-native].
- **pymeshfix** is AGPL-3 and **igraph** is GPL (PyPI classifiers, [pymeshfix](https://pypi.org/pypi/pymeshfix/json), [igraph](https://pypi.org/pypi/igraph/json)).
- Modified **FlexiCubes** is Apache-2.0 ([FlexiCubes LICENSE](https://raw.githubusercontent.com/nv-tlabs/FlexiCubes/main/LICENSE.txt)); **CuMesh** and **FlexGEMM** are MIT ([CuMesh](https://raw.githubusercontent.com/JeffreyXiang/CuMesh/main/LICENSE), [FlexGEMM](https://raw.githubusercontent.com/JeffreyXiang/FlexGEMM/main/LICENSE)); **utils3d** is MIT ([LICENSE](https://raw.githubusercontent.com/EasternJournalist/utils3d/main/LICENSE)).

### 1.3 TripoSR and TripoSG (VAST / Tripo AI)

| Item | TripoSR | TripoSG |
|---|---|---|
| Python / PyTorch / CUDA | Any PyTorch; README only says the local CUDA major version must match PyTorch's ([README](https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/README.md), line 33) | Not pinned beyond `numpy==1.22.3` ([requirements.txt](https://raw.githubusercontent.com/VAST-AI-Research/TripoSG/main/requirements.txt)) |
| VRAM | About 6 GB for one image (line 41) | "at least 8GB" ([README](https://raw.githubusercontent.com/VAST-AI-Research/TripoSG/main/README.md), line 85) |
| Compiled extensions | `torchmcubes` built from Git (MPL-2.0, [LICENSE](https://raw.githubusercontent.com/tatsy/torchmcubes/master/LICENSE)) | **diso** (CC BY-NC 4.0, [LICENSE](https://raw.githubusercontent.com/SarahWeiii/diso/main/LICENSE)) |
| Other packages | rembg, xatlas, moderngl (MIT), trimesh, gradio ([requirements.txt](https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/requirements.txt)) | diffusers, transformers, peft, **pymeshlab** (GPL-3) |
| Code + weights license | MIT code ([LICENSE](https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/LICENSE)) and MIT weights ([model card](https://huggingface.co/stabilityai/TripoSR/raw/main/README.md)) | MIT code ([LICENSE](https://raw.githubusercontent.com/VAST-AI-Research/TripoSG/main/LICENSE)) and MIT weights ([model card](https://huggingface.co/VAST-AI/TripoSG/raw/main/README.md)) |

TripoSG's mesh extractor **diso** says "licensed under CC BY-NC 4.0", which is non-commercial. Running TripoSG as shipped therefore puts a non-commercial piece in every generation, even though the model is MIT. It could be swapped for an MIT/BSD marching-cubes routine, at the cost of re-checking quality.

### 1.4 Stability AI: Stable Fast 3D (SF3D) and SPAR3D

| Item | SF3D | SPAR3D |
|---|---|---|
| Python / PyTorch | PyTorch 2.4 recommended for Apple MPS ([README](https://raw.githubusercontent.com/Stability-AI/stable-fast-3d/main/README.md), line 56) | PyTorch 2.5.1 noted for MPS ([README](https://raw.githubusercontent.com/Stability-AI/stable-point-aware-3d/main/README.md), line 65) |
| VRAM | About 6 GB (line 80) | 10.5 GB, about 7 GB in low-VRAM mode (line 48) |
| OS | Linux; macOS (MPS, Apple's GPU path); Windows "experimental", needs Visual Studio 2022 (lines 32, 62-67) | Same (lines 28, 50-55) |
| Compiled extensions | In-repo `texture_baker` and `uv_unwrapper` (built from source); `pynanoinstantmeshes` (BSD) | Same two in-repo extensions |
| Other packages | `rembg[gpu]==2.0.57`, open_clip_torch, gpytoolbox ([requirements.txt](https://raw.githubusercontent.com/Stability-AI/stable-fast-3d/main/requirements.txt)) | OpenAI CLIP (MIT) and AlphaCLIP (Apache-2.0) from Git, `transparent-background` (MIT) ([requirements.txt](https://raw.githubusercontent.com/Stability-AI/stable-point-aware-3d/main/requirements.txt)) |
| License (code + weights) | [Stability AI Community License](https://raw.githubusercontent.com/Stability-AI/stable-fast-3d/main/LICENSE.md) | [Same license](https://raw.githubusercontent.com/Stability-AI/stable-point-aware-3d/main/LICENSE.md) |

The Stability AI Community License allows free commercial use only for organizations "generating annual revenue of less than US $1,000,000" (LICENSE.md line 10); above that you need a paid Enterprise license from Stability. The Hugging Face model cards for both models are gated (a sign-in and acceptance are needed), so they could not be read raw.

### 1.5 InstantMesh (Tencent ARC)

- Python ≥ 3.10, PyTorch ≥ 2.1.0, CUDA ≥ 12.1; README installs `torch==2.1.0` and `xformers==0.0.22.post7` ([README](https://raw.githubusercontent.com/TencentARC/InstantMesh/main/README.md), lines 31, 45-46).
- Requirements install **nvdiffrast straight from Git** (`git+https://github.com/NVlabs/nvdiffrast/`), plus `bitsandbytes`, PyMCubes (BSD), xatlas, rembg, `diffusers==0.20.2`, `transformers==4.34.1`, `gradio==3.41.2` ([requirements.txt](https://raw.githubusercontent.com/TencentARC/InstantMesh/main/requirements.txt)). These are 2023-era pins; gradio 3.x is long out of support.
- Docker: an official [Dockerfile](https://raw.githubusercontent.com/TencentARC/InstantMesh/main/docker/Dockerfile).
- License: Apache-2.0 code ([LICENSE](https://raw.githubusercontent.com/TencentARC/InstantMesh/main/LICENSE)) and weights ([model card](https://huggingface.co/TencentARC/InstantMesh/raw/main/README.md)). But because nvdiffrast is a hard requirement, the whole tool as shipped is non-commercial in practice.

### 1.6 ComfyUI, ComfyUI-3D-Pack and ComfyUI-Hunyuan3DWrapper

*ComfyUI* is a node-graph app: you wire boxes ("nodes") together in a browser page that talks to a Python server on your machine. *Custom nodes* are third-party add-ons, each a folder of Python code downloaded from GitHub.

| Item | ComfyUI | ComfyUI-3D-Pack | ComfyUI-Hunyuan3DWrapper |
|---|---|---|---|
| License | **GPL-3.0** ([LICENSE](https://raw.githubusercontent.com/Comfy-Org/ComfyUI/master/LICENSE); the repo moved from comfyanonymous to Comfy-Org in early January 2026 [checked 14 Dec 2026: https://blog.comfy.org/p/comfyui-repo-will-moved-to-comfy]) | MIT ([LICENSE](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/LICENSE)) | Tencent Hunyuan 3D 2.0 Community License, in `LICENSE.txt` (dated 21 Jan 2025). The first check on 11 Oct looked for `LICENSE` without `.txt` and got a 404 [checked 13 Dec 2026: https://raw.githubusercontent.com/kijai/ComfyUI-Hunyuan3DWrapper/main/LICENSE.txt]. The territory limits of the Hunyuan license therefore apply to the node code too |
| Python / CUDA | Not pinned; current requirements include `torch`, `transformers>=4.50.3`, frontend packages ([requirements.txt](https://raw.githubusercontent.com/comfyanonymous/ComfyUI/master/requirements.txt)) | Tested on Windows 10/11, Python 3.12, CUDA 12.4, torch 2.5.1 ([README](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/README.md), lines 21-24) | Windows 11, Python 3.12, torch 2.6.0 + CUDA 12.6 ([readme](https://raw.githubusercontent.com/kijai/ComfyUI-Hunyuan3DWrapper/main/readme.md), lines 30-39) |
| Compiled parts | — | spconv-cu126, cumm, nerfacc, slangtorch, plus prebuilt wheels and runtime C++ builds (needs Visual Studio Build Tools or gcc, README line 30); uses **nvdiffrast** for texture baking (line 279) | Prebuilt `custom_rasterizer` wheel or build from source (readme lines 39, 57-58) |
| Notable packages | — | **pymeshlab** (GPL-3), **pymeshfix** (AGPL-3), **igraph** (GPL), open3d, libigl (MPL-2.0), rembg, realesrgan, kiuikit (Apache-2.0) ([requirements.txt](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/requirements.txt)) | **pymeshlab**, xatlas, diffusers ([requirements.txt](https://raw.githubusercontent.com/kijai/ComfyUI-Hunyuan3DWrapper/main/requirements.txt)) |
| VRAM | Depends on the model loaded | Some models need at least 16 GB (README line 174) | As Hunyuan3D 2.x |
| Docker | Community images | [DOCKER_INSTRUCTIONS.md](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/DOCKER_INSTRUCTIONS.md) (Ubuntu 22.04) | — |

The 3D-Pack's `install.py` runs `pip install` through `subprocess` and force-reinstalls downloaded wheels ([install.py](https://raw.githubusercontent.com/MrForExample/ComfyUI-3D-Pack/main/install.py), lines 38, 49). Installing it means running whatever those wheels contain (see section 5).

### 1.7 UniRig (auto-rigging, VAST)

- Python 3.11, PyTorch ≥ 2.3.1 ([README](https://raw.githubusercontent.com/VAST-AI-Research/UniRig/main/README.md), lines 73-74); also spconv, `torch_scatter` and `torch_cluster` from PyG wheels, and `numpy==1.26.4` (lines 90-95). The README warns of "a high chance" that **flash_attn** will fail to install (line 97).
- Requirements: `bpy==4.2` (Blender, **GPL-3**), `flash_attn`, open3d, pyrender, `transformers==4.51.3`, `wandb` ([requirements.txt](https://raw.githubusercontent.com/VAST-AI-Research/UniRig/main/requirements.txt)).
- VRAM: at least 8 GB to generate a rig (line 394); training the skinning model needs at least 60 GB (line 345).
- License: MIT code ([LICENSE](https://raw.githubusercontent.com/VAST-AI-Research/UniRig/main/LICENSE)) and MIT weights ([model card](https://huggingface.co/VAST-AI/UniRig/raw/main/README.md)).
- The Blender module is used to read and write FBX/GLB files. Running GPL code in-house is fine; shipping a product that contains `bpy` would bring GPL duties.

### 1.8 RigNet (2020 auto-rigging)

- Developed on Ubuntu 16.04 with CUDA 10.0, updated in 2023 to Ubuntu 22.04 with CUDA 11.3; also tested on Windows 10 with CUDA 10.1 and a 32-bit Rtree wheel ([README](https://raw.githubusercontent.com/zhan-xu/RigNet/master/README.md), lines 12-40). Exporting FBX needs **Autodesk Maya** and its `mayapy` Python 2.7 (line 59), which is paid software.
- License: "This project is under LICENSE-GPLv3" (line 112). The `environment.yml` and license file paths tried returned 404, so the README line is the only license source read.

---

## 2. Hosted services (someone else runs the GPU)

| Item | Meshy API | Tripo API | Hunyuan3D on Tencent Cloud |
|---|---|---|---|
| Auth | API key sent as `Authorization: Bearer msy_...` ([Meshy auth docs](https://docs.meshy.ai/api/authentication)) | API key from the platform; credits are separate from Web App credits ([Tripo help](https://www.tripo3d.ai/help/credit/how-do-credits-work), search copy only) | Tencent Cloud account with signed API requests; regions `ap-singapore` and `na-siliconvalley` ([API doc](https://www.tencentcloud.com/document/product/1284/75281), search copy only) |
| Price per generation | Image to 3D: 20 credits without texture, 30 with (said for Meshy-6 on 11 Oct; the same for the current meshy-7.1 [checked 13 Dec 2026: https://docs.meshy.ai/en/api/pricing]); older models 5 / 15 ([pricing page](https://docs.meshy.ai/api/pricing); page renders numbers in script, so the 11 Oct figures were **search copy only**) | Credits at **$0.01 each**; one model about 25-50 credits, so about **$0.25-0.50**; rigging is $0.25 per task, stated in dollars (was listed as 25 credits) [checked 13 Dec 2026: https://developers.tripo3d.ai/en/models/rig] ([Tripo OpenAPI announcement](https://www.tripo3d.ai/blog/announcement-tripo-openapi-platform-payment-system), search copy only; page returns 403 to scripts) | Pro edition postpaid **$0.02 per credit**; packs 1,000 credits for $15 to 100,000 for $1,350; 200 free credits; credits per job not found (search copy only, 11 Oct 2026). A reseller lists $0.02 per image ([Atlas Cloud](https://www.atlascloud.ai/es/providers/tencent), search copy only) |
| Rate limits | 20 requests per second on all paid tiers; 10-100 tasks queued at once by tier; Enterprise 100 rps ([rate limits](https://docs.meshy.ai/api/rate-limits)) | Not read | 3 concurrent Pro jobs, 1 Rapid job, 20 requests per second by default (search copy only) |
| Output formats | GLB, FBX, OBJ, USDZ and others (per Meshy API endpoint list; not re-checked field by field) | GLB, FBX, OBJ and others (not re-checked) | GLB/OBJ (not re-checked) |
| Who owns outputs | **Free plan: Meshy owns the output**; **paid plan: you own it**. Meshy gets a worldwide license to your content to run the service; anything posted to the Community is CC0 or CC BY-NC ([Terms of Use](https://www.meshy.ai/terms-of-use), section 3.2-3.3) | Help pages say paid users own outputs and may use them commercially; free users may not. Another Tripo page says free outputs are CC BY 4.0. They conflict ([help page](https://www.tripo3d.ai/help/privacy-policy/can-i-use-models-commercially), search copy only; [Terms](https://www.tripo3d.ai/terms) return 403 to scripts) | Not found in English docs; if model 2.x terms carry over, the territory limits (no EU/UK/South Korea) would matter. Unverified |
| Training on uploads | Terms forbid you using outputs to train competing AI; since the Terms update of 4 Dec 2026 (section 2.9), Meshy may train, validate and improve its services on non-Enterprise customers' inputs and outputs, with opt-out by email. The 11 Oct reading said its "Aggregated Statistics" excluded Customer Input and Output, which no longer holds [checked 13 Dec 2026 on the Czech translation of the Terms, the newest copy that could be read: https://www.meshy.ai/cs/terms-of-use]. Unreleased art uploaded on a non-Enterprise plan may be trained on ([Terms of Use](https://www.meshy.ai/terms-of-use)). The [privacy policy](https://www.meshy.ai/privacy-policy) keeps data "as long as we deem necessary" | Help page says Tripo will not train on paid users' inputs/outputs; no such promise for free users (search copy only) | Not found |
| Latency | Asynchronous tasks you poll or receive by webhook; typically minutes (not measured here) | Asynchronous tasks (not measured) | Asynchronous jobs (not measured) |

Hosted APIs avoid every install and dependency problem above: you upload an image and download a file. The trade-offs are cost per model, sending reference images to a third party (Tencent's endpoints are in Singapore and Silicon Valley), and terms that can change. Meshy's free-plan clause is the sharpest trap: outputs made on a free account belong to Meshy.

---

## 3. The shared compiled pieces, license by license

| Dependency | License (as read) | Commercial use? | Source |
|---|---|---|---|
| **nvdiffrast** | "Nvidia Source Code License (1-Way Commercial)". Section 3.3: "The Work and any derivative works thereof only may be used or intended for use non-commercially ... 'non-commercially' means for research or evaluation purposes only and not for any direct or indirect monetary gain." Only NVIDIA may use it commercially. The title "1-Way Commercial" means commercial *for NVIDIA*, not for you | **No** (contact NVIDIA for a commercial license) | [LICENSE.txt](https://raw.githubusercontent.com/NVlabs/nvdiffrast/main/LICENSE.txt), lines 4, 55-60 |
| **nvdiffrec** | NVIDIA Source Code License, same 3.3 use limitation | **No** | [LICENSE.txt](https://raw.githubusercontent.com/NVlabs/nvdiffrec/main/LICENSE.txt), lines 38-40 |
| **NVIDIA Kaolin** | Apache-2.0 | Yes | [LICENSE](https://raw.githubusercontent.com/NVIDIAGameWorks/kaolin/master/LICENSE) |
| diffoctreerast / Inria diff-gaussian-rasterization | Inria/MPII research license, non-commercial | **No** | see 1.2 |
| **diso** | CC BY-NC 4.0 | **No** | [LICENSE](https://raw.githubusercontent.com/SarahWeiii/diso/main/LICENSE) |
| Hunyuan `custom_rasterizer` / mesh painter | Part of the Hunyuan repo, so Tencent Community License | Only outside EU/UK/KR, under 1M MAU | see 1.1 |
| spconv (sparse 3D convolutions) | Apache-2.0 | Yes | [PyPI spconv-cu120](https://pypi.org/pypi/spconv-cu120/json) |
| cumm (spconv's helper) | MIT | Yes | [PyPI](https://pypi.org/pypi/cumm/json) |
| xformers (fast attention) | BSD | Yes | [PyPI](https://pypi.org/pypi/xformers/json) |
| flash-attn | BSD | Yes | [PyPI](https://pypi.org/pypi/flash-attn/json) |
| pytorch3d | BSD | Yes | [LICENSE](https://raw.githubusercontent.com/facebookresearch/pytorch3d/main/LICENSE) |
| PyTorch | Apache-2.0 + BSD + MIT mix | Yes | [PyPI torch](https://pypi.org/pypi/torch/json) |
| Open3D | MIT | Yes | [PyPI](https://pypi.org/pypi/open3d/json) |
| trimesh | MIT | Yes | [PyPI](https://pypi.org/pypi/trimesh/json) |
| **pymeshlab** | GPL-3 | Yes to run; GPL duties if distributed | [PyPI](https://pypi.org/pypi/pymeshlab/json) |
| **pymeshfix** | AGPL-3 | Yes to run in-house; network use by others triggers source release | [PyPI](https://pypi.org/pypi/pymeshfix/json) |
| **igraph** | GPL | As pymeshlab | [PyPI](https://pypi.org/pypi/igraph/json) |
| **bpy** (Blender as Python module) | GPL-3.0 | As pymeshlab | [PyPI](https://pypi.org/pypi/bpy/json) |
| **ComfyUI** | GPL-3.0 | As pymeshlab | [LICENSE](https://raw.githubusercontent.com/Comfy-Org/ComfyUI/master/LICENSE) |
| **CGAL** (Hunyuan 2.1 Docker) | Mostly GPL-3 / LGPL, or paid commercial license | As pymeshlab | [cgal.org](https://www.cgal.org/license.html) |
| xatlas (UV unwrapping) | MIT (C++ and Python wrapper) | Yes | [LICENSE](https://raw.githubusercontent.com/jpcy/xatlas/master/LICENSE), [PyPI](https://pypi.org/pypi/xatlas/json) |
| torchmcubes | MPL-2.0 (file-level copyleft: share changes to its own files only) | Yes | [LICENSE](https://raw.githubusercontent.com/tatsy/torchmcubes/master/LICENSE) |
| PyMCubes | BSD-3 | Yes | [PyPI](https://pypi.org/pypi/PyMCubes/json) |
| libigl | MPL-2.0 | Yes | [PyPI](https://pypi.org/pypi/libigl/json) |
| cupy | MIT | Yes | [PyPI](https://pypi.org/pypi/cupy-cuda12x/json) |
| onnxruntime | MIT | Yes | [PyPI](https://pypi.org/pypi/onnxruntime/json) |
| rembg (background removal code) | MIT | Yes | [PyPI](https://pypi.org/pypi/rembg/json) |
| U²-Net weights (rembg default `u2net`) | Apache-2.0 | Yes | [U-2-Net LICENSE](https://raw.githubusercontent.com/xuebinqin/U-2-Net/master/LICENSE) |
| IS-Net weights (rembg `isnet`) | Apache-2.0 | Yes | [DIS LICENSE](https://raw.githubusercontent.com/xuebinqin/DIS/main/LICENSE.md) |
| BiRefNet code + weights | MIT | Yes | [LICENSE](https://raw.githubusercontent.com/ZhengPeng7/BiRefNet/main/LICENSE), [model card](https://huggingface.co/ZhengPeng7/BiRefNet/raw/main/README.md) line 14 |
| DINOv2 (image feature model) | Apache-2.0 code and weights | Yes | [LICENSE](https://raw.githubusercontent.com/facebookresearch/dinov2/main/LICENSE), [model card](https://huggingface.co/facebook/dinov2-large/raw/main/README.md) |
| OpenAI CLIP | MIT code; the ViT-L/14 model card has no license field | Yes for code; weights unstated | [LICENSE](https://raw.githubusercontent.com/openai/CLIP/main/LICENSE), [card](https://huggingface.co/openai/clip-vit-large-patch14/raw/main/README.md) |
| open_clip_torch | MIT | Yes | [PyPI](https://pypi.org/pypi/open_clip_torch/json) |
| diffusers | Apache-2.0 | Yes | [PyPI](https://pypi.org/pypi/diffusers/json) |
| transformers | Apache-2.0 | Yes | [PyPI](https://pypi.org/pypi/transformers/json) |
| accelerate, timm, kornia, safetensors, deepspeed | Apache-2.0 | Yes | PyPI: [accelerate](https://pypi.org/pypi/accelerate/json), [timm](https://pypi.org/pypi/timm/json), [kornia](https://pypi.org/pypi/kornia/json), [safetensors](https://pypi.org/pypi/safetensors/json), [deepspeed](https://pypi.org/pypi/deepspeed/json) |
| realesrgan / basicsr (upscaler) | BSD-3 / Apache-2.0 | Yes | [realesrgan](https://pypi.org/pypi/realesrgan/json), [basicsr](https://pypi.org/pypi/basicsr/json) |
| gradio (demo web UI) | Apache-2.0 | Yes | [PyPI](https://pypi.org/pypi/gradio/json) |
| nerfacc | no license in PyPI metadata (upstream lists MIT; not re-read) | Check | [PyPI](https://pypi.org/pypi/nerfacc/json) |
| kaolin on PyPI | the PyPI `kaolin` name is a placeholder (version 0.1, no license); the real wheels come from NVIDIA's S3 links in TRELLIS `setup.sh` | — | [PyPI](https://pypi.org/pypi/kaolin/json) |

**What "GPL in the chain" means here.** A game engine company would run these tools on its own servers or artist machines to *make* assets; the shipped game contains only the output meshes and textures. GPL and AGPL do not claim the *output* of a program, and running GPL software internally without distributing it creates no source-release duty. The duties begin if the company (a) ships a tool containing GPL code to customers (for example, putting a ComfyUI-based generator inside the Studio download), or (b) for AGPL (pymeshfix), lets outside users reach a modified version over the network. Non-commercial licenses are different: they forbid the *use* itself when it serves a business, regardless of distribution.

---

## 4. The license matrix

"Commercial OK?" means: can a for-profit game engine company use this, inside the company, to make assets that go into a sold or ad-funded game, without signing anything extra? "GPL" means yes in-house, but source duties if bundled into a distributed product.

| Tool | Dependency | License | Commercial OK? |
|---|---|---|---|
| Hunyuan3D 2.0 / 2.1 | model weights + code | Tencent Community | **Only outside EU/UK/S. Korea, under 1M MAU** |
| Hunyuan3D 2.0 / 2.1 | custom_rasterizer, mesh painter | Tencent Community | as above |
| Hunyuan3D 2.0 / 2.1 | pymeshlab | GPL-3 | GPL |
| Hunyuan3D 2.1 | bpy 4.0 | GPL-3 | GPL |
| Hunyuan3D 2.1 (Docker) | CGAL | GPL/LGPL | GPL |
| Hunyuan3D 2.x | rembg + u2net, xatlas, open3d, trimesh, diffusers, transformers | MIT / Apache-2.0 | Yes |
| TRELLIS | code + weights | MIT | Yes |
| TRELLIS | nvdiffrast (texture bake) | NVIDIA NC | **No** |
| TRELLIS | diffoctreerast, mip-splatting rasteriser | Inria research | **No** |
| TRELLIS | pymeshfix | AGPL-3 | GPL (stricter) |
| TRELLIS | igraph | GPL | GPL |
| TRELLIS | kaolin, spconv, xformers, flash-attn, FlexiCubes, utils3d | Apache-2.0 / BSD / MIT | Yes |
| TRELLIS.2 | code + weights | MIT | Yes |
| TRELLIS.2 | nvdiffrast, nvdiffrec | NVIDIA NC | **No** |
| TRELLIS.2 (ComfyUI native nodes) | no nvdiffrast or nvdiffrec; runs inside ComfyUI (GPL-3) [checked 13 Dec 2026: https://blog.comfy.org/p/trellis2-and-pixal3d-are-now-native] | MIT model, GPL-3 host | In-house only |
| TRELLIS.2 | CuMesh, FlexGEMM, flash-attn | MIT / BSD | Yes |
| TripoSR | code + weights | MIT | Yes |
| TripoSR | torchmcubes | MPL-2.0 | Yes |
| TripoSR | rembg, xatlas, moderngl | MIT | Yes |
| TripoSG | code + weights | MIT | Yes |
| TripoSG | diso | CC BY-NC 4.0 | **No** |
| TripoSG | pymeshlab | GPL-3 | GPL |
| SF3D / SPAR3D | code + weights | Stability Community | **Only under $1M yearly revenue** |
| SF3D / SPAR3D | texture_baker, uv_unwrapper (in repo) | Stability Community | as above |
| SF3D / SPAR3D | rembg, pynanoinstantmeshes, CLIP, AlphaCLIP, transparent-background | MIT / BSD / Apache-2.0 | Yes |
| InstantMesh | code + weights | Apache-2.0 | Yes |
| InstantMesh | nvdiffrast (required) | NVIDIA NC | **No** |
| InstantMesh | xformers, PyMCubes, xatlas | BSD / MIT | Yes |
| ComfyUI | core | GPL-3 | GPL |
| ComfyUI-3D-Pack | node code | MIT | Yes |
| ComfyUI-3D-Pack | nvdiffrast | NVIDIA NC | **No** |
| ComfyUI-3D-Pack | pymeshlab, pymeshfix, igraph | GPL / AGPL | GPL |
| ComfyUI-Hunyuan3DWrapper | node code | Tencent Hunyuan 3D 2.0 Community (`LICENSE.txt`) | as Hunyuan |
| ComfyUI-Hunyuan3DWrapper | Hunyuan code + weights | Tencent Community | as Hunyuan |
| UniRig | code + weights | MIT | Yes |
| UniRig | bpy 4.2 | GPL-3 | GPL |
| UniRig | spconv, flash-attn, open3d, pyrender | Apache-2.0 / BSD / MIT | Yes |
| RigNet | code | GPL-3 | GPL; also needs paid Maya for FBX |
| Meshy API | service terms | contract | **Paid plan only** (free plan: Meshy owns outputs) |
| Tripo API | service terms | contract | Paid/API use, per help pages (search copy only) |
| Hunyuan cloud API | service terms | contract | Unverified |

---

## 5. Security and operations

1. **Pickle weights.** Older PyTorch weight files (`.pth`, `.ckpt`, `.bin`) are Python *pickle* files. Loading a pickle can run any code hidden inside it. Hugging Face says so plainly and scans uploads, but scanning is not a guarantee ([Hugging Face pickle security](https://huggingface.co/docs/hub/security-pickle)). Hunyuan3D 2.1 downloads `RealESRGAN_x4plus.pth` from a GitHub release (README line 107); UniRig uses Lightning `.ckpt` files (README lines 299, 353). Prefer `.safetensors` files (a format that stores only numbers, no code), and load anything else with PyTorch's `weights_only=True` option.
2. **Remote code in model repos.** Many `transformers`/`diffusers` loaders accept `trust_remote_code=True`, which downloads and runs Python from the model repo. Pin to a reviewed commit hash.
3. **ComfyUI custom nodes are a supply-chain risk.** Each node is someone's Python code with full access to the machine. In June 2024 the node *ComfyUI_LLMVISION* shipped tampered OpenAI/Anthropic library wheels in its `requirements.txt` that stole browser passwords, card details and history and sent them to a Discord webhook ([GIGAZINE report](https://gigazine.net/gsc_news/en/20240611-comfyui-llmvision-malware); [Level1Techs thread](https://forum.level1techs.com/t/active-exploit-found-in-comfyui-extension-node-llmvision/211829)). ComfyUI-Manager has since added a `security_level` setting, a scanner and a protected data path (v3.38) ([Manager README](https://raw.githubusercontent.com/Comfy-Org/ComfyUI-Manager/main/README.md), lines 8, 144, 275, 349-374), and the Comfy Registry publishes rules for node code ([registry standards](https://docs.comfy.org/registry/standards)). The 3D-Pack's installer itself force-installs downloaded wheels (section 1.6). Any one of these packs pulls in 40-60 packages.
4. **Build fragility.** Every tool pins a different Python, PyTorch and CUDA (3.10/2.4/11.8 for TRELLIS; 3.10/2.5.1/12.4 for Hunyuan 2.1; 3.10/2.6/12.4 for TRELLIS.2; 3.11 for UniRig; 3.12/cu126 for the ComfyUI wrapper). They cannot share one environment. The compiled extensions must match the exact PyTorch+CUDA pair, or be rebuilt with a full CUDA toolkit (the Hunyuan Dockerfile uses the large `-devel` CUDA image and even sets `-allow-unsupported-compiler`, lines 2, 69).
5. **Sandboxing.** If any of this is run at all: one Docker container per tool, no access to source code or credentials, outbound network blocked after weights are downloaded, a dedicated cloud GPU box rather than an artist's or developer's own machine, and weights mirrored to internal storage by checksum.
6. **Package mirrors.** Hunyuan 2.1's `requirements.txt` adds two extra package indexes (Tencent and Aliyun mirrors, lines 1-2). Extra indexes allow a package with the same name to be served from a different source ("dependency confusion"); remove them for a controlled build.

---

## 6. Cost of running one self-hosted tool (estimate)

**Example: Hunyuan3D 2.1 shape + texture, 29 GB VRAM**, so it needs a 48 GB card such as an NVIDIA L40S (a 24 GB RTX 4090 can only do shape, or texture in low-VRAM mode).

GPU rental prices read 11 Oct 2026 from [RunPod pricing](https://www.runpod.io/pricing): L40S $0.79/h (Community Cloud) or $1.09/h (Secure Cloud); RTX 4090 $0.34/h or $0.74/h; A100 PCIe $1.19/h Community. On 13 Dec 2026 the page listed RTX 4090 at $0.89/h and A100 PCIe at $2.09/h (Secure), with no community rate, and L40S still at $1.09/h, so the table below holds [checked 13 Dec 2026: https://www.runpod.io/pricing]. "Community Cloud" runs on hosts owned by third parties; for unreleased game art, the Secure Cloud price is the fair one.

| Use pattern | Hours/month | GPU cost at $1.09/h (L40S Secure) |
|---|---|---|
| On during a working day (8 h × 22 days) | 176 | about **$192** |
| Always on (24 × 365 / 12) | 730 | about **$796** |
| Bursts only (20 h) | 20 | about **$22** |

Add disk for weights and environments (tens of GB) and, mostly, **people time**: setting up and keeping alive a CUDA build that breaks when any of PyTorch, CUDA or a driver moves. At one engineer-day per month, that alone outweighs the GPU bill. If one generation takes about one to two minutes (an assumption, not measured here), a fully used L40S hour gives roughly 30-60 models, so about **$0.02-0.04 of GPU per model**, versus about $0.25-0.50 per model on the Tripo API and a credit-based price on Meshy. The self-hosted price only wins at high, steady volume, and only for a tool whose license allows commercial use at all.

All figures are **estimates** and will change with GPU market prices.

---

## 7. Verdict for a commercial browser game engine

**Disqualified as shipped** (a non-commercial piece sits in the normal path):

- **InstantMesh** (requires nvdiffrast).
- **TRELLIS** and **TRELLIS.2** with texturing (nvdiffrast, nvdiffrec; TRELLIS's preview renderers are Inria research-only). TRELLIS shape-only mesh export without those renderers is MIT, but it is not the documented setup and would need re-engineering and re-checking. **Update (13 Dec 2026):** this no longer holds for TRELLIS.2 run through ComfyUI's native nodes, which drop nvdiffrast and nvdiffrec [checked 13 Dec 2026: https://blog.comfy.org/p/trellis2-and-pixal3d-are-now-native]; see the conditions list below.
- **TripoSG** as shipped (diso is CC BY-NC). Usable only after swapping the mesh extractor.
- **ComfyUI-3D-Pack** texture baking (nvdiffrast).
- **Hunyuan3D 2.x** (and the ComfyUI wrapper) for any game played in the EU, UK or South Korea: the license forbids using the *outputs* there. For a web game reachable worldwide this is effectively disqualifying.
- **SF3D / SPAR3D** once the company passes $1M yearly revenue, unless it buys a Stability license.

**Usable, with conditions:**

- **TripoSR** (MIT all the way: model, weights, torchmcubes MPL-2.0, rembg MIT with Apache-2.0 u2net). The cleanest chain, and the lowest quality.
- **UniRig** (MIT) for rigging, run in-house only; its Blender (`bpy`) dependency is GPL, which is fine as long as it is never shipped inside the product.
- **ComfyUI** itself (GPL-3) as an in-house tool only, never bundled into the Studio, and only with vetted nodes.
- **TRELLIS.2 through ComfyUI's native nodes** (MIT model, no nvdiffrast or nvdiffrec), in-house only under the same ComfyUI conditions [checked 13 Dec 2026: https://blog.comfy.org/p/trellis2-and-pixal3d-are-now-native]. Check the licenses of the other models its pipeline loads before relying on it.
- **Meshy** and **Tripo** hosted APIs on a **paid** plan, accepting per-model fees, uploading reference art to a third party, and terms that can change.

**RigNet** is GPL and needs paid Maya for FBX, and is old; not worth the setup.

**How this supports the repo's non-AI pipeline.** The owner's direction is procedural, without AI ([../comparisons/unity-and-others.md](../comparisons/unity-and-others.md) line 28; [../mmobuilder/survey.md](../mmobuilder/survey.md) line 68 records that the older character generator's second version needed a Python/Flask/Torch bridge to Hunyuan). This page adds an operational reason on top of that direction: every capable self-hosted generator either carries a non-commercial or territory-limited part, or needs a fragile GPU-only Python stack that cannot run in a browser and cannot be bundled with the engine without GPL issues. The parts of these chains that *are* permissively licensed and useful (marching cubes, xatlas UV unwrapping, mesh simplification, BSD/MIT background removal) are the classical back half described in [../procedural/models-without-ai.md](../procedural/models-without-ai.md) (line 14) and can be rebuilt in JavaScript without any model. That keeps the engine's asset pipeline free of license conditions, GPU bills and supply-chain risk.
