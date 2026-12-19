# Serving 4K and 1080p intro clips on a web page

Checked 18 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

How to put short silent video loops (soft scenes such as smoke or a sunset sky) on a browser game or its landing page so they autoplay, look clean and stay small. Browser numbers are from caniuse as read on 18 Dec 2026; recheck before relying on them.

A **codec** is the method that squeezes video into a file and unpacks it again; the browser must have a decoder for it. Sound and autoplay basics for the engine itself are in [Audio and accessibility](audio-and-accessibility.md); this page covers only video files on a web page.

> **Check on 18 Dec 2026.** Checked against caniuse source data, MDN browser-compat-data, the MDN autoplay guide, the WebKit video policy post and one prebuilt ffmpeg copy. Changes: AV1 "96%" split into full and partial; Safari AV1 "partial" now explained (hardware decoder only); HEVC row gains the Firefox 137 and 10-bit caveats; `<source media>` advice marked superseded (supported again since Firefox 120); the prebuilt ffmpeg copy was found to lack libsvtav1 (libaom-av1 fallback added); `playsinline` narrowed to iPhone. Nothing removed.

## 1. Codec support today

| Codec | Support (caniuse, 18 Dec 2026) | Use it for |
|---|---|---|
| AV1 (in MP4) | Verified: 81.0% full plus 15.2% partial (about 96% in all). Chrome 70+, Firefox 67+, Edge 121+, Samsung Internet 12+. Safari 17+ and iOS 17+ partial: only on devices with a hardware AV1 decoder (iPhone 15 Pro, M3 Macs and later), per caniuse note 4. Other Apple devices fall through to HEVC. | First choice: smallest files at the same look. |
| HEVC / H.265 (in MP4, `hvc1` tag) | Verified: Safari partial 11, full 13+; iOS full 11+; Samsung Internet full 21+. Chrome 107+ and Edge partial (hardware or OS decoder). Firefox partial from 137, Windows hardware only, and caniuse notes no 10-bit there, so a Main 10 (10-bit) HEVC file will not play in Firefox (harmless: Firefox takes AV1 first). | Apple devices whose Safari cannot decode AV1. |
| H.264 (in MP4) | Plays everywhere. | Last fallback, always include. |

