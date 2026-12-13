# Synths (the sound makers)

A synth makes sound from arithmetic: oscillators (wave makers), filters (tone shapers), envelopes (how a note's volume rises and fades) and LFOs (slow waves that wobble another setting). Modulation means one of these moving another one's setting.

## Surge XT
- License: GPL-3 (the repo's LICENSE file) [read 2 Nov]. The developers say on KVR there is no MIT exception for the combined project; only some later files in separate libraries (sst-basic-blocks, sst-filters) and the tuning library are MIT, and the reverb and delay are GPL [read 2 Nov]. We study the product only and never read or copy its code, MIT parts included.
- What the user sees: two "scenes" (separate sound layers), each with 3 oscillators [read 2 Nov]. Oscillator kinds include classic, sine, wavetable, FM2/FM3 (one carrier with 2 or 3 modulators) and a String oscillator made of two filtered delay loops (waveguides) that sounds plucked or bowed [read 2 Nov]. Two filter units per scene in eight layouts; 12 LFOs per scene (6 per voice, 6 shared), each with its own envelope, plus a step sequencer and a multi-point envelope (MSEG) [read 2 Nov] (tuxfamily listing).
- Workflow: pick a modulation source button; the knobs it can reach light up; drag a knob to set how much the source moves it. Factory patches sorted by category [recall].
- Weak points: a dense panel; beginners are lost without presets [search].

## Vital
- License: source GPLv3; closed use needs a separate deal via licensing@vital.audio; the bundled free presets may not be redistributed; "Vital", "Vital Audio", "Tytel" and "Matt Tytel" are trademarks; builds must not connect to vital.audio services [read 2 Nov] (README of soulusions/vital, a fork of mtytel/vital).
- What the user sees: a built-in wavetable editor; samples turned into wavetables by cutting by pitch or by a vocoder-style converter; "spectral warping", which reshapes the harmonics; drag a source onto a knob to modulate it, with a preview before you commit; many controls can be modulated at audio rate; MPE (per-note expression) [read 2 Nov] (vital.audio). An effects chain [recall]: the home page does not describe effects.
- Rule conflict: "text to wavetable" is a web service (5 a day on the free tier [read 2 Nov]). We do not copy it: procedural only.
- Weak points: heavy on the processor, crowded screen [recall].

## What we take (ideas, not code)
- Drag-to-modulate, with the amount drawn as a colored ring around the knob: the pattern users like best. It is a way of working, free to rebuild [I].
- Presets by category, so a beginner starts from a sound, not a blank panel.
- Features both have and we lack (see 05-engine-today.md): a unison count per oscillator (stacked, slightly detuned copies), oscillator sync, ring modulation, drawn LFO shapes, user-drawn wavetables.
