# Our engine today (smokingames at e0b704b, 2 Nov 2026)

Read only. Paths are in the smokingames workspace.

## What exists
- `public/lib/sg-music-core.js` (3283 lines): song format `'sg-music'` v1 and the renderer. Plain arithmetic, no Web Audio, random or clock, so a song gives the same samples everywhere (:1-35). 480 ticks a beat (`PPQ`, :39). 12 instrument families (:72), 36 instruments counted with node, built from partial tables `[ratio, level, decay]` (glockenspiel :77-80). Grooves (:828-835). Mixer devices: compressor with sidechain, gate, limiter, saturation, EQ, chorus, flanger, phaser, width, filter, delay, reverb, utility (:2081-2095). Audio EQ Cookbook filters (:1975, :2161). Automation (:2558). Session view with scenes, launch quantize and seeded-chance follow actions (:3079-3095); `perform()` turns launches into arrangement clips.
- `public/lib/sg-synth-core.js` (702 lines): 3 oscillators (classic, wavetable, FM, noise), 2 filters (serial or parallel), a shaper, 4 DAHDSR envelopes, 4 LFOs (7 shapes), an open modulation list, 5 patch effects (`ENUMS`, :47-60). Poly, mono, legato with glide (:462). Wavetables 16 frames x 2048, one band-limited copy per octave (:154), 6 table sets. Provenance statement at :6-14 says textbook DSP only and no Surge or GPL code read. No caps beyond the arithmetic (:87).
- `public/creators/music/synth-presets.json`: 20 presets, built by `tools/music-synth-presets-build.js`.
- `public/lib/sg-music-player.js` (199 lines): each scene names one song (`scenes[n].audio.music`, crossfade default 2 s); it loops without a gap, keeps playing across scenes sharing it, waits for first input (:1-25); renders the whole song loop in a worker (`renderLoop`, :106) and hands one buffer to the audio manager (:162); parsed song files are cached (:29). API `play`, `stop`, `forScene`, `state` (:198).
- `public/lib/sg-audio-manager.js`: `sgPlayMusicBuffer` (:202); buses music, effects, voices, ambient (:42).
- Creator page `public/creators/music/` (about 6,400 lines): piano roll, keys, timeline, arrangement, automation, controllers, mixer, live playback, session grid, a 73-line step sequencer (`mf-steps.js`), MIDI in and out, recording, WAV and Ogg FLAC export with its own encoder, synth editor, and a seeded tune helper (`mf-helper.js:1-21`: scales, chords, arpeggios, bass, drums, keep-in-key; no AI).
- Page `src/views/developer/music-creator.html` loads Tone.js (MIT) only for the audio context (:244, `mf-live.js:678`).
- Tests: 38 music files in `tools/` (`docs/TESTING.md:137-145`): loop matches sample for sample, renders repeat, helper notes in key, A4 within 1% of 440 Hz, in tune C3-C7 within 6 cents, peak at most 1, no click at a crossfade.

## Compared with the tools studied

| Feature | Others | Ours |
|---|---|---|
| Pattern then arrange | Bosca, LMMS, trackers | Yes (piano roll, arrangement, session grid) |
| Scale lock by default | Bosca | Keep-in-key in the helper only |
| Simple 16-step grid per instrument | Bosca | 73-line step sequencer |
| Tracker view in words | Furnace, OpenMPT (codes) | No |
| Drag-to-modulate with amount ring | Vital, Surge | Modulation list, added by button (`mf-synth-ui.js:275`) |
| Unison, sync, ring modulation | Surge, Vital | No |
| Drawn LFO / drawn wavetable | Vital, Surge | No (6 arithmetic table sets) |
| Vertical layers by game value | FMOD, Wwise | No |
| Switch section at next bar | FMOD, Wwise | No (crossfade on level change only) |
| Stingers | Wwise | No |
| Transition segments | FMOD, Wwise | No |
| Studio When/If/Do music actions | (our rule) | No; scene Song picker only |
| No-GPL check | (our rule) | Header claim only, no gate |
| Render time and memory figures | - | None recorded |

