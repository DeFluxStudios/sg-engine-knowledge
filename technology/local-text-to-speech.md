# Local text-to-speech for characters and a narrator

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

How to make game voices with open **text-to-speech** (TTS: software that reads written lines aloud) models run on your own graphics card, with control over feeling, pace and pauses, and fewer review rounds. Sources are listed at the end. License lines are leads: read the model's own license file before shipping anything.

Related: [Audio and accessibility](audio-and-accessibility.md) covers subtitles, a separate speech volume and lowering music while speech plays; this page covers only making the voice files.

> **Check on 18 Dec 2026.** Checked against the primary pages (model cards and official repos, linked under Sources). Changed: Chatterbox "retired since August 2026" is now verified from its own repo; IndexTTS license is the bilibili Model Use License Agreement, commercial use by contact only, and duration control is IndexTTS-2.5 only; Higgs Audio V3 is served through SGLang-Omni, not vLLM (corrected), and its license name is given; Orpheus weights are Apache 2.0 on a Llama 3.2 base (caveat added). Labels: [verified], [unverified], [wrong, corrected], [poor fit].

**Voice cloning** means making a model speak in a voice learned from a short **reference clip** of a real person. A **seed** is the number that fixes the model's random choices, so the same seed and settings give the same take.

## Open models worth knowing (late 2026)

