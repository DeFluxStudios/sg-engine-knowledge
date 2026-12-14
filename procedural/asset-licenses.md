# Asset licenses for a game engine asset library

Research notes, checked 9 Oct 2026. This is not legal advice; ask a lawyer before relying on it for a real release.

**Words used here.** A *license* is the permission the creator gives you to use their work. *Attribution* means naming the creator in the way the license asks. *Share-alike* means changed versions must go out under the same license. *Redistribute* means handing the file itself to other people (for example, shipping it inside a game download or an asset library). A *derivative* or *adaptation* is a changed version of the work.

## 1. The licenses one by one

### CC0 (Creative Commons Zero)
- The creator gives up all their rights as far as the law allows. You can copy, change, sell and redistribute without asking and without credit ([CC0 legal code](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)).
- Where giving up rights is not legally possible, a "fallback" license kicks in that still allows the same uses ([CC0 legal code, section 3](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)).
- Credit is not required, but crediting is still good practice and helps you trace where a file came from.

### CC BY 4.0 (Attribution)
- Any use is allowed, including commercial use and changes, as long as you give credit when you share it ([CC BY 4.0 legal code, section 3(a)](https://creativecommons.org/licenses/by/4.0/legalcode.en)).
- What the credit must contain: the creator's name (as they ask), any copyright notice, a note naming the license plus a link to it, a link to the original where practical, and a note if you changed it ([same, section 3(a)(1)](https://creativecommons.org/licenses/by/4.0/legalcode.en)).
- Creative Commons sums this up as **TASL**: Title, Author, Source, License. In 4.0 the title is optional ([CC recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)).
- **Where to put the credit:** the license allows "any reasonable manner based on the medium", and says a link to a page holding the details can be enough ([CC BY 4.0, section 3(a)(2)](https://creativecommons.org/licenses/by/4.0/legalcode.en)). For a game, a credits screen or credits page that players can reach is the usual answer.
- If the creator asks you to remove their credit, you must do so where practical ([same, section 3(a)(3)](https://creativecommons.org/licenses/by/4.0/legalcode.en)).

### CC BY-SA 4.0 (Attribution-ShareAlike)
- Same credit rules as CC BY, plus: if you share a changed version, it must use the same license (or a compatible one), and you may not add extra terms or copy protection that block those rights ([CC BY-SA 4.0 legal code, section 3(b)](https://creativecommons.org/licenses/by-sa/4.0/legalcode.en)).
- **The trap:** if a developer edits a BY-SA model and ships the edited model, that model must be BY-SA too. An engine that lets people remix library assets and then sell them under its own license, or lock them with DRM (copy protection), clashes with this. Keep BY-SA assets clearly labeled and kept apart, or leave them out.

### CC BY-NC 4.0 (Attribution-NonCommercial)
- "NonCommercial" means "not primarily intended for or directed towards commercial advantage or monetary compensation" ([CC BY-NC 4.0 legal code, section 1](https://creativecommons.org/licenses/by-nc/4.0/legalcode.en)).
- **The trap:** a paid game, a game with ads or in-game purchases, or a monetised engine is very likely commercial. NC assets are risky in any library meant for shipping games. Best kept out, or marked "not for commercial games".

### MIT
- You may use, copy, change, sell and redistribute, as long as the copyright notice and the license text are included "in all copies or substantial portions of the Software" ([MIT license, opensource.org](https://opensource.org/license/mit)).
- Written for code, but sometimes used for assets. Practical rule: ship the MIT text with the asset and list it on the credits page.

### Apache 2.0
- When redistributing you must: give a copy of the license, mark changed files with a prominent notice, keep existing copyright and attribution notices, and if the work has a `NOTICE` file, carry its attribution notices into your release (in a NOTICE file, the documentation, or a third-party notices screen) ([Apache License 2.0, section 4](https://www.apache.org/licenses/LICENSE-2.0)).
- Apache also has a how-to guide for assembling the LICENSE and NOTICE files ([Apache: assembling LICENSE and NOTICE](https://infra.apache.org/licensing-howto.html)).

### Sketchfab Standard and Editorial
(The Sketchfab help pages load but their text is drawn in by scripts, so the points below were checked from search copies only.)
- **Standard:** use worldwide, on any medium, commercial or not, including in changed works; but you may not let others use the model as a stand-alone item, for example by reselling it, sub-licensing it or offering it as a download ([Sketchfab store license FAQ](https://help.sketchfab.com/en/articles/16152225-store-license-usage-faq), search copy only).
- **Editorial:** only for news or public-interest works; no commercial or promotional use; edits only if the editorial nature is kept ([same](https://help.sketchfab.com/en/articles/16152225-store-license-usage-faq), search copy only). Not suitable for a game asset library.
- **Asset library trap:** the "no stand-alone use" rule means a Standard model can be inside a game, but cannot be put in a library where other developers download the raw file.
- Free Sketchfab models may be CC licensed or Standard; check each one ([Sketchfab: choosing your model's license](https://help.sketchfab.com/en/articles/16152221-choosing-your-model-s-license), search copy only).

### Fab (Epic Games)
- Fab's license page refused automated download (HTTP 403), so it was not checked. Read it by hand before importing any Fab asset: https://www.fab.com/eula.

## 2. AI training clauses
- Creative Commons says its licenses allow reuse in any situation that needs copyright permission, including new technologies such as training AI, as long as the license conditions are kept; no extra permission is needed from a copyright point of view ([CC FAQ, "Artificial intelligence and CC licenses"](https://creativecommons.org/faq/)).
- Sketchfab has a **NoAI** tag meaning "not to be used for generative AI data collection". For Standard-licensed models it stays contractually binding after download; for CC-licensed models only the CC license applies once the file leaves Sketchfab ([Sketchfab blog, 21 Nov 2023](https://sketchfab.com/blogs/community/restricting-generative-ai-use-of-free-models)).
- Practical rule: record the NoAI tag in the library's metadata and never feed those files to any training or generation tool.

## 3. Platforms
- **Roblox:** Creator Store assets must follow the Community Rules, Terms of Use and intellectual property rules on copyright, or the asset and account may be moderated ([Roblox Creator Store docs](https://create.roblox.com/docs/production/creator-store)). Roblox's Terms of Use page refused automated download (HTTP 403); search summaries say uploaders grant Roblox a broad license over uploaded content (search copy only, from a third-party summary: [ConductAtlas](https://conductatlas.com/platform/roblox/roblox-terms-of-use/user-content-license-grant/)). That broad grant may conflict with share-alike or Sketchfab "no stand-alone" terms; check before uploading third-party assets.
- **itch.io:** publishers affirm they have the right to upload and sell their content and that itch.io and its users can use it without violating anybody else's rights; infringing content may be removed ([itch.io Terms of Service, section 4](https://itch.io/docs/legal/terms)).
- **Steam:** the Content Survey asks you to disclose AI use. "Pre-Generated" content made with AI tools during development is reviewed like any other content, and you promise Valve it is not illegal or infringing. "Live-Generated" content made while the game runs also needs a description of your guardrails ([Steamworks: Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)).

## 4. SmokinGames notes (checked against smokingames commit 2d9c5a4)
- **"CC0 libraries already in the repo"** (procedural/models-without-ai.md:35). **Partly.** The model catalog says "All models CC0 (Public Domain)" (data/academy/models/catalog.json:4), but its own source records say otherwise: Khronos is "CC0 / various" (catalog.json:8) and the character bases are "CC BY 4.0" (catalog.json:533). Kenney packs ship a License.txt each (data/academy/models/kenney-raw/*/License.txt) and are CC0. The flora library is 7 CC0 and 12 CC BY 4.0 (public/sg-assets/flora/credits.json). [license-verification.md](license-verification.md) lists 8 Poly Haven items: `polyhaven-jacaranda` has a license record but no credits row (asset-inventory.md:163, :199-221). It is CC0, so no credit is legally missing.
- **Character Forge part catalog** (models-without-ai.md:44). **Partly.** public/forge/forge-ui.js:97 is an inspector row (Slot, Height, Triangles), not license data. The parts in public/sg-assets/parts/ (for example arteart-female-*.glb) are cut from the Sketchfab character bases credited in public/sg-assets/characters/credits.json (17 "CC Attribution", 1 CC0). The parts folder has no credits or license file of its own.
- **Credits page, LICENSE/NOTICE files, per-asset license records.** **Partly.** A /credits page exists and is rendered on the server (src/services/CreditsService.js:95-101, src/views/public/credits.html:30-31). A fixed "Credits" link is added to every tier-1 game page (gameserver.js:793, via CreditsService.js:105-109) and baked into tier-2 live copies (src/services/LiveSnapshot.js:176-187). The page lists only flora (CreditsService.js:25-28, 31-43). Per-asset records exist for flora and characters (credits.json files) and for each Sketchfab import (license-record.json, src/services/FloraForgeService.js, Sketchfab add path). There is no LICENSE or NOTICE file at the repo root.
- **Raw asset download.** **Confirmed that it is possible.** /sg-assets is served as plain static files (gameserver.js:650-652) and developer trees are served publicly at /sg-dev-flora (gameserver.js:725). Anyone can fetch the GLB files. The Sketchfab import accepts only CC0 and CC BY (tools/sketchfab-client.js:22-29, FloraForgeService.js Sketchfab add, error "Only CC0 and CC BY models can be added"), so Sketchfab Standard and BY-SA files do not get in that way.

### Compliance risks found

> **Historical (13 Dec 2026):** this list describes the engine as of commit 2d9c5a4. Risks 1, 2, 3 and 9 were later reported fixed, and risk 2 was written from memory and gave BrainStem the wrong license (it is under the Poser EULA, not CC BY). For the current state see the "Local check answers" and "Done in SmokinGames" parts of [license-verification.md](license-verification.md).

1. **Risk: character credits missing from /credits.** CreditsService reads only flora (CreditsService.js:20, 25-28). The 17 CC BY character bases (public/sg-assets/characters/credits.json) and the parts cut from them (public/sg-assets/parts/) are never shown to players.
2. **Risk: Khronos models have no credits at all.** Several Khronos sample models are not CC0. From memory, to be confirmed against each model's metadata in the Khronos repo: Fox (rig CC BY 4.0), Sponza, BrainStem, MosquitoInAmber (CC BY), and DamagedHelmet (originally CC BY-NC; check the current record before any commercial use). All are in data/academy/models/khronos/, listed in catalog.json from line 8. There is no credits file for them.
3. **Risk: wrong license label.** catalog.json:4 says "All models CC0", which contradicts lines 8 and 533. A developer reading it would skip attribution.
4. **Risk: "Modified" note missing.** CC BY 4.0 requires saying an asset was changed. Flora is re-meshed into LOD files, characters are cut into parts and rescaled, and files are re-encoded as Draco and KTX2. The credit rows have no "modified" field (CreditsService.js:88-91).
5. **Risk: no license link.** The rows show the license as plain text such as "CC BY 4.0" or "CC Attribution" without the license URL (CreditsService.js:89). CC BY asks for a link or URI to the license. "CC Attribution" in characters/credits.json also gives no version.
6. **Risk: per-game narrowing can drop credits.** With ?game=, shared credits are filtered to flora named on the page (CreditsService.js:73-78). A game that names one flora id but also scatters others through a biome preset shows only the named one. The comment at lines 10-14 covers only the case with no names.
7. **Risk: credits link only in browser games.** The link is added to pages served through the platform. Exports and builds that leave the platform (store submissions, mobile builds) carry no credits unless they keep the page. Not checked further here.
8. **Risk: the "Own work" license is trusted.** A Flora Forge upload marked "own" (FloraForgeService.js:43, 237-245) is not checked. A developer could upload a Sketchfab Standard, BY-SA or NC model as their own work and it becomes publicly downloadable at /sg-dev-flora.
9. **Risk: no third-party notices.** No LICENSE or NOTICE file and no notices section on /credits for MIT and Apache code libraries (for example three.js and the Draco and KTX2 decoders).
10. **Low risk: Sketchfab import is sound.** Only the cc0 and by slugs pass (tools/sketchfab-client.js:22-29), the check runs on metadata the server fetches itself, and a license-record.json is saved. CC BY Sketchfab models still allow raw redistribution, so public download is allowed for these.

## 5. Checklist

**Asset library**
- [ ] Every asset has a record: title, author, source link, license, license version, "modified?" flag, NoAI flag.
- [ ] Allow by default: CC0, CC BY, MIT, Apache 2.0.
- [ ] Label and keep apart: CC BY-SA (changed versions must stay BY-SA, no DRM).
- [ ] Block or mark "not for commercial games": CC BY-NC.
- [ ] Block from raw download: Sketchfab Standard (no stand-alone use). Block entirely: Sketchfab Editorial.
- [ ] Ship license texts and any Apache NOTICE contents with downloads.
- [ ] Record changes made to each asset.
- [ ] Never use NoAI-tagged files in any training or generation tool.
- [ ] Have a way to remove a credit or an asset when a creator asks.

**Credits page**
- [ ] One entry per credited asset in TASL form: "Title" by Author (link to source), licensed under License (link), "modified" if changed.
- [ ] Reachable from the game (menu or credits screen) and from the store page or website.
- [ ] A third-party notices section holding MIT and Apache texts and NOTICE contents.
- [ ] Optional thanks to CC0 creators.
- [ ] Steam: Content Survey AI disclosure filled in where AI tools were used.
