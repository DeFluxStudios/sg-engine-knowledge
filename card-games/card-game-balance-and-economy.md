# Balancing a small-team digital card game: cost curves, draw math, testing and economy

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A general guide for a small team balancing a digital card game with units (creatures) that have a cost, attack and health. Combo and synergy craft is in [card-combo-and-synergy-design.md](card-combo-and-synergy-design.md) and rules-engine detail in [magic-the-gathering-mechanics.md](magic-the-gathering-mechanics.md); this page does not repeat them.

Many options end with a bold note on where they fit: **Campaign** (a single-player game against computer opponents), **Versus** (player against player) or **Large team only**, sometimes with a short qualifier such as "with care". In the testing section (6) some options instead say how much to lean on them: **Recommended**, **Worth trying** or **Spot checks**. Options with no label apply to any game of this kind.

**Words used below.**
- **Stat points**: a unit's attack plus its health.
- **Vanilla unit**: a unit with no rules text at all, only cost and stats.
- **Keyword**: a short named rule printed on cards (for example "armor 1" meaning the unit takes 1 less damage from each hit).
- **Harness**: a program that plays many automatic games between computer players and reports the results.
- **Win rate**: the share of games won, in percent. A difference of "2 points" means, for example, 52% against 50%.

## 1. Cost curves and the vanilla test

**The idea.** Pick a line that says how many stat points a body with no text should get per cost, in the form **attack + health = a x cost + b**. Every real card is then judged by how far it falls below the line, and that gap is the price it pays for its text. Text worth more than its gap is a balance risk; text worth less makes a card nobody plays.

**Setting the line.** Set it from your vanilla units if you have any. If you fit a straight line through *all* your units instead, expect a flatter line under it, because almost every unit gives up some stats for its text. So the vanilla line is the ceiling, and the gap below it is the "text tax".

**Two cautions.**
- If factions pay with different resource systems (for example, one system where a resource card is played each turn and another where a fixed amount is gained each turn), the same cost arrives on different turns for each. Use the line to compare cards inside one faction, and only roughly across factions.
- A keyword shared by a whole faction is better priced into that faction's line than charged per card. Only the harness can tell whether that is right.

**Attack is not worth the same as health.** In a game where units trade damage both ways in combat, 1 attack is usually worth a little more than 1 health at low cost (it kills things) and less at high cost (big bodies die to removal, not combat). Treat equal weights as a first cut and let play data move them. This is reasoning, not measured (see Unverified). (Campaign, versus.)

## 2. Keyword pricing

Price each keyword from your own win-rate data. Start from a guess, then correct it:
- Make a first guess by comparing near-identical bodies (same cost, one keyword different) and reading off the stat gap.
- Run the harness with that price and look at the win rates of cards that carry the keyword against those that do not; move the price up or down and run again.
- A made-up illustration with round numbers, using an invented keyword "shield 2" (the unit takes 2 less damage from the first hit each turn): if a cost-4 unit with shield 2 has 2 fewer stat points than a vanilla cost-4 unit and wins about as often in the harness, 2 points is a fair first price for shield 2 at cost 4. The keyword and numbers are invented to show the method, not measured from any game.

Rules worth holding to:
- Price a keyword by what it does at the cost you print it at, not once. Armor 1 on a 1-health body is near useless; on a 6-health body it is large. Keep a small price table per cost band.
- A drawback keyword refunds points only if the player can feel the drawback. If the AI or the player would do that thing anyway, the drawback is free and the card is over the line in practice.
- Keywords that scale with the board ("+1 for each other unit you control") are priced at the board state the harness reports as typical around turn 5, not at the best case.

## 3. Rarity curves

