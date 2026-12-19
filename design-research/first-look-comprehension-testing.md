# Does a new player understand this? Testing a first look at a game

Checked 17 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

This guide explains how to test whether a stranger understands how a game plays from a first look (screenshots, storyboards, opening films, or a first duel in a card game), and how to fix unclear turns and unfamiliar card words before asking real players. It complements [synthetic-user-research.md](synthetic-user-research.md) and [genre-demographics-and-persona-profiles.md](genre-demographics-and-persona-profiles.md) without repeating persona design or player motivation models. For why players miss things while busy, see [attention-and-gamers.md](attention-and-gamers.md).

**Words used below.**
- **LLM (large language model)**: an AI text model. **Multimodal LLM**: one that can also read pictures.
- **AI reader**: an LLM asked to look at a game's pictures or text and answer as if it were a newcomer.
- **Few-shot prompting**: giving the model a few worked examples before the real question. **Chain-of-thought (CoT)**: asking it to reason step by step.
- **Persona**: a written profile of an imagined player that an AI reader is told to act as.
- **Central tendency bias**: answering near the middle of a scale ("maybe") instead of giving strong views.
- **Counterbalancing**: showing two versions in swapped order to half the panel each, so order does not decide the result.
- **Keyword**: a game-specific word on a card that stands for a rule, such as a status effect.
- **BGG**: BoardGameGeek, a large board game website with player reviews.

