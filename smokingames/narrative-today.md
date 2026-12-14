# Storyline, goals, dialogue and triggers in SmokinGames today

> **Out of date (13 Dec 2026):** this page measures engine v106 (8 Oct 2026), and since then quests, trigger volumes, dialogue conditions, a dialogue graph view, a quest log and voice lines were built (v115 to v121, and the 6 Dec v203 check). See [engine-today.md](engine-today.md) and the status lines in [ranked.md](../roadmap/ranked.md).

Measured 8 Oct 2026 against smokingames commit **2d9c5a4** (branch `revert/server-authority-arc`, engine v106, `public/lib/releases/manifest.json:2`). Paths are relative to the SmokinGames repository root. Line numbers are from that commit and will drift.

**Changed since the v103 version of this page** (marked **[new]**): v105 made Studio-made goals and achievements complete on the game server; v106 added story variables, conditions and actions in one rules file shared by browser and server, condition objectives, rule-built achievements, Then do on dialogue choices, and a Story section in the Studio. Commit 2d9c5a4 made the Studio usable on phones and removed the description paragraphs from the Game Manager sections. Several pain points from the v103 page are now closed; each is marked.

## The short version

SmokinGames still has no quest object, but since v106 it has **story variables** and **rules** that the pieces share:

| Piece | What it is | Where it runs | Studio UI |
|---|---|---|---|
| Flow slots | An ordered list of screens and levels (start, character select, levels, boss, win, game over, credits) | browser, and server (`flow.js`) | Game Organizer, Level Progression grid |
| Objectives | Herd N NPCs into a goal zone, **[new]** or "done when this condition passes" | browser (`sg-spawn-manager.js`) and server (`objectives.js`), now one shape through shared goal rules | Goals section |
| Dialogue trees | Branching conversations: lines, speaker, portrait, choices; **[new]** each choice can run actions | browser overlay; server keeps per-player state and runs the actions | Dialogue section |
| Scripts | JavaScript snippets on a model, run on a named event (a "hook") | browser and game server, split by hook | Model card, Scripts section |
| Achievements | **[new]** A rule: Unlock when (an event), Only if (a condition), Then do (actions) | browser (`sg-story.js`) and server (`story.js`), same rules file | Goals section |
| **[new]** Story variables | Yes / No, Number or Text values, kept per player, for the whole world, or per object | browser (`sg-story.js`) and server (`story.js`) | Story section |

The glue is now partly clickable: a condition can read variables, items, resources, stats, dialogue lines seen, objectives, levels won, the time of day and chance; an action can set variables, give or take items, give resources, set stats, unlock achievements, complete objectives, go to a level, or start dialogue. What is still missing is a free-standing trigger ("when the player enters this box, do this") and conditions on dialogue lines.

## 0. Story rules [new]

**Engine.** `public/lib/sg-story-rules.js` (329 lines) is byte for byte `packages/game-server/story-rules.js`, so a browser game and a server game decide the same things (`sg-story-rules.js:1-9`). Saved shapes are documented at `:11-27`:
- Variables: `sgGame.story.vars = { [name]: { type: 'bool'|'number'|'text', scope: 'player'|'world'|'object', default, label } }` (`:13`).
- Conditions: 10 kinds, Variable, Item count, Resource amount, Stat, Dialogue line seen, Objective done, Level won, Every level won, Time of day, Chance (`:39-50`), and groups All of, Any of, None of (`:51-55`).
- Actions: Set variable, Add to variable, Switch variable, Give item, Take item, Give resource, Set stat, Unlock achievement, Complete objective, Go to level or screen, Start dialogue (`:63-75`). Start dialogue runs only in the browser (`:74`).
- Events a rule can wait for: Level won, Level lost, Objective done, Variable changed, Item gained, Resource gained, Character defeated, Achievement unlocked (`:78-87`).
- Presets: the four old achievement kinds now fill a rule in (`:90-95`).
- A problem checker, `lint` (`:328`), and a variable rename that renames every reference (`renameVar`, `:262`).

A variable of scope "each object" keeps one value per model id; an action or condition with no object means "this object", the character a dialogue was started with (`:21-25`). Chance draws come from one seeded stream per player on both sides (`packages/game-server/story.js:15-16`).

**Where values live.** Browser: `profile.story` in the save profile (`public/lib/sg-story.js:8-10`); in a server game the browser only mirrors the server's answers (`:11-12`). Server: `record.story = { vars, seen, draws }` per player, world and object values in `Story`, saved through new optional Persist hooks `loadWorld` / `saveWorld` (`packages/game-server/story.js:7-11`; `persist.js:7-8`, `:49-58`; loaded at start, `game-server.js:1161`).

**Studio UI.** Game Managers > **Story** (`studio.html:4509-4520`, drawn by `sgRenderStory` at `:13042`): a Variables table, Test a condition (a values table and Passes / Does not pass), and Problems with a count on the section header; clicking a problem opens its editor (`:13067-13090`). Problems are also logged on save and publish (`_sgWarnStoryProblems`, `:17713`).