What rarity can mean, with fit:
- **Complexity rarity** (commons simple, rares strange): good for teaching and for a single-player campaign. **Campaign.**
- **Power rarity** (rares stronger): drives pack spending in player-versus-player games; hated when an opponent wins by owning more. **Versus, with care.**
- **Equal power** (rares no stronger than commons, only different; this is the note's own general option, not taken from the sources): fairer to players with small collections; gives less reason to chase rares. **Campaign, versus.**
- **Narrative rarity** (named heroes rare, often limited to one copy per deck). **Campaign, versus.**

A quick check: if your named and rare units sit *under* the vanilla line, they are not power spikes on stats; their power is in their text and has to be measured in the harness.

## 4. Deck size and draw math (hypergeometric)

The **hypergeometric** formula gives the chance of drawing at least one of K copies in the first n cards of a deck of N cards:

**1 - C(N-K, n) / C(N, n)**, where C(x, y) is "x choose y", the number of ways to pick y cards out of x.

Worked examples (computed for this note):

| Copies in deck | 60 cards, first 7 | 60 cards, first 10 | 40 cards, first 7 | 40 cards, first 10 |
|---|---|---|---|---|
| 4 | 39.9% | 52.8% | 55.2% | 70.0% |
| 3 | 31.5% | 42.7% | 44.8% | 58.9% |
| 2 | 22.1% | 30.8% | 32.3% | 44.2% |
| 1 | 11.7% | 16.7% | 17.5% | 25.0% |

What follows:
- In a 60-card deck one card is a small slice of any game. A card's power matters less than its copies and its role. If one card has to show up for a plan to work, the plan works only about half the time by the tenth card, even with four copies.
- Use the same formula for curves: count the cards of cost 2 or less, choose a target chance of having one or two early plays in the opening hand, and check each starter deck against it.
- A 40-card deck makes each card count more and makes deck building matter more; a 60-card deck adds variance, which can suit a campaign where the player is still learning.
- Frank Karsten's mana-source tables ([TCGplayer, 2022 update](https://www.tcgplayer.com/content/article/How-Many-Sources-Do-You-Need-to-Consistently-Cast-Your-Spells-A-2022-Update/dc23a7d2-0a16-4c0b-ad36-586fcca03ad8/)) are the reference for this kind of math in a game with land or mana cards. In a game without such cards the tables do not apply directly, but his method does: choose a target chance per turn and solve for the number of copies. (The article itself was only seen through a search summary; see Unverified.)

## 5. Win-rate and play-rate telemetry

**Telemetry** means data the game records about how it is played. Measures worth keeping:
- **Faction and seat win rate, pooled and split** ("seat" = going first or second). Make it the main balance gate. **Campaign, versus.**
- **Per-card win rate when drawn**, compared with the same deck's win rate when the card is not drawn. The gap (often called "improvement when drawn") separates the card from the deck. Cheap to add to a harness: log which cards were seen in each game. **Campaign, versus.**
- **Play rate per card**: how often a card is played when it is in hand and affordable. A card held and never played is either a trap or a card the AI cannot use. **Campaign, versus.**
- **Opening-hand win rate** per card: finds cards that decide games too early. **Campaign, versus.**
- **Pick and craft rates** from real players: only once there are players. **Versus.**
- Bias to remember: strong players play strong cards, so per-card rates from real players mix card power with player skill. An AI-only harness avoids this but adds AI bias (below).

## 6. Simulation and AI self-play

A harness that plays enough games with a scored AI on both sides, on more than one random seed, that the error bar is smaller than the gap you care about, and judges the results against target bands, is cheap and repeatable.

**How many games?** One win rate measured over n games is within about 1.96 x sqrt(0.25 / n) of the truth, 95% of the time (the worst case, near 50%):

| Games | Margin at 95% |
|---|---|
| 500 | about 4.4 points |
| 1,000 | about 3.1 points |
| 2,000 | about 2.2 points |
| 10,000 | about 1.0 point |

So at 1,000 games, one win rate is known to within about 3.1 points, and a gap between two win rates has about 1.4 times that margin, about 4.4 points; smaller gaps are not proof.

Options and limits:
- **Scored rule AI.** Fast and repeatable. Blind spot: it undervalues cards it was not written to use, so a weak result can mean a weak AI. Check play rate before cutting a card. **Campaign, versus.**
- **Weight search / tuned AI** (adjust the AI's scoring weights per deck step by step, "hill climbing", before measuring): stops balance from tracking AI quirks. **Worth trying.**
- **Monte Carlo tree search with determinized hidden information** (the AI guesses the hidden cards, plays many random games forward and picks the best move): stronger play, far slower; useful as a spot check of a few hundred games. **Spot checks.**
- **Learned agents (self-play reinforcement learning)** (an AI that teaches itself by playing millions of games): finds exploits a human would find; heavy for a small team. **Large team only.**
- **Card ablation**: swap one card for a vanilla body at the same cost and rerun. The change in win rate is that card's real worth over the line. Cheap with a harness. **Recommended.**

## 7. Power creep

**Power creep** means new cards slowly getting stronger than old ones. In a game that keeps adding cards, new cards tend to beat old ones because designers must make them wanted. Ways to hold it:
- Keep the vanilla line fixed and write it down; a new card above it needs a written reason.
- Add sideways (new roles, new keywords) rather than upward (more stats).
- Rotation or formats (retiring old cards from some modes): mainly for versus play.
- In a campaign, creep is less harmful: the enemy decks can be tuned to the player's pool. Watch it if packs and crafting are added, because an old starter card should still have a place.

## 8. Economy (packs, crafting, duplicates)

If a game has packs, crafting, and options such as a pity timer (a guaranteed rare after a run of bad luck) or a crafting currency earned from unwanted duplicates, balance adds:
- **Craft cost against power, not against rarity alone.** If a common is a must-have in every deck, a cheap price is fine in a campaign and a problem in versus play. **Versus.**
- **Duplicate protection** (packs do not give extra copies of a rare you already own in full) is the single most important rule for feeling fair. **Campaign, versus.**
- **A collection simulator**: a small script that predicts how a player's collection grows over games; rerun it after any change to packs, crafting or rewards.
- **Wild cards, battle passes and paid packs**: only relevant if the game takes real money; each needs its own careful review.
- **Draft or sealed modes** (players build decks from cards opened on the spot) reward balanced commons more than rares. **Versus, or a separate mode.**

## 9. Balance checklist

1. Every unit: attack + health against the vanilla line; text worth the gap, written next to the card.
2. Any unit on or above the line that also has text gets a harness ablation run.
3. Every keyword has a price per cost band in one table; new cards use it.
4. Starter curves: meet a chosen target chance of early plays in the opening hand.
5. Run the win-rate gate on all seeds after any change; one change per run.
6. Per-card drawn win rate and play rate logged; a card at 51% that is in every game still gets a look.
7. Low play rate: check the AI can use the card before cutting it.
8. Rare and named cards: if rares are meant to equal commons in power, no more stats than the line; if they are meant to be stronger, decide by how much and check it in the harness. Either way, measure the power in their text.
9. New cards: sideways first; any card above the line needs a written reason (power creep guard).
10. Economy: collection simulator rerun after any pack, craft or reward change.

## 10. Reading a stat budget table

Build a table with one row per gap to the vanilla line (for example +2, +1, 0, -1, -2 and lower) and list each faction's units in it. Look first at the rows at or above the line (0 and up) that also carry text: those units get their text for free. The lowest rows are either paying for strong text or are weak; ablation tells which. A table like this is a guide to where to look, not a list of faults.

## Unverified

- The 17lands metric definitions (game-in-hand and improvement-when-drawn win rates; 17lands, a site that publishes *Magic: The Gathering* draft statistics, is named without a link): the definitions page returned only a title when fetched, so the terms in section 5 are described in this note's own words, not checked against that page.
- The Hearthstone "vanilla test" wiki page (named without a link) returned an error (404); the term is used here in its common sense, unchecked.
- Karsten's article was seen through a search result summary, not read in full. On a recheck on 18 Dec 2026 the page loaded but draws its text by script, so a plain fetch returned only the site title; the address exists, the content is unchecked.
- The attack against health weighting in section 1 is reasoning, not measured.

## Sources

- Frank Karsten, "How Many Sources Do You Need to Consistently Cast Your Spells? A 2022 Update", TCGplayer: https://www.tcgplayer.com/content/article/How-Many-Sources-Do-You-Need-to-Consistently-Cast-Your-Spells-A-2022-Update/dc23a7d2-0a16-4c0b-ad36-586fcca03ad8/
- The draw-odds and error-margin tables in sections 4 and 6 were computed for this note from the formulas shown.
