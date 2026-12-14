# Audio and accessibility

What the browser, three.js, Godot, Unreal and middleware offer for positional sound, reverb and mixing, plus what accessibility guides ask of a game, set against what SmokinGames has today. Covers roadmap items 8, 54 and 55 (`roadmap/ranked.md:28`, `:84`, `:85`).

Sources were opened on 8 Oct 2026. GitHub pages were read through raw.githubusercontent.com because github.com is blocked. The Wwise help site refused the download (HTTP 403) and the Unreal submix page returned nothing readable, so those are cited from search copies and marked "search copy only". FMOD's mixing manual could not be checked at all, so no FMOD feature is claimed below.

Effort words: **S** (days), **M** (one to three weeks), **L** (a month or more).

**Update 6 Dec 2026 (engine v203):** much of section 1's "missing" list is now built. The last section lists what exists; section 1 is the 8 Oct reading.

## 1. Where SmokinGames stands on 8 Oct 2026

| Area | What exists | Evidence |
|---|---|---|
| Volume and music | **One master volume only** (`sgSetMasterVolume`, also `sg.setVolume` in scripts); background music per scene, streamed from an `<audio>` element and cross-faded through its own gain; named sound effects, each optionally played on a window event chosen in the Studio. No music, speech or effects groups | `public/lib/sg-audio-manager.js:30-39`, `:69-150`, `:194-197`, `:239-253`; `sg-entity-manager.js:80` |
| Positional sound | `sgPlaySFX3D(id, pos)` plays a sound at a world position through an HRTF panner with inverse distance falloff and a 50 m maximum, and `sgUpdateAudioListener` moves the listener. **Nothing in the engine or the Studio calls either one**, so the listener never follows the camera; only a hand-written script can use them | `sg-audio-manager.js:281-315`, `:325`; documented in `docs/sdk/sg-reference.md:223` |
| Studio exposure | The Studio's sound list sets id, file, volume and the event that plays it; there is no position, range or object to attach it to | `src/views/developer/studio.html:3319-3351`, `:13278-13335` |
| Missing | Reverb, filters, occlusion (muffling behind walls), mixer snapshots: no ConvolverNode or BiquadFilterNode in the file | `sg-audio-manager.js` (345 lines) |
| Autoplay | Already handled: the audio context resumes on the first pointer, key or touch | `sg-audio-manager.js:43-49` |
| Accessibility | Checked 8 Oct: no subtitle settings, no text size option, no `prefers-reduced-motion` read, no color-blind option in any engine file or the Studio. `subtitle` appears only as a text field on start and death screens | `sg-widget-manager.js:660`, `:1250`; search of `public/lib/sg-*.js` and `studio.html` |

The file:line references above were checked against the code at commit 2d9c5a4 (engine v106).

## 2. Audio building blocks in the browser

The **Web Audio API** is the browser's sound system. Sounds flow through a chain of "nodes", each doing one job, ending at the speakers.

