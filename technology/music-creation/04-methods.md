# Methods (the maths, from papers and textbooks)

All of this can be written clean-room from published maths. Nothing here comes from Surge, Vital or LMMS code.

## Oscillators
- Aliasing: a sharp jump in a saw or square wave holds tones higher than the sample rate can carry; they fold back down as harsh wrong notes. The fix is to smooth every jump.
- PolyBLEP: at each jump add a two-sample polynomial correction that rounds off the step. A few multiplies per jump, cheap in JavaScript. Suits saw and square; for triangle, integrate a corrected square. Credited to Välimäki and Huovilainen, about 2007 [recall: none of the opened pages names them as origin]. The KVR thread says two samples per jump and no table [read 2 Nov]; the Martin Finke tutorial credits its code to "Tale" on KVR and makes the triangle with a leaky integrator, not a plain one [read 2 Nov]; Pekonen 2010 covers BLEP tables and fractional delay filters [read 2 Nov].
- Wavetables: store one cycle (2048 points), one copy per octave with the high tones removed; read the copy that suits the note; morph by crossfading frames. Frames made by adding sines or drawn in the Studio stay procedural. Memory: 256 frames x 2048 x 10 octaves x 4 bytes is about 20 MB, so default to 64 frames [I].
- FM (frequency modulation): one sine bends another's pitch fast. The pitch ratio sets bell or metal character, the depth sets brightness (Chowning, J. Audio Eng. Soc. 21(7), 1973 [recall]; patent expired 1995 [recall]). Legal check: confirm.
- Plucked strings (Karplus-Strong): fill a short delay with noise and keep averaging neighboring samples as it loops; for a drum, flip the sign at random [recall] (the pages opened say only that the paper covers drum sounds). The length sets the pitch. Computer Music Journal 7(2):43-55, 1983 [read 2 Nov]. US patents 4,649,783 (1987) and 4,622,877 (1986); no page states expiry, they should have run out by about 2004 [I]. Legal check: confirm expiry before shipping. Result: Google Patents lists US4649783 as expired, with an anticipated expiration of 17 Mar 2004; Google labels that status an assumption, not a legal conclusion [checked 13 Dec 2026: https://patents.google.com/patent/US4649783].
- Drums: a kick is a sine sweeping down in pitch; a hi-hat is six square waves at unrelated pitches through a filter that keeps the high tones (808 approach) [recall].

## Filters
- State-variable filter (Simper, Cytomic): low, band and high outputs at once; its trapezoid step stays stable when cutoff or resonance sweeps fast; about 10 multiplies a sample. Recommended default. Free technical note by Andrew Simper, 2013 [read 2 Nov: title page only; the formulas did not extract, so the rest stays search].
- Zavalishin, The Art of VA Filter Design (free PDF; the author posts version 2.1.2 on KVR, an older 1.1.1 sits on the Native Instruments site) [read 2 Nov]: ladder (Moog-style) filters done the same way [search].
- Web Audio BiquadFilterNode: fine for slow-changing effects; it is native code, so it costs no JavaScript time.

## Envelopes, modulation, effects
- ADSR (attack, decay, sustain, release): each stage `level += (target - level) * coef`, with `coef = 1 - exp(-1/(time*sampleRate))`; with Web Audio nodes use `setTargetAtTime`.
- Modulation table: rows of `{source, target, amount}` (general practice).
- Reverb: 4-8 delay lines of prime-number lengths mixed through a fixed table (a feedback-delay network), or a ConvolverNode fed decaying noise we make ourselves, so no recordings are needed. Delay: DelayNode plus feedback. Chorus: a short delay wobbled by an LFO.

## Timing
- "A Tale of Two Clocks" (Chris Wilson): a loose timer every ~25 ms books the notes due in the next ~100 ms against `AudioContext.currentTime` [read 2 Nov] (web.dev). If the main thread stalls in a big three.js frame, booking falls behind: keep the window at 100 ms or more, or count samples inside the AudioWorklet.
- Pre-rendering (no live clock) is the other route [search] (Georgia Tech page would not open, 403).

## Patterns and procedural composition (no AI)
- Tracker data: rows of `{note, instrument, volume, effect}` plus an order list [recall].
- Euclidean rhythms: spread k hits as evenly as possible over n steps (Bjorklund's method, the same shape as Euclid's divisor method); E(3,8) is the Cuban tresillo. Simple form: step i hits if `floor((i+1)*k/n) != floor(i*k/n)`; this gives a rotation of the pattern (E(3,8) comes out ..x..x.x), so rotate it to start on a hit [read 2 Nov for tresillo and Bjorklund] (Toussaint; Demaine et al. 2009); the floor formula is [I].
- Seeded weighted picks from a scale, next-note tables filled in by hand (never learned from data), chord templates, arpeggiators, timing jitter. Same seed, same song.

## Browser performance next to three.js
- AudioWorklet runs on the audio thread, 128 frames a call (about 2.9 ms at 44.1 kHz); a `renderSizeHint` option may ask for another size, which the browser may ignore [read 2 Nov] (blink-dev). It is no longer just planned: its Intent to Ship for Chrome 153 was approved on 27-29 July 2026, but MDN still marks the related `renderQuantumSize` as experimental, so check browser support before relying on it [checked 13 Dec 2026: https://groups.google.com/a/chromium.org/g/blink-dev/c/i4c1unRSmcE, https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/renderQuantumSize].
- Inside `process()`: few automatable AudioParams; their cost grows with the count, and one case with 34 per node clicked until cut to 6 [read 2 Nov] (cprimozic.net). No new objects, no closures, preallocated Float32Arrays, settings by `port` or SharedArrayBuffer [recall] (correction: the cprimozic page does not say these).
- One worklet node for all voices. Budget: saw + filter + envelope about 30-50 operations a sample; 32 voices is about 70 million a second, within one core [recall; measure on our machines].
- Pre-render fixed loops with OfflineAudioContext. SharedArrayBuffer needs COOP/COEP headers; check nginx first.
- Testing: render a seeded song offline and compare hashes or spectra; judge the sound on the deployed game, never from headless runs alone.
