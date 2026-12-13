# mmobuilder: asset-oriented programming and attribution

Checked 10 Oct 2026. SmokinGames at commit `481b2a2`. mmobuilder has no git history, so its citations are paths in the working copy the inner `mmobuilder/` folder of the MMOBuilder working copy (the inner copy that the docs call live), read only.

**Words used here**
- **Asset-oriented programming**: the asset carries its own behavior. A model file brings its scripts, effects and data with it, so placing the asset places the behavior too. You don't wire it up again in each game.
- **Attribution**: naming who made a work, under which license, and what was changed. The CC BY license requires this.
- **Provenance**: the chain of where a thing came from. For a remix (a new asset built from other assets), that means every source asset.
- **userData**: a free-form box of data that three.js lets you attach to any object. The GLB exporter writes it into the file and the importer reads it back.

## Short answer

The behavior half of the idea is real in mmobuilder and worth bringing across: assets carry scripts, effects and voxel data inside the GLB. The "generous attribution" half isn't in the code. I searched the whole tree (excluding node_modules) for `attribution`, `provenance`, `remix`, `fork`, `derived`, `license`/`license` and `credit`, and none of them names an attribution system. What exists is a single `author` or `seller` name on an asset, and remixes drop it. So the attribution model would need designing fresh. SmokinGames is already further along on that half (section 4).

## 1. How mmobuilder assets carry behavior

| What travels with the asset | Where it is stored | Evidence |
|---|---|---|
| Per-object scripts, one per hook (for example "on update") | `userData.clientScripts`, a map from hook name to code | Compiled and sandboxed per object: `public/js/unified-script-manager.js:70-93` |
| Scripts start when the asset is placed in the editor | the editor reads `clientScripts` on place and on restore | `public/js/editor.js:511-512`, `public/js/editor.js:882-883` |
| Scripts start in the played game too | the play client does the same | `public/js/game-client-api.js:45-51` |
| A generated creature ships with its own logic script | Tissue Forge writes `clientScripts` onto the creature | `public/js/tissue-forge-manager.js:3640`, `public/js/tissue-forge-manager.js:5329` |
| Effects, with triggers that react to other effects on the same object | `userData.effects` | `public/js/effect-triggers.js:554-557` |
| Custom shaders, with texture paths | `userData.customShaders` (base64 JSON) per mesh | `public/js/AssetSystem.js:43-45`, `public/js/AssetSystem.js:153-176` |
| Voxel (block) data and general metadata | root `userData.voxelData` and `userData.metadata` | Export `public/js/AssetSystem.js:116-122`, `:186-190`; import `public/js/AssetSystem.js:28-38` |

So one GLB file holds the mesh plus its code, effects, shaders and blocks. That is the "good bone".

## 2. How mmobuilder recorded who made what

| Record | Fields | Evidence |
|---|---|---|
| Marketplace asset on disk | `id, name, price, type, seller` (display name), `sellerId`, `file`, `private`. No license, no source, no parent | Written at `server/commerceManager.js:158-167`; a real example is `marketplace/068b31d3-d256-4b9a-ac0a-60fa48d44607/test_voxel_asset_1767324780943/asset.json` |
| Built-in assets | `seller: 'system'` | `server/commerceManager.js:49-51` |
| Built-in effects | `author: 'System', version` | `public/js/unified-effects-manager.js:156` and the entries after it |
| Published game | `author: user.username, sellerId` | `public/js/editor.js:2198-2205` |
| GLB metadata | the comment says "name, type, author"; nothing checks or shows it | `public/js/AssetSystem.js:118` |
| Buying | moves money and adds the id to the buyer's inventory; nothing about license or credit | `server/commerceManager.js:83-103` |

**What happens on a remix.** "Import a marketplace asset" in the Asset Creator merges the asset's voxels into the creator's current work one block at a time, or adds the model to the scene (`public/js/asset-creator.js:2472-2541`, merge at `:2515`, add at `:2529`). Nothing records where those blocks or that model came from. When the result is published, it goes out under the new seller alone (`server/commerceManager.js:158-167`). So credit stops at the first remix.

**How it was displayed.** Only as the seller name on a marketplace card. There is no credits page and no in-game credit.

## 3. SmokinGames today

| Piece | What it does | Evidence |
|---|---|---|
| Credits page `/credits` | One row per credited work, in the form CC BY asks for: title, author, license with version and link, source link, and a note of what we changed | `src/services/CreditsService.js:1-35` |
| Plain "what we changed" notes | "Modified: cut into parts", "... put together as a new animal", "remeshed, resized, compressed" | `src/services/CreditsService.js:53-59` |
| Parts credited to the body they were cut from | A part's credit is inherited from its base body (an early form of following a remix) | `src/services/CreditsService.js:195-206` |
| Mixed creatures name every source | `mixedFrom` lists the animals a creature was put together from | `src/services/CreditsService.js:208-210` |
| Per-game credits | `?game=<slug>` keeps only what that game uses. When it can't tell, it keeps the whole group: "showing too much attribution is harmless where showing too little breaks the licence" | `src/services/CreditsService.js:27-34`, `:185-187` |
| Unverified licenses are never guessed | A row is marked Unverified unless our own records state its license | `src/services/CreditsService.js:19-25` |
| Flora Forge declarations | An upload needs a license (CC0, CC BY or own work) plus a ticked own-work declaration. We keep who ticked it and when, for good | `src/services/FloraForgeService.js:43`, `:242-276` |
| Gate | `tools/credits-page-test.js` checks C1 to C13: every group has rows, each license has its link, changes are noted, ?game= narrowing works | `tools/credits-page-test.js:1-41` |

