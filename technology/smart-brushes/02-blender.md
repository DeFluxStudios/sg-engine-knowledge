# Blender texture paint and sculpt brushes (checked 2 Nov 2026)

"latest" pages are the Blender 5.2 LTS manual. Blender 5.3 came out on 10 Nov 2026, so those "latest" links now open the 5.3 manual; the quotes below were checked on 5.2 and have not been rechecked on 5.3 [checked 13 Dec 2026: https://phoronix.com/news/Blender-5.3-Released]. [read] = re-checked on docs.blender.org; [search] = search summary only; [recall] = prior knowledge, check before quoting; [corrected] = the first draft differed.

## Cursor
Source: https://docs.blender.org/manual/en/latest/sculpt_paint/brush/cursor.html
- [read] "The cursor is shown as a circle in the 3D Viewport, the radius of the circle matches the size of the brush." A checkbox shows or hides it.
- [read] Cursor Color is "the color of the brush ring while performing an add/positive stroke"; subtract brushes "can be given a separate color" (Inverse Color). Direction "can be toggled with Ctrl while sculpting" (brush settings page).
- [read] Overlay "most commonly used to show the brush falloff with a gradient from the circle center to the perimeter"; Alpha slider; texture overlay toggle; Override Overlay turns the overlay off during strokes.
- [recall] Sculpt draws the circle on the surface facing the average normal (outer and inner ring); Texture Paint draws it flat on screen (fits: Texture Paint always uses Projected falloff).
- Ours: true-size yellow ring facing the normal, inner ring at radius x (1 - Soft edge).

## Size units and falloff shape
- [read] Size is "measured in pixels"; Size Unit View (fixed on screen) or Scene (world units). [UNVERIFIED] that it is Sculpt-only. Source: https://docs.blender.org/manual/en/latest/sculpt_paint/brush/brush_settings.html
- [UNVERIFIED] Spacing Distance, Jitter Unit: not in the text read.
- [read] Falloff Shape: Sphere (3D world distance; parts close on screen but far in the scene do not affect each other) or Projected (2D screen circle); "Texture Paint Mode does not have this option - it always uses Projected." Source: https://docs.blender.org/manual/en/latest/sculpt_paint/brush/falloff.html
- Our Paint tab measures Size in meters with 3D distance: Scene + Sphere.

## Strength, falloff, pressure
- [read] Painting Strength "defines the maximum effect of each brush stroke"; sculpting "how strong each step of the stroke is".
- [read] Presets: Smooth, Smoother, Sphere, Root, Sharp, Linear, Sharper, Inverse Square, Constant, Custom curve (left = center, right = edge).
- [read] Normal Falloff (Front-Face Falloff) weakens the brush on faces turned from the camera; Angle is where it starts; not in Sculpt Mode.
- [recall] formulas, d = distance / radius, t = 1 - d: Smooth 3t^2 - 2t^3; Sphere sqrt(1 - d^2); Root sqrt(t); Sharp t^2; Linear t; Inverse Square about 1/(1 + d^2); Constant 1.
- [read] Size and Strength pressure curves, default "a straight line with positive slope".

## Stroke methods
Source: https://docs.blender.org/manual/en/latest/sculpt_paint/brush/stroke.html
- [read] Alt-E menu: Dots (every mouse step, spacing ignored, slow strokes build up); Drag Dot; Space (Spacing = percent of radius, pressure can change it); Airbrush (Rate); Anchored (drag resizes one dab); Edge to Edge; Line (screen line, Alt for 45-degree steps); Curve (Bezier, dabs by Spacing).
- [read] Curve keys: Ctrl-RMB add point, Shift-RMB symmetric handles, A select all, X delete, Return or Ctrl-LMB paint. [recall] G/R/S.
- [read] Stabilize Stroke (Shift-S): Radius "Minimum distance from the last point before the stroke continues"; higher Factor smoother. Input Samples averages recent positions. Jitter per step, pressure curve default straight line. No defaults given.
- [recall] Spacing 10% default; carry leftover distance between samples. Adjust Strength for Spacing, Dash Ratio and Length not confirmed.

## Textures and stencils
Source: https://docs.blender.org/manual/en/3.6/sculpt_paint/brush/texture.html
- [read] Mapping: View Plane; Area Plane (along local normal, no stretch on steep surfaces, "ideal default for most brushes"); Tiled; 3D (vertex coordinates, not for mask texture); Random; Stencil (camera projected overlay, paint only inside).
- [read] Stencil: RMB move, Shift-RMB scale (X or Y to constrain, twice frees), Ctrl-RMB rotate, Alt for the mask texture. [UNVERIFIED] Reset Transform.
- [read] Angle (Ctrl-F, typed), Rake (follow stroke), Random with Random Angle; Rake and Random not with 3D, Tiled, Stencil. Sample Bias (Sculpt). [UNVERIFIED] Offset and Size XYZ.

## Soften, Smear, Clone, Fill [search]
Sources: https://docs.blender.org/manual/en/3.6/sculpt_paint/texture_paint/tools.html, https://docs.blender.org/manual/ru/4.0/sculpt_paint/texture_paint/tools.html
- Soften blurs (sharpens inverted), Kernel Radius pixels, Gaussian or Box. Smear drags colors along. Clone: Ctrl-LMB source at 3D cursor; 2D RMB drag; Clone from Paint Slot.
- [recall] Smear blends toward the color at the previous dab; Fill has Fill Threshold and Linear/Radial gradients.

## Masking
- [search] Face and vertex selection masks (keys 1 and 2), Alt-B clipping rectangle. https://docs.blender.org/manual/en/4.5/sculpt_paint/selection_visibility.html
- [read] Stencil Mask: "an additional image texture that defines masked surfaces"; masked areas "will not be affected by painting"; header checkbox and Invert. [UNVERIFIED] own UV layer and color.
- [read] Cavity Mask: "the brush will be masked if there is a cavity or a hill"; "The cavity algorithm is vertex-based." [corrected] no cavity curve on the page. Source: https://docs.blender.org/manual/en/latest/sculpt_paint/texture_paint/tool_settings/mask.html
- [recall] Sculpt cavity auto-mask, Mask from Cavity; Occlude and Backface Culling.

## Symmetry [recall]
Mirror X/Y/Z in local axes (X on by default in Sculpt); radial; tiling; texture paint mirrors the dab position in object space so any UVs work.

## Keys
- [read] F drag size; Shift-F strength; Ctrl flips Direction in Sculpt; X swaps primary and secondary colors; Shift-S stabilizer; Alt-E stroke method.
- [corrected] Shift-X and Shift-Ctrl-X are weight-paint sampling, not color.
- [recall] [ and ] size; Ctrl secondary color; Shift-LMB smooth in Sculpt; ring shows the new size live while F is held.

## Suggestions for us
1 ring in Brush, Eraser, Fill in all creators (on surface, true meters, inner soft ring, opacity-tinted fill, different color for erasing, option to hide while painting); 2 Spacing percent of radius (default 10, unconfirmed), methods Space/Dots/Airbrush/Line/Anchored, stabilizer, jitter; 3 falloff presets (default Smooth), Front faces only with Angle; 4 face mask, vertex cavity mask, Occlude; 5 Soften, Smear, Clone, gradient Fill; 6 F, Shift-F, [ ].
