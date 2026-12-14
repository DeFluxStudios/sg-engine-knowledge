# Song makers and trackers

## Bosca Ceoil and Bosca Ceoil Blue
- License: Blue (a Godot rebuild) is MIT [read 2 Nov]. Correction: the original's repo has no LICENSE file at its root and its README states no license; only the Blue README names the original as BSD-2-Clause-Views [read 2 Nov]. The SiON claim was not found. Permissive either way, but our rule is still to write our own. The original repo (TerryCavanagh/boscaceoil) is now archived, read-only, with its last push on 11 Jul 2024 [checked 13 Dec 2026: https://github.com/TerryCavanagh/boscaceoil].
- Blue opens and edits original .ceol files and promises to convert older songs forward [read 2 Nov]. Version 3.1 added a browser version (not Safari), better screen scaling and new shortcuts; the interactive tutorial already existed, and 3.1 added online documentation [read 2 Nov] (itch.io devlog; corrected). The current release is 3.1.2-stable [checked 13 Dec 2026: https://github.com/yurisizov/boscaceoil-blue].
- What the user sees: a grid of short patterns, one per instrument, 16 steps by default; an arrangement grid that places patterns along the song; simple instrument choices; a per-pattern key and scale lock, so no wrong note can be placed [recall].
- Weak points: few sounds, little effect control, nothing game-linked.
- Why it matters: the closest model for a Studio default. A working song in minutes.

## LMMS
- License: GPL-2.0-or-later [read 2 Nov] (Wikipedia). Study the layout only.
- What the user sees: a Song Editor (arranges instruments, samples, note groups and automation); a Beat+Bassline Editor for quick rhythm grids; a piano roll; an automation editor; an FX mixer [read 2 Nov].
- Workflow: build loops in the beat editor, then arrange and stack them in the Song Editor.
- Weak points: clunky window handling, uneven bundled instruments, limited recording [recall].

## Trackers (Furnace, OpenMPT, MOD/XM)
- License: Furnace GPL-2.0-or-later (builds with ASIO become GPL-3); OpenMPT BSD-3-Clause [read 2 Nov] (both LICENSE files). Furnace is GPL: study the product only, never its code.
- What the user sees: music scrolls top to bottom in columns, one per channel. Each row holds a note, an instrument number, a volume and an effect command (slide, arpeggio, vibrato). Patterns are listed in an order list [recall].
- Defaults: 64 rows per pattern, speed 6 at tempo 125 [recall].
- Strengths: precise, fast to type, tiny files.
- Weak point: hex-number effect codes. Under our plain-words rule a tracker view names effects in words.

## Pattern that holds across all three
Short patterns first, then an arrangement. A scale lock on by default makes beginners succeed.
