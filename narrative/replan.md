# Replan: storyline, quests, dialogue and event triggers

Written 8 Oct 2026, against engine v103. Built from `smokingames/narrative-today.md` (what exists, with file:line) and `narrative/how-others-do-it.md` (how Ink, Yarn, articy, Dialogic, RPG Maker, the Creation Kit, Unreal, Unity and Roblox do it). SmokinGames paths are relative to the SmokinGames repository root. The file:line references were taken from those two pages; they were rechecked against commit 2d9c5a4 (engine v106) on 8 Oct 2026, and moved ones are fixed in place.

**Status at commit 2d9c5a4 (engine v106).** Step 0 is built (v105): Studio goals and achievements work on the game server. Step 1 is built (v106): `story-rules.js` shared by browser and server (`public/lib/sg-story-rules.js`, byte copy `packages/game-server/story-rules.js`), `story.vars`, and a Story section in the Studio with variables, Test a condition and Problems (`src/views/developer/studio.html:13042-13068`). Part of step 2 is built: choices carry actions (`dialogue.js:12`), but nodes and choices have no conditions. Achievements are already rules (section 3.10). Steps 3 to 11 are not built; the story editor design (`narrative/story-editor-design.md`) now supersedes the Studio UI in section 5. **Status update (13 Dec 2026):** the status above is v106. Later releases built most of the steps: the story checker (v117), triggers (v118), NPC pages (v119), quests with a quest log (v120), the dialogue graph view and flow exits (v121), and camera shots and sequences (v115); dialogue conditions were seen at v203. See the status lines in [ranked.md](../roadmap/ranked.md). This page does not record which data shape was shipped.

## 1. The idea in one paragraph

Today a story is five pieces joined only by code: flow slots, goal-zone objectives, dialogue trees, scripts on models and four fixed achievement types (narrative-today.md, "The short version"). The replan joins them with **one shared state** (named story variables), **one condition shape** (an "if" list), **one action shape** (a "do" list) and **one event list** (named things that happen). Dialogue, quests, triggers, NPC pages, achievements and flow exits all read and write those four things. The same rules file runs in the browser and on the game server, the way `packages/game-server/stat-rules.js` and `public/lib/sg-stat-rules.js` already share stat rules. The server decides; the browser shows. Everything can be built by clicking in the Studio (the Spring Island rule). A text view is an extra, never the only way.

Every rule-based tool reduces to **when** (an event), **if** (conditions), **do** (actions) (how-others-do-it.md, section 3.6). That is the whole design.

## 2. Words used here

| Word | Meaning |
|---|---|
| Story variable | A named value saved per player or per world: on/off, a number or a short text. Example: `met_elder`. |
| Scope | Who owns a variable: **player** (each player has their own), **world** (shared by everyone in a server game), **object** (belongs to one NPC or chest, like RPG Maker self switches). |
| Condition | One test, such as "variable `met_elder` is on" or "player has 3 Wolf Pelts". |
| Action | One thing to do, such as "give item", "set variable", "start dialogue", "go to slot". |
| Event | A named thing that happened, such as `trigger.enter`, `npc.killed`, `dialogue.ended`. |
| Trigger | A rule: when an event happens, if conditions pass, do actions. |
| Quest | A list of numbered stages; each stage has goals the player sees and journal text. |
| Page | One version of an NPC or prop: its conditions, what it says, its look. The highest page whose conditions pass is the one in use (RPG Maker MZ event pages). |
| Line id | A stable id for each line of dialogue, kept apart from its text, so translations and voice files attach to it. |

## 3. Target data model

All new fields are optional. A game pinned to v103 loads the v103 snapshot and never sees them; a newer game with no new fields behaves exactly as today. Release pinning requires this.

### 3.1 Story variables (new)

```js
sgGame.story = {
  vars: {
    met_elder:   { type: 'bool',   scope: 'player', default: false, label: 'Met the elder' },
    wolves_left: { type: 'number', scope: 'world',  default: 10 },
    chosen_side: { type: 'text',   scope: 'player', default: '', options: ['north', 'south'] }
  }
}
```

