# Music that follows the game

Two styles, used everywhere [read 2 Nov] (Splice, irpr glossary; the "named in Wwise" part is [recall]):
- Vertical layering: stems (separate drum, bass and melody parts) all play in sync, and their volumes follow game values such as danger or speed.
- Horizontal switching: jump to another section, but only on a beat or bar line.

A GDC 2021 talk (Spyder to Sackboy) argues for mixing both [read 2 Nov]; in Sackboy a success melody layer plays over whatever section is on when a reward is picked up.

## FMOD Studio (commercial, closed: patterns only)
- Music sits on a timeline. Named game values ("intensity") move the playhead between regions or set layer volumes [recall] (the itch.io post does not cover this).
- Quantized transition regions line jumps up to the beat [read 2 Nov] (itch.io post); transition markers [recall].
- Transition timelines are short bridges between parts; since 2.00 the start and end parts can overlap and crossfade track by track [search] (FMOD 2.00 docs page would not open).
- Weak points: steep learning; the logic is spread across markers, values and timelines [recall].

## Wwise (commercial)
- Music Switch Container: game states (exploring, fighting) pick which segment plays; a transition tab holds rules per from/to pair [search]; its Stinger tab assigns stingers [read 2 Nov] (Platzi).
- Transition rule options: leave at next bar, next beat or a custom cue, then fades and an optional bridge segment [recall].
- Stingers: short segments started by a trigger [read 2 Nov] (Platzi); that they play over the music is [recall].
- Weak point: users say stingers and cues are not quick enough to follow chord changes; the fix is custom cues placed by hand [search] (Audiokinetic Q&A would not open, 403).
- Worked example: Audiokinetic's Super Lucky's Tale walkthrough [search] (page would not open, 403).

## Older and open references
- LucasArts iMUSE (Monkey Island 2) already entered and left music at pre-set transition points [read 2 Nov] (Splice).
- godot-nsound: MIT [read 2 Nov]; layered and section-switching music for Godot with BPM, bars, stingers and crossfades in transitions; still a work in progress [read 2 Nov].

## In our When/If/Do words [I]
- "When a game value changes, switch section at the next bar" (FMOD markers, Wwise transition rules).
- "Set layer volume from a value" (vertical).
- "Play a phrase on an event" (stinger).
- Default: switch at the next bar with a 1-beat crossfade.
