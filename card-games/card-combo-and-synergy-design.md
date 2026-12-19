# Designing card combos and synergy systems (MTG craft and engine architecture)

Checked 15 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A practical guide to designing emergent card combos and synergy webs like *Magic: The Gathering*, *Slay the Spire*, and *Dominion*, paired with the software architecture needed to implement, balance, and fuzz-test them cleanly in a game engine. Rules-engine detail is in [magic-the-gathering-mechanics.md](magic-the-gathering-mechanics.md) and balance in [card-game-balance-and-economy.md](card-game-balance-and-economy.md).

**Sources and copyright.** The open-source licenses and activity dates in section 8 were read from the GitHub API on 15 Dec 2026. Card names from *Magic: The Gathering* (Wizards of the Coast) and *Slay the Spire* (Mega Crit) are trademarks used only to identify the cards; their effects are summarized here in shorthand, not quoted. The quoted card-like lines in sections 1 to 5 and 7 are short generic examples or common rules phrasings, not copied from one specific card. No card images are used. The Python code in section 6 is the notes' own, written for them and run on Python 3. It is offered under the MIT License (full text in the repo's `LICENSE`); the page's text stays under CC BY 4.0.

**Words used below.**
- **Combo**: two or more cards that together do much more than each does alone. A **loop** is a combo that can repeat; an **infinite** loop can repeat without limit.
- **Trigger**: an effect that happens *after* an event ("whenever X, do Y"). **Replacement effect**: an effect that changes an event *as it happens* ("if X would happen, do Y instead").
- **Event bus**: a central channel in the code where every game event is announced, so any card can listen without knowing which card caused it.
- **Fuzz testing (fuzzing)**: running huge numbers of automatic, partly random tests to find cases nobody thought of.

## 1. The core secret: emergent combos, not hardcoded pairs

Beginners often try to implement card combos by hardcoding pair rules (`if cardA and cardB: bonus()`). That approach scales quadratically (`O(N^2)`, meaning the work grows with the square of the number of cards: twice the cards, four times the pair rules), feels artificial to players, and dies the moment you add a second expansion.

