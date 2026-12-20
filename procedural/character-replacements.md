# Character replacements for the Adobe Fuse models

Checked 9 Oct 2026. Replaces the three ".Fuse" characters that `procedural/license-verification.md` says must go (Adobe's Fuse terms forbid redistributing them). Wanted: a male villager, a female villager and a peasant, medieval or rural, rigged, under 40,000 triangles, textures included, and license CC0 or CC BY 4.0. Not legal advice.

## How candidates were found and checked

- **Search:** the Sketchfab Data API search (`https://api.sketchfab.com/v3/search?type=models`) with `downloadable=true`, `rigged=true`, `license=by` and `license=cc0`, `max_face_count=40000`, for 12 queries (medieval villager, medieval peasant, peasant, villager, medieval man, medieval woman, farmer, medieval npc, fantasy villager, rural woman, medieval character rigged, low poly villager). 128 models came back; none was CC0.
- **Per model:** the model endpoint (`https://api.sketchfab.com/v3/models/<uid>`) for license, author, triangle count (`faceCount`, which Sketchfab counts in triangles), animation, texture and material counts, tags and the author's description.
- **Tool check:** title, description and tags were searched for Adobe Fuse, Mixamo, Daz/Genesis, MetaHuman, Character Creator/Reallusion/iClone, VRoid, Synty, and game names that suggest a ripped model. **The API does not expose bone or material names** (only `materialCount` and `textureCount`), so the skeleton and material names must be read from the downloaded file: **needs local check** for every pick (see the last section).
- **License:** every pick is "CC Attribution", Sketchfab's label for [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): commercial use and changes allowed, credit required, no share-alike.

## Ruled out, and why

- **Every "Peasant Girl" at exactly 5,036 triangles** (at least 11 uploads by different accounts, several saying Mixamo, e.g. [this one](https://sketchfab.com/3d-models/0a316bb3b10c4d47964064d24991f16c)): the same mesh uploaded again and again points to Adobe's stock Mixamo character "Peasant Girl". Mixamo characters fall under the same Adobe restriction on redistributing raw character files (see `procedural/license-verification.md`, "Adobe Fuse characters"). Excluded.
- **Models that name Mixamo, Fuse or a game**: ".Fuse Orion" (Leonardo Carvalho), "BONELAB Peasant", Minecraft and Animal Crossing villagers, "Barnyard" and "Shaun the Sheep" farmers, "Final Fantasy III - Villager Woman", "Farmer Pickles" (tagged ripped). Excluded.
- **"Farmer NPC" by l.savaikaitis**: the author says the design belongs to another artist. Excluded.
- **"Farmer" by LxNazarov** and **"Fred, the middle ages middle-aged man" by Vaporworks**: self-made, but 0 textures (vertex color only), which fails "textures included".

## Picks

| Role | Model | uid | Author (display name) | License | Triangles | Animations / textures | Why it is safe | Link |
|---|---|---|---|---|---|---|---|---|
| Male villager | The Tavern - Man 1 | `c7732b90f63841d2898f5af22cce3423` | François Espagnet | CC BY 4.0 | 658 | 7 / 1 | Made by the author for Sketchfab's "Real-time Design Challenge: Medieval Fantasy" (his description); no tool named; part of his own [Tavern collection](https://sketchfab.com/francoisespagnet/collections/medieval-fantasy-the-tavern) | [page](https://sketchfab.com/3d-models/c7732b90f63841d2898f5af22cce3423) |
| Female villager | The Tavern - Woman 2 | `54fe4461037547828f945384f63c3e83` | François Espagnet | CC BY 4.0 | 814 | 12 / 1 | Same challenge entry and author as above, so the three picks share one style | [page](https://sketchfab.com/3d-models/54fe4461037547828f945384f63c3e83) |
| Peasant | Peasant Walk | `e279c8bba68941088c6de68b7b7aeab7` | Tiarnan Jones | CC BY 4.0 | 6,934 | 1 / 1 | Author: "Modelled in Maya, rigged, weighted and animated in 3dsMax", for his own prototype | [page](https://sketchfab.com/3d-models/e279c8bba68941088c6de68b7b7aeab7) |

Style note: the two Tavern picks are very low poly (under 1,000 triangles, one texture). If the peasant should match them, use backup P1 (The Tavern - Old man) instead of Peasant Walk.

## Backups

| For | Model | uid | Author | License | Triangles | Anim / tex | Why it is safe | Link |
|---|---|---|---|---|---|---|---|---|
| Male M1 | The Tavern - Man 2 | `05ff7b0a928a4d91b2a82c97518b3c68` | François Espagnet | CC BY 4.0 | 720 | 7 / 1 | Same challenge entry and author | [page](https://sketchfab.com/3d-models/05ff7b0a928a4d91b2a82c97518b3c68) |
| Male M2 | male character #2 | `c3e4135e26ed4593a4eb260f35a7fdc3` | BELAZ | CC BY 4.0 | 16,567 | 1 / 13 | Described as "the character of a medieval man"; the author posts a series of their own medieval characters; no tool named. Weaker: does not say self-modeled | [page](https://sketchfab.com/3d-models/c3e4135e26ed4593a4eb260f35a7fdc3) |
| Male M3 | Villager Animations | `153c6679f9594bbea1c126aa0b505106` | Mellodona | CC BY 4.0 | 10,625 | 9 / 15 | Credits every maker: sculpt by Josefin Ramsberg, retopology by Ted Lai, texture, rig and animations by the uploader. Credit all three | [page](https://sketchfab.com/3d-models/153c6679f9594bbea1c126aa0b505106) |
| Female F1 | The Tavern - Woman 1 | `8589c1d7f3584150a1376af441fdae96` | François Espagnet | CC BY 4.0 | 734 | 1 / 1 | Same challenge entry and author | [page](https://sketchfab.com/3d-models/8589c1d7f3584150a1376af441fdae96) |
| Female F2 | Girl with clothes. Worker set | `4cf10e2dde6d4b12b6dccd25a4cf3b77` | cattleya | CC BY 4.0 | 2,469 | 1 / 7 | "Low poly hand painted girl with simple medieval worker cloth set"; already in our inventory (`cand-worker-girl`). Its description mentions testing the rig with Mixamo animations only, not a Mixamo or Fuse character | [page](https://sketchfab.com/3d-models/4cf10e2dde6d4b12b6dccd25a4cf3b77) |
| Female F3 | Old Village Granny | `0f2d99b04b1c4918a41c3834a0285891` | Imagine | CC BY 4.0 | 617 | 1 / 2 | Described as a stylised, hand-painted NPC villager made for games; no tool named. Published March 2025 | [page](https://sketchfab.com/3d-models/0f2d99b04b1c4918a41c3834a0285891) |
| Peasant P1 | The Tavern - Old man | `f9932a88070940edb0d1bac736e48aaa` | François Espagnet | CC BY 4.0 | 708 | 7 / 1 | Same challenge entry and author; matches the Tavern picks | [page](https://sketchfab.com/3d-models/f9932a88070940edb0d1bac736e48aaa) |
| Peasant P2 | Viking Framps Farmer | `585598e7b8914098bf0d0826593c3794` | RG3D | CC BY 4.0 | 570 | 22 / 1 | Author describes a series of their own RTS workers (worker, blacksmith, farmer) with a humanoid rig tested in Unity; tools are left out on purpose | [page](https://sketchfab.com/3d-models/585598e7b8914098bf0d0826593c3794) |
| Peasant P3 | Neutral Peasant | `dd5b022be2e7477a97833c26d2a7b1cf` | ZakRenat | CC BY 4.0 | 4,782 | 1 / 4 | Tagged hand-painted low poly; no tool named. Weaker: no description at all | [page](https://sketchfab.com/3d-models/dd5b022be2e7477a97833c26d2a7b1cf) |

## Credit text

Use the CC title, author, source, license form (see `procedural/asset-licenses.md`), for example:

- "The Tavern - Man 1" by François Espagnet (https://sketchfab.com/3d-models/c7732b90f63841d2898f5af22cce3423), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
- "Peasant Walk" by Tiarnan Jones (https://sketchfab.com/3d-models/e279c8bba68941088c6de68b7b7aeab7), licensed under CC BY 4.0.

Keep the API answer (license and date) with each record, because a Sketchfab author can change the license for later downloads.

## Needs local check, after download

1. **One skinned mesh, humanoid skeleton:** the API only reports counts. Open each GLB and confirm one skinned mesh (or merge the parts) and a humanoid bone chain. The Tavern models may be several meshes ("Contain multiples positions" in the description).
2. **Bone and material names:** look for `mixamorig:` bones, `Genesis`, `CC_Base_`, `Fuse` or `MetaHuman` names. Any of these means the model came from that tool: drop it and use the next backup.
3. **Textures inside the GLB:** the API reports 1 texture for the Tavern models; confirm it is embedded.
4. **Fit with the Forge:** whether these skeletons can be retargeted to the Forge's biped, and whether the Tavern models' very low triangle count fits next to the existing bases.

## Local check results (8 Oct 2026)

Downloaded with `tools/fetch-character-source.js` into `smokingames/assets_src/characters/<slug>/` (unpacked glTF plus `license-record.json` written from the API, same layout as the other bases). Nothing built, nothing in `public/`. Rig verdicts come from `tools/character-candidate-report.mjs`, which uses the same rig module (`tools/character-rig.cjs`) as the build and the gates. Names were read from each `scene.gltf`.

| Model | Slug | Skinned meshes | Triangles | Bones | Bone names | Materials | Textures | Canonical joints | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| The Tavern - Man 1 | `tavern-man-1` | 1 (1 skin) | 658 | 48 | Blender Rigify metarig (`hips_metarig_man1`, `upper_arm.L_metarig_man1`, ...). No `mixamorig:`, `Genesis`, `CC_Base_` | `standard.001` | 1 base color PNG, present | 21/21, left/right separation 100% | **PASS**, male villager |
| The Tavern - Woman 2 | `tavern-woman-2` | 1 (1 skin) | 814 | 48 | Rigify metarig (`..._metarig_women`) | `standard` | 1 base color PNG, present | 21/21, separation 100% | **PASS**, female villager |
| Peasant Walk | `peasant-walk` | 4 (1 skin) | 6,930 | 61 | 3ds Max Biped style (`PeasantLThigh_00`, `PeasantRUpperarm_034`, plus `PeasantTorch`, `PeasantTool`). No tool prefix | `01_-_Default`, `SwordMetal`, `Metal`, `Wood` | 1 base color PNG, present | **5/21**: the side letter sits mid-name (`PeasantLThigh`), so no limb resolves and laterality cannot be checked | **REJECT** for the pipeline as it stands; also carries a sword and does not match the Tavern style |
| The Tavern - Old man (backup P1) | `tavern-old-man` | 1 (1 skin) | 708 | 48 | Rigify metarig (`..._metarig_man1`, the same skeleton as Man 1) | `standard` | 1 base color PNG, present | 21/21, separation 100% | **PASS**, takes the peasant role |

Notes:

- **Textures:** the Sketchfab glTF download is `scene.gltf` + `scene.bin` + a `textures/` folder, not a GLB, for every base including the existing 17; the textures are present in the download and get packed when a base is built.
- **Tool traces:** none found. Rigify `metarig` names are Blender's own built-in rig generator, not a character generator; Biped names are 3ds Max's standard rig. No material is named after Fuse or MetaHuman.
- **Scale:** the Tavern models measure about 3.7 units tall in their files (Peasant Walk about 2.0). The build scales by skinned height, so this is not a blocker, but check it after the build.
- **Clips:** Man 1 has 7 (idle, seated, drink, flute, speaking), Woman 2 has 12 (adds serve, stairs), Old man has 7. None has a walk; the Forge biped's shared clips would supply locomotion.
- **Peasant Walk could be rescued** by teaching `boneSide` the `<Prefix>L<Bone>` Biped form, but that is a rig-module change and the model still does not match; not recommended.

### Style decision: use The Tavern - Old man as the peasant

Rendered side by side in their own idle clip (`character-replacements-side-by-side.png`, left to right: Man 1, Woman 2, Old man, Peasant Walk). The three Tavern models are one flat-shaded, very low poly set with matching faces and palette; Peasant Walk is a smooth, chunkier, hooded figure holding a sword, and looks like it belongs to another game. **Final three: Tavern Man 1 (male villager), Tavern Woman 2 (female villager), Tavern Old man (peasant)**, all by François Espagnet, CC BY 4.0. Backups unchanged for the first two; for the peasant, the next backup is now P2 (Viking Framps Farmer), not yet downloaded or checked.

Picture credit (character-replacements-side-by-side.png): our own render (SmokinGames) of four models. Changes: posed in each model's own idle clip and rendered side by side. Left to right: "The Tavern - Man 1" by François Espagnet (https://sketchfab.com/3d-models/c7732b90f63841d2898f5af22cce3423), "The Tavern - Woman 2" by François Espagnet (https://sketchfab.com/3d-models/54fe4461037547828f945384f63c3e83), "The Tavern - Old man" by François Espagnet (https://sketchfab.com/3d-models/f9932a88070940edb0d1bac736e48aaa) and "Peasant Walk" by Tiarnan Jones (https://sketchfab.com/3d-models/e279c8bba68941088c6de68b7b7aeab7), each licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).

Still open: admitting them as bases (`character-recipes.mjs`, build, gates) and retiring the three Fuse characters, after the owner has seen them.
