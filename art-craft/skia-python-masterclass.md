# Skia Python master class for still art and animation

Checked 13 Dec 2026. Adapted on 19 Dec 2026 from private research notes; links were not reopened during the adaptation.

A practical reference for making painterly still images, card art, storybook plates, interface mockups and smooth 60 frames-per-second animation with **`skia-python`**, the Python bindings for the Skia graphics library ([github.com/skia-python/skia-python](https://github.com/skia-python/skia-python), BSD-3-Clause license). The companion page on figures is [Drawing the human form](drawing-the-human-form.md).

The source notes say every API signature, shader and code recipe below was run, in its original form, on `skia-python 144.1` on 13 Dec 2026, and that every official documentation link returned a working page that day. That testing was not repeated during this adaptation.

**About the code on this page.** The code is the notes' own, written for them and live-tested against the public `skia-python` API, apart from three small edits made during this adaptation (listed under Unverified). The code blocks on this page are offered under the MIT License (full text in the repo's `LICENSE`); the page's text stays under CC BY 4.0. An independent check on 19 Dec 2026 found no matching published source; the blocks use standard techniques and the notes' own values. The Kuwahara filter in Recipe A is the classic method (Kuwahara et al., 1976), and the one-line random hash in Recipe B is a widely shared shader idiom, too short to carry any one author's expression.

**Words used below.**
- **Skia**: the 2D drawing engine used inside Chrome, Android and Flutter. **`skia-python`**: its Python bindings (a thin wrapper that lets Python call the C++ library).
- **Pillow**: the common Python image library; it draws pixels on the CPU with simple blending.
- **Paint**: the Skia object that says how something is drawn (color, shader, blend, effects).
- **Shader**: a small program or rule that decides the color of each pixel (gradients, noise, images or custom code).
- **SkSL**: Skia's own shading language, close to the GLSL language used for graphics cards.
- **Blend mode**: the rule for mixing a new color with what is already on the canvas (multiply, screen and so on, as in photo editors).
- **Premultiplied alpha**: storing each color already multiplied by its transparency, which Skia does internally.
- **Supersampling**: drawing at a larger size and shrinking the result, so edges come out smoother.
- **OKLCH**: a color space built so equal steps look like equal changes to the eye; good for smooth gradients.
- **Perlin noise**: a smooth random pattern used for clouds, paper grain and wobble.

## 1. Mental model: why Skia goes further than Pillow for art

Pillow paints pixels with basic transparency blending. Skia is a full 2D graphics engine. In `skia-python`, one `skia.Paint` object acts as a small render pipeline that combines:
- **Shader**: gradients, Perlin noise, image samplers or custom **SkSL** fragment shaders.
- **BlendMode**: photo-editor style compositing such as `kMultiply`, `kScreen`, `kColorDodge`, `kOverlay`, `kSoftLight`.
- **PathEffect**: hand-drawn jitter, rounded corners, custom brush stamps along curves.
- **MaskFilter**: inner shadows, outer halos, soft atmospheric blur.
- **ImageFilter**: blur, drop shadow, displacement maps, embossed lighting, chains of filters.
- **ColorFilter**: 4x5 color matrices, linear and sRGB conversion, custom SkSL color graders.

The practical takeaway from the notes: treat `skia-python` as a programmable, multi-pass paint program plus shader playground, not as a simple shape library.

## 2. Six `skia-python 144.1` binding quirks that cause bugs

The notes list these as checked quirks of the Python bindings:

1. **`SaveLayerRec` holds raw C++ pointers that it does not own, so it can crash.** Do not build temporary Python objects inline inside `skia.Canvas.SaveLayerRec(skia.Rect.MakeXYWH(...), skia.Paint(), backdrop, 0)`. Python can free those temporaries before `canvas.saveLayer(rec)` runs, which causes an immediate C++ access violation. **Keep `bounds`, `paint` and `backdrop` in local variables that stay alive across `canvas.saveLayer(rec)`.**
2. **The four-argument `SaveLayerRec` has no default for `saveLayerFlags`.** `skia.Canvas.SaveLayerRec(bounds, paint, backdrop, 0)` needs all four arguments, by position or by keyword; leaving out `saveLayerFlags` raises `TypeError`.
3. **`DiscretePathEffect.Make` uses `dev=`, not `deviation=`.** The signature is `skia.DiscretePathEffect.Make(segLength, dev, seedAssist=0)`.
4. **`ImageFilters.Shader` is not bound in `skia-python 144.1`.** To feed a `PerlinNoiseShader` into `ImageFilters.DisplacementMap`, draw the noise once onto an offscreen `skia.Surface`, take `noise_img = noise_surf.makeImageSnapshot()`, and pass `skia.ImageFilters.Image(noise_img)`.
5. **The fifth argument of `ImageFilters.DisplacementMap` (`color`) cannot be `None`.** Passing `None` raises `TypeError`. Pass `skia.ImageFilters.Offset(0, 0)` as a do-nothing filter for the source layer.
6. **Two small signature traps.** `canvas.drawVertices(verts, paint, mode)` swaps `(paint, mode)` compared with C++ Skia, and `skia.Data` uses `.size()` (or `bytes(data)`), not `len(data)`.

## 3. Surfaces, supersampling and color channel order

- **Standard raster surface.** `surface = skia.Surface.MakeRasterN32Premul(w, h)` makes an 8-bit, premultiplied surface in the platform's native pixel format ("N32"). Set `AntiAlias=True` on every `skia.Paint` used for paths, circles and text.
- **2x supersampling for crisp stills.** Draw the main illustration at twice the size (`w*2, h*2`) with `canvas.scale(2.0, 2.0)`, then shrink it once onto the target `(w, h)` surface with `skia.SamplingOptions(skia.CubicResampler.Mitchell())`. Thin ink lines, stipples and fine textures come out much cleaner.
- **NumPy interop (`surface.toarray()`).** NumPy is the standard Python library for large arrays of numbers. The call returns a `(h, w, 4)` `uint8` array and defaults to unpremultiplied alpha (`kUnpremul_AlphaType`), but on Windows and Linux the native order is **BGRA** (blue first). Keep drawing on the fast native surface, and pass `surface.toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)` whenever the pixels go into `PyAV` (a Python library for reading and writing video files) or `Pillow`, so red and blue never swap.
- **Direct WebP and PNG export.** `img = surface.makeImageSnapshot()`, then `img.encodeToData(skia.kPNG, 100)` or `img.encodeToData(skia.kWEBP, 85)`; save with `Path("out.webp").write_bytes(bytes(data))`.

## 4. Color, gradients and lighting craft

### Avoid two-stop sRGB gradients
A straight gradient from deep blue to warm orange passes through a muddy gray in sRGB. Two fixes:
- Generate 5 to 7 in-between color stops in **OKLCH** (for example with the `ColorAide` library), or hand-pick a rich purple or plum stop between night blue and sunset amber.
- Layer several gradient passes with `BlendMode.kScreen` or `BlendMode.kSoftLight` instead of asking one gradient to carry the whole sky.

### Offset two-point conical gradients for lit orbs, lanterns and moons
`skia.GradientShader.MakeTwoPointConical` puts the bright highlight off center while the shadow falloff stays round:

```python
orb_shader = skia.GradientShader.MakeTwoPointConical(
    start=(235, 220), startRadius=6,
    end=(256, 256), endRadius=90,
    colors=[
        skia.ColorSetARGB(255, 255, 248, 220),
        skia.ColorSetARGB(255, 240, 175, 95),
        skia.ColorSetARGB(0, 180, 90, 40),
    ],
    positions=[0.0, 0.55, 1.0],
)
canvas.drawCircle(
    256, 256, 90,
    skia.Paint(AntiAlias=True, Shader=orb_shader, BlendMode=skia.BlendMode.kScreen),
)
```

### Mesh gradients with `skia.Vertices`
When a hill, cloak or aurora needs color blending in several directions that a linear or radial gradient cannot express, split it into triangles with `skia.Vertices.MakeCopy` (remember that `paint` comes before `mode` in `skia-python`):

```python
verts = skia.Vertices.MakeCopy(
    skia.Vertices.kTriangles_VertexMode,
    positions=[skia.Point(320, 80), skia.Point(470, 80), skia.Point(395, 190)],
    colors=[
        skia.ColorSetRGB(240, 130, 110),
        skia.ColorSetRGB(110, 180, 230),
        skia.ColorSetRGB(245, 220, 130),
    ],
)
canvas.drawVertices(verts, skia.Paint(AntiAlias=True), skia.BlendMode.kSrcOver)
```

### Blend modes that make art look painted rather than flat

| Visual goal | `skia.BlendMode` | How to use it |
| --- | --- | --- |
| Cool atmospheric shadows | `kMultiply` | Paint cool indigo or violet at 25% to 55% alpha; never shade with flat black. |
| Warm lantern or fire glow | `kScreen` or `kColorDodge` | Stack a tight bright core (`kColorDodge`) over a wide soft halo (`kScreen`). |
| Shimmering trading-card foil | `kColorDodge` | Combine `GradientShader.MakeSweep` with a diagonal sheen mask. |
| Paper tooth and canvas grain | `kOverlay` or `kSoftLight` | Tile low-contrast neutral gray Perlin noise at 8% to 18% alpha over the whole frame. |
| Crisp alpha masking | `kDstIn` or `kSrcIn` | Isolate inside `canvas.saveLayer(...)` so a texture or highlight stays inside a silhouette. |

## 5. Organic lines and hand-inked silhouettes (`PathBuilder` plus `PathEffect`)

For storybook or painterly art, the notes advise against raw, perfectly straight geometry. In Skia 144, build fixed paths with `skia.PathBuilder().detach()` and combine `CornerPathEffect` with `DiscretePathEffect`, so sharp corners soften and edges gain a slight hand-inked wobble:

```python
pb = skia.PathBuilder()
pb.moveTo(80, 420)
pb.lineTo(180, 310)
pb.lineTo(310, 350)
pb.lineTo(440, 420)
pb.close()
hill_path = pb.detach()

hand_ink = skia.PathEffect.MakeCompose(
    skia.CornerPathEffect.Make(18.0),
    skia.DiscretePathEffect.Make(segLength=12.0, dev=2.5, seedAssist=42),
)
canvas.drawPath(hill_path, skia.Paint(
    AntiAlias=True, Color=skia.ColorSetRGB(28, 34, 52), PathEffect=hand_ink
))
canvas.drawPath(hill_path, skia.Paint(
    AntiAlias=True,
    Style=skia.Paint.kStroke_Style,
    StrokeWidth=2.5,
    StrokeCap=skia.Paint.kRound_Cap,
    StrokeJoin=skia.Paint.kRound_Join,
    Color=skia.ColorSetRGB(14, 16, 28),
    PathEffect=hand_ink,
))
```

Other useful path techniques:
- **Stamping leaves, stitches or bristles along curves.** `skia.Path1DPathEffect.Make(stamp_path, advance, phase, skia.Path1DPathEffect.kMorph_Style)` bends a custom leaf or bristle shape smoothly along any Bezier curve (a smooth curve shaped by a few control points).
- **Tapered ink strokes.** Sample points and directions along a path with `skia.PathMeasure` (in `skia-python`, `pm.getPosTan(distance)` takes one argument and returns `(pos, tan)`, unlike the C++ out-parameters), offset left and right by a pressure curve such as `width(t) = max_w * sin(pi * t)`, and fill the closed ribbon. Tapered strokes read as hand-drawn calligraphy.

## 6. Watercolor, glows and frosted layers (`MaskFilter`, `ImageFilters`, `SaveLayerRec`)

### Watercolor edge wobble (`PerlinNoiseShader` plus `DisplacementMap`)
Bake fractal Perlin noise into a `skia.Image` once, then push the pixels of a see-through wash layer around with `ImageFilters.DisplacementMap` (passing `ImageFilters.Offset(0, 0)` as the fifth argument):

```python
noise_surf = skia.Surface.MakeRasterN32Premul(512, 512)
noise_shader = skia.PerlinNoiseShader.MakeFractalNoise(0.025, 0.025, 4, 0.0)
noise_surf.getCanvas().drawPaint(skia.Paint(Shader=noise_shader))
noise_img = noise_surf.makeImageSnapshot()

wc_filter = skia.ImageFilters.DisplacementMap(
    skia.ColorChannel.kR, skia.ColorChannel.kG, 14.0,
    skia.ImageFilters.Image(noise_img),
    skia.ImageFilters.Offset(0, 0),
)
canvas.saveLayer(skia.Rect.MakeWH(512, 512), skia.Paint(ImageFilter=wc_filter))
canvas.drawCircle(160, 180, 55, skia.Paint(AntiAlias=True, Color=skia.ColorSetARGB(120, 120, 175, 215)))
canvas.restore()
```

Pair this with 6 to 12 faint overlapping washes (slightly shifted sizes and hues) and a thin darker outer stroke (`kMultiply`) to suggest pigment pooling at wet edges.

### Inner shadows and outer halos (`MaskFilter.MakeBlur`)
- `skia.MaskFilter.MakeBlur(skia.kOuter_BlurStyle, 18.0)` draws **only outside** the shape: lantern glow and rim halos without muddying the inside.
- `skia.MaskFilter.MakeBlur(skia.kInner_BlurStyle, 10.0)` draws **only inside** the shape: paper-cutout depth and carved stone recesses.

### Frosted-glass cards and depth of field (`SaveLayerRec` backdrop blur)
Keep `bounds`, the layer paint and `backdrop` in local variables across `canvas.saveLayer(rec)`:

```python
glass_bounds = skia.Rect.MakeXYWH(40, 40, 200, 80)
glass_layer_paint = skia.Paint()
glass_backdrop = skia.ImageFilters.Blur(8.0, 8.0)
rec = skia.Canvas.SaveLayerRec(glass_bounds, glass_layer_paint, glass_backdrop, 0)
canvas.saveLayer(rec)
canvas.drawRRect(
    skia.RRect.MakeRectXY(glass_bounds, 14, 14),
    skia.Paint(AntiAlias=True, Color=skia.ColorSetARGB(90, 255, 255, 255)),
)
canvas.restore()
```

### Group opacity without dark seams (`saveLayer`)
If a character or bush is made of 15 overlapping shapes and each is drawn at 50% alpha, the overlaps darken unevenly. Instead, draw every part at full alpha inside `canvas.saveLayer(bounds, skia.Paint(Alphaf=0.5))`, then `canvas.restore()`.

## 7. Custom SkSL shaders and color graders (`RuntimeEffect`)

SkSL is documented at [skia.org/docs/user/sksl](https://skia.org/docs/user/sksl/), with a live test page at [shaders.skia.org](https://shaders.skia.org/). Rules the notes flag as different from GLSL:
- A shader's entry point is `half4 main(float2 fragCoord)`, in pixel coordinates, not 0 to 1 texture coordinates; divide by the image size yourself.
- A color filter's entry point (`MakeForColorFilter`) is `half4 main(half4 color)`.
- Sample a child image shader with `src.eval(coord)`, not `texture()`.
- Skia works in **premultiplied alpha**: if you change alpha, return `half4(rgb * a, a)`.
- Loop bounds must be fixed when the shader is compiled.

### Recipe A: four-quadrant Kuwahara brush filter
A Kuwahara filter looks at four small boxes around each pixel and keeps the average color of the box that varies least, which smooths flat areas while keeping edges. It turns crisp vector fills into something closer to oil or gouache brushwork in one pass. It is the classic Kuwahara filter (Kuwahara et al., 1976) in the common four-quadrant GPU form. This implementation is the notes' own:

```python
kuwahara_sksl = """
uniform shader src;
half4 main(float2 p) {
    half3 mean[4];
    half3 sq[4];
    for (int k = 0; k < 4; k++) { mean[k] = half3(0.0); sq[k] = half3(0.0); }
    for (int dy = -2; dy <= 0; dy++) {
        for (int dx = -2; dx <= 0; dx++) {
            half3 c0 = src.eval(p + float2(dx, dy)).rgb;
            half3 c1 = src.eval(p + float2(dx + 2, dy)).rgb;
            half3 c2 = src.eval(p + float2(dx, dy + 2)).rgb;
            half3 c3 = src.eval(p + float2(dx + 2, dy + 2)).rgb;
            mean[0] += c0; sq[0] += c0 * c0;
            mean[1] += c1; sq[1] += c1 * c1;
            mean[2] += c2; sq[2] += c2 * c2;
            mean[3] += c3; sq[3] += c3 * c3;
        }
    }
    half minVar = 1e4;
    half3 best = half3(0.0);
    for (int k = 0; k < 4; k++) {
        mean[k] /= 9.0;
        half3 v = abs(sq[k] / 9.0 - mean[k] * mean[k]);
        half sigma2 = v.r + v.g + v.b;
        if (sigma2 < minVar) { minVar = sigma2; best = mean[k]; }
    }
    half a = src.eval(p).a;
    return half4(min(best, half3(a)), a);
}
"""
k_effect = skia.RuntimeEffect.MakeForShader(kuwahara_sksl)
k_builder = skia.RuntimeShaderBuilder(k_effect)
# scene_img: the finished scene as a skia.Image, for example surface.makeImageSnapshot()
k_builder.setChild("src", scene_img.makeShader(skia.SamplingOptions(skia.FilterMode.kLinear)))
kuw_surf = skia.Surface.MakeRasterN32Premul(512, 512)
kuw_surf.getCanvas().drawPaint(skia.Paint(Shader=k_builder.makeShader()))
kuw_img = kuw_surf.makeImageSnapshot()  # input for Recipe B
```

### Recipe B: vignette, film grain and a slight color split
A vignette darkens the corners; film grain adds fine random speckle; the color split nudges red and blue apart toward the edges, like a cheap lens.

```python
post_sksl = """
uniform shader src;
uniform float2 iResolution;
uniform float iTime;
float hash(float2 p) { return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
half4 main(float2 fragCoord) {
    float2 uv = fragCoord / iResolution;
    float2 dir = (uv - 0.5) * 2.0;
    half r = src.eval(fragCoord + dir * 1.2).r;
    half g = src.eval(fragCoord).g;
    half b = src.eval(fragCoord - dir * 1.2).b;
    half a = src.eval(fragCoord).a;
    float grain = (hash(fragCoord + fract(iTime)) - 0.5) * 0.04;
    float vig = smoothstep(1.05, 0.35, length(uv - 0.5));
    half3 col = clamp(half3(r, g, b) * half(0.75 + 0.25 * vig) + half3(grain) * a, 0.0, a);
    return half4(col, a);
}
"""
post_effect = skia.RuntimeEffect.MakeForShader(post_sksl)
post_builder = skia.RuntimeShaderBuilder(post_effect)
post_builder.setChild("src", kuw_img.makeShader(skia.SamplingOptions(skia.FilterMode.kLinear)))
post_builder.setUniform("iResolution", (512.0, 512.0))
post_builder.setUniform("iTime", 0.5)
out_surf = skia.Surface.MakeRasterN32Premul(512, 512)
out_surf.getCanvas().drawPaint(skia.Paint(Shader=post_builder.makeShader()))
```

### Recipe C: warm and cool split-tone grader (`MakeForColorFilter`)
Split toning tints the shadows one way (here cool blue) and the highlights another (here warm cream).

```python
cf_src = """
half4 main(half4 color) {
    half3 rgb = color.a > 0.0 ? color.rgb / color.a : half3(0.0);
    half luma = dot(rgb, half3(0.2126, 0.7152, 0.0722));
    half3 shadowTint = half3(0.05, 0.07, 0.14);
    half3 highlightTint = half3(1.0, 0.94, 0.84);
    half3 graded = mix(rgb + shadowTint * (1.0 - luma), rgb * highlightTint, luma);
    return half4(clamp(graded, 0.0, 1.0) * color.a, color.a);
}
"""
cf_effect = skia.RuntimeEffect.MakeForColorFilter(cf_src)
split_tone = skia.RuntimeShaderBuilder(cf_effect).makeColorFilter()
graded_surf = skia.Surface.MakeRasterN32Premul(512, 512)
graded_surf.getCanvas().drawImage(
    out_surf.makeImageSnapshot(), 0, 0,
    skia.SamplingOptions(), skia.Paint(ColorFilter=split_tone),
)
```

## 8. A six-pass plan for a painterly still

The notes suggest structuring a full scene, card plate or storybook screen script into six passes:

1. **Sky and atmosphere.** A multi-stop OKLCH sky gradient plus a faint, large-scale Perlin cloud veil (`kScreen`).
2. **Middle ground and aerial perspective.** Hills, trees and buildings drawn back to front; push far shapes lighter and toward the horizon color, and keep the strongest contrast in the foreground.
3. **Main subjects and inked outlines.** Build them with `PathBuilder`, `CornerPathEffect` plus `DiscretePathEffect`, two-point conical shading, and inner or outer blur accents.
4. **One lighting pass.** Inside an isolated `saveLayer`, paint cool shadow washes (`kMultiply`), then warm key light, rim light and lantern bloom (`kScreen` or `kColorDodge`).
5. **Painterly unity.** Snapshot the scene and run the Kuwahara filter, or a light watercolor wobble on chosen layers, so all shapes share one hand-painted look.
6. **Grade and export.** Split-tone grade, faint paper grain (`kOverlay`), fine film grain and a soft vignette; shrink from 2x with `CubicResampler.Mitchell()` and export PNG or WebP (`encodeToData(skia.kWEBP, 85)`).

## 9. Smooth 60 fps animation with `skia-python`

- **Cache what does not move.** Record unchanging backgrounds once with `skia.PictureRecorder` (`finishRecordingAsPicture()`) or snapshot them to a `skia.Image` before the frame loop; redraw only moving props, particles and lighting each frame.
- **Loops with no visible seam.** For animated mist, firefly glow or water ripples in SkSL, pass `uniform float2 iPhase;` set to `(math.cos(2 * math.pi * t), math.sin(2 * math.pi * t))` for `t` from 0 up to (not including) 1, so the last frame joins the first invisibly.
- **Natural motion.** Drive swaying leaves, floating lanterns and pop-in interface elements with damped springs or cubic ease-in-out curves, and start child elements 2 to 4 frames apart (overlapping action).
- **No temporary files.** Send `surface.toarray()` straight into `PyAV` (H.264 and HEVC, two common compressed video formats; animated WebP; or APNG, animated PNG) or `Pillow` (`save_all=True`) instead of writing hundreds of PNG files to disk.

## 10. Official references

| Title | Author or group | Type | Cost | Link | What it covers |
| --- | --- | --- | --- | --- | --- |
| SkSL and Runtime Effects | Skia team | Docs | Free | https://skia.org/docs/user/sksl/ | The SkSL language, differences from GLSL, premultiplied alpha and child shader sampling. |
| Skia Shaders Playground | Skia team | Interactive tool | Free | https://shaders.skia.org/ | In-browser sandbox for testing SkSL shaders before using them in `skia-python`. |
| skia-python documentation | skia-python maintainers | Docs | Free | https://skia-python.github.io/skia-python/ | Python API reference, NumPy interop, surface creation. |
| skia-python repository | skia-python maintainers | Repo (BSD-3-Clause) | Free | https://github.com/skia-python/skia-python | The pybind11 binding sources (pybind11 is a tool for exposing C++ code to Python) (`src/skia/*.cpp`), useful for confirming exact signatures when the docs lag. |
| SkPaint overview | Skia team | Docs | Free | https://skia.org/docs/user/api/skpaint_overview/ | How shaders, blend modes, path effects, mask filters, color filters and image filters combine on one paint. |
| SkBlendMode overview | Skia team | Docs | Free | https://skia.org/docs/user/api/skblendmode_overview/ | Visual reference and math for every blend mode. |
| SkCanvas creation | Skia team | Docs | Free | https://skia.org/docs/user/api/skcanvas_creation/ | Raster versus GPU surfaces, color types and memory ownership. |
| SkPath overview | Skia team | Docs | Free | https://skia.org/docs/user/api/skpath_overview/ | Path commands, fill types, conics and building fixed paths. |

## 11. Ten-point checklist before shipping `skia-python` art

1. **Keep local references** to `bounds`, `paint` and `backdrop` whenever you call `skia.Canvas.SaveLayerRec`.
2. **Use `AntiAlias=True`** on every shape, path and text paint that is not a plain axis-aligned box.
3. **Do not shade with flat black or gray**: use cool `kMultiply` shadows and warm `kScreen` or `kColorDodge` highlights.
4. **Route gradients through OKLCH** (or a hand-picked middle hue) so skies and glows do not turn muddy in the middle.
5. **Break mechanical perfection** with `CornerPathEffect` plus `DiscretePathEffect`, watercolor `DisplacementMap`, or tapered `PathMeasure` strokes.
6. **Keep a clear value order and aerial perspective**: far layers stay soft and low in contrast; the focal subject carries the sharpest contrast.
7. **Isolate see-through groups** inside `saveLayer` so overlaps do not create dark seams.
8. **Finish with one unifying pass** (Kuwahara, or paper grain plus split tone, fine grain and vignette) so every element looks painted in the same world.
9. **Render stills at 2x and shrink** with `CubicResampler.Mitchell()` before the final PNG or WebP encode.
10. **Cache static layers** as `SkPicture` or `skia.Image` in animation loops, and drive repeating effects with circular `(cos, sin)` phase values so loops have no seam.

## Fit for a game or engine like SmokinGames

The techniques here suit offline art tools: generating card plates, storybook screens or interface mockups in a build step, then shipping the resulting images. The snippets are short enough to port into another 2D API with similar concepts (shaders, blend modes, layers).

## Unverified

- The binding quirks in section 2 and the API notes in sections 3 to 9 come from the source notes' own test run on `skia-python 144.1`; they have no single page link and were not re-run here. Later `skia-python` versions may fix or change them.
- Three small edits (plus one explanatory comment) were made to the code during adaptation and were not run: `minVar` lowered from 1e6 to 1e4 (half precision tops out at 65504), and the missing `kuw_img` and `graded_surf` lines added.
- The Kuwahara et al. (1976) credit in Recipe A was added during this adaptation from general knowledge; it has no link and was not rechecked.
- The artistic advice (blend mode choices, alpha ranges such as 25% to 55%, 6 to 12 washes, 2 to 4 frame staggers, the six-pass plan) is the notes' own craft guidance, not taken from a cited source.