| Node | What it does | Source |
|---|---|---|
| GainNode | "Represents a change in volume." A gain node per group (music, speech, effects) is the usual way to build a **bus**: a shared channel many sounds flow through so one slider controls them all | [MDN GainNode](https://developer.mozilla.org/en-US/docs/Web/API/GainNode) |
| PannerNode | Places a sound in 3D space. Its `panningModel` can be `HRTF` (head-related transfer function: a filter that imitates how your head and ears color sound from each direction), with distance models and cones | [MDN PannerNode](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode) |
| ConvolverNode | Reverb (room echo) made by "convolving" the sound with an **impulse response**: a short recording of how a real or simulated room answers a clap | [MDN ConvolverNode](https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode) |
| DynamicsCompressorNode | "A compression effect, which lowers the volume of the loudest parts of the signal" | [MDN DynamicsCompressorNode](https://developer.mozilla.org/en-US/docs/Web/API/DynamicsCompressorNode) |

MDN marks GainNode and DynamicsCompressorNode as available across browsers since July 2015.

**Autoplay rule.** Browsers block sound until the visitor has "interacted with the site (by clicking, tapping, pressing keys, etc.)", unless the site is allowlisted ([MDN autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)). A game must resume its audio context after the first click, for example on a "Play" button.

**three.js.** `PositionalAudio` wraps a Web Audio panner; the docs example adds an `AudioListener` to the camera and passes it to each sound ([three.js PositionalAudio](https://threejs.org/docs/pages/PositionalAudio.html)). SmokinGames uses the Web Audio panner directly instead (`sg-audio-manager.js:294-297`), which is fine: both end in the same node.

**Howler.js** is a popular audio library that "defaults to Web Audio API and falls back to HTML5 Audio", with global control, sound sprites, fades and "3D spatial" sound ([Howler README](https://raw.githubusercontent.com/goldfire/howler.js/master/README.md)). It adds little that SmokinGames lacks, since the engine already talks to Web Audio.

For SmokinGames: no new library is needed. Every effect on the roadmap (buses, reverb, ducking) is a few built-in nodes wired in `sg-audio-manager.js`. The real work is the Studio panel.

## 3. How other engines do it

| Engine | Positional and reverb | Mixing groups and ducking | Source |
|---|---|---|---|
| Godot | `AudioStreamPlayer3D` plays a sound at a 3D point. An `Area3D` has `reverb_bus_enabled`, `reverb_bus_name` and `reverb_bus_amount` ("the degree to which this area applies reverb", 0 to 1), so walking into a cave zone sends sound to a reverb bus | Audio buses with effects. The Compressor effect has a `sidechain` setting: it "decreases the volume of the bus it is attached to, by using the volume from another audio bus", described as "common in video game mixing to decrease the volume of music and SFX" | [AudioStreamPlayer3D](https://docs.godotengine.org/en/stable/classes/class_audiostreamplayer3d.html), [Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html), [audio buses](https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html), [AudioEffectCompressor](https://docs.godotengine.org/en/stable/classes/class_audioeffectcompressor.html) |
| Unreal (docs for 5.8; UE 5.9 came out on 10 Dec 2026 and was not re-checked [checked 13 Dec 2026: https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274; https://80.lv/articles/unreal-engine-5-9-is-here-with-ai-tools-browser-builds-new-license/]) | MetaSounds: node-graph sound sources, with templates for footsteps, randomized weapon fire and ambient layers | A Sound Class groups sounds to change them at once. "Passive Sound Mix Modifiers" trigger automatically when a sound in that class plays, which is how dialogue can duck music without scripting. Submixes are always-running effect graphs that mix many sources, with sends set by distance or volumes | [MetaSounds](https://dev.epicgames.com/documentation/en-us/unreal-engine/metasounds-in-unreal-engine), [Sound Classes](https://dev.epicgames.com/documentation/en-us/unreal-engine/sound-classes-in-unreal-engine), [Submixes](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-submixes-in-unreal-engine) (search copy only) |
| Wwise | Not checked | Buses can "auto-duck" other buses; Audiokinetic staff said auto-ducking settings cannot change at runtime and pointed to side-chaining with a Meter effect for finer control | [Audiokinetic Q&A](https://www.audiokinetic.com/qa/350/changing-audio-bus-auto-ducking-settings-at-a-runtime) (search copy only; community Q&A, not the manual) |
| FMOD | Not checked | Not checked: the FMOD manual could not be reached | none |

**Ducking** means lowering one group (music) while another (speech) plays. **Side-chain** means a compressor on the music bus listens to the speech bus to decide when to turn down.

For SmokinGames: copy Godot's shape, which is the simplest one a click-to-build editor can show. Three fixed buses (Music, Speech, Effects) under a Master; a "Reverb zone" box like Area3D; and one "Speech lowers music by X dB" setting. Doing the ducking with a simple gain ramp when a dialogue line starts and ends is cheaper and more predictable than a real side-chain compressor, and the dialogue system already knows when a line starts.

## 4. Accessibility

| Topic | What the guides say | Source |
|---|---|---|
| Subtitles | Provide subtitles for all important speech; present them clearly; allow presentation to be customized; show who is speaking; caption significant background sounds; let subtitles be on before any sound plays | [Game Accessibility Guidelines full list](https://gameaccessibilityguidelines.com/full-list/) |
| Speaker names | Name the speaker each time a new speaker begins; repeat only on a change of speaker or after a pause over 1-2 minutes | [Xbox Accessibility Guideline 104: Subtitles](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104) |
| Subtitle size and background | Text should meet the minimum pixel height of XAG 101 by default, with larger and smaller options "beneficial"; larger defaults encouraged because subtitles are on screen briefly; the guideline also covers background behind text | [XAG 104](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104) |
| Separate volumes | "Provide separate volume controls or mutes for effects, speech and background / music"; offer a stereo/mono toggle | [GAG full list](https://gameaccessibilityguidelines.com/full-list/) |
| Color | "Ensure no essential information is conveyed by a fixed colour alone"; XAG 103 asks that cues be perceivable to players with color vision deficiency (color blindness) | [GAG](https://gameaccessibilityguidelines.com/full-list/), [XAG 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) |
| Contrast | WCAG (the web's accessibility standard) asks for a contrast ratio of at least 4.5:1 for normal text and 3:1 for large text; a useful yardstick for subtitle and HUD text | [WCAG 2.1 contrast minimum](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) |
| Text size | "Allow the font size to be adjusted"; "Use an easily readable default font size" | [GAG](https://gameaccessibilityguidelines.com/full-list/) |
| Hold vs toggle | "Avoid / provide alternatives to requiring buttons to be held down" | [GAG](https://gameaccessibilityguidelines.com/full-list/) |
| Motion | The `prefers-reduced-motion` media feature tells a page the player has asked their device to "minimize the amount of non-essential motion" (camera shake, bobbing) | [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) |
| Community review | Can I Play That? publishes accessibility reviews and reference guides "for disabled gamers, by disabled gamers"; AbleGamers runs "Accessible Player Experiences" guidance for developers | [Can I Play That?](https://caniplaythat.com/), [AbleGamers](https://ablegamers.org/) |

**Color-blind modes** come in two kinds: a filter that shifts the whole picture, or a palette swap for UI and team colors. The guides above ask for the second (never rely on color alone), which is also cheaper. A color-blind simulator (a tool that re-renders a screen as a color-blind player would see it) lets makers check their own UI; no specific tool was checked for this page.

For SmokinGames: because games run in a browser, two items are nearly free. Read `prefers-reduced-motion` to default camera shake off, and use CSS for subtitle size, background box and contrast. The engine should own these settings, not each game maker: one player Settings screen (subtitles on, size, background opacity, speaker names, color palette, hold or toggle per action, the three volume sliders) that every Studio game gets automatically. Speaker names come from the dialogue data the Studio already stores.

## 5. Ranked list

| Rank | Change | Why | Effort | Depends on |
|---|---|---|---|---|
| 1 | **Built.** Positional sounds that work without code: move the listener with the camera every frame, and a Studio panel to place a sound on an object and set its range | The player function exists (`sg-audio-manager.js:287`) but nothing calls it or the listener update (`:325`) | S | none |
| 2 | **Built** (Music, Effects, Voices, Ambient). Music, Speech and Effects buses (GainNodes) with player volume sliders | Base for ducking; directly asked for by GAG | S | none |
| 3 | Dialogue ducks music by a set amount, with fade times | Item 55; a gain ramp, no compressor needed | S | 2 |
| 4 | Subtitles with speaker names, size, background box, on before any sound | Item 54's biggest win; XAG 104 and GAG agree | S | dialogue system |
| 5 | ~~Resume audio on first click~~ Already built (`sg-audio-manager.js:43-49`); a visible "Play" gate is still optional | Browser autoplay rule | done | none |
| 6 | **Echo rooms exist** (last section). Reverb zones: a box in the Studio that sends sound to a ConvolverNode with a few preset rooms | Item 8's reverb; copies Godot's Area3D idea | M | 2 |
| 7 | **Built in v203** for sprint, crouch and call. Hold-or-toggle option per action, and reduced-motion default from the browser | GAG motor item; `prefers-reduced-motion` is free to read | S-M | input settings |
| 8 | **Not built**, except versus team markers (v203). Color-safe UI palette plus a "never color alone" check in the Studio | GAG and XAG 103 | M | UI theme |
| 9 | Occlusion (muffle sound behind walls with a filter) | No filter node exists today; nice, not urgent | M-L | 6 |

## Corrections from a check against the SmokinGames code (8 Oct 2026, commit 2d9c5a4, engine v106)

This page was written without the code. Checked against it:

- **No per-category volume.** The page said "per-category volume" (repeated from the unity-parity table). The file has one master gain node (`sg-audio-manager.js:30-39`) and a gain per music track; there are no music, speech or effects groups. Rank 2 stands as new work.
- **Positional sound exists but is never used.** `sgPlaySFX3D` (`:287`) and `sgUpdateAudioListener` (`:325`) are not called by any engine file or the Studio, so the listener stays at the origin. Rank 1 now includes moving the listener each frame.
- **The Studio does not place sounds.** Its sound list has id, file, volume and a triggering event only (`studio.html:3319-3351`).
- **Autoplay resume is already built** (`:43-49`). Rank 5 marked done.
- **Accessibility source-checked:** nothing from section 4 exists yet.
- **Line references fixed:** `:34-55` covered only context creation and state, and `:319-328` was the end of `sgPlaySFX3D`; references now point at the lines that show each claim.

## What exists now (6 Dec 2026, SmokinGames 1f8cf6e, engine v203)

- **Hold or toggle:** the player's Settings > Accessibility offers Hold or Toggle for sprint, crouch and call herd, when the game has that action (`public/lib/sg-settings.js:47`, `:227`; `sgSetActionMode`, `sg-input-manager.js:805`). Default Hold.
- **Reduced motion:** Device setting (default, reads `prefers-reduced-motion`), On or Off (`sgReducedMotion`, `sg-widget-manager.js:1266`). It stops slides and fades of widgets, toasts and the Settings menu. Only the settings and widget files read it, so it does not reach camera movement, weather or particles.
- **Versus team markers:** a shape and the team's name over each other player (circle, square, triangle, diamond; `sg-server-client.js:337-345`). On by default. The player can turn them off, and so can Studio > Player settings > Team markers (`studio.html:12803`).
- **Not built:** a Studio check that nothing is told by color alone. A search of the engine files and the Studio found none, and no color-blind palette.
- **Sound groups:** Music, Effects, Voices and Ambient (`sg-audio-manager.js:42`), with Studio volumes (`studio.html:3791-3809`) and player volumes and mutes (`sg-audio-manager.js:836-849`).
- **Positional sound:** the Sounds card on a model places any number of sounds that fade with distance (`studio.html:15592`, `:20917-20967`), and the listener follows the camera (`sg-audio-manager.js:822`). Animals call from where they stand (technology/living-creatures.md, last section).
- **Echo rooms:** a ConvolverNode per room kind (`sg-audio-manager.js:763-770`).
- Not checked again: subtitles, speech lowering the music, occlusion.
- Gates: tools/team-markers-test.js, tools/fc2-systems-ui-test.js. Not tested with disabled players.
