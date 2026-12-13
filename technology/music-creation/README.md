# Music creation

Research of 2 Nov 2026 for the Music Creator. Owner request: "start each one on its own workflow"; the Music Creator was built in one pass with no research behind it. This folder studies synths, song makers, trackers and adaptive game music, the methods under them, compares them with our engine today, and gives a ranked build plan.

Tags in every file: [read 2 Nov] opened on 2 Nov 2026 (see sources.md); [read] checked on the source page; [search] seen only in a search-result summary, not the page itself; [recall] prior knowledge, still to check against the official page; [I] our own working-out. SmokinGames claims cite file:line in the separate smokingames workspace (read only, nothing copied).

Files:
- 01-synths.md: Surge XT and Vital: layout, modulation, weak points, licenses
- 02-song-makers-and-trackers.md: Bosca Ceoil (and Blue), LMMS, Furnace, OpenMPT and the MOD/XM tracker layout
- 03-adaptive-game-music.md: FMOD Studio, Wwise, iMUSE, godot-nsound: layers, section switching, stingers, transitions
- 04-methods.md: the maths under it all: band-limited oscillators, wavetables, FM, plucked strings, filters, envelopes, effects, timing, Euclidean rhythms, browser performance
- 05-engine-today.md: what our Music Creator and game player have, and what is missing
- 06-build-plan.md: ranked steps, each with what the user sees, the Studio control and default, and a check that fails first
- sources.md: every URL with its license note and how it was checked

Owner rules for anything built from this: procedural only, never AI or machine-learning generation; our own clean-room JavaScript (GPL tools may be studied as products, never their code); no purchases; every feature a Studio control with a default; labels only; drag-or-type numbers with no max; American spelling; words, not icons.

Common conclusion: our engine already has a large original synth and song maker (about 15,800 lines). The gap is the game side: one looping song per scene, with no layers, no beat-timed section switching and no stingers. That is the first thing to build.

Checked 2 Nov: every URL in sources.md was opened; licenses are confirmed from LICENSE files where they exist. Still to check: the FMOD 2.00 page (empty), the Audiokinetic Q&A and Super Lucky's Tale pages (403), the Georgia Tech paper (403), the Surge XT manual, and the Simper note's formulas (did not extract).
