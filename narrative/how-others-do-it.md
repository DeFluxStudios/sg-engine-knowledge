# How other tools build stories, quests, dialogue and triggers

Written 8 Oct 2026. This page looks at how the best tools let a game maker write storylines, goals (quests), dialogue and event triggers. It then pulls out the patterns they share and compares them with SmokinGames today.

Note on sources: the links point to each tool's official docs or repo. Check the version on the page before relying on a detail, because these tools change often.

## 1. What SmokinGames has today (the baseline)

> **Status (13 Dec 2026):** this baseline is engine v106. Most of the gaps listed below were built later: trigger volumes and triggers (v118), NPC pages (v119), quests with stages and a quest log (v120), a dialogue graph view (v121), and conditions on dialogue lines and choices (seen at v203). See the status lines in [ranked.md](../roadmap/ranked.md) and [engine-today.md](../smokingames/engine-today.md).

| Area | What exists | Where |
|---|---|---|
| Dialogue | Trees of nodes. Each node has text and choices; a choice has `next`, `effects` (give a resource, item or stat, or set a flag, which since v106 sets the story variable of that name) and, since v106, `actions` from the shared story rules. | `packages/game-server/dialogue.js:4-13` |
| Dialogue playback | Browser overlay with typewriter text and choice buttons | `public/lib/sg-dialogue-manager.js:3`, `:123-150`, `:160-210` |
| Goals | Objectives in the Studio's shape (`zoneId`, `groupId`, `needed`, `capture`, `timeLimitSec`, `winSlot`, `loseSlot`), read the same way by browser and server since v105. Since v106 an objective completes either by herding (NPCs inside a goal zone) or when a story condition passes, and can run actions | `packages/game-server/objectives.js:3-28`; `public/lib/sg-goal-rules.js` |
| Timed triggers | Spawn groups with `trigger: 'wave'` or `'zone_init'` and an interval | `packages/game-server/game-server.js:303-316` |
| Volume triggers | Zone legs with a box trigger, and ports with a radius, checked on the server | `packages/game-server/zones.js:1-14` |
| Story rules (v106) | Declared variables, one condition shape, one action list, eight events; achievements are When / If / Do rules | `public/lib/sg-story-rules.js:1-27`, `:39-87` |

What is missing, measured against the tools below:
- **Conditions in dialogue.** A choice can *set* a variable, but nothing in the tree shape lets a choice or node *check* one (`dialogue.js:8`). Conditions exist since v106, but only for achievements and objectives.
- **Quest stages.** An objective is a single goal. Nothing chains goals into a quest with stages, a journal, or branches.
- **A general trigger.** Since v106 achievements are "when X happens, if Y is true, do Z" rules, but X is one of eight events (level won or lost, objective done, variable changed, item or resource gained, character defeated, achievement unlocked; `sg-story-rules.js:78-87`). There is no trigger volume, no "player enters", and no rule that is not an achievement.
- **Localization, line ids, voice hooks, a playthrough tester.** None of these exist.

## 2. The tools, one by one

