# Review notes

Review of this repo on 8 Oct 2026, against SmokinGames engine v103 on branch `revert/server-authority-arc`.

## What was checked

- **SmokinGames citations (14 opened):** `objectives.js:44-54`, `progress.js:24-27`, `navgrid.js:26`, `sg-audio-manager.js:287`, `sg-character.js:15-23`, `sg-water-manager.js:125,146`, `master_thesis.md:315`, `flora-forge.js:113,168,187`, `sg-physics-manager.js:18,178`, `combat.js:20-22`, `sg-sky-manager.js:1927`, three.js version in `package.json`, the count of `ShaderMaterial`/`onBeforeCompile` uses, and the Studio objective form (`studio.html:12515-12535`).
- **Outside links:** all 209 links fetched for status; content opened for Godot 4.6 (Jolt default, confirmed), Spark (repo live), and a random sample of 14.

## Corrections made

| Where | Was | Now | Why |
|---|---|---|---|
| `roadmap/ranked.md` item 16, others | `master_thesis.md:315` | `master_thesis.md:286` | Line 315 is about streaming; the collision row ("World-axis-aligned bounding box overlap and nothing else") is line 286 |
| `roadmap/ranked.md` item 11 | "no IK at all today (sg-character.js:15-23)" | Says a search of `public/lib` finds no IK outside bundled three.js; the cited lines only explain why bind matrices are left alone | The citation did not show the claim |
| `technology/rendering-and-lighting.md` | `sg-sky-manager.js:1927` for CSM patching `onBeforeCompile` | `sg-sky-manager.js:2020-2023` | 1927 sets a program cache key; the chained `onBeforeCompile` is at 2020-2023 |
| Several pages | 9 dead links (404 or unreachable) | Replaced: space colonisation paper (trailing full stop broke the link), GOAP (Orkin's F.E.A.R. paper), Godot NavigationAgent page, Yarn Spinner localisation page, Yarn Spinner 3.0 post, RPG Maker MZ page, three.js WebGPURenderer manual, RVO2 (GitHub repo) | Links returned 404 |
| `roadmap/ranked.md` | Continuous checks on every commit at 48 | Moved to 21a | The replan shares one rules file between browser and server; mismatches like item 1 must fail on the commit, and the owner's gate rule requires it. Cost S |
| `roadmap/ranked.md` | No UI builder, save slots, input rebinding, accessibility or audio mixing | Added items 51-55 with links | Unreal and Godot both ship these; the quest log (item 6) needs a UI layer and story variables need save slots |

## Confirmed correct

- Studio saves objectives as `zoneId`, `groupId`, `needed`, `capture` (`studio.html:12520-12530`) while the server reads `c.type` and `c.zone` (`objectives.js:43-45`), so item 1 is a real silent failure.
- Achievements: server matches `trigger.event` or `event` only (`progress.js:26-27`).
- Water is a flat `PlaneGeometry` (`sg-water-manager.js:125,146`); cannon-es physics (`sg-physics-manager.js:18`); three.js `^0.182.0` meets Spark's r180+ need.
- Godot 4.6 made Jolt the default ([release page](https://godotengine.org/releases/4.6/)).

## Still uncertain

- **"28 ShaderMaterial and onBeforeCompile uses":** a plain search finds 30 matching lines across 8 engine files, some of which are comments or restore code. The real number of shaders to port is likely 20-30; count by hand before sizing item 20.
- The README already warns that some research pages were written from memory; only the links above were checked, not every detail on those pages.
- **Browser feasibility:** item 19 (splats) is fair. Item 27 (diggable ground) at L-XL and item 49 (cluster LOD) as research are realistic. Item 16's "Rapier or Jolt shared with the server" is feasible because both have WebAssembly builds that run in Node, but changing physics engines changes every published game's feel, so it must be a pinned engine release with a per-game option, not a silent swap.
- Item 12 (Gerstner waves) must update the server's water height too, or swimming and the server disagree; the item says so, but the dependency on the server's swim code was not traced.

## Resolved in cloud review (8 Oct 2026)

How it was checked: the cloud session's network blocks most of these hosts, and archive.org was blocked too. Each claim was checked against the closest reachable source instead. In order of preference: the site's own source repo on GitHub (Godot docs and website, Roblox creator docs), the official docs or changelog, then search-engine copies of the page itself. The method is named for each item below.

### The 403 sources

| Claim | Source checked | Result |
|---|---|---|
| UE 5.6 and 5.7 launch posts exist (`comparisons/unreal.md`) | Search index (dated 3 Jun 2025 and 12 Nov 2025) | Confirmed live |
| Nanite Foliage in 5.7 is experimental and uses voxels at distance with no pop | Digital Production article (search copy), Epic's [What's new](https://www.unrealengine.com/whats-new) page | Confirmed |
| Substrate production-ready in 5.7 | UE 5.7 post (search copy); the Guru3D copy did not mention Substrate | Confirmed. Citation changed from Guru3D to the UE 5.7 post |
| PCG production-ready in 5.7, with a PCG Editor Mode for splines, points and volumes | UE 5.7 post and Digital Production preview (search copies), [Epic docs](https://dev.epicgames.com/documentation/unreal-engine/pcg-editor-mode-in-unreal-engine) | Confirmed |
| MetaHuman in the editor since 5.6; Python and Blueprint scripting in 5.7 | UE 5.6 post, Guru3D (search copies) | Confirmed |
| Game Animation Sample, about 500 free animations (`technology/animation-ai-and-world.md`) | CG Channel, June 2024 | Fact confirmed. The cited unrealengine.com blog URL never turned up in search, so it was replaced with the CG Channel article. Added that Epic has updated the sample for UE 5.8 |
| Inference Engine named "Sentis" again from 2.4 (`comparisons/unity-and-others.md`) | [Unity package changelog 2.4.0](https://docs.unity3d.com/Packages/com.unity.ai.inference@2.4/changelog/CHANGELOG.html), forum thread (search copy) | Confirmed. Added the changelog link, and that only the display name changed |
| Unity AI copyright liability falls on the user | Digital Production (search copy), [Unity support article](https://support.unity.com/hc/en-us/articles/50616781946388-Can-I-commercially-sell-a-game-created-using-Unity-AI) | Confirmed |
| Babylon.js 8 features | Babylon 8 and 7 announcements (search copies) | **Corrected.** Node Geometry came in 7.0, not 8.0. Now lists what 8.0 added: area lights, IBL shadows, Node Render Graph (alpha), WGSL in the Node Material editor, and splat updates |
| Creation Kit quest stages, objectives, aliases, conditions (`narrative/how-others-do-it.md`) | Search copies of the four ck.uesp.net pages and the UESP Radiant Quests tutorial | Confirmed. "Gaps between stage numbers leave room to insert stages" is not stated on the page; reworded as common practice. Added that a quest does not start if a required alias cannot be filled |
| 0fps: surface nets, greedy meshing (`technology/terrain-and-deformation.md`) | Search copies and pages that quote the posts | Greedy meshing confirmed. The surface nets post is confirmed by secondhand quotes only; no page change |
| Horvath 2015, JONSWAP with wind speed and fetch (`technology/ocean-and-water.md`) | Paper metadata (DigiPro '15, pp. 29-39) and its abstract via search; a GitHub ocean project that implements it | Confirmed. The paper's main spectrum (TMA) is JONSWAP plus a depth term; no page change |

The Creation Kit pages, 0fps and dl.acm.org could not be loaded in full by any route. Their content was checked from search copies only.

### Roblox `BasePart#Touched`

Checked against Roblox's creator-docs source on GitHub (`BasePart.yaml`), which builds that page. `Touched` exists on BasePart and still fires with `CanCollide` off, but only if `CanTouch` is on, and only from physical movement. The trigger line in `narrative/how-others-do-it.md` now says so.

### comparisons/godot.md

Every docs and release link was checked against the Godot docs and website source repos on GitHub; each maps to an existing page that matches what it is cited for. Changes:

- Typed dictionaries (4.4) and script backtraces (4.5) now link to their release-page sections. Backtraces in release builds need the "Always Track Call Stacks" project setting, now stated.
- TileMap (4.3): reworded. 4.3 replaced the single TileMap node with separate TileMapLayer nodes, one per layer, and deprecated the old node. Linked the 4.3 release section and the TileMapLayer class page.
- Jolt: the page said it was experimental in 4.4 and 4.5. The 4.5 release page does not mention Jolt, so the line now cites 4.4 (experimental, switched on by hand) and 4.6 (default).
- SDFGI and VoxelGI: "desktop renderer only" is now "Forward+ renderer only", as the docs say.
- JoltPhysics.js: the README does not mention Node. Its build targets the browser, Node and workers, which is now the stated reason.
- Asset Store: added the announcement link and that it is meant to replace the Asset Library.
- Dialogic 2: still alpha (2.0-alpha-20, July 2026), needs Godot 4.5+. Was "alpha/beta".
- Dialogue Manager: "version 4 targets Godot 4.6+" confirmed (4.1.0, September 2026). The README still says 4.6+, but the v4.0.0 to v4.1.0 releases are titled "for Godot 4.7" [checked 13 Dec 2026: https://github.com/nathanhoad/godot_dialogue_manager/releases/tag/v4.0.0].
- Questify ([repo](https://github.com/TheWalruzz/godot-questify)) and QuestSystem ([repo](https://github.com/shomykohai/quest-system)) both exist and support Godot 4. Each now has its own row with a direct link. Questify is lightly maintained (last commit March 2026); QuestSystem is maintained (2.0.2, August 2026).

## technology/animation-ai-and-world.md checked (8 Oct 2026)

This page said its links were written from memory. All 24 links were opened. The Epic, Godot, three.js, Rapier, GDC Vault, Orkin and Holden pages loaded directly. GitHub pages were read through their README files on raw.githubusercontent.com, because github.com itself was blocked. Two unrealengine.com posts were blocked and checked from search copies only (marked on the page).

| Claim | Source checked | Result |
|---|---|---|
| Motion matching "stable from UE 5.4" | Motion matching docs; UE 5.4 launch post (search copy) | Confirmed, now worded as Epic does: production-ready in 5.4, after shipping on all Fortnite characters |
| Game Animation Sample updated for 5.8, cited to `unrealengine.com/en-US/uses/animation` | That page is blocked behind a script check. Epic tech blog, August 2026 (search copy) | Fact confirmed; citation replaced. Added what 5.8 brought: a powered ragdoll character, Physics Control, motion matching across several characters |
| Godot: "4.6 extends the IK set; check the release notes" | [4.3 release](https://godotengine.org/releases/4.3/#animation-skeletonmodifier3d-node), [4.6 release](https://godotengine.org/releases/4.6/#feature_new_ik), class docs | **Made exact.** 4.6 added `IKModifier3D` with `TwoBoneIK3D`, `SplineIK3D`, `FABRIK3D`, `CCDIK3D`, `JacobianIK3D`. Godot's stable docs are now 4.7 (Godot 4.8 came out about 11 Dec 2026 [checked 13 Dec 2026: https://www.gamingonlinux.com/2026/12/godot-4-8-is-out-with-built-in-3d-trails-and-texture-streaming-to-save-vram/]). `roadmap/ranked.md` item 11 updated to match |
| Unreal Physical Animation component "stable" | [API page](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UPhysicalAnimationComponent) | **Corrected.** Its class header says `Experimental`. The cited "physics-based animation" docs URL loads an empty page, so it was replaced |
| Mass Entity "stable" | [Mass Entity docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/mass-entity-in-unreal-engine) | **Corrected.** The page is tagged experimental in 5.8. Also fixed in `comparisons/unreal.md` |
| StateTree and Smart Objects "stable" | Their docs pages; a search for release-note status | Docs pages carry no experimental tag, but no production-ready statement was found. Reworded to say exactly that |
| Rapier: determinism "available as a build option" | [Rapier determinism docs](https://rapier.rs/docs/user_guides/javascript/determinism) | **Corrected.** The JavaScript build is cross-platform deterministic by default. This makes Rapier stronger than the page said for a browser plus server engine; the Jolt recommendation in 2.9 still stands, but the trade-off is now stated fairly |
| `github.com/dimforge/rapier.js` | Its README | Moved: the repo says it was merged into `dimforge/rapier` (`bindings/typescript`). Link updated |
| Jolt deterministic; used by Horizon Forbidden West; ragdolls; virtual character | Jolt README | Confirmed. Added Death Stranding 2, which the README also lists |
| Godot ships Jolt from 4.4 | Godot Jolt docs page, 4.6 release page | Confirmed; added that 4.6 made it the default for new projects |
| recast-navigation-js: WASM, three.js helpers, crowd, tile cache, Node | Package README | Confirmed ("compatible with Node.js and browser environments") |
| Recast is the base of Unreal and Godot navigation | Recast README | Confirmed; the README also names Unity |
| RVO2, LimboAI, Orkin's F.E.A.R. paper, Learned Motion Matching (2020), three.js `CCDIKSolver`, Godot `PhysicalBoneSimulator3D`, Godot NavigationAgent RVO avoidance, Control Rig Full-Body IK | Each page | Confirmed. The utility AI talk is Dill and Mark, GDC 2010, now named |

Not checked: "Control Rig can run procedural rigs at runtime (stable)" has no link. A search copy of Epic's UE 5.8 post says Control Rig Physics moved to beta in 5.8; the general runtime claim was left as is.

## procedural/models-without-ai.md checked (8 Oct 2026)

All links opened. GitHub repos were read through their raw README and code files. iquilezles.org returned "page not found" on every path and unrealengine.com was blocked; both were checked from search copies only.

| Claim | Source checked | Result |
|---|---|---|
| Unreal PCG "production-ready in UE 5.5+" | UE 5.7 launch post (search copy) | **Corrected.** Production-ready from 5.7 (Nov 2025), matching `comparisons/unreal.md` |
| Hunyuan3D "2.1 and later add PBR" | Hunyuan3D-2 and 2.1 READMEs, [paper](https://arxiv.org/abs/2501.12202) | **Corrected.** 2.1 (June 2025) replaced the plain-color texture model with a PBR one |
| TripoSR "under a second" | README, [arXiv 2403.02151](https://arxiv.org/abs/2403.02151) | **Corrected.** Under 0.5 s on an NVIDIA A100; MIT license added |
| "Every one" of the generators ends in marching cubes | TRELLIS `cube2mesh.py` | **Corrected.** TRELLIS uses FlexiCubes, a learned relative; now "nearly all … or a close relative" |
| Material Maker is "free" | LICENSE, itch.io and Steam pages | **Corrected.** MIT open source; pay-what-you-want on itch.io, $14.99 on Steam |
| three-bvh-csg | README | Reworded: its README calls it "experimental, in progress" |
| Meshy stages | meshy.ai | Features confirmed (multi-view, PBR, Low Poly Mode, rigging for humanoids and four-legged creatures); internal order is not published, now said |
| Müller et al. 2006, Houdini Engine in Unreal and Unity | Crossref DOI record, SideFX page | Confirmed; links added |

Confirmed with no change: Hunyuan3D shape model, TRELLIS two-stage structured latent, TripoSR triplane, ABOP, Runions et al. 2007, SpeedTree, ez-tree, proctree.js, Manifold WASM, CityEngine, WFC, simplex-noise.js, Blender Geometry Nodes.

## comparisons/unreal.md checked (8 Oct 2026)

All links opened, except Guru3D (blocked). The UE 5.6 and 5.7 launch posts were already checked above. The UE 5.8 release notes loaded directly.

| Claim | Source checked | Result |
|---|---|---|
| "5.6 adds trajectory queries with the Mover plugin" | Puget Systems 5.6 article, UE 5.8 release notes | **Corrected.** Puget says 5.6 motion matching can steer a character into a cutscene start. The trajectory prediction for motion matching is in 5.8 (ChaosMover), with an experimental search across several characters |
| Mass: "tens of thousands of agents" | Mass docs and overview pages, 5.8 notes | **Corrected.** No Epic page gives a number; now "large crowds". Added the 5.8 multi-core rework and MetaHuman crowds on Mass |
| MetaHuman 5.7 Python and Blueprint API | MetaHuman 5.7 release notes (search copy only) | Confirmed; Epic's notes added because Guru3D is blocked |
| Iris production-ready in 5.8 | 5.8 release notes | Reworded: "production-ready for licensees" |
| GAS tags and networking | Gameplay Abilities docs | Confirmed on the subpage, now linked |
| Common UI handles touch and the back button | Common UI docs | **Not confirmed.** The page covers gamepad, focus and console button icons only; the line now says so |
| Water plugin uses Gerstner waves | Water Waves docs subpage | Confirmed (Gerstner is the default) |

Confirmed with no change: Lumen, Virtual Shadow Maps, World Partition, Data Layers, Water splines and buoyancy, Niagara, Chaos Destruction, Control Rig IK, Sequencer, Blueprints, StateTree, Smart Objects, MetaSounds, Enhanced Input, Lyra.

## Four more pages checked (8 Oct 2026)

Every outside link on these pages was opened. GitHub repos were read through their raw README and code files, because github.com was blocked. Pages that only fill in their text when a browser runs their scripts are marked "search copy only" where they are cited.

### technology/terrain-and-deformation.md

| Claim | Result |
|---|---|
| Transvoxel tables "public domain" | **Corrected.** MIT license, Eric Lengyel 2009 ([tables](https://github.com/EricLengyel/Transvoxel)) |
| Digger v8.1 link | **Corrected.** The old link was a site offering the paid add-on as a free download. It now points to the official Asset Store pages for Digger and Digger PRO, both listing v8.1 (29 Mar 2026). Digging while the game runs needs Digger PRO |
| three-avbd "including" the 94,000-voxel city | **Corrected.** The city is a separate demo built with it |
| Thermal erosion "same Mei paper" | **Corrected.** Mei 2007 lists it only as future work; now cited to Jákó 2011 |
| Virtual texturing "gets loaded" | Reworded: Unreal's runtime version draws tiles on the graphics card on demand |
| Unreal Landscape Holes, Teardown "ray-traced" | Search copy only, marked |

### technology/ocean-and-water.md

| Claim | Result |
|---|---|
| Water Waves Asset has depth damping and a height cap | **Corrected.** Those settings are on each water body, not on the waves asset |
| FFT oceans in UE5 from "Niagara add-ons" | **Corrected.** No built-in FFT ocean as of UE 5.7; community plugins or your own compute shader |
| Crest "deterministic" waves | **Corrected.** Not on Crest's pages; now says waves can be kept in step across a network |
| Crest licensing | Sourced: Crest 4 is MIT; the README points to Crest 5 on the Asset Store (price not checked) |
| dynamic-gaussian caustics reusable | **Corrected.** Also CUDA, so only the ideas carry over |
| jbouny/fft-ocean "works on WebGL2" | **Corrected.** WebGL 1 with float textures, three.js r72 |
| Three.js Water Free "check the license" | **Corrected.** MIT, written in TSL, falls back to WebGL 2 |
| three.js forum ocean thread "distance detail and foam" | **Corrected.** Detail rings yes, foam no; moved from WebGL 2 to WebGPU compute |
| Water plugin buoyancy component | Search copy only, marked |
| Horvath 2015 covers JONSWAP and fetch | ACM page blocked; Crossref confirms title, author and venue only. Still open |

### technology/rendering-and-lighting.md

| Claim | Result |
|---|---|
| Compute does not work on the WebGL 2 fallback | **Corrected.** Basic compute is emulated there; workgroup memory, storage textures and indirect draws are missing |
| three.js indirect draw only "tracked in an issue" | **Corrected.** `geometry.setIndirect()` exists on the WebGPU backend |
| ReSTIR example (Nanite-Path-Tracing) | **Corrected.** That repo never mentions ReSTIR; no web demo found |
| Virtual shadow map experiments in Render-Tech-Lab | **Corrected.** None there; now cites a forum developer who dropped them for lack of WebGPU multi-draw |
| Radiance cascades need WebGPU | **Corrected.** three-rc runs on WebGL; paper now named (Freeman and Sannikov, July 2026) |
| Moving (4D) splats "still research" | **Corrected.** Browser players exist (Chronosplat, built on Spark) |
| Splats | Added: three.js r186 has its own `GaussianSplat` object |
| WebGPU browser support | Reworded as the Dec 2025 picture; Chrome on Linux and Android still rolling out |
| Upscaling "only lab work", DDGI "no mature package" | Not verified, left as written |

### comparisons/unity-and-others.md

| Claim | Result |
|---|---|
| Netcode gives prediction | **Corrected.** Only Netcode for Entities says it; old link redirected to a general page. Both package manuals now linked |
| Needle Engine 4 | **Corrected.** Needle Engine 5 (5.0 in Mar 2026; 5.1.14 on npm) |
| Bevy 0.17 | **Corrected.** 0.19 is current (June 2026); still no editor |
| Defold Box2D 3 | **Corrected.** Opt-in, not the default yet |
| Babylon.js 8 current | **Corrected.** 9.0 came out in Mar 2026 |
| PlayCanvas 2.19 | Noted 2.23 is current; 2.19 splat figures confirmed |
| VFX Graph "millions of particles", Needle Timeline support | Sources added |
| TSL compiles to WGSL or GLSL | Search copy only, marked; three.js r186 confirmed from npm |

The three.js version matters for SmokinGames: the engine is on `^0.182.0` (checked earlier above), four releases behind r186 (later pages found that the engine serves its own r184 copy and only the npm copy is 0.182, see procedural/natural-scatter.md:7; the newest release is now r187 [checked 13 Dec 2026: https://registry.npmjs.org/three/latest]), which adds the built-in `GaussianSplat` object relevant to roadmap item 19.

## narrative/how-others-do-it.md checked (8 Oct 2026)

Every link opened. Four were dead or empty and were replaced: the articy:draft X product page and the Simulation Mode help page (both 404), and the Unreal Dialogue Voices and Waves and Sequencer event track pages (empty).

| Claim | Result |
|---|---|
| Unity "On Timer Elapsed" node | **Corrected.** No such node; Unity Visual Scripting has Timer, Cooldown and Wait nodes |
| Roblox ProximityPrompt works "with no code" | **Corrected.** The prompt appears with no code, but a script still decides what happens when it fires |
| Godot "AnimationPlayer method tracks" | **Corrected.** The track type is "Call Method Track"; `roadmap/ranked.md` item 9 fixed to match |
| Unreal Localization Dashboard gathers text "into string tables" | **Corrected.** Gathering writes per-language files; String Tables are an optional central list with fixed keys |
| Lyra "Gameplay Message Subsystem" | Reworded: described on a community wiki, not an Epic page |
| Twine "a free browser tool", "debug view" | Reworded: browser or installed app; what test mode shows depends on the story format |
| articy simulation and pins, Ink variable watching, Yarn compiler warnings, Unreal Trigger Volumes | Confirmed; citations added |

Confirmed with no change: Ink and Yarn syntax, Twine formats, Dialogic 2 (needs Godot 4.5+), Godot signals and Area3D, Unreal Gameplay Tags and StateTree, Unity Timeline signals and triggers, Roblox RemoteEvents and translation. Not checked: Pixel Crushers is paid, and Unity has no built-in dialogue system (both uncited).

With this page, every research page in the repo has had its outside links opened and its claims checked. The remaining open items need the SmokinGames code: the ShaderMaterial count before sizing item 20, the server swim code that item 12 depends on, and line numbers for the localStorage saves in item 52.

## Follow-up on open items (8 Oct 2026)

| Item | Source checked | Result |
|---|---|---|
| DDGI: "no mature three.js package" | npm registry, speedball-gi README (search copy) | **Corrected.** [speedball-gi](https://www.npmjs.com/package/speedball-gi) is an MIT three.js WebGPU DDGI library, first published July 2026, 0.8.0 on 23 Sep 2026. Young, and its README warns of light leaks. Relevant to roadmap item 41 and 50 |
| Horvath 2015 and JONSWAP | Abstract via search, Arc Blanc paper (arXiv 2503.03326) citing it | Partly settled: the paper uses TMA, which is JONSWAP adjusted for depth, plus a "swell" setting. Its wind speed and fetch formulas are still unread |
| Pixel Crushers is paid | Asset Store listing (search copy) | Confirmed, $85 list price; Disco Elysium was made with it. Link added |
| Unity has no built-in dialogue system | Searches of Unity docs and store | No first-party system found; left as written |

## New pages and roadmap sync (8 Oct 2026)

Three pages added for roadmap items that had no research behind them: `technology/ui-and-input.md` (items 51, 53), `technology/saving-and-persistence.md` (item 52) and `technology/audio-and-accessibility.md` (items 8, 54, 55). Every link on them was opened. Search copies only: the Yarn Spinner variable storage page, Unreal Submixes, and a Wwise community answer on auto-ducking (the FMOD manual could not be reached, so FMOD is left out).

`roadmap/ranked.md` now reflects this review's findings: three.js r186 `GaussianSplat` (item 19), Rapier determinism (item 16), `setIndirect()` (item 47), speedball-gi DDGI (item 41) and radiance cascades on WebGL (item 50). Rankings were not changed; the moves are flagged for the owner to decide.

Added 9 Oct: `technology/networking-and-multiplayer.md`. All links loaded; the Valve Source Multiplayer Networking wiki is search copy only (bot check). The Iris intro page still shows an Experimental banner although the 5.8 notes say production-ready for licensees; the page records both. Roadmap items 56-60 added from it.

## Code check against commit 2d9c5a4, engine v106 (8 Oct 2026, evening)

Every SmokinGames claim and file:line citation in comparisons/, narrative/, technology/, procedural/ and roadmap/ was opened against the SmokinGames tree at commit 2d9c5a4 (engine v106, no uncommitted changes to tracked files). About 240 citations were checked. The smokingames/ pages were refreshed separately (commit 647fe43). Each changed page now ends with its own corrections section.

### Pages written without the code (cloud session)

| Page | Was | Now |
|---|---|---|
| technology/networking-and-multiplayer.md | Lacks own-player prediction | Prediction and reconciliation exist (`sg-server-client.js:395-418`); what is missing is interpolation, a shared movement rules file and lag compensation |
| technology/networking-and-multiplayer.md | `game-server.js:59`, `:183`, `:246`, `:314` | `:61-63`, `:84`, `:154-198`, `:76`; no line names a tick time budget |
| technology/networking-and-multiplayer.md | master_thesis `:250-264`, `:320`, `:333`; unity-parity `:39` | `:101-121`, `:291`, `:304`; `:37` |
| technology/networking-and-multiplayer.md | 20 ticks a second is an inference; 100 ms interpolation delay | Stated in code (`game-server.js:61-62`, 20 ticks, 10 snapshots); delay about 200 ms; no Studio control for these rates |
| technology/ui-and-input.md | No anchors documented | Nine anchor presets (`sg-widget-manager.js:37-55`) and a Studio picker (`studio.html:11597`); rank 1 reduced to safe-area margins |
| technology/ui-and-input.md | Rebinding exists; store bindings by `code` is new work | Keys are already stored by `KeyboardEvent.code` (`sg-input-manager.js:8`, `:338`); the game maker sets them, but players have no rebinding screen |
| technology/audio-and-accessibility.md | Per-category volume exists | One master gain only (`sg-audio-manager.js:30-39`, `:194-197`) |
| technology/audio-and-accessibility.md | Positional sound exists, only the Studio panel is missing | `sgPlaySFX3D` and `sgUpdateAudioListener` are never called, so the listener never moves (`:287`, `:325`) |
| technology/audio-and-accessibility.md | Accessibility not source-checked; autoplay resume is new work | Checked: no subtitle, text size, reduced-motion or color options; autoplay resume already built (`:43-49`) |
| technology/saving-and-persistence.md | Saves scattered across localStorage in items, achievements and player controller | Only the per-game profile (`sg-achievements.js:37-48`) and birthday keys use it; items and gear go to the site's API (`sg-items.js:359-382`) |
| technology/saving-and-persistence.md | Story variables in saves are future work | Built in v106: in the browser profile (`sg-story.js:8`, `:46-50`) and the server's `record.story` plus one world state (`story.js:8`, `:43`; `persist.js:13-16`); no slots or format version |

### Other pages

| Page | Was | Now |
|---|---|---|
| comparisons/godot.md | Dialogue has no conditions, variables or memory (`sg-dialogue-manager.js:126`) | Choices run actions and lines seen are remembered (v106); lines and choices still have no conditions; cites `:13-14` and `dialogue.js:8-13` |
| comparisons/godot.md | No shared variables or conditions between dialogue and objectives; gap 1 open | Shared rules since v106; gap 1 reduced to dialogue conditions |
| comparisons/godot.md | Six widget kinds | About 21, with nine anchor presets |
| comparisons/unreal.md | Dialogue has no conditions, variables or memory; `dialogue.js:14` | As above; class at `:17` |
| comparisons/unreal.md | unity-parity `:39`; no positional audio; six widgets; rebinding real; particles 641 lines | `:37`; positional function exists but unused; about 21 widgets; no player rebinding; 702 lines |
| comparisons/unity-and-others.md | `sg-dialogue-manager.js` 270 lines; rendering verdict at `:27` | 285 lines; `:29`, `:56` |
| narrative/how-others-do-it.md | Goals of fixed types `goal_zone`, `capture`, `survive`, `kill` | The Studio shape through `goal-rules.js` (v105), plus condition objectives (v106) |
| narrative/how-others-do-it.md | Timed triggers at `objectives.js:11`, `:20-23`; no general trigger, no conditions | `game-server.js:303-316`; achievements are When / If / Do rules over eight events (v106), dialogue still has no conditions, no trigger volumes |
| narrative/replan.md | No build status; about 20 drifted references | Status line (steps 0 and 1 built, step 2 half built); `dialogue.js`, `progress.js`, `flow.js`, `sg-dialogue-manager.js` and 11 `studio.html` references fixed; achievements, icon box and Goals paragraphs marked done |
| technology/animation-ai-and-world.md | `game-server.js:223`, `:237`, `:271-277`, `:1182-1188`; `combat.js:20-22` | `:215-231`, `:235-245`, `:279-288`, `:1319-1325`; `:21-23` |
| technology/rendering-and-lighting.md | 12 `onBeforeCompile` uses in 3 files, 28 in total; tree impostors in progress | 21 lines in 4 files, 37 in total; tree pictures built in v104 |
| technology/terrain-and-deformation.md | LOD switch `sg-terrain-manager.js:1066-1139`; land cannot reach the horizon | `:1462-1527` (`:1470-1471`); horizon rings built in v104 (`sg-horizon-land.js`) |
| technology/horizon-land-plan.md | Plan only | Status line: built in v104 (commit eaf57bd) |
| roadmap/ranked.md | Items 1 and 2 open; item 3 open; item 18 depends on unbuilt horizon land; 28 shader uses | Item 1 done v105, item 2 done v106, item 3 part done v106, horizon land and tree pictures done v104, phone Studio done at 2d9c5a4; 37 lines; items 8, 51-55 corrected; a "Built since" table added |

### Checked and unchanged

`sg-water-manager.js` (all 22 ocean-page references), `sg-scene-manager.js:91`, `:95-96`, `:112-241`, `:811-819`, `:1170-1247`, `:1308`, `:1986-1988`, `sg-sky-manager.js:1807-1880`, `:1907-1985`, `:2020-2023`, `sg-terrain-manager.js:3-18`, `:117`, `:243-256`, `:321`, `navgrid.js:16`, `:26`, `:106`, `:120-137`, `sg-character.js:15-23`, `sg-vat-manager.js:2`, `:154`, `sg-physics-manager.js:18`, `:60`, `worldclock.js:1-10`, `zones.js:1-14`, `sg-entity-manager.js:20`, `sg-spawn-manager.js:3`, `:268-288`, `script-host.js:1-24`, `flora-forge.js:113`, `:168`, `:187`, `forge-ui.js:97`, `LiveSnapshot.js:118`, `sg-server-client.js:335-338`, `:395-418`, `master_thesis.md:286`, three.js 0.182.0. procedural/models-without-ai.md and narrative/story-editor-design.md needed no change.

### Noticed outside this check

`smokingames/engine-today.md:153` still cites `game-server.js:59`, `:183`, `:246`, `:314`, and its widget row cites unity-parity `:91` for "six kinds" (that line is now collision; the six-kinds row is `:115`). That page was refreshed in a separate run and is not changed here.