**Gaps on the SmokinGames side**
- A character a developer builds in the Character Forge isn't resolved to its parts. The page keeps the whole group as a fallback (`src/services/CreditsService.js:31-34`). That's safe, but not precise.
- Developers can't share or remix each other's assets, so credit never follows a developer-to-developer remix. It only follows our own pipeline (part to body, creature to its source animals).
- Behavior doesn't travel with an asset: Story, Talk and Use are set up in the scene, not packed into a reusable asset. I didn't find a "packaged behavior" field in this pass. Treat this as unconfirmed until someone checks it against the Studio save format.

## 4. Side by side

| Question | mmobuilder | SmokinGames |
|---|---|---|
| Does the asset carry code? | Yes: scripts, effects, shaders, voxels inside the GLB | No; behavior lives in the scene |
| License recorded? | No | Yes, verified or marked Unverified |
| Source link? | No | Yes |
| Credit follows a derivation? | No; lost on import | Yes for our own pipeline (parts to body, creature to its sources); no for developer remixes |
| Shown to players? | Seller name on the store card | `/credits` page, per game, linked from every played game |
| Declaration of own work? | No | Yes, with who and when (Flora Forge) |

## 5. Proposal: "Kits", assets that bring their behavior and their credits

Take the behavior idea from mmobuilder and the attribution rules from SmokinGames, and join them in one record. The owner's rules apply: words not icons, labels without blurbs, open-ended When/If/Do rather than fixed dropdowns, and every engine feature a Studio choice with a default.

**Data (one file per kit, next to the model)**

| Field | Meaning |
|---|---|
| `model` | the GLB |
| `behavior` | When/If/Do rules, the same builder the Studio already uses. Not raw code, so the server can run it under server authority |
| `credit` | title, author, license, source link, declaration (same shape as the Flora Forge credit, `src/services/FloraForgeService.js:261-266`) |
| `madeFrom` | the kits or assets this kit was built from, each with what was changed ("recolored", "cut", "merged blocks") |

**The rule that makes attribution "generous":** a kit's credits are its own credit plus the credits of everything in `madeFrom`, followed all the way back. Publishing is refused if any link in that chain lacks a license that allows remixing. `/credits?game=` already works this way for parts (`src/services/CreditsService.js:195-206`), so the rule extends from the parts case to any kit.

**Where it lives:** as tooling inside the existing Forges, not a new Forge. Every Forge gets a **Save as kit** button, and placing a kit is just placing a model from the catalog. A separate Kit Forge would only be worth building later, if kits start combining many sources.

**Plain-labeled sketch.** This panel shows only when a kit is selected, and the extra detail opens on request.

```
Kit: Market Stall                                   [Save as kit]

  Behavior
    When  player is in Talk range
    Do    open shop "Fruit"                         [Add rule]

  Credits
    Made by      Ana R.        License  CC BY 4.0   Source  link
    Made from    Wooden Cart (Kenney, CC0) - recolored
                 Fruit Crate (P. Lee, CC BY 4.0) - merged
                                                    [Show all sources]
  Can be remixed   Yes
```

- No icons; every control is a word.
- **Show all sources** opens the full chain only when asked. This is progressive disclosure: the detail is there but folded away.
- Defaults: a new kit's license is the most restrictive one in its chain, and its author is the developer.
- The Studio's existing problem checker gets two new messages, for example "Fruit Crate has no license" and "Wooden Cart does not allow remixing".

**Steps and size**

| Step | Work | Effort |
|---|---|---|
| 1 | Add credit and `madeFrom` to the Character Forge's saved characters, so `/credits?game=` lists the exact parts, not the whole group | Small: the parts-to-body mapping already exists |
| 2 | Kit file, with Save as kit and Place kit; behavior as When/If/Do rules | Medium |
| 3 | Follow the chain on `/credits` and refuse a publish with an unlicensed link; extend `tools/credits-page-test.js` with a kit-of-kits case, shown failing first | Small to medium |
| 4 | Share kits between developers (a library), with credit across developers | Larger; needs an owner decision on a shared library |

Not recommended: copying mmobuilder's raw `clientScripts`. That code is compiled in the browser (`public/js/unified-script-manager.js:70-93`), so it can't run under the server authority SmokinGames uses for NPCs, combat and dialogue, and it would hide behavior in code, against the no-jargon goal.