Evidence labels used on this page: `read in full` (the source was read in full), `read through a page summary` (only a summary of the page was read, so treat details with more care), `single observed example` (one observed case the source describes, not a measured average), `MEASURED FINDING` (a measured result from a study), `MEASURED / METHOD` (an established, studied method), `PRACTICE STANDARD` (published professional guidance), `DESIGNER OPINION` (the notes' own design advice, not tested).

> **Why this matters** (`DESIGNER OPINION`): asking "Did you understand this?" tends to get a polite "yes." You have to test understanding directly, by asking people to show it.

---

## 1. Measuring understanding without asking "did you understand?"

Four established fields solve this exact problem by asking the person to **show** they understood instead of saying so:

| Method and field | Core idea | Reusable question wording | How to mark answers |
|---|---|---|---|
| **Teach-back** (health care) | Ask the person to explain what they will do next in their own words, framing any gap as your fault as the communicator ([AHRQ Tool 5](https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html), `read in full`, `PRACTICE STANDARD`). | "I want to make sure I showed this clearly. In your own words, tell me what you would do on your first turn." | **Pass:** Names the core action, target, and visible outcome accurately. **Partial:** Gets the goal right but guesses how it works. **Fail:** Cannot state a legal move, or invents a rule not shown. |
| **Cognitive interviewing** (surveys) | Combine thinking aloud with targeted follow-up questions (probes) about what words mean and asking the person to restate in their own words ([Willis 1999](https://www.hkr.se/contentassets/9ed7b1b3997e4bf4baa8d4eceed5cd87/gordonwillis.pdf), `read in full`, `MEASURED / METHOD`). | "What does the word `Relay` mean to you here?" (a sample keyword, see section 3) / "Can you repeat what this card does in your own words?" / "I noticed you hesitated: tell me what you were thinking." | **Pass:** Plain-English meaning matches the game rule. **Ambiguous:** Plausible guess that misses what triggers the effect. **Fail:** Blank, wrong genre assumption, or contradictory guess. |
| **Usability think-aloud and cognitive walkthrough** (software design) | Give a concrete task (not a tour) and watch whether the person can predict the right action and recognize progress from the interface alone ([NN/g Usability Testing 101](https://www.nngroup.com/articles/usability-testing-101/), [NN/g Thinking Aloud](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/), `read in full`, `PRACTICE STANDARD`). | "Look at this screen. Point to what you would click first, and tell me what you expect to happen when you click it." | **Pass:** Picks a valid control and predicts the right effect. **Slip:** Picks the right control for the wrong reason. **Fail:** Clicks art that does nothing, misses the cost or resource, or predicts the wrong outcome. |
| **Blind playtesting** (board games) | Hand strangers the game (or storyboard or rules) with no spoken explanation and stay silent while they try to play or rebuild a turn (`DESIGNER OPINION`, no source linked). | *(Say nothing during the attempt. Afterward:)* "Where did you have to stop and guess? Which word or symbol made you pause?" | **Pass:** Completes one turn with no help from the tester. **Friction:** Works it out after re-reading. **Fail:** Stops dead or plays by a made-up rule. |

**Key rule from AHRQ Tool 5:** Never make a failed teach-back feel like a quiz the player failed. Frame every gap as a flaw in the picture, caption, or card text.

---

## 2. Showing a turn: first screenshot, trailer, and first duel

A newcomer glancing at a card game does not study its interface. In Chris Zukowski's 2019 observation of 7 heavy Steam buyers, one visit that the author calls typical (not a measured average) skipped the trailer, flipped through **4 screenshots in 5.5 seconds**, read **about 12 words** of the short description, and skipped the full description ([Zukowski 2019, Game Developer](https://www.gamedeveloper.com/business/how-steam-users-see-your-game), `read through a page summary`, `single observed example`, small sample of 7 heavy buyers).

### What a first look must show (`DESIGNER OPINION`)
- **First screenshot (the "one-glance turn"):** Show **active combat**, never a title screen or dialogue box. A stranger should be able to see in 2 seconds: (1) the hand of cards at the bottom, (2) a clear cost or resource indicator, (3) an enemy with visible health and its next action (intent), and (4) one card visibly highlighted or mid-play with a readable effect.
- **Opening film or trailer:** Cut to real play within the first few seconds. Story and mood can set the scene, but they do not show *what the player does minute to minute*.
- **First duel:** Teach **one basic exchange** (play attack, enemy health drops; play block, incoming damage drops) using plain words before introducing any custom keyword.

*(Note on specific commercial titles such as Slay the Spire, Balatro, Inscryption, Marvel Snap, Hearthstone, and Munchkin Digital: no timed measurements of "seconds until first card played" or first-duel keyword counts were made for those six games; see "Unverified and still unknown" below.)*

---

## 3. New words on cards

In the examples below, `Relay`, `Charge`, and `Break` are sample keywords chosen for this page; the rules given for them here are not taken from any particular game. When readers trip on custom card words, the failure is usually **unanchored jargon**: the word appears before the player has seen its cause and effect.

### Practical rules for beginner card text (`DESIGNER OPINION`, grounded in cognitive interviewing)
1. **Separate plain-English verbs from custom keywords:** Words like `Deal 6 damage` or `Block 5` need no explanation. A custom word like `Relay` is opaque until defined.
2. **Use reminder text on every beginner card:** Never rely on a hover tooltip alone in screenshots, storyboards, or trailers (a viewer looking at a still frame cannot hover). Write the short rule right on the card in plain words:
   - Weak: `Relay.`
   - Clear: `Relay (when you play this, your next spell this turn happens twice).`
3. **Introduce one new keyword per encounter, not three in one hand:** Test every custom keyword with Willis's comprehension probe ("What does `Charge` mean to you here?"). If more than 2 of 8 readers guess wrong, either rename the word to a plain verb whose meaning is obvious or add reminder text.
4. **Watch for false friends:** Everyday English words carry strong prior meanings. `Charge` can mean a running attack, stored energy, or a price; `Break` can mean destroy, pause, or break armor; `Relay` can mean pass something along, a team race, or an electrical switch. Check what strangers assume *before* you commit to the term.

---

## 4. Pictures against video: what stills lose and how to fix it

### What is lost in still frames
- **Cause, effect and timing:** In `arXiv:2502.04379` (Melhart, Barthet, and Yannakakis, v3 Nov 2026, `read in full`, `MEASURED FINDING`), sampling gameplay video as still frames every 3 seconds made multimodal LLMs lose track of the action between frames. Still frames show *states*, not *cause and effect* (dragging a card, spending energy, watching a number drop).
- **Continuity across the screen** (`DESIGNER OPINION`): Without motion trails or highlight arrows, viewers cannot tell which card caused which number to change.

### How to show a card turn in stills (`DESIGNER OPINION`, anchored to Zukowski 2019)
- **Frame count:** Aim for **4 to 5 frames** for a store page or first-look sequence (matching Zukowski's observed scan of about 4 screenshots). Do not require 10+ frames to explain one turn.
- **Recommended 4-frame turn order:**
  1. **Setup and threat:** Hand of 3 to 5 readable cards, enemy intent clearly visible (for example, the enemy aims 8 damage at the player).
  2. **Action and selection:** One card lifted or targeted with a clear arrow or highlight, showing the resource cost spent.
  3. **Payoff:** The exact before-and-after change (for example, a shield icon appears, enemy damage drops, or the spell played after `Relay` visibly happens a second time).
  4. **Progression and hook:** Post-battle reward or next map or story choice (why you want to play the next turn).
- **Captions:** Keep any caption under **12 to 15 words** per frame, describing only what is visible on screen, never hiding an interface flaw with designer prose.

---

## 5. AI readers: what the full-text research shows

All five papers below were read **in full** (HTML or PDF). None of them proves that off-the-shelf AI readers reproduce a human newcomer's visual first impression of a card game, and all five show clear failure modes:

| Paper (reading depth) | What was tested | Measured findings (`MEASURED FINDING`) | Key failure modes and limits |
|---|---|---|---|
| **Melhart, Barthet, and Yannakakis** ([arXiv:2502.04379](https://arxiv.org/html/2502.04379), v3 Nov 2026, `read in full`) | 6 multimodal LLMs (Phi-3.5 Vision, Gemma 3, InternVL2.5, LLaVA-OneVision, Qwen2.5-VL, GPT-4o) on 80 minutes of GameVibe first-person shooter footage sampled as still frames every 3 seconds. | Models given a single example struggled to beat simple baselines. Few-shot prompting let GPT-4o beat all baselines (and Gemma 3 beat a transformer baseline), **mainly on popular games with clear visual cues**. | Still frames 3 seconds apart lose the action between them; standard vision benchmarks reward naming objects, not judging how a game feels over time. |
| **Xiao and Yang** ([arXiv:2410.02829](https://arxiv.org/html/2410.02829), Oct 2024, `read in full`) | LLM agents playing **Wordle** and **Slay the Spire** (Ironclad against Act 1 and Act 2 bosses, 20 trials per boss, game state given as text). | With a normal human-strength deck, LLMs had **under 5% win rate** on *Slay the Spire*. With a stronger deck (about 65% average win rate), GPT-4 with step-by-step (CoT) prompting tracked human difficulty best: its remaining health correlated with human boss win rate at **r = 0.871** in Act 1 and **r = 0.710** in Act 2 (r is a correlation from -1 to 1). The rule-based bot reached 0.742 and 0.482, and GPT-4 without step-by-step prompting 0.657 and 0.479. | Weaker than human play even with *Slay the Spire* given as text; tested difficulty correlation, not visual understanding or first impressions. |
| ***Lap*** (ACM FSE Companion 2025) ([arXiv:2507.09490](https://arxiv.org/html/2507.09490), Jul 2025, `read in full`) | Automated LLM playtesting on mobile **match-3** games using vision, structured preprocessing, and a few example rules. | Beat conventional testing tools on code coverage (how much of the game's code the test reached), game score, and bugs found, when raw screenshots were first turned into a structured board description. | Raw screenshots alone were not enough; LLMs **made up invalid moves**, struggled with time-sensitive tasks, and use beyond match-3 is untested. |
| ***MeepleLM*** ([arXiv:2601.07251](https://arxiv.org/html/2601.07251), Jan 2026, `read in full`) | A board game virtual playtester fine-tuned (further trained) on structured rulebooks and BGG reviews with personas built from data, compared with GPT-5.1 and Qwen3-8B. | Untuned **Qwen3-8B** fell to random guessing. **GPT-5.1** kept some ranking ability but showed **strong central tendency bias** (scores bunched around the middle; Wasserstein distance, a measure of how far its score spread was from real players', 0.9496 against MeepleLM's 0.2205). | **Text only:** cannot read card art, icons, or board layout; off-the-shelf LLMs flatten strongly split player reactions into safe middle scores. |
| **Li and colleagues (*CoBG*)** ([arXiv:2606.01976](https://arxiv.org/pdf/2606.01976), Jun/Oct 2026, `read in full`, 40-page PDF) | A rulebook critic (`BG-Critic`) and 150 profiled reviewers (`BG-Persona`) trained on **about 2,200 BGG rulebooks** and **180,000 player reviews**, tested on 207 held-out games and paper-prototype playtests of up to 60 minutes. | The review-based critic located rulebook flaws along the Mechanics-Dynamics-Aesthetics chain (a framework linking rules, how play unfolds, and how it feels) and improved rulebook revisions; paper playtests showed the revised rules held up at the table. | **Text only** (no card designs, board layouts, or illustrations); single short playtests do not measure balance or long-term enjoyment. |

### Bottom line on AI readers for first-look testing
- **Where AI readers help:** Ranking how hard fights are from text game states (`2410.02829`), and (`DESIGNER OPINION`) catching opaque jargon, missing rule steps, and ambiguous text when rules or frames are presented neutrally.
- **Where AI readers fail:** Reading dense visual layouts without structured help (`2507.09490`), inferring motion between stills (`2502.04379`), judging card art and icons (`2601.07251`, `2606.01976`), and giving honest extreme scores instead of clustering on "maybe" (`2601.07251`).
- **Direct evidence gap:** None of these five papers directly measured whether off-the-shelf multimodal LLMs flag the *same* screenshot confusion points as human newcomers on an unseen indie card game. Treat AI confusion flags as **cheap early warnings**, then check them with 3 to 5 real strangers.

---

## 6. Fair tests for a tiny panel (8 to 16 interviews)

(`DESIGNER OPINION`, except where a source is named.) With 8 to 16 interviews (AI or human), statistical significance is out of reach, so **careful test design** matters more than sample size:

1. **Split groups versus paired comparison:** For 8 to 16 interviews, avoid splitting into tiny 4-against-4 groups if you can; differences between personas will drown out the signal. Instead, run a **paired comparison** (the same 8 personas see Version A and Version B in separate runs, or side by side with order swapped). For real people, split 4 against 4 only when testing two completely different openings where seeing A spoils B.
2. **Swap order every time:** Always counterbalance A/B order (half see A first, half see B first) and rotate positions in any list, then map votes back to the true item. Without swapping, position bias can easily produce fake 7-to-1 wins.
3. **Remove the middle "maybe":** Because frontier LLMs show central tendency bias (`arXiv:2601.07251`), replace 5-point scales with an **even 4-point scale** (`1 = completely unclear / walk away`, `2 = mostly unclear / skip`, `3 = mostly clear / might try`, `4 = immediately clear / would play`), and rely more on **teach-back accuracy** and **forced choices** than on numbers.
4. **Catch agreeable readers:** Include 2 skeptics outside the target audience and 1 deliberately flawed decoy (or an obscure real game with mixed reviews). If readers praise the decoy, or claim they "understood" a turn while failing the teach-back question, discard their scores.

---

## 7. Real people: the smallest useful test (3 to 5 strangers)

Jakob Nielsen's classic usability curve shows that a single test user uncovers roughly **31%** of usability problems on average, and testing **5 users** catches most major issues while leaving budget to fix and re-test ([NN/g Why You Only Need to Test with 5 Users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/), `read in full`, `MEASURED FINDING`). For a first-look check, **3 to 5 real strangers** (10 to 15 minutes each, screen-shared or over a shoulder) beat 100 AI interviews (`DESIGNER OPINION`).

### 10-minute stranger script (no pitch until minute 7) (`DESIGNER OPINION`)
1. **Setup (1 min):** *"We are testing these pictures, not you. If anything is confusing, that is our mistake. Please think out loud as you look, and do not try to be polite."*
2. **5-second glance (1 min):** Show **Screenshot 1** for 5 seconds, then hide it. Ask: *"What kind of game is this, and what did you notice first?"*
3. **Turn teach-back (3 min):** Show **Frames 1 to 4** in order. Stay silent while they look. Then ask: *"In your own words, walk me through what happens in one turn. Point to what you would click first, and tell me what you expect to happen."*
4. **Card-word probe (2 min):** Point to each custom keyword. Ask: *"What does this word mean to you here? How sure are you?"* (Do **not** correct them until the end.)
5. **Pitch and honest exit (2 min):** Now show the one-line pitch and the price and platform. Ask: *"Does this match what you thought the game was? What is the main thing that would make you close this page?"*
6. **Debrief (1 min):** Thank them, note every pause or wrong guess, and **fix any issue that tripped 2 or more of your 5 strangers** before running the next batch of 3 to 5.

---

## One-page checklist

- [ ] **Show a turn, not just mood:** The first 4 frames show setup and threat, card play, a visible change, and a post-battle hook.
- [ ] **No unanchored jargon:** Every custom keyword either uses a plain verb or carries reminder text on the card.
- [ ] **Captions stay under 15 words:** Neutral visual description only; never explain away a cluttered screenshot in prose.
- [ ] **Test understanding by demonstration:** Use teach-back ("walk me through one turn") and Willis comprehension probes ("what does X mean?"), never "did you understand?"
- [ ] **Counterbalance order and drop "maybe":** Swap A/B order across half the panel and use an even 4-point scale plus forced choice.
- [ ] **Check AI flags with 3 to 5 real strangers:** Run the 10-minute script above before locking art or store screenshots.

---

## Reusable question sheet and marking guide

| # | Question (ask in order, no pitch until Q5) | Pass (2) | Partial (1) | Fail (0) |
|---|---|---|---|---|
| **Q1** | *(5-second glance at Frame 1)* "What kind of game is this, and what caught your eye first?" | Names a card or turn-based game and the main threat or cards. | Gets the genre right but focuses on background or decor. | Wrong genre or "no idea." |
| **Q2** | *(Frames 1 to 4, teach-back)* "In your own words, walk me through what you do on one turn, step by step." | Names the resource or play, target, and visible outcome accurately. | Gets the goal right but guesses how a card resolves. | Cannot describe a legal turn or invents rules. |
| **Q3** | *(Cognitive walkthrough)* "Point to what you would click first. What do you expect to happen?" | Valid control and correct predicted effect. | Valid control, vague or wrong effect. | Clicks art that does nothing or misses the cost. |
| **Q4** | *(Willis comprehension probe, per keyword)* "What does `[keyword]` mean to you here?" | Plain meaning matches the actual game rule. | Close guess, misses the trigger or timing. | Blank, opposite meaning, or false-friend guess. |
| **Q5** | *(Reveal one-line pitch)* "Did the pitch surprise you compared to the pictures? What is the main reason you would leave?" | Pitch matches pictures; friction is taste, not confusion. | Minor mismatch between pitch and visuals. | "Oh, I thought it was a completely different game." |

**Decision rule** (`DESIGNER OPINION`): Any question or keyword that scores **0 or 1** with **2 or more of 5 real strangers** (or **3 or more of 8 AI readers**) is a clarity bug to fix before moving on.

---

## Unverified and still unknown

1. **Exact timings and first-duel keyword counts** for *Slay the Spire*, *Balatro*, *Inscryption*, *Marvel Snap*, *Hearthstone*, and *Munchkin Digital* (needs direct timed observation of fresh-save playthroughs).
2. **Direct human-versus-AI confusion overlap on unseen indie card-game screenshots:** None of the five full-text arXiv papers (`2502.04379`, `2410.02829`, `2507.09490`, `2601.07251`, `2606.01976`) measured whether off-the-shelf multimodal LLMs flag the same first-look interface or keyword confusion as real human newcomers on an unseen card game.
3. **Working-memory limit citations (`Cowan 2001/2010`) and the still-versus-animation meta-analysis (`Höffler & Leutner 2007`):** PubMed and PMC blocked automated fetches with cookie and CAPTCHA walls, so those primary texts were not read for this page and their exact numbers were left out rather than quoted from memory. (A Cowan 2010 review summary appears in [attention-and-gamers.md](attention-and-gamers.md).)
4. **Magic: The Gathering and Hearthstone official beginner wording guidelines:** Primary developer articles (`magic.wizards.com`) returned HTTP 404 (page not found) on archived addresses and were not read; the beginner reminder-text practices above are labeled `DESIGNER OPINION` until primary posts are found and checked.
5. **Claims without a source link:** blind playtesting as a method, the "polite yes" problem, the 4-frame turn order, caption length, the tiny-panel rules in section 6, the 10-minute script, and the pass and fail thresholds (2 of 5 strangers, 3 or more of 8 AI readers) are the notes' own design advice (`DESIGNER OPINION`), not tested results.

---

## Sources

Every source below was opened on 17 Dec 2026 (Zukowski only through a page summary):
- **AHRQ (3rd ed.):** *Health Literacy Universal Precautions Toolkit, Tool 5: Use the Teach-Back Method*: https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html (`read in full`, `PRACTICE STANDARD`).
- **Willis, G. B. (1999):** *Cognitive Interviewing: A "How To" Guide*: https://www.hkr.se/contentassets/9ed7b1b3997e4bf4baa8d4eceed5cd87/gordonwillis.pdf (`read in full`, `MEASURED / METHOD`).
- **Nielsen, J. (2000):** *Why You Only Need to Test with 5 Users*, Nielsen Norman Group: https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/ (`read in full`, `MEASURED FINDING`).
- **Moran, K. (2019):** *Usability Testing 101*, Nielsen Norman Group: https://www.nngroup.com/articles/usability-testing-101/ (`read in full`, `PRACTICE STANDARD`).
- **Nielsen, J. (2012):** *Thinking Aloud: The #1 Usability Tool*, Nielsen Norman Group: https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/ (`read in full`, `PRACTICE STANDARD`).
- **Zukowski, C. (2019):** *How Steam Users See Your Game*, Game Developer: https://www.gamedeveloper.com/business/how-steam-users-see-your-game (`read through a page summary`, `single observed example`, 7 heavy buyers).
- **Melhart, D., Barthet, M., and Yannakakis, G. N. (v3 Nov 2026):** *Can Large Language Models Capture Video Game Engagement?*: https://arxiv.org/html/2502.04379 (`read in full`, `MEASURED FINDING`).
- **Xiao, C., and Yang, B. Z. (Oct 2024):** *LLMs May Not Be Human-Level Players, But They Can Be Testers: Measuring Game Difficulty with LLM Agents*: https://arxiv.org/html/2410.02829 (`read in full`, `MEASURED FINDING`).
- **Lap (ACM FSE Companion 2025):** *Towards LLM-Based Automatic Playtest*: https://arxiv.org/html/2507.09490 (`read in full`, `MEASURED FINDING`).
- **MeepleLM (Jan 2026):** *MeepleLM: A Virtual Playtester for Board Games*: https://arxiv.org/html/2601.07251 (`read in full`, `MEASURED FINDING`).
- **Li, Z. and colleagues (Jun/Oct 2026):** *CoBG: Learning from Player Reviews to Design, Critique, and Revise Board Game Rulebooks*: https://arxiv.org/pdf/2606.01976 (`read in full`, `MEASURED FINDING`).
