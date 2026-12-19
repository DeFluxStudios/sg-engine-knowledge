# Magic: The Gathering mechanics (professional player and rules-engine guide)

Checked 15 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A technical, tournament-level guide to how *Magic: The Gathering* actually operates, combining the formal **Comprehensive Rules (CR)** state machine with the **Magic Tournament Rules (MTR)**, **Infraction Procedure Guide (IPG)**, and real-world sequencing habits used by professional players.

**Sources and copyright.** Rule numbers ("CR 704.5f") point to the **November 6, 2026** Comprehensive Rules, which the research notes checked rule by rule on 15 Dec 2026 against the hyperlinked copy on [Yawgatog](https://yawgatog.com/resources/magic-rules/); the official text is on the [Wizards of the Coast rules page](https://magic.wizards.com/en/rules). MTR and IPG numbers point to the [WPN rules documents](https://wpn.wizards.com/en/rules-documents). The rules and card text are Wizards of the Coast copyright: this note paraphrases them in its own words and quotes only a few words at a time. *Magic: The Gathering*, card names and set names are trademarks of Wizards of the Coast, used here only to identify them. No card images are used.

**Words used below.**
- **State machine**: a program (or game) that is always in one clearly defined state and moves between states only by fixed rules.
- **Stack**: the pile of spells and abilities waiting to happen; the last one added happens first ("last in, first out", LIFO).
- **Priority**: the right to act right now (see section 4).
- **Oracle text**: the official, up-to-date wording of a card, which can differ from what is printed on it.

## 1. The mental model: Magic as a deterministic state machine

At a casual table, Magic looks like a fantasy card game with thousands of exceptions. At a professional level, Magic is a strict, deterministic event-driven state machine governed by four foundational principles ("The Golden Rules", CR 101):

1. **Card text overrides rules (CR 101.1):** Whenever a card's Oracle text directly contradicts the general rules (for example, allowing a player to play two lands per turn or hold more than seven cards), the card wins for that specific rule.
2. **"Can't" beats "Can" (CR 101.2):** If one effect says something can happen (or must happen) and another effect says it can't happen, the "can't" effect always wins. Example: if a creature must attack each combat if able, and an effect says it can't attack, it does not attack.
3. **Impossible instructions are ignored (CR 101.3):** If a resolving spell or ability instructs you to do something impossible (such as discarding two cards when you hold one), you perform as much as possible and ignore the impossible part. You can still never pay a **cost** you cannot fulfill.
4. **APNAP order (CR 101.4):** Whenever multiple players must make choices or place triggered abilities on the stack simultaneously, the **Active Player** (whose turn it is) goes first, followed by each **Non-Active Player** in turn order. Because the stack resolves last-in, first-out (LIFO), the non-active player's simultaneous triggers actually resolve *first*.

### Objects, zones, and zone-change amnesia (CR 400.7)

Every card, token, and copy exists in one of seven game **zones**: Library, Hand, Battlefield, Graveyard, Stack, Exile, and Command.

The single most important zone rule in competitive play is **CR 400.7**: when an object moves from one zone to another, it becomes a **brand-new object** with no memory of its previous existence (with narrow rules exceptions for tracking the moved object itself, such as "exile target creature, then return it to the battlefield").

Real-world consequences pros exploit constantly:
- **Dodging targeted removal:** If your opponent casts *Murder* targeting your creature and you "blink" it (exile it and return it to the battlefield with *Ephemerate*), the returned creature is a new object. *Murder* loses its legal target and fails to resolve.
- **Resetting once-per-turn limits:** Blinking a planeswalker lets you activate a loyalty ability again in the same turn, because the returned planeswalker is a new permanent that has not had a loyalty ability activated yet.
- **Resetting damage and temporary buffs:** Marked damage, `-X/-X` effects, and temporary keyword grants vanish the instant a creature leaves the battlefield.

### Oracle text and modern terminology

Printed card wording is never authoritative. A card always plays according to its current **Oracle text** (viewable on Scryfall and Gatherer). Notable modern Oracle conventions:
- **Mana value** replaced "converted mana cost" (CMC).
- **Enters** replaced "enters the battlefield" (ETB) starting with *Bloomburrow* (2024).
- **Kindred** replaced the "Tribal" card type (2024).
- **Battles** (introduced in 2023) are permanent cards with defense counters; Siege battles can be attacked just like players and planeswalkers.
- **Planeswalker redirection no longer exists:** A burn spell must say "any target" or explicitly name planeswalkers or battles to target them; older cards that printed "target creature or player" were errata'd in Oracle text to "any target" or "target player" on a case-by-case basis.

## 2. Pre-game setup and the resource economy

### The London Mulligan (CR 103.5)

After deciding play/draw, each player draws seven cards. Under the **London Mulligan**:
1. Any player unhappy with their opening hand shuffles it back into their library and draws a fresh **seven cards**. Once all players have decided to keep (in turn order), each player who mulliganed chooses a number of cards equal to the number of times they mulliganed and puts them on the **bottom of their library** in any order (in multiplayer formats like Commander, the first mulligan is free: 0 cards bottomed, CR 103.5c).
2. If a player chooses to mulligan again before keeping, they shuffle all seven cards back without bottoming first.
3. In competitive play, pros mulligan far more aggressively than casual players. Because you still see seven cards on a mulligan to six (or five) and keep the best subset, a cohesive six-card hand with two lands and an early play vastly outperforms a clunky seven-card hand with one land or no plays until turn four.

### Lands, mana abilities, and special actions

Newer players often think everything in Magic uses the stack. Two huge categories of actions **bypass the stack completely** and cannot be responded to:

1. **Special Actions (CR 116.2):** The rules define a small, fixed list of special actions. The most common in tournament play are:
   - **Playing a land (CR 116.2a):** Once per turn during your own Main Phase while the stack is empty and you have priority. An opponent cannot "respond to you playing a land" before it hits the battlefield (though they *can* respond to any triggered ability that fires when the land enters, such as a Landfall trigger or a *Bounce land* trigger).
   - **Turning a face-down creature face up (CR 116.2b):** Paying a Morph, Megamorph, or Disguise cost happens immediately with priority. You can unmorph a creature in response to a *Lightning Bolt* (or even a spell with Split Second) to save it.
   - **Putting a Companion into hand (CR 116.2g):** Paying `{3}` during your Main Phase with an empty stack to move your revealed Companion from outside the game into your hand.
2. **Mana Abilities (CR 605):** An activated ability is a mana ability if it does not require a target, could add mana to a player's mana pool when it resolves, and is **not** a loyalty ability. A triggered ability is a mana ability if it triggers from an activated mana ability (or mana being added), does not target, and could add mana.
   - Mana abilities resolve **immediately** without using the stack.
   - **Pro edge case:** *Deathrite Shaman*'s first ability (tap it, exile a target land card from a graveyard, and add one mana) targets a card, so it is **not** a mana ability. It uses the stack and can be responded to. Likewise, *Chandra, Torch of Defiance*'s `+1` adds `{R}{R}`, but because it is a loyalty ability, it uses the stack.

### Mana pool emptying (CR 500.4)

Unspent mana in a player's mana pool empties automatically at the end of **every step and phase** (not just at the end of the turn). Pros routinely "float" mana in response to land destruction (*Wasteland*, *Ghost Quarter*) or before a land leaves play, then spend that floating mana during the same step before it drains.

## 3. Turn structure: phases, steps, and priority windows

A turn has **five phases**, three of which are divided into **ten steps** total (CR 500.1). Every phase and step occurs every turn unless explicitly skipped.

| Phase | Step | Turn-based action (no stack) | Priority? | Real-world pro usage |
| --- | --- | --- | --- | --- |
| **1. Beginning** | Untap | Phasing happens (CR 502.1); Day/Night check (CR 502.2); active player untaps permanents (CR 502.3) | **No** | Triggers that fire during untap wait until Upkeep |
| | Upkeep | None | Yes | Instant-speed disruption *before* opponent draws (*Vendilion Clique*, tapping lands/creatures, forcing shuffles) |
| | Draw | Active player draws 1 card (skipped on Turn 1 for starting player in 1v1) | Yes | Cast instant-speed discard or removal *after* they draw, *before* they can play a land or sorcery in Main 1 |
| **2. Precombat Main** | (No steps) | Saga lore counters added (CR 505.4; resulting chapter abilities then trigger and use the stack) | Yes | Play lands, cast haste creatures, cast sorceries needed *before* combat |
| **3. Combat** | Beginning of Combat | None | Yes | Last chance to tap down attackers or animate manlands (lands that can turn into creatures for a turn) before attackers are declared |
| | Declare Attackers | Active player declares all attackers and taps them simultaneously | Yes | Cast removal/tricks after attackers are locked in, before blockers are chosen |
| | Declare Blockers | Defending player declares all blockers simultaneously | Yes | Prime window for combat tricks, bounce, and instant removal once blocks are committed |
| | Combat Damage | Assign and deal combat damage simultaneously (adds an extra step first if First/Double Strike is present) | Yes | Damage does **not** use the stack; priority happens *after* damage is dealt and state-based actions (SBAs, explained below) kill creatures |
| | End of Combat | None | Yes | Creatures remain "attacking" or "blocking" here (*Maze of Ith* untapping a creature that already dealt damage) |
| **4. Postcombat Main** | (No steps) | None | Yes | **Default pro window** for non-haste creatures, planeswalkers, and sorceries |
| **5. Ending** | End Step | "At the beginning of the end step" triggers fire | Yes | Prime window for opponent's instant-speed draw, Flash threats, and removal right before untapping |
| | Cleanup | Discard to max hand size (7); remove marked damage; end "until end of turn" effects | **Normally No** | If an SBA fires or a trigger goes on the stack (e.g., discarding *Emrakul* or a Madness card, one that can be cast for a special cost when discarded), players get priority and a **new Cleanup step** follows (CR 514.3a) |

### Why pros favor Postcombat Main (Main 2)

Unless a card changes combat (a haste creature, a lord buffing attackers, a removal spell clearing a blocker, or a land drop needed to threaten a trick), professional players wait until **Postcombat Main** to cast sorcery-speed spells. Keeping mana open and cards hidden through combat forces the opponent to respect instant-speed interaction, often causing them to make worse blocks or hold back their own removal.

## 4. Priority, the stack, and resolution

### Priority: the "talking stick" (CR 117)

Only the player who currently holds **priority** may cast spells, activate abilities, or take special actions.
- At the beginning of every step/phase that grants priority, the **Active Player** receives priority first.
- Whenever a player casts a spell or activates an ability, **that same player** retains priority immediately afterward (CR 117.3c).
- Whenever a spell or ability finishes resolving, the **Active Player** receives priority (CR 117.3b), regardless of whose spell just resolved.
- When **all players pass priority in succession**:
  - If the stack is **non-empty**, the **single topmost object** resolves (LIFO). Then the Active Player gets priority again. Players may cast new spells before the next item on the stack resolves.
  - If the stack is **empty**, the current step or phase ends and the game advances to the next one.

### Holding priority in real life

In paper Magic, if you cast a spell and say nothing, **MTR 4.2** assumes you automatically pass priority to your opponent so they can respond. If you want to respond to your own spell (for example, casting *Fork* targeting your own *Lightning Bolt*, or cracking *Lion's Eye Diamond* with a tutor on the stack), you must **explicitly state "holding priority"** as you cast it.

### Resolution and target legality ("fizzling", CR 608.2b)

Targets are checked **twice**: once when the spell/ability is put on the stack (CR 601.2c), and again right as it begins to resolve (CR 608.2b):
- If a spell has one or more targets and **every** target has become illegal (moved zones, gained Hexproof/Protection, changed type), the entire spell is removed from the stack without resolving ("fizzles"). None of its non-targeted text happens (e.g., if *Cryptic Command* chooses "Bounce target permanent + Draw a card" and the permanent is sacrificed in response, you do **not** draw a card).
- If **at least one** target is still legal, the spell resolves and does as much as it can, ignoring only the illegal targets (e.g., *Kolaghan's Command* targeting a creature and a player still affects the player if the creature dies in response).

## 5. Exact anatomy of casting a spell (CR 601.2a-i)

Casting a spell is an atomic, nine-step transaction. If any step cannot be completed legally, the entire cast is illegal and the game rewinds to the moment before `601.2a` (with mana abilities reversed if possible).

1. **601.2a (Announce and move to stack):** Move the card (or copy) from its zone to the top of the stack.
2. **601.2b (Choices):** Choose modes (modal spells), splice cards, alternative costs (e.g., Flashback, Overload, Evoke), optional additional costs (e.g., Kicker, Buyback), values for `X`, and how hybrid/Phyrexian symbols will be paid.
3. **601.2c (Targets):** Declare legal targets for every required target.
4. **601.2d (Divisions):** Choose how divided effects (damage, counters) are distributed among targets (each target must receive at least 1).
5. **601.2e (Legality check):** Verify the proposed spell is legally castable given current restrictions (timing, target legality, "can't cast" locks).
6. **601.2f (Lock in total cost):** Calculate the final cost in strict order:
   `Base (or Alternative) Cost` -> `+ Additional Costs & Cost Increasers` (*Thalia*, *Tax*) -> `- Cost Reducers` (*Goblin Electromancer*, Affinity) -> `Minimum-cost setters` (*Trinisphere* always applies last).
7. **601.2g (Activate mana abilities):** If the total cost includes a mana payment, the caster may activate mana abilities now.
8. **601.2h (Pay total cost):** Pay all costs (mana, tapping, sacrificing, discarding, paying life) in any order. Cost-payment mechanics like **Delve** (CR 702.66a), **Convoke**, and **Improvise** apply here, not in `601.2f`.
9. **601.2i (Spell becomes cast):** Effects that modify the spell as it is cast apply, and any **"when you cast"** triggers (Prowess, Cascade, Storm, Eldrazi cast triggers) trigger and wait to go on the stack above the spell.

### Pro mechanical payoffs from CR 601.2

- **Costs cannot be interrupted:** Once you declare *Fling* (sacrificing a creature as an additional cost), your opponent cannot kill the creature "in response to prevent the sacrifice." The sacrifice already happened in `601.2h` before they ever receive priority.
- **Cast triggers beat counterspells:** Because `601.2i` triggers sit *above* the spell on the stack, countering *Ulamog* or a Cascade spell does **not** stop the cast trigger from resolving.
- **Why *Trinisphere* taxes Affinity (but not Delve):** Because minimum-cost setters apply at the very end of `601.2f`, a free *Force of Will* or a 0-mana *Affinity* spell (*Myr Enforcer*) still costs `{3}` under *Trinisphere*. By contrast, *Treasure Cruise* still has a locked-in cost of `{7}{U}` at the end of `601.2f`, so *Trinisphere* ignores it, and in `601.2h` you can still exile seven cards with Delve and pay only `{U}`.

## 6. State-Based Actions (CR 704): the silent referee

**State-Based Actions (SBAs)** are automatic game-state invariant checks. They **never use the stack** and **cannot be responded to**. Whenever any player would receive priority (and during Cleanup), the game checks all SBAs simultaneously:
- If one or more apply, all applicable SBAs happen at the same time.
- The game immediately **loops** and checks SBAs again until a full check performs zero actions.
- Only then are any waiting triggered abilities placed on the stack (in APNAP order), followed by another SBA check, before the player finally receives priority.

| CR Rule | Condition | Automatic result |
| --- | --- | --- |
| **704.5a** | Player has 0 or less life | That player loses the game |
| **704.5b** | Player attempted to draw from an empty library since last SBA check | That player loses the game |
| **704.5c** | Player has 10 or more poison counters | That player loses the game |
| **704.6b** | In Two-Headed Giant, a team has 15 or more poison counters (a separate check for that format) | That team loses the game |
| **704.5d-e** | Token outside the battlefield, or copy of spell/card in wrong zone | Ceases to exist (note: a dying token *does* briefly touch the graveyard first, so "dies" triggers still fire) |
| **704.5f** | Creature has **toughness 0 or less** | Put into owner's graveyard (not "destroyed": **bypasses Indestructible** and Regeneration) |
| **704.5g** | Creature with toughness > 0 has marked damage >= toughness | Destroyed (Indestructible prevents this) |
| **704.5h** | Creature with toughness > 0 was dealt damage by a source with **Deathtouch** since last SBA check | Destroyed (Indestructible prevents this) |
| **704.5i** | Planeswalker has 0 loyalty | Put into owner's graveyard |
| **704.5j** | Player controls 2+ **Legendary** permanents with the same name | Controller chooses one to keep; the rest are put into graveyards (not sacrificed, not destroyed) |
| **704.5m-n** | Aura attached to illegal object/player; Equipment illegally attached | Aura goes to graveyard; Equipment becomes unattached |
| **704.5q** | Permanent has both `+1/+1` and `-1/-1` counters | Equal pairs are removed simultaneously (e.g., three `+1/+1` and two `-1/-1` leaves one `+1/+1`) |
| **704.5s** | Saga has lore counters >= its final chapter number, and it is not the source of a chapter ability that has triggered but not yet left the stack | Controller sacrifices it |
| **704.5v** | Battle has 0 defense, and it is not the source of an ability that has triggered but not yet left the stack | Put into owner's graveyard |
| **704.5w** | Battle has no protector and no creatures are attacking it | Its controller chooses a protector for it; if no player can be chosen, it is put into its owner's graveyard |

### Classic pro SBA traps

- **Damage does not reduce toughness:** Digital UIs (like *MTG Arena*) visually display a `4/4` that took 2 damage as `4/2` in red, which misleads many players. In the rules, it is still a `4/4` with 2 damage marked on it. If it has **Indestructible** and you give it `-2/-2`, it becomes a `2/2` with 2 damage (still survives via Indestructible). You must give it `-4/-4` to reduce its toughness to 0 and kill it via CR 704.5f.
- **No SBAs mid-resolution:** If a spell says "Deal 3 damage to *Tarmogoyf*" (currently a `2/3` with no instant in any graveyard), SBAs are **not** checked until the spell finishes resolving. *Lightning Bolt* goes to the graveyard as the final step of resolution; *then* SBAs check, see *Tarmogoyf* is now a `3/4` with 3 damage, and *Tarmogoyf* survives.

## 7. Combat mechanics (post-Foundations rules)

Combat is where paper Magic's turn-based actions and priority windows intersect most sharply.

### No combat damage assignment order (Foundations, Nov 2024+)

Prior to *Magic: The Gathering Foundations* (November 2024), an attacking player whose creature was blocked by multiple creatures had to lock in a **damage assignment order** during Declare Blockers. **That rule has been completely removed.**

Under current **CR 510.1c**:
- During Declare Blockers, blockers are simply declared. No ordering occurs.
- During the **Combat Damage Step**, the attacking player freely **divides** the attacking creature's combat damage in any integer distribution among the creatures blocking it.
- Example: Your attacking `3/3` is blocked by two `2/2`s. You can assign `2` damage to one and `1` to the other, or `3` to one and `0` to the other, without announcing that split until the Combat Damage Step (after both players have passed priority in Declare Blockers).
- **Strategic impact:** Double-blocking into open mana or reactive pump spells is significantly weaker for the defending player now, because the defender can no longer wait to see which blocker is "first in line" before casting *Giant Growth*.

### Trample, Deathtouch, and "once blocked, always blocked"

- **Trample (CR 702.19b):** Unchanged by Foundations. To assign excess combat damage to the defending player, planeswalker, or battle, the attacker must first assign at least **lethal damage** to every creature blocking it.
- **Trample + Deathtouch:** Because any nonzero amount of damage from a Deathtouch source is considered lethal (CR 702.2c), a `5/5` with Trample and Deathtouch blocked by two `4/4`s only needs to assign `1` damage to each blocker and tramples `3` damage directly to the defending player. This holds even if the blockers have Indestructible or damage prevention.
- **Once blocked, always blocked (CR 509.1h / 510.1c):** Once a creature is legally blocked in Declare Blockers, removing, bouncing, or sacrificing the blocker does **not** make the attacker unblocked. Unless the attacker has Trample, it assigns zero combat damage to the defending player. Pros routinely block with a creature that has an activated sacrifice ability (like *Sakura-Tribe Elder* or *Mogg Fanatic*), then sacrifice it in Declare Blockers to absorb the attack for free while denying Lifelink damage.
- **First Strike and Double Strike:** If any attacking or blocking creature has First Strike or Double Strike when entering Combat Damage, a **First Strike Combat Damage Step** happens first, followed by a full round of priority and SBAs, and then a second regular Combat Damage Step for remaining creatures (and Double Strikers' second hit).

### The "Move to Combat" shortcut (MTR 4.2)

This is the single most famous tournament-policy rule in Magic:
- If the Active Player says "Combat?", "Go to combat?", or "Attacks?", MTR 4.2 interprets this as a shortcut passing priority in **Main 1** AND passing priority in **Beginning of Combat**, stopping at Declare Attackers.
- If the Non-Active Player interrupts to cast a spell (for example, tapping a creature with *Cryptic Command*), that action is assumed to happen in **Beginning of Combat** (not Main 1), so the Active Player **cannot** cast a sorcery-speed haste creature afterward, though the Active Player *does* regain priority in Beginning of Combat.
- Exception: If the Active Player has a Beginning of Combat trigger (like *Goblin Rabblemaster* or *Luminarch Aspirant*) or explicitly names a specific action they wish to take in Beginning of Combat (like animating a creature-land), they can specify they are stopping in Beginning of Combat.

## 8. Triggered abilities, replacement effects, and the Layer system

### Triggered abilities (CR 603)

Triggered abilities always begin with one of three words: **`When`**, **`Whenever`**, or **`At`**.
- They watch for a game event, wait until the next time a player would receive priority, and then go on the stack in **APNAP order** (CR 603.3b). Each player orders their own simultaneous triggers however they like.
- **Intervening-`if` clause (CR 603.4):** Wording of the form `"[When/Whenever/At] [event], if [condition], [effect]"` checks the condition **twice**: if the condition is false when the event occurs, the ability never triggers at all; if it becomes false before resolution, the ability does nothing when it resolves.

### Replacement and prevention effects (CR 614-616)

Replacement effects use **`Instead`**, **`As [this] enters`**, or **`Skip`**; prevention effects use **`Prevent`**.
- They **do not use the stack**. They intercept and rewrite an event as it happens.
- **Multiple replacement effects (CR 616.1):** If two or more replacement effects try to modify the same event (for example, *Torbran* adding `+2` damage and *Fiery Emancipation* tripling damage), the **affected player** (or the controller of the affected object) chooses the order in which they apply. That means your opponent gets to apply *Fiery Emancipation* before *Torbran* (`1 * 3 + 2 = 5`) instead of `(1 + 2) * 3 = 9`.
- **Self-replacement effects** (like a creature entering with `+1/+1` counters) always apply before other replacement effects. Each replacement effect can modify a given event at most once.

### The 7-Layer System (CR 613)

When multiple continuous effects modify the same permanent simultaneously, Magic does not guess. It evaluates the permanent from scratch every moment through **seven strict layers** (CR 613.1a-g):

| Layer | What it modifies | Examples |
| --- | --- | --- |
| **Layer 1** | Copy effects (1a copiable values, 1b face-down status) | *Clone*, *Phantasmal Image*, Morph |
| **Layer 2** | Control-changing effects | *Control Magic*, *Act of Treason* |
| **Layer 3** | Text-changing effects | *Sleight of Mind*, *Magical Hack* |
| **Layer 4** | Type, subtype, and supertype changes | *Blood Moon*, *Urborg, Tomb of Yawgmoth*, *Dryad of the Ilysian Grove* |
| **Layer 5** | Color changes | *Painter's Servant*, *Darkest Hour* |
| **Layer 6** | Ability adding, removing, and keyword counters | *Dress Down*, *Oko* removing abilities, Flying counters |
| **Layer 7** | Power and/or toughness (four strict sublayers, CR 613.4a-d) | **7a:** Characteristic-defining abilities (*Tarmogoyf* `*/1+*`). **7b:** Base P/T (power and toughness) setters (*Humility* `1/1`, *Oko* `3/3`). **7c:** Modifiers and counters (`+3/+3`, `+1/+1` counters). **7d:** P/T switches (*Inside Out*). |

**Within the same layer/sublayer:** Effects apply in **timestamp order** (oldest first, newest wins), *unless* a **dependency** exists (CR 613.8), where applying Effect A changes what Effect B applies to or what it does.
- **Famous pro interaction:** *Blood Moon* + *Urborg, Tomb of Yawgmoth*. Both apply in Layer 4. Because *Blood Moon* turns *Urborg* into a Mountain (removing its ability to make lands Swamps), *Urborg* is **dependent** on *Blood Moon*. Therefore *Blood Moon* always applies first regardless of which entered the battlefield first, and nonbasic lands are only Mountains.
- **Layer 6 vs. Layer 7a:** *Dress Down* removes abilities in Layer 6, before characteristic-defining abilities are evaluated in Layer 7a. Under CR 208.2a and CR 107.2, an undefined `*` evaluates to `0`: a `*/*` creature like *Lord of Extinction* becomes `0/0` and dies to SBAs, whereas *Tarmogoyf* (printed as `*/1+*`) becomes `0/(1+0)` = **`0/1`** and survives.

## 9. Real-world tabletop and tournament mechanics (MTR & IPG)

Paper Magic is played by humans under time clocks, so the **Magic Tournament Rules (MTR)** and **Infraction Procedure Guide (IPG)** bridge the gap between the strict Comprehensive Rules and physical play:

- **Shortcuts and Loops (MTR 4.2 and 4.4):** Players may shortcut any deterministic loop by demonstrating one full iteration and stating an **exact finite number** of repetitions (you cannot say "infinite"; you say "one million times"). The opponent may then choose a specific point in the loop to intervene.
- **Out-of-Order Sequencing (MTR 4.3):** Players may perform a short batch of actions slightly out of strict CR order (for example, putting a creature into the graveyard before tapping mana for the spell that sacrifices it, or cracking a fetchland, finding a land, and passing the turn while shuffling) **only if** the final game state is legal, no premature hidden information is gained, and the player is not fishing for the opponent's reaction. An opponent may always ask to resolve the sequence in strict CR order.
- **Missed Triggers (MTR 4.5 / IPG 2.1):** Every player is solely responsible for remembering their own triggered abilities. At Competitive and Professional Rules Enforcement Level (REL), an opponent is **never** required to point out your missed triggers. If a trigger is missed and caught within a turn cycle, a judge typically lets the **opponent** decide whether to put the trigger on the stack now or leave it missed (and a Warning is issued only for detrimental triggers). Intentionally ignoring your own detrimental trigger is Cheating (Disqualification).
- **Information Categories (MTR 4.1):**
  - **Status:** Life totals, counters, continuous effect choices (must be clearly tracked and announced).
  - **Free:** Details of current and past game actions affecting the game state, names of visible objects in public zones, and current turn/phase (must be answered completely and honestly).
  - **Derived:** Characteristics that require counting or calculation, such as the number of cards in a hand, library, or graveyard, or *Tarmogoyf*'s power/toughness. At Regular REL (such as FNM, Friday Night Magic, the casual weekly store event), derived info is treated as Free; at Competitive REL, you do not have to calculate or count it for your opponent (though you must keep zones countable), and you **may never lie** if you do answer.
  - **Private:** Hidden zones (hand, library, face-down cards). Players are allowed to bluff about private information.

## 10. How professional players play the game (strategic mechanics)

Rules mastery prevents losing to the engine; strategic mechanics win matches.

1. **Card advantage, tempo, and life as a resource:**
   - **Card advantage:** Ending an exchange with more cards in hand and on board than your opponent (e.g., a board wipe trading 1 card for 3 creatures).
   - **Virtual card advantage:** Rendering opponent's cards dead without discarding them (e.g., playing a creatureless control deck that turns the opponent's four *Fatal Push*es into blanks).
   - **Tempo:** Converting mana into board impact faster than the opponent. Casting a 1-mana *Unsummon* on a 5-mana creature is card *disadvantage* (`-1` card) but huge *tempo* (`+4` mana swing).
   - **Life as a resource:** Winning at 1 life is identical to winning at 20. Pros spend life aggressively via fetchlands, shocklands, *Thoughtseize*, and taking early hits to preserve creatures and mana.
2. **Role assignment ("Who's the Beatdown?"):** Coined by Mike Flores in 1999, this remains the cornerstone of competitive Magic. In every matchup and every board state, one player is the **Beatdown** (must end the game before the opponent's late game takes over) and one player is the **Control** (must stabilize and win the long game). Misidentifying your role is the fastest way to lose a winnable game.
3. **Information-first sequencing:** Always perform actions that reveal new information (drawing a card, scrying, attacking to see blocks) *before* making irreversible commitments (playing a land, choosing a discard target), unless mana constraints force the reverse.
4. **Playing around open mana:** Pros track the opponent's available colors and mana count every turn. Sometimes the winning play is to "make them have it" (forcing them to spend mana on their own turn or testing a bluff when playing around a card guarantees you lose anyway); other times, holding back a key threat until you can double-spell or deploy protection locks the game up.

## 11. Design takeaways for a game or engine like SmokinGames

Magic's 30+ year rules engine is a goldmine of battle-tested architecture for game state machines, item and status systems, and tactical prototypes. These are general fits, not claims about SmokinGames code:

- **Invariant loops instead of ad-hoc death checks (any game with health and death checks):** State-Based Actions (CR 704) show why health/death/attachment checks should run in a clean, deterministic post-action loop rather than scattering `if hp <= 0` hooks inside every spell or item script.
- **Zone-change object identity (scenes, inventories, AI memory):** CR 400.7's rule that moving zones creates a new logical instance cleanly prevents stale references and dangling effects when items or characters leave and re-enter a scene.
- **Layered continuous modifiers (item and buff systems, tactical games):** CR 613's Layer System (base -> type -> abilities -> set values -> additive buffs) solves modifier-stacking ambiguity deterministically without order-of-execution bugs.
- **Explicit priority and shortcut contracts (UI / turn-based games):** Separating the formal state machine (every step has a priority window) from player-facing shortcuts (auto-passing when no instant actions exist, with explicit "hold priority" stops) gives both deep tactical control and fast, low-friction UX (user experience).

## 12. References and reading list

| Resource | Author / Publisher | Type | Free / Paid | Link | Summary |
| --- | --- | --- | --- | --- | --- |
| **Official Magic Rules Hub** | Wizards of the Coast | Primary rules | Free | [magic.wizards.com/en/rules](https://magic.wizards.com/en/rules) | Official distribution page for the Comprehensive Rules (PDF/TXT) and format rules. |
| **Hyperlinked Comprehensive Rules** | Yawgatog | Primary rules mirror | Free | [yawgatog.com/resources/magic-rules/](https://yawgatog.com/resources/magic-rules/) | Fully cross-referenced HTML version of the live Comprehensive Rules (the notes checked the Nov 6, 2026 edition). |
| **WPN Rules Documents (MTR, IPG, JAR)** | Wizards Play Network | Tournament policy | Free | [wpn.wizards.com/en/rules-documents](https://wpn.wizards.com/en/rules-documents) | Official tournament policy governing shortcuts, out-of-order sequencing, missed triggers, and information rules. JAR stands for "Judging at Regular REL" (Rules Enforcement Level). |
| **MTG Wiki** | Scryfall / Community | Reference wiki | Free | [mtg.wiki](https://mtg.wiki/) | Independent community encyclopedia for rules history, keyword timelines, and format lore. |
| **Scryfall** | Scryfall | Card database | Free | [scryfall.com](https://scryfall.com/) | Fastest lookup for current Oracle text, official card notes, and format legality. |
| **Level One: The Full Course** | Reid Duke (WotC) | Strategy textbook | Free | [magic.wizards.com/.../level-one-full-course](https://magic.wizards.com/en/news/feature/level-one-full-course-2015-10-05) | Hall of Fame pro Reid Duke's complete curriculum on card advantage, tempo, sequencing, mulligans, and combat. |
| **Who's the Beatdown?** | Mike Flores (Star City Games) | Classic essay (1999) | Free | [articles.starcitygames.com/articles/whos-the-beatdown/](https://articles.starcitygames.com/articles/whos-the-beatdown/) | Foundational competitive Magic article defining dynamic role assignment between aggressor and control. |

## Unverified

These claims have no direct link in the research notes; they come from general knowledge of the game and were not checked against a source during the research:
- The dates of the Oracle wording changes in section 1 ("enters" with *Bloomburrow*, "Kindred" in 2024, battles in 2023). [Scryfall](https://scryfall.com/) and the [MTG Wiki](https://mtg.wiki/) are the places to check them.
- The date of the *Foundations* combat change (November 2024) in section 7; the current rule itself is CR 510.1c.
- How *MTG Arena* displays damaged creatures (section 6).
- Rows 704.5s, 704.5v, 704.5w and 704.6b, and the "MTR 4.2 and 4.4" citation in section 9, were added or reworded from memory of the rules during adaptation and not rechecked against the current Comprehensive Rules or Magic Tournament Rules text.
- The professional habits in sections 2, 3 and 10 (mulligan aggressiveness, casting in the second main phase, information-first sequencing, playing around open mana). They match the themes of Reid Duke's [Level One course](https://magic.wizards.com/en/news/feature/level-one-full-course-2015-10-05), but the notes do not tie each habit to a page of it.