**Pain points**
- Rules hang only off achievements, objectives and dialogue choices. There is no scene-wide or game-wide "When X, If Y, Do Z" list.
- Start dialogue is a hook only: in a server game the server cannot open a conversation by itself (CHANGELOG, story variables entry).

## 1. Flow slots (the backbone of the story)

**Engine.** Unchanged since v103. The browser draws each slot's screen; the game server owns where each player is. `packages/game-server/flow.js:1-12` says the server decides character choice, lobby readiness, match start, advancing, and server-caused moves (death to game over, win). Only some slot kinds can be advanced by the player (`flow.js:14`, the `PLAYER_ADVANCE` list). A slot's kind is guessed from its id when no type is saved (`flow.js:18-27`).

**Saved shape.** `sgGame.flowSlots = [{ slotId, label, sceneId, locked? }]`, in order (`flow.js:11`).

**Studio UI.** Game Organizer panel, a toggle "Level Progression" / "Open World Travel" (`studio.html:2952-2956`). Level Progression shows a grid of slot cards (`studio.html:2960`, drawn by `renderFlowOrganizer` at `:9745`). A slot can be locked so it needs the previous filled slot completed (read by `sgSlotUnlocked`, `public/lib/sg-achievements.js:18-19`).

Open World Travel is a graph of "legs" between zones. Each leg has a boundary trigger box typed as min/max numbers (`studio.html:8353`) and a "Visualize in Scene" button (`:8373`). A model can be a zone-change trigger with a radius and a particle effect (`model.zoneTrigger`, `:8439`).

**Pain points**
- The flow is a straight line. **[new, partly eased]** An action can now jump to any level or screen (Go to level or screen), so a choice or an achievement can branch; but the flow itself has no branches or conditional exits.
- A level's built-in exits are still win and lose.
- Trigger boxes are six typed numbers; there is no drag handle in the viewport.

## 2. Objectives (goals)

**Engine, browser.** `public/lib/sg-spawn-manager.js` counts spawned NPCs inside the goal zone and fires `sg:objectiveProgress`, `sg:objectiveComplete`, `sg:objectivesAllComplete` and `sg:objectiveFailed`. **[new]** A condition objective is checked when something it reads may have changed, and once a second if it reads a stat; a Complete objective action forces it done (`sg-spawn-manager.js:330-339`).

**Engine, server.** **[new, v105]** `packages/game-server/objectives.js:1-19` now reads the Studio's own shape through shared goal rules (`goal-rules.js`, byte for byte `public/lib/sg-goal-rules.js`). A herding objective counts NPCs in the zone; a condition objective is done when its condition first passes for a player in the zone or when an action completes it. The v103 page's "the two halves disagree" no longer holds.

**Saved shape.** `scene.objectives[] = { id, enabled, label, zoneId, groupId, needed, capture, timeLimitSec, winSlot, loseSlot, completeWhen: 'herd'|'condition', if, then }` (`objectives.js:6-7`; `sg-story-rules.js:19`). The zone is a model whose url is `__goal_zone__` (`studio.html:12479`).

**Studio UI.** Goals section (`studio.html:4486`). Each objective card (`sgRenderObjective`, `:12541`) has a labeled control per line: **[new]** Completes when (Animals reach a zone / A condition passes, `:12567`), then either Goal Zone, Count NPCs from, Needed in zone, Capture on entry, Time limit (s), or a condition builder; and **[new]** Then do (`:12583`). The first card also has On win slot and On timeout slot (`:12581-12582`).

**Pain points**
- **[closed]** "Only herding can be built by clicking": a condition objective can now wait on a variable, an item count, a dialogue line seen, a stat, the time of day, and so on.
- **[closed]** The Studio and server shapes disagreed: one shape since v105, gated by `goal-contract-test` and `goal-e2e-test`.
- **[closed]** The section's explanation paragraphs are gone (2d9c5a4).
- Still open: objectives belong to one scene and all run at once. No order (do A, then B), no optional goals, no goals that carry across levels.
- Still open: only the first objective chooses where win and lose go (`studio.html:12581-12582`).

## 3. Dialogue

**Engine, browser.** `public/lib/sg-dialogue-manager.js` (285 lines). The overlay is unchanged: portrait, speaker name, typewriter text, choice buttons. API `sgStartDialogue(treeId, object)` **[new: object]**, the model id that "this object" refers to (`:8`, `:238`). Events `sg:dialogueStart`, `sg:dialogueEnd`, `sg:dialogueNode` (`:18-20`). **[new]** A choice's `actions` are story actions, run once per player (`:14`); in a server game the server runs them (`:150-151`, `:251`).

**Engine, server.** `packages/game-server/dialogue.js` (74 lines): the server keeps which node each player is on. Effects `{ type: 'resource'|'item'|'stat'|'flag', ... }`; **[new]** a `flag` sets the story variable of that name (`:9-10`), and `choice.actions` are granted once like effects (`:12`). The browser tells the server `dialogueStart` and `dialogueChoice` (`game-server.js:706-707`).