| Model | License (check file) | Control | Notes |
|---|---|---|---|
| Chatterbox / Turbo (Resemble) | MIT [verified, repo] | reference clip, "exaggeration" and cfg_weight (classifier-free guidance weight: how closely the voice follows the text and reference; lower gives slower delivery) sliders (both default 0.5) | Original 500M, Turbo 350M, Nano 110M parameters [verified] (M means millions and B billions of parameters, the learned numbers inside a model; more usually means bigger and slower). **Retired research since August 2026, no updates or support** [verified, repo README]; code stays public under MIT. Pin the version you use; expect no fixes. |
| Kokoro-82M | Apache 2.0 [verified, model card] | 54 preset voices in 8 languages, speed | 82M [verified]. No cloning listed on the card. Comma pause lengths (~50-400 ms) from a discussion thread, [unverified]. |
| XTTS-v2 (Coqui) | CPML [verified, model card]; non-commercial by one reading of the license (CPML text not re-read) | reference clip (about 6 s [verified]), temperature, speed | |
| Higgs Audio V3 (Boson) | "Boson Higgs Audio v3 Research and Non-Commercial License"; any production, hosted or revenue use needs a separate commercial license [verified, repo]. The repo's Apache-2.0 tag covers code, not v3 weights. | inline emotion, style and prosody (rhythm and intonation) control [verified]; tag syntax and sound tags [unverified] | ~4B by model name (higgs-audio-v3-tts-4b). Served with SGLang-Omni (a serving program that runs speech and other models behind a local web interface) [verified]; [wrong, corrected] an earlier note said vLLM (a different, widely used model-serving program), which the repo does not mention. ~12 GB of graphics memory [unverified]. |
| IndexTTS2 / 2.5 (Bilibili) | bilibili Model Use License Agreement; commercial use only by contacting bilibili [verified, repo] | emotion vector of 8 values (happy, angry, sad, afraid, disgusted, melancholic, surprised, calm) or emotion clip [verified]; speed via duration_factor 0.5x-2.0x in 2.5 only [verified; IndexTTS2's duration control "not yet enabled"] | |
| Orpheus TTS (Canopy Labs) | weights Apache 2.0 on the model card [verified], but fine-tuned from Llama-3.2-3B-Instruct, so the Llama 3.2 Community License may also bind [caveat, unverified] | tags like laugh, sigh (card says "simple tags"; list not checked) | "3B" by name; the card's safetensors count (safetensors is the file format the weights are stored in) says 4B params. |
| Step Audio EditX, Qwen3-TTS, VoxCPM2 | Apache 2.0 (per review) | prompt or edit based | Worth a test; not tested. |

By model size, all of the above should fit in 24 GB of graphics memory (VRAM) [unverified: from model size, not measured]. Give each model its own Python virtual environment (venv: a separate folder of installed packages) so their dependencies do not clash.

## Which use each option could fit

Nothing studied is dropped. "Poor fit" marks a poor fit for that use today, not a rejection.

| Option | Free or non-commercial game (characters, quests) | Narrator | Website intro and trailers | Paid release, if ever |
|---|---|---|---|---|
| Chatterbox / Turbo | fits | fits (recommended below) | fits | fits (MIT), but unmaintained since Aug 2026 |
| Kokoro-82M | fits for drafts and minor NPC barks | fits for wording drafts | poor fit (no emotion) | fits (Apache) |
| XTTS-v2 | fits | fits if free | fits if the site is non-commercial | poor fit (CPML) |
| Higgs Audio V3 | fits for one-off barks with tags | fits for test reads | fits for sound-effect style lines | poor fit (non-commercial) |
| IndexTTS2 / 2.5 | fits for mood range per character | fits | fits only if the site never earns | poor fit unless bilibili grants a commercial license |
| Orpheus TTS | fits for laughs and sighs in NPC lines | possible | possible | check Llama 3.2 license terms (Apache on the card alone is not enough) |
| Step Audio EditX, Qwen3-TTS, VoxCPM2 | untested, candidate | untested, candidate | untested, candidate | fits (Apache, per review) |
| Fish Audio S2 Pro, F5-TTS, Voxtral TTS, Breeze TTS 2 | candidate for free use | candidate | candidate | poor fit (non-commercial per [Thunder Compute](https://www.thundercompute.com/blog/best-open-source-text-to-speech-models); license files not read, [unverified]) |

A "bark" is a short one-off line an NPC (non-player character) says, such as a greeting.

## Ways to control feeling

1. **Reference audio** (Chatterbox, XTTS, IndexTTS): the clip's mood carries over. Keep one calm clip and one intense clip per character, 6 to 12 s, clean, same mic. This is the strongest and most repeatable control.
2. **Sliders** (Chatterbox exaggeration 0.3-0.5 for calm, cfg lower for slower delivery): high exaggeration is where a "promo" sound (bright, salesy, every line pushed) comes from. Start low. [verified, repo: defaults are 0.5 and 0.5; higher exaggeration speeds speech up, so lower cfg_weight to slow it; cfg_weight 0 when the reference language differs. This advice is for original Chatterbox, not Turbo.]
3. **Tags or prompts** (Higgs, Orpheus): flexible but drift between lines; good for one-off barks, weak for a recurring character.
4. **Emotion vectors** (IndexTTS2, 8 named emotions): fine-grained, repeatable numbers; best fit for "same character, five moods".

## Pacing and pauses: do not trust punctuation

- None of these models read SSML (Speech Synthesis Markup Language, a standard way to mark pauses and emphasis). Punctuation is a hint, and each model treats it differently: Kokoro gives commas and colons almost the same short pause; "..." and runs of marks can stop the voice or add a fake breath.
- In one earlier test, every take stopped in the same place. The cause: lines rendered separately, each with the model's own edge silence plus a scripted gap of digital zero (pure silence), and "..." stopping the voice mid-sentence. The pause came from the stitching and the punctuation, not from the voice [own test, not published].
- A rule that follows: **split the script yourself at sentence and clause marks, render each piece, trim each piece's edge silence, and insert your own measured gaps** (for example 120-200 ms at a comma, 350-500 ms at a sentence end, longer for a dramatic beat). Fill gaps with low **room tone** (the quiet background hiss of a room), not digital zero, so it does not sound like a dropout.
- Keep a small pause table in the script file (a plain `[pause 600]` mark you parse yourself), so pacing is data, not punctuation luck.
- If one comma makes every voice stop, the comma is landing at a chunk edge: render that sentence whole, or move the split so the comma sits inside a piece.

## Same voice across many lines

- Fix the seed, the reference clip, speed, temperature and sliders in one settings file per character, and log them next to every output file. In a later test, seed plus speed plus reference clip was what made a picked take repeatable [own test, not published].
- Render a whole scene's lines in one batch run with the same settings; do not re-roll single lines with new seeds unless a line is broken.
- For cloning models, compute the speaker embedding (the model's numeric summary of a voice) once and reuse it, rather than re-reading the clip each line.
- Render 3 to 4 takes per line with fixed seeds (for example 11, 13, 17, 19) so a fix is "pick take 13", not a new round.

## Batch and loudness

- Normalize every finished line to one target with ffmpeg's `loudnorm` filter (EBU R128, the European broadcast loudness standard): about -16 LUFS integrated (loudness units averaged over the whole file) for dialogue in a game, true peak -1.5 dBTP (the loudest instant allowed); two-pass gives the most even result.
- Trim leading and trailing silence to a fixed amount (for example 50 ms) so lines start on cue in the game.
- Check every file automatically: length, peak, LUFS, and a speech-to-text pass (Whisper, an open speech recognition model) compared to the script. A missing word or an early stop shows up as a text mismatch before anyone listens.

## Consent and license for cloning

- Clone only a voice whose owner said yes for this use, in writing, and keep that note with the source clip. Never clone an actor or a public figure.
- Model license and voice consent are separate: a non-commercial model (XTTS, Higgs, Fish, F5) is fine for a free game but blocks any paid release. If the project might ever earn money, prefer MIT or Apache models.

## Recommended setup

- Characters: **Chatterbox** (MIT) with a fixed reference clip per character, low exaggeration, fixed seeds. It is retired upstream, so keep a pinned copy of the weights and venv; nothing breaks, but no fixes will come. **IndexTTS2** for emotional range in a free, non-commercial game only (bilibili license: commercial use by permission).
- Narrator (a calm "grand storyteller", not promo): Chatterbox with a slow, low, calm reference clip, exaggeration about 0.3, speed 0.85-0.9; Kokoro only for quick drafts of wording. A pipeline that uses Kokoro for a clean reference voice and Chatterbox for the performance is one way to combine them; it exists only as an unreviewed draft, though a voice made this way was picked in one test [own test, not published].
- A small splitter, gap table, room tone, loudnorm and Whisper check of your own around any model.

Not checked against the engine: how SmokinGames would load or play these files.

## Workflow that cuts review rounds

1. Lock the words first; voice work on unfinished words is wasted.
2. Pick the voice on **one** test sentence that contains the hard parts: a comma, a question, a long word, a quiet line. Offer 4 takes side by side; the person in charge picks one.
3. Save that pick as the character settings file (clip, seed, speed, sliders).
4. Batch the whole script with 3 takes per line, run the automatic checks, drop failures.
5. Send one page with each line, its takes and a pick button or number. Fixes are picks, not new rounds.
6. Normalize, record the settings and file hashes (fingerprints that show a file has not changed), then install.

## Unverified

- VRAM for Chatterbox, IndexTTS2, Orpheus and Higgs V3 (the "~12 GB"): no official figure on the repos or cards; "fits in 24 GB" is from model size, not a measurement. Measure on the target card.
- Higgs V3 inline tag syntax and sound tags: the repo only says "inline emotion / style / prosody control".
- Orpheus tag list and whether the Llama 3.2 license binds the weights: license files not read.
- Kokoro comma pause lengths: from a community discussion thread, not measured.
- Step Audio EditX, Qwen3-TTS, VoxCPM2 "Apache 2.0", and Fish, F5, Voxtral, Breeze "non-commercial": from reviews only; not checked at the source.
- The loudness target (-16 LUFS) is common practice for dialogue, not a rule checked in a source.
- Whisper (the speech-to-text model in the automatic checks): no link recorded.

## Sources

Primary (read 18 Dec 2026):

- [Chatterbox repo (license, retirement, sizes, slider advice)](https://github.com/resemble-ai/chatterbox)
- [Kokoro-82M model card](https://huggingface.co/hexgrad/Kokoro-82M)
- [XTTS-v2 model card](https://huggingface.co/coqui/XTTS-v2) and [CPML](https://coqui.ai/cpml) (CPML text not re-read)
- [Higgs Audio repo](https://github.com/boson-ai/higgs-audio)
- [IndexTTS repo](https://github.com/index-tts/index-tts)
- [Orpheus 3B model card](https://huggingface.co/canopylabs/orpheus-3b-0.1-ft)

Reviews and threads (leads):

- [Pinggy: best open source self-hosted TTS 2026](https://pinggy.io/blog/best_open_source_self_hosted_text_to_speech_models/)
- [Thunder Compute: open source TTS, licenses and GPUs](https://www.thundercompute.com/blog/best-open-source-text-to-speech-models)
- [Yaps: best local TTS models 2026](https://www.yaps.ai/blog/best-local-tts-models)
- [BentoML: open source TTS models 2026](https://www.bentoml.com/blog/exploring-the-world-of-open-source-text-to-speech-models)
- [awesome-ai-voice list](https://github.com/wildminder/awesome-ai-voice)
- [Kokoro-FastAPI issue 161: pause control](https://github.com/remsky/Kokoro-FastAPI/issues/161)
- [Kokoro-82M discussion 61: pauses from punctuation](https://huggingface.co/hexgrad/Kokoro-82M/discussions/61)
- [mac-voice-mcp PR 67: trim chunk edges, pause by punctuation](https://github.com/jeet0007/mac-voice-mcp/pull/67)
