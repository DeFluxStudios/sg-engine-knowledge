# Story editor: design

Written 8 Oct 2026, against engine v106. Replaces the Story section shipped in v106 (studio.html, `gms-story`). Mockup: `scratchpad/story-editor-mockup.html` (village of Ashby: Elder Maren, a lost silver ring, a bell tower, two quests).

## 1. Why the v106 panel fails

Owner verdict: "looks like shit", "arbitrary information isn't serialized", "doesn't result in a playable story", "the values don't link to anything in the same UI".

| Problem | Cause in v106 |
|---|---|
| Ugly, hard to scan | One tall card per variable (Name, Label, Type, Scope, Default, Remove) stacked in a 260 px sidebar |
| Not a story | Variables exist, but nothing in the panel says where they are read or written. Rules live in four other editors (Dialogue, Achievements, Goals, scripts) |
| Data too thin | Only yes/no, number, text. No lists, no grouped fields, no links to objects, no tables (factions, shops, loot) |
| Ids typed by hand | Objects and characters are named by model id text |
| No way to try it | "Test a condition" checks one condition against a value list; it never plays the game. Yes/no variable showed an empty text box (bug) |
| Problems far from cause | Checker output is a separate list at the bottom |

## 2. Data model

All fields optional; games pinned to v106 or older never see them. One rules file still runs in the browser and on the game server (`sg-story-rules.js` = `packages/game-server/story-rules.js`).

### 2.1 Variable types

```js
story.vars.ring_state     = { type: 'choice', options: ['lost','found','returned'], scope: 'player', default: 'lost' }
story.vars.trust          = { type: 'record', fields: { elder: { type: 'number' }, smith: { type: 'number' } }, scope: 'player', default: { elder: 0, smith: 0 } }
story.vars.places_visited = { type: 'list', of: { type: 'ref', to: 'area' }, scope: 'player', default: [] }
story.vars.sided_with     = { type: 'ref', to: 'table:factions', scope: 'player', default: null }
story.vars.gate_open      = { type: 'bool', scope: 'object', default: false }
```

- Types: `bool`, `number`, `text`, `choice` (one of a list), `list` (of any one type), `record` (named fields, each any type), `ref`.
- `ref.to`: `object` (any placed model), `npc`, `area` (trigger zone), `item`, `resource`, `node` (dialogue line), `quest`, `beat`, or `table:<id>` (a row of a data table). A ref is saved as a stable id; the editor always shows the name and never asks for the id.
- Paths: conditions and actions address inside values with a path: `trust.elder`, `sided_with.gift` (reads a field of the referenced table row).
- Limits (checked on load and on the server): depth 4, list length 256, saved story per player 64 KB. Over the limit = checker error, server refuses the write.

### 2.2 Data tables

```js
story.tables.factions = {
  label: 'Factions',
  columns: [ { key: 'name', type: 'text' }, { key: 'leader', type: 'ref', to: 'npc' },
             { key: 'price', type: 'number' }, { key: 'gift', type: 'ref', to: 'item' } ],
  rows: { wardens: { name: 'Bell wardens', leader: 'm_412', price: -10, gift: 'brass_key' }, ... }
}
```

Tables are design-time data (Godot custom resources, Unity ScriptableObjects, Unreal data assets; roadmap item 37). They are read-only at play time; what changes during play goes in variables. Saved in the game file and copied to `data/published` on Publish; the server loads the same JSON.

New condition kind `table` (`{ kind: 'table', table, row, column, compare, value }`) and path reads through refs. New action `setVar` accepts a row ref or a column value as its value.

### 2.3 Beats and quests

```js
story.beats.return_ring = {
  title: 'Return the ring', quest: 'lost_ring', stage: 30,
  when: { event: 'npc.talk', match: { npc: 'm_412' } },
  if: { kind: 'all', list: [ { kind: 'var', name: 'ring_state', compare: 'is', value: 'found' },
                            { kind: 'item', name: 'silver_ring', compare: 'atLeast', value: 1 } ] },
  then: [ { do: 'takeItem', name: 'silver_ring', value: 1 }, { do: 'setVar', name: 'ring_state', value: 'returned' },
          { do: 'addVar', name: 'trust.elder', value: 3 }, { do: 'questStage', name: 'lost_ring', value: 'done' } ],
  runs: 'oncePerPlayer'   // 'oncePerPlayer' | 'oncePerWorld' | 'everyTime'
}
story.quests.lost_ring = { title: 'The Lost Ring', stages: [ { n: 10, journal: 'Talk to the elder' }, { n: 20, journal: 'Find the ring' }, { n: 30, journal: 'Return it' } ] }
```

- A beat is the same when / if / then shape achievements and goals already use; achievements and goals become beats with a picture or reward attached (no second rule engine). The Studio converts the old achievement and goal shapes to beats once, when a game is opened, and saves them; the new runtime reads beats only. Games not reopened stay pinned to their old engine, so there is no compatibility code in the runtime.
- A beat in a quest stage only listens while the quest is at that stage (Bethesda quest stages).
- New events: `npc.talk`, `area.enter`, `area.leave`, `item.picked`, `node.ended`, `quest.stage`, `var.changed` (with a path). Existing events stay.
- New actions: `questStart`, `questStage`, `listAdd`, `listRemove`, `showMarker`, `say` (a dialogue line, picked from the existing Dialogue editor).
- A quest is not active until a `questStart` runs; its stage beats do not listen before that. The player sees the current stage's journal line in the game's quest list.
- `runs` replaces a yes/no `once`, so a beat can repeat (also covers the repeatable dialogue choice gap from v106).