**Saved shape.** `sgGame.dialogueTrees = { [treeId]: { id, label, startNode, nodes: { [nodeId]: { id, speaker, text, portrait, autoNext, choices: [{ text, next, actions }] } } } }`.

**Studio UI.** Game Managers > Dialogue (`studio.html:3906-3930`): a Tree id box and "+ Add", a list of trees, then node cards (`_renderDialogueNode`, `:16085`): node id and Remove, Speaker name, text, Portrait URL, Auto-next, each choice as text plus a next-node dropdown, and **[new]** a Then do action list under each choice (`:16122-16123`).

**Pain points**
- Nodes are still labeled by generated ids in one long list; no graph view.
- **Still no conditions** on a line or choice: nothing hides a choice unless the player has an item or a variable (`_renderDialogueNode` has no Only if, `:16085-16127`). The rules to build one exist (`sg-story-rules.js:39-55`); the dialogue does not use them yet.
- **[closed]** No effects in the UI: Then do now covers give item, resource, stat and set variable, with "once per player".
- Speaker is free text and portrait is a pasted URL; neither is linked to an NPC or a Forge character.
- Nothing starts a conversation without code or an action: there is no "talk to this NPC" setting on a model. **[new]** An action can start one, but only in the browser.
- No voice, camera framing, animation per line, translations, or "preview from this node".

## 4. Scripts and event triggers

**Engine.** Unchanged since v103. `public/lib/sg-entity-manager.js` runs 12 hooks from `model.scripts`; `packages/game-server/script-host.js:1-24` splits them between the server (onSpawn, onDeath, onRespawn, onZoneEnter, onProximity, onPathEnd, onUpdate) and the browser (onClick, onAnimEnd, onDialogueEnd, onPhysicsCollide).

**Studio UI.** Each model card has a Scripts section with a hook dropdown (`studio.html:10796`) and "+ Add Hook" (`:10802`); one script per hook per model. Sound effects can be set on about 30 engine events, now including achievement unlocked (`:3325`). Particles can fire Always, On Spawn, On Death or On Zone Enter (`:11083`).

**Pain points**
- **[partly closed]** "Every when X, do Y needs JavaScript": achievements now have Unlock when / Only if / Then do, built by clicking, over 8 events. But they fire once, as achievements; there is no repeatable trigger list.
- No trigger-volume object: a designer still cannot drop a box and say "when the player enters".
- No game-wide or scene-wide scripts or rules.
- **[closed]** "No shared variables visible in the Studio": the Story section shows them, with Test a condition and Problems.
- Which hooks run where is still a code comment, not shown in the UI.

## 5. Achievements and progress

**Engine, browser.** `public/lib/sg-achievements.js:1-24`: the save profile (`completed`, `achievements`, **[new]** `story`); which achievement unlocks is decided by `sg-story.js` with the shared rules.

**Engine, server.** **[new, v105-v106]** `packages/game-server/progress.js:1-8` keeps unlocks on the record; `story.js` decides them from events with the same rules (`story.js:1-13`). The v103 page's "Studio achievements never unlock on the server" no longer holds.

**Saved shape.** `sgGame.achievements = [{ id, title, desc, picture, unlock: { when: { event, match }, if }, then }]` (`sg-story-rules.js:18`). The old `type`, `slot`, `seconds` are gone from the data and live on as presets.

**Studio UI.** Goals section, Achievements cards (`sgRenderAchievements`, `studio.html:12630`): Title, Description, Picture, Start from a preset (`:12642`), Unlock when (`:12643`), Only if (`:12645`), Then do (`:12647`). The Picture chooser offers Choose from game files, Upload or None (`:12930`).

**Pain points**
- **[closed]** Four fixed conditions: any of 8 events with field matches, plus any condition.
- **[closed]** The emoji icon box: replaced by a labeled Picture chooser.

## 6. Widgets that show story state

Unchanged. `objective_tracker` and `trophy_case` are the only story widgets (`studio.html:11468-11469`). No quest log, journal, waypoint marker, subtitle line, notification feed, or widget that shows a story variable.

## 7. Studio on phones [new]

Since 2d9c5a4 every section above can be edited on a phone: one area at a time from a bottom bar, every input labeled, finger-sized buttons (`public/studio-ui/sg-studio-layout.js:1-18`; gate `tools/studio-mobile-test.js`, 358 checks). The Game Manager editor tab now holds the live panel, so edits there change the game (`studio.html:5960`).

## Gaps, in order of what they block

1. No quest object: steps in order, per-player quest state, a quest log. Objectives with conditions and variables can imitate one, but by hand.
2. No free-standing triggers: a box or an event with a repeatable list of actions (start dialogue, give item, set variable, spawn wave, go to slot, play sound).
3. No conditions on dialogue lines and choices, although the condition builder now exists.
4. Dialogue needs a graph view, "talk to this NPC" without code, and a speaker linked to an NPC.
5. Start dialogue cannot be decided by the server.
6. The flow is linear; branches come only from Go to level actions.
7. No widget shows a variable or a quest log.

(Closed since v103: story variables shown in the Studio; one shape for objectives and achievements on both sides, with gates.)