Sources: [caniuse AV1](https://caniuse.com/av1), [caniuse HEVC](https://caniuse.com/hevc), read from the caniuse data files ([av1.json](https://github.com/Fyrd/caniuse/blob/main/features-json/av1.json), [hevc.json](https://github.com/Fyrd/caniuse/blob/main/features-json/hevc.json)) on 18 Dec 2026.

## 2. Source order in the video element

The browser takes the first `<source>` whose `type` it says it can play, so order from best to most compatible and always give a `codecs` string (without it a browser may pick a file it cannot decode):

```html
<video autoplay muted loop playsinline preload="metadata"
       poster="media/intro_poster.webp" aria-hidden="true">
  <source src="media/intro_1080_av1.mp4" type='video/mp4; codecs="av01.0.08M.10"'>
  <source src="media/intro_1080_hevc.mp4" type='video/mp4; codecs="hvc1.2.4.L120.90"'>
  <source src="media/intro_1080_h264.mp4" type='video/mp4; codecs="avc1.640028"'>
</video>
```

`<source media="...">` for picking resolution has had patchy support, so the safer route is a few lines of script that set the source by `screen.width * devicePixelRatio` and `navigator.connection.saveData` before load.

**Superseded 18 Dec 2026 (support part only):** MDN browser-compat-data now lists `media` on `<source>` inside `<video>` as supported in Chrome, Safari and Firefox 120+ (Firefox 53-119 honored it only in `<picture>`; [BCD source.json](https://github.com/mdn/browser-compat-data/blob/main/html/elements/source.json)). The script route is still preferred because `media` cannot see `saveData` and is only evaluated when the source is chosen.

## 3. Autoplay rules

- Must be `muted`, and better, have no audio track at all (strip it with `-an`). Muted or silent media is exempt from autoplay blocking ([MDN autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)). Verified: MDN says blocking is not applied to video with no audio track or a muted one.
- `playsinline` is required for inline playback on iPhone; without it the video needs full screen. Corrected source: the MDN guide does not say this; [WebKit, New video policies for iOS](https://webkit.org/blog/6784/new-video-policies-for-ios/) does. Keep it everywhere; it is harmless on other browsers.
- Call `video.play()` and catch the rejected promise; leave the poster showing if it fails.
- If the page also has a spoken intro, keep the voice as a separate audio element started by a click, never inside the video file.

## 4. Poster, lazy loading and mobile data

- **Poster** (the still image shown before the video plays): a WebP or AVIF still of frame 0, about 30-80 KB, preloaded with `fetchpriority="high"`. Using frame 0 hides the swap when playback starts.
- Above the fold (visible without scrolling): `preload="metadata"`, start after first paint. Below the fold: no `src` until an IntersectionObserver (a browser feature that reports when an element scrolls into view) sees it, then set sources and `load()`. Pause when off screen or when the tab is hidden.
- Respect `navigator.connection.saveData`: show the poster only.
- Phones get the 720p or 1080p file, never 4K.

## 5. Size and bitrate targets (8-12 second silent loop, 30 fps)

**fps** is frames per second; **Mbps** is megabits per second, the rate at which the file streams. **CRF** (constant rate factor) is the encoder's quality dial: a lower number means better quality and a bigger file. A **rung** is one size of the same clip in a ladder of sizes.

| Rung | Who | AV1 (libsvtav1) | HEVC (libx265) | H.264 (libx264) | Target size |
|---|---|---|---|---|---|
| 720p | phones, save-data | CRF 38 | CRF 30 | CRF 26, 1.5 Mbps cap | 1-2 MB |
| 1080p | default desktop | CRF 34 | CRF 28 | CRF 23, 4 Mbps cap | 2-5 MB |
| 2160p | 4K screens only | CRF 32 | CRF 26 | not offered (too big) | 6-12 MB |

These are starting points from common practice, not measured on real clips (see Unverified). Soft gradients such as smoke and sky make **banding** (visible steps in a smooth color ramp) the main risk: encode 10-bit (AV1 `yuv420p10le`, HEVC Main 10) and add light grain or noise in the render rather than letting the encoder smear it.

## 6. Color: AgX to sRGB

**AgX** is a view transform in Blender: the rule that maps the renderer's light values to screen colors.

- Render with the AgX view transform to PNG frames; Blender bakes the view transform into saved images, so they are sRGB (the standard color space for ordinary screens and the web). Do not ship HDR (high dynamic range: video that uses brighter highlights and deeper shadows than ordinary screens show): web HDR video support is uneven and a landing loop gains little.
- Tag the encode as BT.709 (the standard color space for HD video) so browsers do not guess (`-color_primaries bt709 -color_trc bt709 -colorspace bt709`) and convert with `out_color_matrix=bt709`. A missing tag is the usual cause of washed-out or darker web video. sRGB and BT.709 share primaries; the small transfer-curve difference is accepted practice.
- Dark grounds: on an OLED screen (a screen whose pixels give their own light and switch fully off for black), check that near-black does not break into blocks; 10-bit helps.

## 7. Seamless loops

A **keyframe** is a frame stored whole; the frames after it store only changes. A **GOP** (group of pictures) is a keyframe plus the frames that depend on it; a "closed" GOP refers to no frames outside itself.

- Make the loop in the render (last frame flows into the first), not in the encoder.
- Keyframe at frame 0, closed GOP, keyframe interval 2 s.
- Drop audio; an audio track is a common source of a hitch at the loop point. `loop` on the element is enough.
- If a hitch remains, a short crossfade of tail into head with ffmpeg `xfade` hides it.

## 8. ffmpeg recipes

Not every ffmpeg build includes every encoder. Check with `ffmpeg -encoders`. One prebuilt ffmpeg copy checked on 18 Dec 2026 had libaom-av1, libx265, libx264 and libwebp but **not** libsvtav1. Where libsvtav1 is missing, run the AV1 line on a build that has it, or swap in `-c:v libaom-av1 -cpu-used 4 -row-mt 1 -crf 34 -b:v 0 -g 60` (slower; drop `-svtav1-params`).

```sh
IN=frames/intro_%04d.png; R=30
COL="-color_primaries bt709 -color_trc bt709 -colorspace bt709"
# AV1 1080p
ffmpeg -framerate $R -i $IN -an -vf "scale=1920:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p10le" \
  -c:v libsvtav1 -preset 4 -crf 34 -g 60 -svtav1-params tune=0:film-grain=8 $COL \
  -movflags +faststart intro_1080_av1.mp4
# HEVC 1080p (Safari needs the hvc1 tag)
ffmpeg -framerate $R -i $IN -an -vf "scale=1920:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p10le" \
  -c:v libx265 -preset slow -crf 28 -tag:v hvc1 -x265-params keyint=60:no-open-gop=1 $COL \
  -movflags +faststart intro_1080_hevc.mp4
# H.264 1080p fallback (8-bit High profile for widest decode)
ffmpeg -framerate $R -i $IN -an -vf "scale=1920:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -crf 23 -maxrate 4M -bufsize 8M -g 60 -profile:v high $COL \
  -movflags +faststart intro_1080_h264.mp4
# Poster from frame 0
ffmpeg -i $IN -frames:v 1 -vf scale=1920:-2 -c:v libwebp -quality 80 intro_poster.webp
```

`-movflags +faststart` moves the index to the front so playback starts before the whole file arrives.

## 9. Recommended recipe for intro loops

1. Render each scene as a seamless 8-12 s loop at 3840x2160, AgX, PNG frames, light grain.
2. Encode AV1 10-bit at 720p, 1080p and 2160p; HEVC (hvc1) and H.264 at 720p and 1080p only.
3. Muted, no audio track, BT.709 tags, faststart, keyframe every 2 s.
4. Markup: `autoplay muted loop playsinline preload="metadata"`, frame-0 WebP poster, sources AV1, HEVC, H.264.
5. A small script picks the rung by device pixels and save-data, lazy-loads off-screen clips, pauses hidden ones.
6. Budget: 1080p AV1 under 5 MB per clip; 4K only on screens wider than 2560 device pixels.
7. Check by eye on a dark OLED screen for banding, and on an iPhone and an Android phone for autoplay.

Not checked against the engine: whether SmokinGames pages would use this recipe as is.

## 10. Options studied but not chosen for a landing loop

Nothing studied is dropped; each is marked with where it could fit.

| Option | Not chosen for a landing loop because | Could fit |
|---|---|---|
| HDR video (PQ or HLG, the two HDR brightness curves; 10-bit BT.2020, the wide color space used for HDR) | Uneven browser support; a short loop gains little. | Showcase or trailer pages on HDR screens; store trailers. |
| 4K in HEVC and H.264 | Files too large for a landing loop. | Downloadable trailers, press kits, YouTube masters. |
| `<source media>` resolution picking | Patchy support history; script is safer. | Simple static pages with no script, once support is confirmed. |
| Restarting the loop from script | `loop` is enough; script adds risk. | Interactive scenes that must sync a loop with audio or a three.js scene. |
| Sound in the video file | Blocks autoplay. | Click-to-play trailers and devlog videos. |
| The same scenes as live three.js scenes instead of video | Heavier on phones. | Worth comparing against video for one scene. |

## Unverified

- CRF numbers and size targets in section 5: common-practice starting points; no clips rendered yet to measure.
- The exact `codecs` strings in section 2 should be confirmed with `MediaSource.isTypeSupported` against the real encodes; not run.
- Audio tracks causing loop hitches: widely reported practice, no primary source read.
- `hvc1.2.4.L120.90` constraint byte (`90`) and the `av01.0.08M.10` level: decoded by hand as Main 10 / level 4 and AV1 Main / level 4.0 / 10-bit, plausible for 1080p30, but not confirmed against encodes (no clips yet).
- SVT-AV1 `tune=0` and `film-grain=8` values: not checked against the SVT-AV1 parameter docs.
- AgX baked into saved PNGs and BT.709 tagging advice: standard Blender and ffmpeg behavior, no primary page read.
- `-movflags +faststart` (section 8): no link recorded.

## Resolved in the 18 Dec 2026 check

- Safari AV1 "partial": hardware decoder only (caniuse note 4). Was in Unverified.
- libsvtav1 in a prebuilt ffmpeg copy: absent, libaom-av1 present (run locally). Was in Unverified.
- `<source media>` support: rechecked, see the superseded note in section 2. Was in Unverified.