### 2.4 Used by / Set by index

Computed, never saved: one pass over beats, dialogue nodes (conditions and effects), NPC pages, achievements, goals, flow exits and data tables, producing `{ [varPath]: { read: [where], write: [where] } }`. `where` = `{ kind, id, label }` so the editor can open the exact item. The checker uses the same index: never read, never set, read before any beat can set it, unknown name, ref to a deleted object.

### 2.5 Saving

Player scope: `player.record.story` on the server, per-game profile in the browser (fixes the v106 gap where items did not survive reload). World scope: zone state through `persist.js`. Object scope: `objectVars[id][name]`. Values are JSON; refs are ids; the same validator runs on both sides before a write.

## 3. Screens

The Story editor opens as a full editor tab (like the Forge workbench), not a sidebar section. Top bar: Story, game name, four tabs, problems count. Phone: full screen, tabs wrap to two lines, same order.

### 3.1 Variables

- Desktop: one table, one row per variable. Columns: Name, Type, Scope, Default, Used by, Set by. Default is the right control for the type (a Yes/No picker for yes/no, never a text box). Used by / Set by are link chips; a click opens the exact beat, dialogue line, NPC page, achievement, goal or quest stage, scrolled to and highlighted.
- Click a row to edit in place; a record or list type opens a small inline field list under the row.
- Problems sit in the row: "Never read", "Never set, always No".
- Phone: each row becomes a short block of label/value lines; links wrap.

### 3.2 Data tables

- Desktop: list of tables on the left (Add table), grid on the right. Column header shows its type. Ref cells are picked from the scene list or by clicking in the preview. Last column Used by.
- Phone: list on top, grid scrolls sideways inside its box only.

### 3.3 Beats and quests

- Board grouped by quest; quest stages as a strip above its beats; loose beats in "No quest".
- Each beat card: title, stage tag, three rows When / If / Then. Each part is a chip; the blue word opens a picker: scene list with search, plus "Click it in the preview". Never a typed id.
- Add on each row adds any kind (open builder, the full kind lists from the rules file). Every word in a chip is a picker, including values and quest stages.
- A Runs row on every card: Once per player, Once per world, Every time.
- Checker warnings appear inside the card under the wrong chip.
- Outline view switch (same data as a list) for long stories.
- Phone: one column of cards; picker is full screen.

### 3.4 Play from here

- Left: Start at beat (sets the quest stages that beat needs), starting values (proper control per type, records as field rows, lists as chips), Play from here.
- Middle: the real game preview, started with those values, at that beat's quest stage.
- Right: Live values (changed ones turn green) and What happened (event, beat that ran, if-results with the failing part named, value changes old to new).
- Phone: Start, then preview, then values, stacked.

## 4. Build steps, in order, each with a gate

Every gate is shown failing on the old code first. Spring Island rule: each gate is driven by clicking the real Studio.

1. **Types and validator** in `sg-story-rules.js` (both copies): choice, list, record, ref, paths, limits. Gate: contract test covers every type both sides; server refuses an over-limit write.
2. **Data tables** in the rules file and saved game shape; `table` condition, ref path reads. Gate: a table made by clicking, published, read by the server in a two-player game.
3. **Beats and quests** runtime: new events and actions, quest start, stage gating, `runs`. The Studio converts old achievements and goals to beats on open; the runtime has no old-shape path. Gate: v106 achievement and goal tests pass unchanged; Lost Ring plays end to end on server and browser.
4. **Used by / Set by index and checker**. Gate: every place that reads or writes a variable shows up; a deliberately unread and an unset variable are flagged.
5. **Full editor tab shell** with the four tabs, desktop and phone. Gate: opens from the Studio menu at 1280 px and 390 px, no page-wide sideways scroll.
6. **Variables table** with link chips that open the exact item. Gate: each link kind opens and highlights its target; Yes/No default shows a picker.
7. **Data tables screen** with scene pickers. Gate: build Factions by clicking, leader picked by clicking the NPC in the preview.
8. **Beat board** with pickers and inline problems. Gate: build the whole Ashby story by clicking only, no typed ids.
9. **Play from here**. Gate: start at Return the ring with ring_state found, talk to the elder, see the three values change and Ring the bell become possible.
10. **Saving fixes**: items survive reload in browser games; replay does not pay a condition goal twice unless the beat is marked repeatable. Gate: reload and restart tests.
11. Release as a new engine version; published games stay pinned.

## 5. Review fixes (8 Oct)

Found by playing the mockup story through by clicking:

| Problem | Fix |
|---|---|
| The Silent Bell had no start: nothing made its quest active, so the bell beat could never run in a real game | `questStart` action; Return the ring starts The Silent Bell; quests inactive until started |
| No way to pick up the ring in the tester, so the story could not be played from the start | Ring is clickable in the preview; Meet the elder, Find the ring, Return the ring, Ring the bell all play in order |
| Tester ignored its starting values; places_visited not tracked | Starting values and start beat are read; the bell checks both trust.elder and places_visited and names the failing part |
| Values in Then chips (returned, 3, stage numbers) were plain text, a typed-value dead end | Every word is a picker |
| Add buttons did nothing; picker always showed the same scene list | Add opens the full event, condition or action list; pickers show the list for their kind |
| No way to say a beat repeats | Runs row on every card |
| gate_open linked to the bell beat, which does not read it; its warning sat on the wrong card | New beat Open the north gate reads it; the warning sits on that card |
| Problems counter always went to the same row | It steps through each problem |
| "Old shapes still accepted" would be compatibility code | One-time conversion in the Studio on open; pinned games keep their engine |