### Ink (inkle)
- **What it is:** a scripting language for branching stories, written as plain text with marks for choices (`*`, `+`), jumps (`->`), sections called *knots* and *stitches*, and variables. Source: [Writing with Ink](https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md).
- **Why makers like it:** a writer keeps the whole story in a text file that reads almost like a script. Ink counts on its own how many times each section was seen, so "if you have met her before" needs no flag. The Inky editor plays the story beside the text while you type ([Inky](https://github.com/inkle/inky)).
- **Running it in a game:** the story compiles to JSON, and a small runtime steps through it. A JavaScript port exists: [inkjs](https://github.com/y-lohse/inkjs). The game can watch variables and call game functions from the story ("external functions") ([Running your ink](https://github.com/inkle/ink/blob/master/Documentation/RunningYourInk.md)).
- **For SmokinGames:** inkjs could run in the browser *and* in Node, so the server could stay in charge of choices. The cost is that Ink is a text language, not clicks. That clashes with the owner's rule that every change must be doable in the Studio.

### Yarn Spinner
- **What it is:** a screenplay-style language. Lines look like `Name: text`, choices start with `->`, and nodes are linked with `<<jump>>`. Commands like `<<set $gold to 5>>` and `<<if>>` handle state. Docs: [docs.yarnspinner.dev](https://docs.yarnspinner.dev/).
- **Notable features:** every line gets a **line id** (a stable tag such as `#line:a1b2`), so translations and voice files attach to the line, not to its text ([localization docs](https://docs.yarnspinner.dev/yarn-spinner-for-unity/assets-and-localization)). Version 3 added *storylets*: groups of node variants where the game picks the best match whose conditions pass ([Yarn Spinner 3.0 preview post, Jan 2024](https://yarnspinner.dev/blog/yarn-spinner-30-what-to-expect); it is a preview written before the release, and the current docs are at [docs.yarnspinner.dev](https://docs.yarnspinner.dev/)) [checked 13 Dec 2026: https://yarnspinner.dev/blog/yarn-spinner-30-what-to-expect]. A node-graph view runs in VS Code ([extension](https://marketplace.visualstudio.com/items?itemName=SecretLab.yarn-spinner)).
- **For SmokinGames:** line ids and storylets are the two ideas worth copying even if Yarn itself is not used.

### articy:draft X
- **What it is:** a stand-alone desktop app for designing a whole story world: dialogue *flow* graphs, characters, locations, items and global variables in one database ([articy:draft X feature list](https://www.articy.com/en/articydraft/feature-list/)).
- **How it works:** each node can carry an *input pin* (a condition, written in a small script language) and an *output pin* (an instruction that changes variables). A built-in *simulation mode* plays the flow and shows the variables as they change ([help: simulation](https://www.articy.com/help/adx/Presentation_Simulation.html); pins: [help: pins](https://www.articy.com/help/adx/Flow_PinsConnections.html)). Exporters feed Unity and Unreal ([engine exports](https://www.articy.com/help/adx/Engine_exports_TOC.html)).
- **For SmokinGames:** pins on nodes ("show this only if...", "when chosen, do...") are the pattern to copy. Simulation mode is the pattern for a playthrough tester.

### Twine
- **What it is:** a free tool, used in a web browser or installed as an app, where each *passage* is a card on a map, linked with `[[Link]]`. Each *story format* (Harlowe, SugarCube, Chapbook) brings its own variable and condition syntax ([Twine Cookbook](https://twinery.org/cookbook/), [Twine 2 reference](https://twinery.org/reference/en/)).
- **For SmokinGames:** shows that a card map with links is enough for a beginner. It also shows the cost of letting each format invent its own syntax.

### Dialogic 2 (Godot)
- **What it is:** a Godot plugin with a *timeline* editor. A conversation is a list of *events* (text, choice, condition, set variable, jump, wait, signal, character join or leave). It has a visual mode and a text mode for the same timeline ([Dialogic docs](https://docs.dialogic.pro/), [repo](https://github.com/dialogic-godot/dialogic)).
- **Notable features:** a variables editor, a character editor with portraits, and a *signal* event that hands control back to the game ("open shop now"). Translations go through CSV files.
- **For SmokinGames:** the closest match to the Studio style: a list of event cards, each with a label, plus a text view for power users.

### Godot core
- **Signals:** any object announces something ("body_entered"), and others connect to it. This is the plain-code version of a trigger ([Using signals](https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html)).
- **Area3D:** an invisible volume that sends signals when a body enters or leaves it ([Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html)).
- **AnimationPlayer Call Method tracks:** a cutscene timeline can call game functions at set times ([Animation track types](https://docs.godotengine.org/en/stable/tutorials/animation/animation_track_types.html)).

### Unreal Engine 5
- **Blueprints:** visual scripting with nodes and wires. A trigger is usually a *Trigger Volume* or a collision box whose `OnComponentBeginOverlap` event wires into game logic ([Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine), [Trigger Volume Actors](https://dev.epicgames.com/documentation/en-us/unreal-engine/trigger-volume-actors-in-unreal-engine)).
- **Gameplay Tags:** named labels arranged in a tree (`Quest.Village.MetElder`) that any object can hold. Logic asks "has tag" or "has any of these tags" instead of keeping loose true/false flags. A central list catches typos ([Gameplay Tags](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine)).
- **StateTree:** a general state machine made of states, each with *enter conditions*, *tasks* and *transitions*, edited as a tree ([StateTree overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-state-tree-in-unreal-engine)). Teams use it for AI and also for quest flow.
- **Dialogue:** the engine ships a basic *Dialogue Wave* asset made for voice and localization ([Asset Localization](https://dev.epicgames.com/documentation/en-us/unreal-engine/asset-localization-in-unreal-engine), which says dialogue localization is centerd on the Dialogue Wave). Most teams add a plugin such as [NotYet Dialogue System](https://github.com/NotYetGames/DlgSystem), a node graph with conditions and events.
- **Lyra-style quests:** Epic's [Lyra sample](https://dev.epicgames.com/documentation/en-us/unreal-engine/lyra-sample-game-in-unreal-engine) has no quest system. Its pattern is to build features as *Game Feature* plugins and to pass events through a *Gameplay Message Subsystem*, a message bus addressed by tags (the Lyra page confirms the Game Feature plugins; the message bus is described on a [community wiki page](https://unrealcommunity.wiki/gameplaymessagesystem-74b916), not an Epic page). Quest systems built in that style listen for messages ("enemy killed", "item picked up") and move a stage forward.
- **Localization:** a *gather* step collects the text from code and assets into per-language files that translators fill in. *String Tables* are an optional central list of text, each entry with a fixed key, for teams that want to write each string once and refer to it ([Localization](https://dev.epicgames.com/documentation/en-us/unreal-engine/localization-overview-for-unreal-engine)).
- **Sequencer:** the cutscene timeline, with *event tracks* that fire Blueprint events at set frames ([Sequencer track list](https://dev.epicgames.com/documentation/en-us/unreal-engine/sequencer-track-list-in-unreal-engine), [Trigger Level Blueprint events from Sequencer](https://dev.epicgames.com/documentation/en-us/unreal-engine/trigger-level-blueprint-events-from-sequencer-in-unreal-engine)).

### Unity
- **Timeline signals:** a *Signal Emitter* on a cutscene track fires a *Signal Asset*, and a *Signal Receiver* on an object maps it to a function ([Timeline signals](https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/wf-signals.html)).
- **Visual Scripting:** script graphs (event nodes such as *On Trigger Enter*, plus *Timer*, *Cooldown* and *Wait* nodes) and state graphs ([Visual Scripting manual](https://docs.unity3d.com/Packages/com.unity.visualscripting@1.9/manual/index.html), [time nodes](https://docs.unity3d.com/Packages/com.unity.visualscripting@1.9/manual/vs-time.html)).
- **Triggers:** a collider with *Is Trigger* ticked calls `OnTriggerEnter` ([Collider.OnTriggerEnter](https://docs.unity3d.com/ScriptReference/Collider.OnTriggerEnter.html)).
- **Story tools:** there is no built-in dialogue system. Teams use [Ink for Unity](https://github.com/inkle/ink-unity-integration), [Yarn Spinner for Unity](https://docs.yarnspinner.dev/using-yarnspinner-with-unity/installation-and-setup), or the paid Pixel Crushers [Dialogue System for Unity](https://assetstore.unity.com/packages/tools/behavior-ai/dialogue-system-for-unity-11672) ($85 list price, search copy only; used for Disco Elysium). Text translation goes through the [Localization package](https://docs.unity3d.com/Packages/com.unity.localization@1.5/manual/index.html).

### RPG Maker MZ
- **Event pages:** an *event* is something on the map (a person, a chest, an invisible tile). It has several *pages*. Each page has its own *conditions* (a switch is ON, a variable is at least N, a self switch, an item held), its own look, and its own command list. The game shows the **highest-numbered page whose conditions pass**. That one rule replaces most if-statements ([RPG Maker MZ help](https://rpgmakerofficial.com/product/mz/)).
- **Triggers per page:** *Action Button* (talk), *Player Touch*, *Event Touch*, *Autorun*, *Parallel*.
- **Switches and variables:** global, named, numbered true/false and number slots. *Self switches* (A to D) belong to one event, for example "this chest is opened".
- **For SmokinGames:** the most beginner-proof model there is, and all of it is done by clicking. Event pages map well onto a Studio inspector.

### Bethesda Creation Kit (Skyrim, Fallout 4)
- **Quest stages:** a quest is a list of numbered stages (10, 20, 30...). Each stage can have a journal entry, a *stage fragment* (a small script run on entry) and a "completes quest" mark. Leaving gaps between the numbers is common practice, so stages can be inserted later ([Quest Stages tab](https://ck.uesp.net/wiki/Quest_Stages_Tab)).
- **Objectives** are shown separately from stages and point at *quest aliases* for map markers ([Quest Objectives tab](https://ck.uesp.net/wiki/Quest_Objectives_Tab)).
- **Aliases:** named roles ("the Courier", "the Stolen Ring") filled when the quest starts, so one quest can be reused with different people and places. If a required alias cannot be filled, the quest does not start ([Quest Alias tab](https://ck.uesp.net/wiki/Quest_Alias_Tab)).
- **Conditions:** every dialogue line, package and objective has a list of condition functions such as `GetStage`, `GetIsID` or `GetItemCount`, joined with AND/OR ([Conditions](https://ck.uesp.net/wiki/Conditions)).
- **Dialogue** sits inside the quest as topics and info lines, so what an NPC says depends on quest state.
- **For SmokinGames:** numbered stages, aliases and a shared condition list are the strongest quest model to copy.

### Roblox Studio
- **Triggers:** an invisible Part with `CanCollide` off and `CanTouch` on, and a `Touched` event in a Luau script. `Touched` fires only from physical movement, not when a script sets the position ([BasePart.Touched](https://create.roblox.com/docs/reference/engine/classes/BasePart#Touched)). A *ProximityPrompt* shows a "press a key to interact" prompt with no code; a script still decides what happens when it is triggered ([Proximity prompts](https://create.roblox.com/docs/ui/proximity-prompts)).
- **Server and client:** scripts are split into server and local scripts, with `RemoteEvent` between them ([Remote events](https://create.roblox.com/docs/scripting/events/remote)). This is the same trust split SmokinGames has.
- **Text:** automatic translation and a cloud translation table ([Localization](https://create.roblox.com/docs/production/localization)).

## 3. The patterns

### 3.1 Graphs, scripts or pages
| Style | Examples | Good for | Weak at |
|---|---|---|---|
| Text script | Ink, Yarn | Writers, large amounts of dialogue, version control | Beginners; Studio-only editing |
| Node graph | articy, Blueprints, Unity Visual Scripting, NotYet Dialogue | Seeing branches; designers | Big graphs turn to spaghetti |
| Event list or timeline | Dialogic, RPG Maker command lists, Sequencer | Step-by-step scenes | Heavy branching |
| Pages with conditions | RPG Maker event pages, Bethesda info lines, Yarn storylets | "Which version applies now?" | Following one thread end to end |
| Stage list | Creation Kit quests, StateTree | Quests, progress | Free-form dialogue |

The strongest tools offer **two views of one data shape**: Dialogic (visual and text), Yarn (text and graph). A **stage list for quests** sits beside a **graph or list for dialogue**, and both read the **same state**.

### 3.2 State: flags, variables, tags and counters
- Everyone has global variables. Better tools add:
  - **scope:** RPG Maker self switches, Yarn node visit counts, Ink read counts
  - **a central named list:** Gameplay Tags, articy global variables, so a typo is caught
  - **automatic memory:** "has seen this node" for free
- **Conditions are one shared language** used everywhere: dialogue, quests, triggers and NPC behavior (Creation Kit condition lists, articy pins).

### 3.3 Quests
- **Stages** (numbered, with room between them), **objectives** (what the player sees), **journal text**, **completion and failure**, and **aliases** for roles.
- Stages move forward from events: dialogue effects, trigger volumes, kills, item pickups (the Lyra message-bus style).

### 3.4 Branching and localization
- Stable **line ids** kept apart from the text (Yarn, Unreal string tables). Translators get string tables. Voice files are named by line id.
- **Storylets or pages** stop branches multiplying: the game picks the best-matching variant instead of the writer drawing every path.

### 3.5 Testing a story
- **Play beside the editor:** Inky, Yarn's VS Code preview ([extension](https://marketplace.visualstudio.com/items?itemName=SecretLab.yarn-spinner)), articy simulation, Twine's test mode ([Twine 2 reference](https://twinery.org/reference/en/)).
- **Watch and edit variables while playing:** articy; in Twine, what test mode shows depends on the story format.
- **Jump to a stage:** the Creation Kit `setstage` console command.
- **Missing in most tools:** automatic checks for unreachable nodes, dead ends and never-set variables. Yarn's compiler warns about some of these, such as unreachable code and unused variables ([Yarn errors list](https://docs.yarnspinner.dev/write-yarn-scripts/yarn-spinner-editor/errors)).

### 3.6 How triggers are authored
| Kind | Examples |
|---|---|
| Volume (enter or leave) | Unreal Trigger Volume, Unity Is Trigger, Godot Area3D, Roblox Touched, RPG Maker Player Touch |
| Interaction (press to use) | Roblox ProximityPrompt, RPG Maker Action Button |
| Timer | Unity Visual Scripting Timer node, RPG Maker Parallel with Wait |
| Signal or message | Godot signals, Unity Timeline signals, Unreal Gameplay Messages, Dialogic signal event |
| State change | RPG Maker page conditions, Creation Kit stage fragments |
| Start of scene | RPG Maker Autorun, Godot `_ready` |

Every one of them comes down to three parts: **when** (an event), **if** (conditions), **do** (actions).

## 4. What this means for SmokinGames

| Idea to copy | From | What it takes here | Size |
|---|---|---|---|
| One condition shape (`flag`, `stat`, `item`, `questStage`, `visited`) read by dialogue, triggers and quests | Creation Kit, articy | Built in v106 (`sg-story-rules.js`), without quest stages; dialogue does not read it yet | Done, apart from quests |
| Choice and node conditions in dialogue trees | articy pins, Yarn `<<if>>` | Add an optional `if: [...]` to choices and nodes; check it on the server in `dialogue.js` | Small |
| Quests as numbered stages with objectives and journal text, moved on by events | Creation Kit, StateTree | New server `quests.js` beside `objectives.js`; today's objective types become stage goals | Medium |
| A general trigger: when / if / do | Unreal, Unity, RPG Maker | Studio inspector card on any object or volume. Events: enter, leave, interact, timer, flag changed, quest stage, dialogue ended. The server checks it | Medium to large |
| Event pages on NPCs and props | RPG Maker | A page = condition list + dialogue tree + look; the highest page that passes wins | Medium |
| Line ids and string tables | Yarn, Unreal | Give each node a stable id on save; export and import CSV | Small to medium |
| Storylets for background talk | Yarn 3 | A group of trees with conditions and a "best match" picker | Small once conditions exist |
| Playthrough panel | articy, Inky | Studio panel that steps through a tree or quest with a live variable list, plus checks for dead ends and unreachable nodes | Medium |
| Optional text import | Ink | inkjs runs in Node and the browser | Optional; the Studio stays the main editor |

Published games are pinned to engine releases, so every new field must be optional, and older trees without conditions must keep working.

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

- **Goals row was wrong.** `objectives.js` never used `goal_zone`, `capture`, `survive`, `kill` types at this commit; it reads the Studio's shape through `goal-rules.js` (fixed in v105) and, since v106, also completes on a story condition (`objectives.js:3-28`).
- **Timed triggers** are spawn groups in `game-server.js:303-316`, not `objectives.js:11`, `:20-23`.
- **Story rules added (v106):** variables, conditions, actions and When / If / Do achievements exist (`sg-story-rules.js`). The "conditions" and "general trigger" gaps are narrowed, not closed: dialogue still has no conditions and there are no trigger volumes.
- **Line references moved:** dialogue tree shape `dialogue.js:4-13`; playback `sg-dialogue-manager.js:123-150`, `:160-210`.
