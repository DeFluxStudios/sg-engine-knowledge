# Ranked build plan

Game side first: the Creator is already strong, the player is not. Every step is a Studio control with a default, drag-or-type numbers with no max, and a test shown failing once on today's code.

## 1. Song layers that follow a game value
- User sees: in the Music Creator, each track gets "Layer" (default: Always). In the Studio, a scene's music shows its layers; a When/If/Do action "Set music layer volume" takes a layer and a value or a story variable.
- Default: all layers at full volume, so old songs sound the same. Changes ease over 1 beat.
- How: render each layer to its own buffer (same renderer), start all on one clock, one gain per layer.
- Test: render a 3-layer song, set the drums layer to 0, measure that layer's band falls to silence within 1 beat and the other layers are sample-identical to a render without drums. Fails today (no layer field, the player has one buffer).

## 2. Switch section at the next bar
- User sees: markers become "Sections"; action "Play music section" with "When: Next bar / Next beat / Now" (default Next bar) and "Crossfade beats" (default 1).
- Test: request a switch at a random time; the new section's first sample lands within 1 sample of the next bar line; no step larger than the songs make. Fails today (no section switching).

## 3. Stingers
- User sees: action "Play music phrase" with phrase, "When: Next beat" (default), "Duck music by" (default 30 percent).
- Test: trigger at a random time; phrase onset lands on the next beat, music under it drops by the set amount and returns. Fails today.

## 4. Transition pieces
- User sees: per pair of sections, an optional "Bridge" clip (default none).
- Test: switching A to B with a bridge plays the bridge exactly once, then B on its bar line.

## 5. Beginner grid with scale lock
- User sees: a Bosca-style 16-step grid per instrument; "Key" C major, "Scale lock" on; wrong notes cannot be placed; "Steps" drag-or-type, default 16.
- Test: with scale lock on, clicking a C sharp row in C major places no note. Fails today (grid has no lock).

## 6. Euclidean rhythm fill
- User sees: on a drum row, "Spread hits": Hits (default 3) and Steps (default 8).
- Test: E(3,8) gives x..x..x. and E(5,8) gives x.xx.xx., counted as the same pattern if rotated (the simple floor formula in 04-methods.md gives a rotation, ..x..x.x, so the test rotates the first hit to step 1). Fails today (no function).

## 7. Drag-to-modulate
- User sees: drag an LFO or envelope label onto any knob; a colored ring shows the amount; drag the ring to change it.
- Test: drag LFO 1 onto Cutoff; the modulation list gains exactly one row `{LFO 1, cutoff, amount}`. Fails today (button only).

## 8. Synth additions
- Unison (count default 1, detune default 10 cents, no max), oscillator sync (off), ring modulation (off), drawn LFO shape, drawn wavetable frames.
- Test: unison 7 makes 7 detuned peaks in the spectrum; sync off is sample-identical to today.

## 9. Words-only tracker view (optional, after 1-8)
- Same song data shown as rows; effects in words ("slide up", "vibrato"), never hex.

## 10. Gates and figures
- Gate: no-GPL check that the music files carry our provenance header and that no Surge, Vital, LMMS or Furnace names appear in code comments (Furnace confirmed GPL-2.0-or-later on 2 Nov, so it joins the list).
- Record render time and memory for a 3-minute 8-layer song on the owner's machines; decide streaming only if the numbers call for it.
- Listen on the deployed game; never judge the sound from headless runs alone.