## 17 Nov 2026: own orchestral instruments (branch feat/own-tex-inst)
- s_harp, s_strings, s_brass, s_flute were CC0 recordings (VCSL, VSCO 2 CE). They are now rendered from public/lib/sg-instrument-models.js (plucked string with loss filters and a fractional all-pass; bowed section of six detuned players through fixed body resonances; horn with late upper partials and a bell low-pass; flute with breath noise at the harmonics and chiff) by tools/build/build-own-instruments.js into the same instrument.json + Ogg Opus zones. Ids unchanged; labels now "(modeled)"; instrument.json has a made block naming the model, which the license audit requires for an own-work instrument.
- Old vs new: harp 7 zones B1-A6 (1.45 an octave) 3 s -> 28 zones C1-A7 (4.15) 3-6 s; strings 7 C2-D6 (1.68) 2.4 s loop 1-2.2 -> 25 E1-E7 (4.17) 3.6 s loop 1.2-3.4; horn 6 C2-C4 (3.0) -> 17 A#1-A#5 (4.25); flute 6 C4-C7 (2.0) -> 16 A3-F#7 (4.27). 48 kHz, Opus 64 kbps (was 40-48), 0.25 s equal-power loop crossfade (was 0.15). Pitch within 6 cents raw, corrected into each zone's tune.
- Traps: a plucked-string loop at high notes passes its filters thousands of times a second, so the two-point average plus a low-pass kill it in milliseconds; shrink the one-zero weight and open the low-pass until the loss per pass fits t60, and keep the loop gain at or below 1. Start the loop filters from the loop's last sample, not zero, or the second trip round the string dents (the tick gate S6 catches it). Noise excitation buries the fundamental; a triangle at the pluck point does not.

## 18 Nov 2026: own modeled piano and the Instruments panel (branch feat/own-piano, commit 86f40c5)
- s_piano was the last CC0 recording (VCSL Steinway B, 8 zones C1-C7, 176 KB). Now `piano()` in public/lib/sg-instrument-models.js: per note 1 string below MIDI 32, 2 below 45, 3 above, each a sum of partials at k f0 sqrt(1 + B k^2) (B about 2e-4 bass, 3.8e-4 at C4, doubling every 13 semitones up), level = softened strike-point comb x felt low-pass (corner rises with velocity squared and pitch) / k, decay = fundamental t60 40 s x 2^(-(m-21)/22) with higher partials faster (+6% per partial, + 2.5e-7 f^2), two stages (prompt 2.5x faster, aftersound weight 0.45), hammer knock 20 dB under the first peak, six fixed soundboard resonances. Each partial is a damped complex rotation, stopped once under 1e-6. Renders 60 zones in about 8 s of JavaScript.
- 30 roots A0-C8 every 3 semitones, two velocity layers (soft rendered at 52, hard at 108, split 80; all three are settings), 3-10 s, 48 kHz Opus 64 kbps, 2.85 MB. Raw pitch +1 to +12 cents (stretched partials pull the autocorrelation sharp, most in the bass), corrected into each zone's tune; C8 reads an octave low in pitchOf (period 11.5 samples is at its lag floor), so its tune is left 0.
- Format: instrument.json zones may have vlo/vhi. sg-music-core registerSamples keeps them; voiceSampled filters zones by note velocity only when some zone names a range. The hard layer is listed first per root, so an engine that ignores vlo/vhi plays the hard layer.
- Instruments panel (Music Creator tab "Instruments", public/creators/music/mf-models.js): settings start from instrument.json made.params; Listen renders one note with prepare() (the same leveling and fade as Save); Save runs SGInstrumentBuild.build() in the page (render, browser AudioEncoder Opus, decode back, pitch), posts base64 files to POST /api/music-creator/instruments/:id (developer session); src/services/creators/OwnInstrumentWriter.js rebuilds the zone plan from the settings, checks each file's Ogg pages (CRC, OpusHead, 48 kHz, granule - preskip == planned length) and swaps the folder in, then rewrites the credits row. The CLI tools/build/build-own-instruments.js runs the same build() in one headless page and the same writer, starting from the saved settings (--defaults for the model's own).
- Why the page encodes: puppeteer-core is a devDependency and production installs with --omit=dev, so the server cannot run a browser encoder; there is no own JavaScript Opus encoder.
- Traps: Buffer.slice is a view, so a CRC check that zeroes the field on `u.slice()` writes into the wrong memory (use a fresh Uint8Array copy). Detune in cents beats faster up high: scale it down with pitch or the treble unisons cancel within 0.3 s. Four FoxCraft 2.0 WAVs that use the modeled orchestra were still the pre-v181 recordings until this re-render.
- Not measured: how it sounds against a real piano (owner listens), render time on the server machines, the damper (one release time per instrument in the format; the top octave has no dampers on a real piano, not modeled).
- Checks: tools/music-own-piano-test.js (P1-P6), tools/music-instruments-panel-test.js (I1-I4), both red on main first.