*Magic: The Gathering* achieves tens of thousands of combos (cataloged on [Commander Spellbook](https://commanderspellbook.com/)) without hardcoding card pairs by relying on **three architectural choices**:

1. **A small, shared event vocabulary:** Cards never reference each other by name. Instead, they emit and listen to a compact set of universal game events (`enters`, `dies`, `casts`, `draws`, `discards`, `gains_life`, `loses_life`, `sacrifices`, `taps`, `untaps`, `deals_damage`, `adds_counter`). Whenever Card A's effect emits an event that Card B's trigger listens to, a combo exists automatically.
2. **Orthogonal resource axes:** Magic exposes six primary interchangeable currencies: **Mana**, **Cards (hand)**, **Life**, **Board (creatures/tokens)**, **Graveyard**, and **Actions/Untaps**. Almost every combo piece is simply a **resource converter** (`Sacrifice creature -> Add mana`, `Pay life -> Draw card`, `Gain life -> Create token`).
3. **Composable modifiers (triggers vs. replacements):** Triggers *react* after an event (`Whenever you create a token, draw a card`), while replacement effects *intercept and multiply* the event itself (`If you would create a token, create twice that many instead`). Combining additive triggers with multiplicative replacements creates exponential "engine" turns.

## 2. The 3-role combo grammar

Almost every non-trivial combo in MTG, *Slay the Spire*, or *Balatro* reduces to three functional roles:

| Role | What it does | MTG examples | *Slay the Spire* equivalents |
| --- | --- | --- | --- |
| **Enabler** | Repeatedly generates an event or converts a cheap resource into a triggerable action | Free sacrifice outlet (*Viscera Seer*, *Ashnod's Altar*), token generator, blink spell | 0-cost *Shiv* generators, *Exhaust* enablers (*Corruption*, *True Grit*) |
| **Payoff** | Rewards the event with a win condition or core currency (damage, cards, mana, stats) | *Blood Artist* ("dies -> drain 1"), *Midnight Reaper* ("nontoken creature you control dies -> draw 1, take 1 damage"), *Soul Warden* ("another creature enters -> gain 1 life") | *Feel No Pain* ("exhaust -> gain block"), *Dark Embrace* ("exhaust -> draw 1") |
| **Loop-closer / Multiplier** | Feeds the payoff back into the enabler to keep the cycle running, or multiplies output | *Pitiless Plunderer* ("another creature you control dies -> make Treasure"), *Doubling Season*, *Mikaeus, the Unhallowed* (gives non-Humans Undying) | *Dead Branch* ("exhaust -> add random card"), *Sundial* / *Dropkick* energy loops |

**Design heuristic:** Never put all three roles on a single card. A card that is both its own enabler and its own payoff ("A+B on one card") removes the joy of deckbuilding discovery and creates uninteractive snowballing. Split Enabler, Payoff, and Loop-Closer across separate cards so players have to *assemble* the machine.

## 3. Spectrum of synergy: Modular, Linear, and Parasitic design

MTG Head Designer Mark Rosewater popularized three design axes that determine whether a card pool feels rich and replayable or rigid and "on rails":

- **Modular cards** work well on their own and slot into many unrelated decks (for example, a cheap removal spell, a cantrip that draws a card, or a creature that creates a token when it enters). Modular cards are the **glue** of healthy combo ecosystems.
- **Linear cards** grow stronger the more cards of the same theme you put in your deck (for example, *"Whenever you cast a Goblin spell..."* or *"Deal damage equal to the number of Artifacts you control"*). Linear payoffs give players clear deckbuilding goals, but too many linear cards make every deck of that archetype look identical.
- **Parasitic mechanics** only interact with cards from their own narrow subset and ignore the rest of the game (for example, MTG's *Splice onto Arcane* or isolated custom counters that nothing else references). Parasitic mechanics starve emergent combos because they cannot cross-pollinate with older or future cards.

### The "Cross-Pollination Matrix" (how MTG sets create overlapping combos)

Instead of designing 5 isolated tribes or archetypes, modern MTG set design maps themes onto **overlapping mechanical verbs** so one card serves multiple archetypes at once:

| Archetype A | Shared glue card | Archetype B |
| --- | --- | --- |
| **Sacrifice** (wants creatures dying) | *"2-mana 1/1: When this enters, create a 1/1 token."* | **Go-Wide / Tokens** (wants many bodies) |
| **Graveyard / Self-Mill** (wants cards in graveyard) | *"1-mana spell: Draw 2, then discard 2."* | **Madness / Discard Payoffs** (wants discard events) |
| **Spellslinger** (wants cheap noncreature casts) | *"1-mana instant: Target creature gets +1/+0 and returns to hand if it dies."* | **Enter-the-Battlefield / Blink** (wants re-entry triggers) |

When 40% to 60% of your synergy cards bridge **two** themes instead of one, players discover combos you never explicitly planned.

## 4. Intentional safety valves (dialing synergy vs. infinite loops)

In a resource-converter graph, infinite loops happen whenever a closed cycle has **net-zero or net-positive cost** across all resources. Designers intentionally choose whether a card enables **gentle synergy**, a **finite value engine**, or an **infinite combo** using six standard circuit breakers:

1. **Tap / action-point bottleneck (`{T}`):** Requiring a card to tap limits it to once per turn unless the player specifically invests in an untap engine.
2. **Explicit rate limits:** *"This ability triggers only once each turn"* (used heavily in modern MTG) guarantees value-engine ceilings without breaking the event bus.
3. **Mana tax on the outlet:** Changing a sacrifice outlet from `"Sacrifice a creature: ..."` (free) to `"{1}, Sacrifice a creature: ..."` breaks almost all accidental infinite loops unless the player also generates mana per loop.
4. **Non-token / zone-origin filters:** *"Whenever a **nontoken** creature dies..."* or *"Whenever you cast a spell **from your hand**..."* cuts off self-feeding token loops and free-copy recursion.
5. **Exile replacement ("one-way valve"):** *"If it would leave [zone], exile it instead"* (the shape of the Flashback and Unearth rules, where the zone is the stack or the battlefield; *Slay the Spire*'s Exhaust has the same one-way effect) ensures a card can only be recycled once.
6. **Self-consuming costs:** Requiring the enabler to sacrifice or exile itself turns a repeatable engine into a one-shot burst.

**Pro rule of thumb:** Free (`0`-mana, non-tapping) repeatable outlets and cost reducers that can reduce costs all the way to **`0`** (instead of *"minimum 1"*) are the top two sources of unintended infinite combos in every card game ever shipped. Add *"This can't reduce the cost to less than 1"* unless you explicitly want 0-cost combo turns.

## 5. Player psychology: designing for "Johnny / Jenny" discovery

In Mark Rosewater's player psychographics ([Timmy, Johnny, and Spike](https://magic.wizards.com/en/news/making-magic/timmy-johnny-and-spike-2013-12-03)), **Johnny/Jenny** is the creative combo player who plays to express themselves by discovering an engine nobody else saw. To reward combo players without ruining games for everyone else:

- **Leave "breadcrumbs" (signpost cards):** Put clear, readable payoffs on uncommon/mid-tier cards (*"Whenever you sacrifice a permanent, deal 1 damage"*) so players immediately spot the puzzle, then scatter modular enablers across the pool.
- **Make combo turns legible:** Every step in a combo chain should emit a clear visual/log beat (`[Sacrifice Goblin] -> [Trigger: Blood Artist -> -1 HP] -> [Trigger: Plunderer -> +1 Treasure]`). In digital games, group identical repeated triggers or animate them rapidly so a 15-step engine feels exhilarating rather than sluggish.
- **Respect interaction windows:** In PvP (player versus player) games, the best combos have **counterplay seams** (targeting a creature that can be removed, relying on the graveyard that can be hated out, or requiring a stack window where the opponent can respond). In single-player roguelikes (*Slay the Spire*, *Balatro*), players *love* breaking the game wide open, so safety valves can be looser while enemies scale to test the engine.

## 6. Software architecture: building an MTG-style combo engine

To support emergent combos cleanly in code, separate **declarative card data** from a **central event pipeline**. Never let Card A's script directly mutate Card B's state without passing through the event bus.

### The 4-stage effect pipeline

1. **Propose Event:** Create an immutable event object, e.g. `Event(type="CREATE_TOKEN", controller=p1, count=1, source=card_a)`.
2. **Replacement Pipeline (pre-event):** Pass the event through all active `ReplacementEffect` listeners (each may transform the event at most once, preventing infinite replacement loops!). For example, a token doubler rewrites `count=1` to `count=2`. If replaced with `CANCEL`, stop here.
3. **Commit State & Emit:** Apply the transformed event to authoritative game state, then push the committed event to the **Trigger Matcher**.
4. **Trigger Queue & State-Based Invariant Loop:** Every permanent listening to `type == "CREATE_TOKEN"` whose predicate matches queues a `TriggeredAbility` onto the stack (ordered deterministically). Run the **State-Based Action (SBA) loop** until stable before resolving the next item.

### Automated combo & infinite-loop fuzzing (graph-cycle detection)

Because full MTG is **Turing complete** (able in principle to run any computer program; Churchill, Biderman, and Herrick, 2019, [arXiv:1904.09828](https://arxiv.org/abs/1904.09828)), no general algorithm can decide the outcome of every possible game, so no checker can promise to find every unwanted loop. However, for a real game's finite card pool (100 to 2,000 cards), you can catch most unintended 2-card and 3-card infinite combos automatically in CI (continuous integration: tests that run on their own every time the code changes) using a **directed resource-conversion hypergraph** (a graph whose edges can join several inputs to several outputs at once, not just one point to another):

- Model each card's repeatable ability as an edge: `(required_inputs, emitted_events) -> (produced_outputs, emitted_events)`.
- Run a bounded cycle search (length 2 to 4 edges) looking for any cycle where the **sum of resource deltas is `>= 0` on every resource** and **`> 0` on at least one resource** (or deals damage / draws cards).
- Also add a **runtime circuit breaker** in your digital engine (e.g., max 100 identical state-signature transitions per turn) that cleanly halts mandatory infinite loops into a draw or enforces a loop cap, just like *MTG Arena* and *Hearthstone*.

### Minimal reference implementation (Python)

The pattern below shows a clean declarative Event Bus + single-application Replacement Pipeline + LIFO (last in, first out) Trigger Stack + runtime loop-safety breaker (the notes' own code, MIT-licensed as stated at the top of this page; an independent check on 19 Dec 2026 found no matching published source, and it uses standard techniques):

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Event:
    kind: str
    data: tuple  # immutable (key, value) pairs; use dict(ev.data) to read

class ComboEngine:
    def __init__(self):
        self.replacements = []  # (id, predicate(ev), transform(ev) -> Event | None)
        self.triggers = []      # (id, predicate(ev), effect(engine, ev))
        self.stack = []
        self.log = []

    def emit(self, kind, **data):
        ev = Event(kind, tuple(sorted(data.items())))
        # 1. Replacement pipeline: track applied IDs locally so fresh Event returns never loop.
        # Production engines resolve simultaneous replacements via affected-player choice (MTG CR 616.1)
        # or deterministic priority layers rather than registration order.
        applied = set()
        changed = True
        while changed and ev is not None:
            changed = False
            for rid, pred, fn in self.replacements:
                if rid not in applied and pred(ev):
                    applied.add(rid)
                    ev = fn(ev)
                    changed = True
                    break
        if ev is None:
            return
        # 2. Commit event and push matching triggers onto the LIFO stack
        self.log.append((ev.kind, dict(ev.data)))
        for tid, pred, eff in self.triggers:
            if pred(ev):
                self.stack.append((tid, eff, ev))

    def resolve_all(self, max_steps=100):
        # Simplified total-step cap; production engines can hash state signatures for exact cycle detection.
        steps = 0
        while self.stack:
            steps += 1
            if steps > max_steps:
                raise RuntimeError("Loop safety breaker tripped: probable infinite combo")
            _, eff, ev = self.stack.pop()
            eff(self, ev)
```

With this compact core, adding a token doubler (`replacements`), a sacrifice outlet (`emit("DIES")`), a death-draw trigger (`triggers`), and a draw-makes-token trigger (`triggers`) automatically produces emergent combos without any card knowing the others exist, while `max_steps` catches runaway loops immediately in automated playtests.

## 7. Design takeaways for a game or engine like SmokinGames

These are general fits, not claims about SmokinGames code.

- **Card game prototypes:** Define a strict table of 8 to 12 canonical event types (`ENTER`, `DIE`, `PLAY`, `DRAW`, `DISCARD`, `DAMAGE`, `HEAL`, `EXHAUST`) and author every card as declarative `{cost, replacements, triggers, effects}` data. Run a nightly graph-cycle script over the card JSON to flag accidental 0-cost infinite loops before playtests.
- **Items and status effects:** Apply the same event-bus + replacement-effect model to world gear and status effects (e.g., *"When wet, lightning damage is doubled"* as a replacement effect; *"Whenever your armor blocks a hit, poison the attacker"* as a trigger) so emergent item combos work deterministically in the game engine.
- **Content and level-building tools:** Expose event triggers, predicates, and safety-valve fields (`once_per_turn`, `min_cost`, `exclude_tokens`) as first-class fields in the content linter so builders can spot unbounded loops at authoring time.

## 8. References and reading list

| Resource | Author / Publisher | Type | Free / Paid | Link | Summary |
| --- | --- | --- | --- | --- | --- |
| **Twenty Years, Twenty Lessons Learned (Part 1)** | Mark Rosewater (WotC / GDC 2016) | Talk & essay series | Free | [magic.wizards.com/.../twenty-years-twenty-lessons-part-1](https://magic.wizards.com/en/news/making-magic/twenty-years-twenty-lessons-part-1-2016-05-30) | Opening installment (Lessons 1 to 6) of Rosewater's 3-part GDC 2016 series distilling 20 foundational MTG design principles (including "restrictions breed creativity" in Part 3). |
| **Timmy, Johnny, and Spike** | Mark Rosewater (WotC) | Design essay | Free | [magic.wizards.com/.../timmy-johnny-and-spike](https://magic.wizards.com/en/news/making-magic/timmy-johnny-and-spike-2013-12-03) | Defines MTG's player psychographics, explaining why Johnny/Jenny combo players value self-expression and puzzle assembly over raw power. |
| **Slay the Spire: Metrics-Driven Design and Balance** | Anthony Giovannetti (Mega Crit / GDC 2019) | GDC Vault talk | Free | [gdcvault.com/play/1025731/Slay-the-Spire-Metrics-Driven](https://www.gdcvault.com/play/1025731/Slay-the-Spire-Metrics-Driven) | How Mega Crit balanced emergent deckbuilding synergies and loops using telemetry, pick rates, and iterative playtest feedback. |
| **Magic: The Gathering is Turing Complete** | Alex Churchill, Stella Biderman, Austin Herrick (2019 / FUN 2021) | Peer-reviewed paper (arXiv) | Free | [arxiv.org/abs/1904.09828](https://arxiv.org/abs/1904.09828) | Shows that deciding the outcome of a game of full MTG is undecidable, one reason real engines rely on bounded graph fuzzing and runtime circuit breakers. |
| **Commander Spellbook** | Commander Spellbook Community | Open combo database | Free | [commanderspellbook.com](https://commanderspellbook.com/) | Searchable catalog of tens of thousands of MTG card combos structured by prerequisites, steps, and resulting resource loops; ideal study material for combo taxonomies. |
| **XMage** | magefree (GitHub) | Open-source MTG rules engine (`MIT`, active 2026-12) | Free | [github.com/magefree/mage](https://github.com/magefree/mage) | Mature Java implementation of MTG's event bus, replacement effects, triggered abilities, and continuous layer engine under the permissive MIT license. |
| **Forge** | Card-Forge (GitHub) | Open-source MTG rules engine (`GPL-3.0`, active 2026-12) | Free | [github.com/Card-Forge/forge](https://github.com/Card-Forge/forge) | Actively maintained Java MTG rules engine and AI opponent with declarative card scripts worth studying for data-driven card authoring. |

## Unverified

These claims have no direct link in the research notes:
- The modular, linear and parasitic design terms in section 3 are credited to Mark Rosewater, but the notes link no article for them (his [Twenty Years, Twenty Lessons](https://magic.wizards.com/en/news/making-magic/twenty-years-twenty-lessons-part-1-2016-05-30) series is the closest linked source).
- "40% to 60% of synergy cards should bridge two themes" (section 3) is a rule of thumb with no source.
- "Free repeatable outlets and cost reducers down to 0 are the top two sources of unintended infinite combos" (section 4) is a rule of thumb with no source.
- That *MTG Arena* and *Hearthstone* cap or halt mandatory infinite loops (section 6) is not linked to either game's documentation.
- The *Slay the Spire* card examples in section 2 are from general knowledge of the game, not checked against a card list.
