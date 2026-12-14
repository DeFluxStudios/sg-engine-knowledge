# Saving and persistence: save slots, autosaves and a save format that survives releases

Written 8 Oct 2026, against engine v103. This page covers roadmap item 52 (roadmap/ranked.md:78): named save slots, autosave points set off by story actions, and a versioned save format that still loads after engine releases. It also covers how saves hold the story variables from the narrative replan (narrative/replan.md, sections 3.1 and 4). Outside pages were fetched on 8 Oct 2026 unless marked "search copy only". This page was written without access to the SmokinGames code. Its SmokinGames facts were since checked against the code at commit 2d9c5a4 (engine v106); see the corrections section at the end.

## 1. The idea in one paragraph

A save is one plain JSON object (JSON is a text format for data: lists, names and values). Its first fields say which save format it uses, which game it belongs to and which engine release wrote it. Its body holds the story variables, quests, inventory and position. Single-player browser games keep slots in IndexedDB, the browser's built-in database. Multiplayer games never trust a browser save: the Node game server owns the player record and the browser only shows it. When an older save is loaded by a newer engine, a chain of small "step migrations" upgrades it one version at a time. A step migration is a function that turns version N into version N+1.

## 2. Words used here

| Word | Meaning |
|---|---|
| Slot | One named place a save is kept, such as "Slot 1" or "Before the bridge". |
| Autosave | A save the game makes by itself, without the player asking. |
| Save format version | A whole number in the save that says how its fields are laid out. (Not the same as the editor's save stamp `_sgVersion`, which is a write time; see [studio-saving-and-server-run.md](studio-saving-and-server-run.md) section 2.) |
| Migration | Code that upgrades an old save to the current layout. |
| Checksum | A short number computed from the save's bytes. If the bytes change by accident, the number no longer matches. |
| Origin | The site's scheme, host and port, such as `https://smokingames.example`. Browsers set storage limits per origin. |
| Eviction | The browser deleting stored data by itself, usually when the disk is full. |
| Authoritative | The side whose copy wins in a disagreement. Here that is the game server. |

## 3. How others do it

### 3.1 Engines

| Engine | What it gives | Source |
|---|---|---|
| Unreal | A `USaveGame` class holds the fields to save. `SaveGameToSlot` or `AsyncSaveGameToSlot` writes it under a slot name and a user index. The docs suggest separate save classes for "globally-unlocked features" and "playthrough-specific game data". | [Unreal: Saving and Loading Your Game](https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine) |
| Godot | The tutorial marks objects to save ("Identify persistent objects"), turns each one into a dictionary and writes it as JSON or as binary (`store_var`). It warns that JSON files are larger and that JSON "only offers a limited set of data types", so other types must be converted. It also says loading logic "will need to be heavily customized". The fetched copy did not show advice on versioning saves, or on ConfigFile or Resource saves, so those are not claimed here. | [Godot: Saving games](https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html) |
| Unity PlayerPrefs | Stores strings, floats and whole numbers "without encryption". The docs say not to use it for sensitive data. On the web, Unity "stores up to 1MB of PlayerPrefs data using the browser's IndexedDB API". | [Unity: PlayerPrefs](https://docs.unity3d.com/ScriptReference/PlayerPrefs.html) |
| Unity Cloud Save | Stores "Player Data and Game Data" in the cloud, so players can reach their data across devices. Unity says this can "mitigate data loss when a player changes devices or re-installs a game". | [Unity Cloud Save](https://docs.unity.com/en-us/cloud-save) |
| Steam Cloud | Two ways to use it: the Cloud API, or Auto-Cloud, which syncs files from listed folders. The developer sets a byte quota and a file count per user. Steam advises splitting data that changes often from data that rarely changes, so the unchanged part "will not be re-uploaded after every session". | [Steam Cloud](https://partner.steamgames.com/doc/features/cloud) |

### 3.2 Story tools

| Tool | How story state is saved | Source |
|---|---|---|
| Ink | `_inkStory.state.ToJson()` returns the whole story state as one JSON string. `_inkStory.state.LoadJson(savedJson)` restores it. | [Ink: Running your ink](https://raw.githubusercontent.com/inkle/ink/master/Documentation/RunningYourInk.md) |
| Yarn Spinner | Variables live in a variable storage component. The built-in in-memory storage keeps values only while the game runs. The dialogue runner's `SaveStateToPersistentStorage` and `LoadStateFromPersistentStorage` write the variables to JSON and read them back, but only when the game calls them. The docs say the built-in storage will usually not scale to larger games, which should connect their own storage to their game state. Search copy only. | [Yarn Spinner: Variable Storage](https://docs.yarnspinner.dev/components/variable-storage/variable-storage) (search copy only) |

**For SmokinGames:** Ink and Yarn agree that story state is one block of data that the game saves next to its other data. Story variables are already declared in one list (`story.vars`, built in v106: `public/lib/sg-story-rules.js:12`) and already saved as one `story` block: in the browser inside the per-game profile (`public/lib/sg-story.js:8`, `:46-50`), on the server in `record.story` (`packages/game-server/story.js:8`, `:43`). So one `story` field in a save slot holds them all. Splitting saves the way Unreal does (unlocks per player versus one save per playthrough) fits too: achievements and unlocks live outside the slots, and story variables live inside them.

### 3.3 Browser storage

| Store | Limits and rules | Source |
|---|---|---|
| localStorage | Limited to 5 MiB of local storage and 5 MiB of session storage per origin (10 MiB at most overall) [checked 13 Dec 2026: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria]. It only stores text, and every call blocks the page until it finishes. | [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) |
| IndexedDB | A database in the browser that stores structured data and works without blocking the page. It shares the origin's large quota: in Chrome and Edge, "up to 60% of the total disk size". In Firefox, best-effort data is capped by a group limit (10 GiB on a 500 GiB disk in MDN's example), and persistent data can use up to 50% of the disk, now capped at 8 TiB [checked 13 Dec 2026: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria]. | [MDN: IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), [MDN quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) |
| OPFS | The origin private file system: files that are "private to the origin of the page and not visible" to the user, with "byte-by-byte file access". `createSyncAccessHandle()` gives fast file access from a worker. | [MDN: Origin private file system](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) |
| Eviction | Data is "best-effort" by default. When disk space runs low, browsers delete data from the least recently used origin first. Safari, with tracking prevention on, deletes script-made data from an origin that has had no click or tap "in the last seven days of browser use". Eviction deletes all of an origin's data at once, never just part of it. | [MDN quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) |
| `persist()` | `navigator.storage.persist()` asks for persistent storage and resolves to true if granted. Persistent data is deleted only when the user chooses to. Firefox shows the user a popup. `navigator.storage.persisted()` checks the current state. | [MDN: persist()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist), [web.dev: Persistent storage](https://web.dev/articles/persistent-storage) |

**For SmokinGames:** today a solo browser game keeps one profile per game in localStorage, key `sg_profile_<game>`, holding finished levels, achievements and (since v106) story variables, with no format version (`public/lib/sg-achievements.js:37-48`; `sg-story.js:8`). The bag and gear do not use localStorage: they go to the site's API (`/api/sg/items/save`, `/api/sg/gear/save`) or a game-state record, and are skipped in a server game (`public/lib/sg-items.js:359-382`). `sg-player-controller.js` uses localStorage only for the player's birthday (`:161-176`, `:341`). localStorage is too small for many slots with thumbnails, and it blocks the page. Move slots to IndexedDB, with one record per slot. Call `persist()` after the player's first manual save, not on page load, since that is a clear sign they want the data kept. Because Safari can delete everything after seven days, offer **Export save** (download a `.json` file) and **Import save**. A signed-in player can also have a copy on the server.

## 4. Save format and versioning

There is no single standard for this. The plan below is the common pattern: a version number plus step migrations, applied the way database migration tools apply them.

```js
{
  format: 3,                    // save format version, only ever goes up
  game: 'spring-island', gameVersion: 12,
  engine: 'v103',               // release that wrote it (packages/game-server/releases/v103/)
  slot: 'manual-1', name: 'Before the bridge', kind: 'manual', // or 'auto'
  savedAt: '2026-10-08T10:00:00Z', playSeconds: 5400,
  story: { vars: {...}, objectVars: {...}, seen: {...}, quests: {...} },
  player: { scene: 'slot-4', pos: [x, y, z], items: [...], stats: {...} },
  thumb: 'data:image/webp;base64,...',
  check: 'a1b2c3d4'            // checksum of everything above
}
```

- **Step migrations.** One file, `save-migrations.js`, has `migrate[1]` (turns format 1 into 2), `migrate[2]`, and so on. To load, run the steps from the save's format up to the current one, in order. Never edit an old step, only add new ones. Each step gets a test that uses a saved sample file.
- **Two version numbers.** `format` is owned by the engine (the field layout). `gameVersion` is owned by the game maker (a renamed variable or a removed quest). The Studio records maker changes, such as "renamed `met_elder` to `elder_met`", as game migrations, so old saves keep their progress.
- **Unknown fields are kept, not dropped.** An older engine that reads a newer save refuses with a clear message ("This save is from a newer version"). It never loads part of the save.
- **Pinned releases.** A game pinned to v103 keeps loading saves with v103 code. When the maker moves the game to a newer release, the migrations run once on load. Old slots stay readable, because each migration step only ever goes one version forward.
- **Checksum.** A checksum (for example SHA-256 through the browser's `crypto.subtle.digest`) catches damaged or half-written saves. Write to a temporary record first, then swap it in. A checksum does not stop cheating: the player can recompute it. Only the server can do that job.
- **Story variable defaults.** On load, add any declared variable that is missing using its `default`, and set aside (but keep) any saved variable that is no longer declared. This matches the replan's rule that new fields are optional (narrative/replan.md:27).

## 5. Who owns the save in multiplayer

| Mode | Owner | Slots |
|---|---|---|
| Solo, in the browser | The browser (IndexedDB), with export and import | Several manual slots, plus rotating autosaves |
| Solo, signed in | The server keeps a copy; the newest `savedAt` wins, and the player is asked when both changed | Same slots, synced like Steam Cloud |
| Server game (multiplayer) | The server. Built in v106: player-scope variables live in `player.record.story` (`packages/game-server/story.js:8`, `:43`); world and object variables are one state for the game server, saved through `persist.markWorld` on the same checkpoint (`persist.js:13-16`, `:53`; `game-server.js:1043`) | One live record per player. The browser cannot load a slot into a shared world. |

**For SmokinGames:** in a server game, a "save slot" is a server snapshot, not a browser file. Uploading a browser save into a shared world would let any player give themselves items or set story variables, which breaks the replan rule that "the server decides; the browser shows" (narrative/replan.md:7). Server snapshots can still use the same JSON format and the same migrations, so one loader serves both sides.

## 6. Autosave points from story actions

Add one action to the replan's "do" list: `{ save: 'auto', label: 'Reached the village' }`. It fits beside "set variable" and "go to slot" (narrative/replan.md:18). Rules:

- Autosaves rotate through 3 slots and never overwrite manual slots.
- Autosave never runs during a dialogue choice or a fight. It waits until the next calm moment, such as the dialogue ending.
- The engine also autosaves on quest stage change and on flow slot change, which a game maker can turn off in Studio > Game > Saving.
- In a server game, the same action tells the server to snapshot the player record.

## 7. Studio, by clicking

- **Game > Saving** tab: number of manual slots (default 3), autosave on or off per event, "Allow export/import", and "Ask to keep data" (calls `persist()`).
- A **Save point** item in the action picker, with a label field.
- **Load** and **Save** menus in the play preview, showing the thumbnail, name, play time and date. A **Test migration** button loads saved samples from older game versions.
- The replan checker (narrative/replan.md:230) gains one check: a game migration that renames a variable to a name that is not declared is an error.

## 8. Ranked list

| Rank | Work | Why | Effort |
|---|---|---|---|
| 1 | Save format with `format`, `gameVersion`, `engine`, and `save-migrations.js` with tests | Everything else depends on it; without it, a release breaks old saves | M |
| 2 | Move browser saves from localStorage to IndexedDB slots, with a one-time import of the old keys | Room for slots; no page stalls | M |
| 3 | `story` block in the slot format (variables, object variables, seen counts, quests) with default filling | Partly built: the story block already survives reload in the per-game profile, and defaults are filled on load (`sg-story.js:46-50`); what is missing is slots and a format version | S |
| 4 | `save` action and automatic autosave on quest stage and slot change | Players lose less progress | S |
| 5 | Export and import, plus `persist()` after the first manual save | Protects against Safari's seven-day rule and full disks | S |
| 6 | Studio Saving tab, Load and Save menus with thumbnails | Game makers set it up by clicking | M |
| 7 | Checksums and safe write (temporary record, then swap) | Catches damaged saves | S |
| 8 | Signed-in sync of solo saves to the server, newest wins, ask on conflict | Same save across devices, Steam Cloud style | L |
| 9 | Server snapshots for multiplayer using the same format | One loader and one set of migrations | M |

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Browser saves are not "scattered across localStorage".** Only the per-game profile (`sg-achievements.js:37-48`) and the birthday keys (`sg-player-controller.js:161-176`) use it. `sg-items.js` saves the bag and gear to the site's API or a game-state record (`:359-382`), not localStorage.
- **Story variables already persist (v106).** Browser: inside the profile (`sg-story.js:8`, `:46-50`), with declared defaults filled in on load. Server: `record.story` per player (`story.js:8`, `:43`) and one world state through `persist.markWorld` (`persist.js:13-16`). Section 3.2's and section 5's references to the replan now point at the code. Rank 3 is partly built.
- **Still true:** no named slots, no autosave action, no save format version, no migrations, no export or import, no `persist()` call.