- Every variable is declared once, in one list. A condition or action that names an undeclared variable is a checker error (the Unreal Gameplay Tags idea: a central list catches typos).
- Visit memory is free: every dialogue node and quest stage records "seen" and a count, readable as `seen: 'tree.node'` (Ink read counts, Yarn visit counts). "Have we met?" needs no variable.
- Object scope is saved as `objectVars[modelId][name]`, so "this chest is open" needs no global name.
- Server: player-scope values live in `player.record.story` (built: `packages/game-server/story.js:8`, `:43`), beside `player.record.dialogueChoices` (`packages/game-server/dialogue.js:56`); world scope is one state for the game server, saved through `persist.markWorld` (`persist.js:13-16`). Single player in the browser: the same shape inside the per-game profile `public/lib/sg-achievements.js:1-22` already keeps.

### 3.2 Conditions (new, shared)

```js
if: { all: [
  { var: 'met_elder', is: true },
  { item: 'wolf_pelt', atLeast: 3 },
  { quest: 'wolves', stage: { atLeast: 20 } },
  { stat: 'level', atLeast: 5 },
  { seen: 'elder.greeting' },
  { any: [ { var: 'chosen_side', is: 'north' }, { var: 'pardoned', is: true } ] }
] }
```

Kinds: `var`, `item`, `resource`, `stat`, `quest`, `seen`, `objective`, `time` (the server world clock, packages/game-server/worldclock.js:1-10), `inZone`, `random` (a chance, seeded on the server). Joined by `all`, `any`, `not`. One evaluator file, `story-rules.js`, used by both sides. Today's `flag` effect (dialogue.js:10-11) sets the story variable of the same name (built in v106), so old configs keep working. As built, the kinds are `var`, `item`, `resource`, `stat`, `seen`, `objective`, `levelWon`, `allLevelsWon`, `time`, `random`, joined by `all`, `any`, `none` (`sg-story-rules.js:39-55`); `quest` and `inZone` are not built.

### 3.3 Actions (new, shared; extends today's dialogue effects)

Today's choice effects `{ type: 'resource'|'item'|'stat'|'flag', ... }` (dialogue.js:10-11) are kept unchanged. As built in v106 the action kinds are `setVar`, `addVar`, `toggleVar`, `giveItem`, `takeItem`, `giveResource`, `setStat`, `unlockAchievement`, `completeObjective`, `gotoSlot` and `startDialogue` (browser only), each with a runs-on mark (`sg-story-rules.js:63-75`). New kinds:

| Action | Fields | Runs on |
|---|---|---|
| `setVar`, `addVar` | name, value | server |
| `giveItem`, `takeItem`, `resource`, `stat` | as today | server |
| `startDialogue` | tree, node, speaker model | server picks, browser shows |
| `questStart`, `questStage`, `questFail` | quest, stage | server |
| `spawn` | a spawn group (today's groups, sg-spawn-manager.js:3) | server |
| `gotoSlot` | flow slot id | server (flow.js:1-12 already owns moves) |
| `show`, `hide`, `enable`, `disable` | model id | server, sent to everyone |
| `playSound`, `particles`, `camera` | preset, target | browser only |
| `showText` | line id, as a notice or subtitle | browser |
| `wait` | seconds | server |
| `runScript` | name of a game-level script | where its hook runs today (script-host.js:1-24) |

Each action kind carries a fixed "runs on" mark, and the Studio shows it beside the action (5.6). That fixes today's trap where a script works in single player and silently does nothing in a server game (narrative-today.md section 4).

### 3.4 Events (one list, mostly naming what exists)

One list of event names, each with its arguments. Many already fire: `sg:objectiveComplete`, `sg:dialogueEnd` (sg-dialogue-manager.js:17-20), the 12 model hooks (sg-entity-manager.js:20), the sound-on-event list (studio.html:3319-3351), zone legs (zones.js:1-14). Built in v106: `level.won`, `level.lost`, `objective.done`, `var.changed`, `item.gained`, `resource.gained`, `npc.killed`, `achievement.unlocked` (`sg-story-rules.js:78-87`). New: `trigger.enter`, `trigger.leave`, `interact` (press to use), `quest.stageReached`, `timer`, `scene.started`, `item.picked`. (`var.changed` and `npc.killed` were listed here too, but they were already built in v106.) On the server, `progress.js` counts any named event (progress.js:19-23), and since v105 achievements are decided by `story.js` from events with the shared rules (progress.js:4-6).

### 3.5 Triggers (new)

> Superseded (13 Dec 2026): the later design in [story-editor-design.md](story-editor-design.md) section 2.3 uses a different shape (`story.beats`, whose action list is `then`, with each action still named by `do`, and `runs` in place of `once`). Which shape v118 shipped is not recorded here.

```js
scene.triggers = [{
  id: 'tr_gate', label: 'Gate opens',
  when: { event: 'trigger.enter', volume: 'vol_gate', who: 'player' },
  if:   { all: [ { quest: 'wolves', stage: { atLeast: 30 } } ] },
  do:   [ { show: 'gate_open' }, { hide: 'gate_closed' }, { playSound: 'creak' } ],
  once: 'perPlayer'   // 'perPlayer' | 'perWorld' | 'always'
}]
```

Trigger volumes are new models with url `__trigger_volume__`, a box or a circle, the same pattern as today's `__goal_zone__` (studio.html:12479). They are dragged and sized in the viewport, and the same handles replace the six typed numbers on zone legs (studio.html:8357-8370, `sgSetLegAABB`). The server checks entry each tick, as `zones.js` already does for legs and ports.

### 3.6 Quests (new; today's objectives become stage goals)

> Superseded (13 Dec 2026): the later design in [story-editor-design.md](story-editor-design.md) section 2.3 keeps quests in `story.quests`, with stages as a list of `{ n, journal }` instead of an object keyed by number. Which shape v120 shipped is not recorded here.

```js
sgGame.quests = { wolves: {
  id: 'wolves', title: 'line:q_wolves_title', giver: 'npc_elder', scope: 'player',
  stages: {
    10:  { journal: 'line:q_wolves_10', goals: [ { type: 'talk', npc: 'npc_hunter' } ], next: 20 },
    20:  { journal: 'line:q_wolves_20', goals: [ { type: 'kill', group: 'wolves', count: 5 } ],
           onEnter: [ { spawn: 'wolves' } ], next: 30 },
    30:  { journal: 'line:q_wolves_30', goals: [ { type: 'reach', volume: 'vol_gate' } ], next: 100 },
    100: { journal: 'line:q_wolves_done', complete: true, onEnter: [ { giveItem: 'bow', qty: 1 } ] },
    900: { journal: 'line:q_wolves_fail', failed: true }
  },
  timeLimitSec: null
}}
```

- Numbered stages with gaps between them, so stages can be inserted later (Creation Kit). A stage moves on when all its required goals are done, or when an action says `questStage`.
- Goal types: `talk`, `kill`, `collect`, `reach`, `herd` (today's NPCs-into-goal-zone, sg-spawn-manager.js:268-288), `capture`, `survive`, `escort`, `use`, `condition` (built in v106 as an objective that completes on a condition, objectives.js:6-11). Optional goals carry `optional: true`.
- Today's `scene.objectives[]` (studio.html:12479-12482) load as one single-stage quest per scene with `herd` goals, so every existing game still works. The win and lose slots become `onComplete: [gotoSlot]` and `onFail: [gotoSlot]`.
- Roles (Creation Kit aliases: "the courier" filled when the quest starts) come later.

### 3.7 Dialogue (kept, extended)

Today's tree `{ id, label, startNode, nodes: { id, speaker, text, portrait, autoNext, choices: [{ text, next }] } }` (studio.html:16136-16137) stays. Added, all optional:

- `node.if`, `choice.if`: hide unless it passes. `choice.showLocked: true` shows it grayed instead.
- `node.do`, `choice.do`: action lists. Built for choices in v106 as `choice.actions`; `repeatable` stays (dialogue.js:47, `:60`).
- `node.speaker` may name an NPC model, so name and portrait come from the NPC or its Forge character. Free text still works.
- `node.lineId`: stable id given on first save. `node.voice`: a sound. `node.anim`, `node.camera`.
- `node.label`: a human name shown in the editor instead of `n_ab12cd`.
- Hub nodes: an "ask about..." menu whose choices come back to it.
- Background talk (Yarn 3 storylets): `sgGame.barks = [{ npc, if, tree, weight }]`; the best match whose conditions pass is picked.

### 3.8 NPC and prop pages (new)

```js
model.pages = [
  { if: null,                                     talk: 'elder_intro' },
  { if: { quest: 'wolves', stage: { atLeast: 10 } }, talk: 'elder_waiting' },
  { if: { quest: 'wolves', stage: { is: 100 } },     talk: 'elder_thanks', anim: 'wave' }
]
model.interact = { prompt: 'line:talk', radius: 2.5 }
```

The highest page whose conditions pass is used. A page sets what the NPC says, its animation, whether it is shown, and an action list for "use". This is the no-code way to start a conversation, which today does not exist: the onClick script template calls `sg.startDialogue` (studio.html:16337). Since v106 a `startDialogue` action can also start one from an achievement, objective or choice, in the browser only.

### 3.9 Flow exits (extended)

The flow is a straight list today (flow.js:15, `:72`). A slot gets optional `exits: [{ if, to }]`, checked in order when the level is won. The first passing exit wins; with none, the next slot is used as today. That gives branching without touching linear games.

### 3.10 Achievements (one shape for both sides)

**Built (v105, v106).** Achievements are now rules, `{ unlock: { when: { event, match }, if }, then }`, decided by the same rules on both sides (`sg-story-rules.js:18`, `packages/game-server/story.js`); the four old types are presets (`sg-story-rules.js:91-94`), and the Studio edits them as an open rule builder (`studio.html:12630`). The text below is the original plan. Studio achievements saved `type`; the server read only `trigger.event`, so they never unlocked on the server.

## 4. How it runs

### 4.1 Server games (server authority)

- The server holds all story state and is the only side that runs conditions and state-changing actions. It extends existing modules: `dialogue.js` (conditions, actions, line ids), `objectives.js` (becomes the goal checker for quest stages), new `quests.js`, new `triggers.js` (volume entry, timers, event subscriptions), `progress.js` (achievements from events), `flow.js` (conditional exits).
- The browser sends only requests: "I pressed use on model X", "I picked choice 2 in node N". The server checks range (the player is within `interact.radius`), checks conditions, runs actions, and sends back results: show node M, quest wolves now at stage 20, variable changed. A cheating browser cannot pick a hidden choice, because the server checks `choice.if` again.
- Browser-only actions (sound, particles, camera, text) travel as cues with the result.
- Each tick the trigger checker tests players against active volumes, the same way `zones.js:1-14` tests legs: one box test per player per volume.

### 4.2 Single player and games without a server

The browser runs the same `story-rules.js`, `quests.js` and `triggers.js`, as the shared stat rules file already does. State is saved in the per-game profile. One logic path means a story behaves the same with and without a server.

### 4.3 Scripts stay

The 12 model hooks and their code editor (studio.html:10789-10800, 16013, 16327-16342) stay for coders. New: scripts read and write story variables through `sg.story.get` and `sg.story.set`, and the `runScript` action lets a trigger hand off to code.

## 5. Studio UI

Short labels only, no description paragraphs, no glyphs (owner rules). One new Studio section, **Story**, with tabs. Every panel below is concrete.

### 5.1 Story > Variables

A table. Columns: Name, Type (dropdown: On/Off, Number, Text), Scope (Player, World, Object), Start value, Used by (a count; click to list the users). Buttons: Add Variable, Remove. Removing a used variable asks to confirm and lists who uses it. While a preview runs, a **Live** column shows current values and can be edited to test a branch (articy simulation, Twine debug view).

### 5.2 Story > Quests

- Left: a list of quests (title, number of stages) with Add Quest, Duplicate, Remove.
- Right: the selected quest as a **stage list**, one card per stage, sorted by number. Each card: Stage number, Journal text, Goals (one row each: Type dropdown, then that type's fields such as NPC, Spawn group, Count, Zone; an Optional tick box), On enter (action list), Completes quest tick box, Fails quest tick box, Next stage dropdown. Add Stage numbers the new card ten above the last.
- Quest header: Title, Giver (NPC picker), Scope (Player, World), Time limit, On complete (action list), On fail (action list).
- A **Map** toggle shows the same stages as boxes with arrows, read-only at first, to see branches.
- The old Goals section's objectives appear here as the scene's built-in quest. The old cards stay for one release beside the new tab, then go.

### 5.3 Story > Dialogue

Two views of one tree, switched by a **Graph / List** toggle.

- **Graph:** each node is a box with its label, speaker and first line; each choice is a wire leaving the box with its text. Drag to move (saved as `node.pos`); drag from a choice handle onto a node to link; double click empty space to add a node. A node with conditions shows an "If" tag, one with actions a "Do" tag. Dead ends (no choices, no auto-next, not marked End) are outlined in the warning color.
- **List:** today's card stack (studio.html:16035, `renderDialoguePanel`), kept, showing labels instead of ids.
- Side panel for the selected node: Label, Speaker (NPC picker or text), Text, Voice (sound picker), Animation, Camera (Speaker, Two-shot, None), Show if (condition list), Do (action list), End here tick box. Each choice row: Text, Go to (node picker), Show if, Show locked tick box, Do, Repeatable tick box.
- Toolbar: Add Node, Add Hub, Play from here, Check, Export lines, Import lines.
- An optional **Text** view for writers (Yarn-like): `Elder: Welcome.` then `-> Ask about wolves [if quest wolves < 10]`. It saves to the same data; the clicking views stay complete on their own.

### 5.4 Story > Triggers, and the inspector card

- Tab: a table of every trigger in the scene: Label, When, Where (volume or model), Runs, On/Off. Click a row to open it.
- Every model and trigger volume also gets a **Triggers** card in its inspector listing the triggers that name it, with Add Trigger.
- The trigger editor is three stacked boxes labeled **When**, **If**, **Do**:
  - When: Event dropdown (Player enters, Player leaves, Player uses, NPC killed, Dialogue ended, Quest stage reached, Variable changed, Timer, Scene starts, Item picked up), then that event's fields (volume, NPC, tree, seconds).
  - If: a condition list.
  - Do: an action list.
  - Runs: Once per player, Once for the world, Every time. Cooldown (s).
- Toolbar button **Add Trigger Volume** drops a box where the camera looks, with drag handles and a Box / Circle toggle.

### 5.5 Pages (NPC and prop inspector)

A **Pages** card: numbered page rows, lowest first. Each row: Show if (condition list), Says (dialogue tree picker), Animation, Visible tick box, On use (action list). Add Page, Move up, Move down. Above the list: Prompt (text) and Range (m). In preview, the page in use is highlighted.

### 5.6 Shared parts

- **Condition list:** rows of [Kind] [subject picker] [test: is, is not, at least, at most] [value], an All / Any toggle at the top, Add Condition, Add Group (one level of nesting).
- **Action list:** ordered rows of [Action] [fields], with Move up, Move down, Remove, Add Action. Each row shows a small **Server** or **Screen** mark for where it runs.
- **Pickers** list real things in the game (NPCs, items, spawn groups, quests, stages, slots, variables), never typed ids, so references cannot be misspelled.

### 5.7 Story > Test

- **Play:** a panel beside the editor that steps through a tree or a quest without loading the level. It shows the current node, the choices (hidden ones grayed, with the failing condition), and the live variables. The maker can set any variable or Jump to stage (the Creation Kit `setstage` idea).
- **Check:** runs the story checker (section 6) and lists problems; click one to jump to it.
- **Record:** during a normal preview, logs every event, trigger, condition result and action on a timeline, in the flight-recorder habit the playtest gates already use.

### 5.8 What the player sees

New widgets in the widget flow: **Quest log** (active and finished quests with journal text), **Goal tracker** (current stage goals with counts; replaces `objective_tracker`, studio.html:11468), **Notice** ("Quest started"), **Subtitle line**, **Use prompt** ("Press E to talk"), **Waypoint marker** for `reach` and `talk` goals.

## 6. Testing: the story checker and playthrough gates

The checker is a plain Node script over the saved game, with no browser, so it runs in every gate and in the nightly job.

| Check | Finds |
|---|---|
| References | A condition, action, page or goal names a variable, item, NPC, tree, node, quest, stage, volume or slot that does not exist |
| Unreachable | A dialogue node, quest stage or flow slot that no path reaches |
| Dead ends | A node with no way out that is not marked End; a stage with no goals and no next |
| Never set | A variable a condition reads but no action writes |
| Always false | A condition that cannot pass given each variable's options and defaults (small cases, by trying them all) |
| Locks | A quest needs an item that no action gives and no loot drops |
| Server split | A browser-only action used where its result decides something |
| Lines | Every node has a line id, none shared, no missing translation rows |

**Automated playthrough.** A walker explores every quest and dialogue path up to a depth cap: at each step it takes each choice in turn, marks goals done, and records variables. It reports every ending reached and every path that gets stuck. Each demo game keeps a list of expected endings; a change that loses one fails the gate.

**Server agreement.** The same scripted run (requests in order) goes through the browser rules and through the game server; the final story state must match exactly.

Every assertion is shown failing once: each gate has a broken fixture it must reject.

## 7. Keep, replace, add

| Today | Decision |
|---|---|
| Dialogue tree shape (studio.html:16136-16137) and overlay (sg-dialogue-manager.js) | **Keep**, add optional fields |
| Server dialogue effects, once per player (dialogue.js:49-69) | **Keep**; choice actions built beside them in v106 |
| Dialogue card stack (studio.html:16035) | **Keep** as the List view; add Graph; show labels |
| Objectives, two shapes (studio.html:12479-12482 vs objectives.js:1-12) | One shape since v105 (`objectives.js:3-8`, `goal-rules.js`). **Replace** with quest stage goals later; old saves load as a one-stage quest |
| Achievements saving `type` only | **Done** (v105, v106): rules read by both sides |
| Model scripts and hooks | **Keep** for coders; add story access and `runScript` |
| Sound-on-event and particle triggers | **Keep**; later shown as ready-made triggers |
| Zone legs with typed box numbers | **Keep** the data; drag handles instead of typing |
| Linear flow | **Keep**; add optional conditional exits |
| Explanation paragraphs in Goals | **Done**: removed in the phone layout change (commit 2d9c5a4) |
| Achievement icon text box | **Done** (v106): a Picture chooser |

## 8. Build order with gates

Each step ships as its own engine release, with old games proven unchanged by the release-pinning check.

| Step | Build | Gate (each shown failing once) | Size |
|---|---|---|---|
| 0 | Fix the two mismatches: Studio achievements also write `trigger`; Studio objectives write `type`. No new UI. | On a live game server, a Studio-made objective completes and a Studio-made achievement unlocks. Red case: the v103 config. | S |
| 1 | `story-rules.js` (variables, conditions, actions) shared by browser and server; `sgGame.story.vars`; Story > Variables tab | A test for every condition and action kind; the server-agreement gate on a small script | M |
| 2 | Dialogue conditions and actions in the data, checked on the server; fields in the List view; node labels | A forged message cannot pick a hidden choice; old trees play unchanged | S-M |
| 3 | Story checker (references, unreachable, dead ends, never set) and Story > Test > Check | Broken fixtures for each check are rejected; demo games pass | M |
| 4 | Trigger volumes and triggers (When / If / Do), inspector Triggers card, server `triggers.js` | Entering a volume in a headless server game runs the actions once per player; the browser preview matches | M-L |
| 5 | NPC pages and the use prompt: talking with no code | The page switches after a quest stage; a use request from out of range is refused by the server | M |
| 6 | Quests: `quests.js`, Story > Quests, quest log and goal tracker widgets; objectives migrate | Each old demo game's objectives load as a quest and win the same way; the walker reaches every expected ending | L |
| 7 | Dialogue Graph view, Play from here, live variable table | Graph and List edit the same data (round-trip test) | M |
| 8 | Flow conditional exits | A branching demo reaches both endings in the walker | S |
| 9 | Line ids, export and import of lines as CSV, voice per line | Every node has a unique line id; a round trip loses no text | S-M |
| 10 | Text view for dialogue; background talk; quest roles | Text round trip; the best-match pick is seeded and repeatable | M |
| 11 | Cutscene timeline that runs actions on a clock (roadmap item 9) | Separate plan | L |

Steps 0 to 3 come first: they fix today's silent server failures and give every later step one rules file and a checker.

## 9. Open decisions for the owner

- Whether the Story section replaces the Goals and Dialogue sections in the Game Organizer or sits beside them. Undecided means both: keep both for one release, the new one as default.
- Whether world-scope variables in a server game are saved per zone or for the whole game.
- Whether to offer Ink import as an extra for writers ([inkjs](https://github.com/y-lohse/inkjs) runs in Node and the browser).

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Status line added at the top:** steps 0 and 1 are built, step 2 half built.
- **Line references fixed:** `dialogue.js:9` and `:1-11` (effects) to `:10-11`; `:53-60` to `:49-69` (choose), `:56` (choices record) and `:47`, `:60` (repeatable); `sg-dialogue-manager.js:13-16` to `:17-20`; `progress.js:1-35` and `:24-27` to `:19-23` and `:4-6` (achievements moved to `story.js`); `flow.js:14-27` to `:15`, `:72`.
- **Studio lines fixed:** goal zone `12503` to `12479`; sound events `3287-3318` to `3319-3351`; tree shape `15649-15652` to `16136-16137`; card stack `15596-15640` to `16035`; hooks `10739-10758`, `15790-15815` to `10789-10800`, `16013`, `16327-16342`; objective tracker `11423-11424` to `11468`; leg box numbers `8307-8334` to `8357-8370`. `3886-3887` is now the death behavior picker; the "call `sg.startDialogue`" hint is the onClick template at `16337`. The Goals paragraphs at `4463`, `12553-12557` are gone.
- **Built pieces marked:** condition, action and event kinds as built (sections 3.2 to 3.4); achievements (3.10); the keep/replace table.
