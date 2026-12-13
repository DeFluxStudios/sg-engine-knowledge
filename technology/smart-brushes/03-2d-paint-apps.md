# 2D painting apps: Krita, Photoshop, Procreate, Lazy Nezumi (checked 2 Nov 2026)

Re-opened this pass: Krita freehand brush, Krita color smudge, Procreate Brush Studio settings, Lazy Nezumi home. [V] read and matches; [S] search summary; [K] standard method from public papers and specs; [UNVERIFIED] first-draft claim the source does not say.

Corrections made: Krita's stabilizer circle is not stated to be the Delay dead zone [UNVERIFIED]; the 5.3 "distance is replaced by smoothing at max and min speed" note is under Stabilizer; Procreate "no effect at about 70" and "minimum spacing always applies" dropped; Krita smudge 0.05 spacing is for mid and large brushes; "10% for soft shading" dropped.

## Cursor
- Krita [V]: Stabilizer mode draws a circle around the cursor and the line trails behind the pen.
- Photoshop [S]: Pulled String shows a smoothing-radius circle and a string; users report it sometimes missing.
- [K] outline at true size, inner ring for soft edge, flat on a 3D surface along the hit normal, hidden off the model, mirror ring when Mirror is on.

## Spacing
- Procreate [V]: Spacing; Spacing Jitter; Jitter Lateral (sideways); Jitter Linear (along); Fall Off (fades along the stroke).
- Krita [S]: fraction of diameter, Auto spacing.
- [K] keep leftover distance between events, a dab every spacing x diameter, interpolate position, pressure, size. Photoshop 25% default and Krita 0.1 to 0.25 [K].
- For 3D: spacing in world meters along the surface.

## Smoothing
- Krita [V]: None; Basic; Weighted (Distance = tablet events before the first dab, Stroke Ending, Smooth Pressure, Scalable Distance); Stabilizer (averages all input, always finishes; Sample Count at Max Speed lower than at Min Speed; Delay dead zone; Finish Line; Stabilize Sensors; Scalable Distance); Pixel (5.3).
- Photoshop [S]: Smoothing 0 to 100% (10 to 45 suggested), Pulled String, Stroke Catch-up, Catch-up on Stroke End, Adjust for Zoom.
- Procreate [V]: StreamLine Amount and Pressure; Stabilization ("The faster you draw, the more it will smooth a stroke out"), global or per brush; Motion Filtering with Expression (the higher Motion Filtering, the less Expression does).
- Lazy Nezumi [V]: Pulled String, Moving Average, Exponential Moving Average, Inertia; Catch Up (MA and EMA only); pressure Fixed, Sample & Hold, MA, EMA.
- Math [K]: pulled string: if d = |cursor - brush| > R, brush += (cursor - brush)(d - R)/d. EMA: p += a(cursor - p), a = 1 - strength. Speed adaptive sample count lerped between min and max. Inertia: v += k(cursor - p) - c v; p += v. Catch-up: on pen-up step toward the last cursor placing dabs. For 3D smooth the screen pointer then raycast. Default: pulled string about 20 px, catch-up on.

## Pressure
Procreate pressure curve [S]; Krita spline curves [K]; Photoshop Shape Dynamics minimum diameter [K]. [K] monotone spline (0,0) to (1,1), size = base x lerp(min, 1, out). Mouse: speed or fade drives size. Procreate Touch Taper and Pressure Taper [V].

## Opacity vs flow [K]
Stroke buffer; Opacity caps the stroke; Flow builds per dab; hardness falloff.

## Blend modes [K]
W3C Compositing and Blending Level 1 (https://www.w3.org/TR/compositing-1/), not fetched; check before building.

## Smudge
- Krita [V]: Smearing copies the area under the previous dab to the new one (with opacity); Dulling picks up the color under each dab, fills it, then applies the brush color ("dulls strong colors"); Smudge Radius up to 300% since 5.0; spacing 0.05 or less for mid and large smear brushes, not too low for Dulling; Strength = how much Smudge Length draws from the previous dab's sample (100% never decreases); examples 50% Color Rate, 0.50 length and rate fine for round brushes; keep opacity above 50%.

## Eyedropper and color history [K, Procreate gesture S]
Ctrl or Alt click samples; recent colors de-duplicated, 10 to 20, pushed when a stroke starts; X swap, D reset; for 3D sample at the raycast UV.

## Size keys
Blender [S]: F size, Shift+F strength, Ctrl+F rotation or weight, [ ]. Ours: [ and ] multiply/divide size by 1.15; Shift+[ ] soft edge; F drag size, Shift+F drag opacity with the ring live; typed values no max.

## Presets, selection fills, extras [K]
JSON preset record and built-ins (Pen, Soft airbrush, Marker, Smudge, Eraser soft and hard), Reset preset. Scanline fill with tolerance ANDed with a selection; in 3D per island or triangle adjacency; Limit to part, whole model or picture region. Shift+click straight line, E eraser, undo per stroke.

## Ranked plan
1 ring with soft inner ring and mirror ring; 2 spacing in meters (0.15 of diameter); 3 smoothing Off / Pulled string / Average, default Pulled string 20 px, catch-up on; 4 [ ], F and Shift+F drag; 5 Alt-click eyedropper and 12 recent colors; 6 stroke buffer; 7 blend modes; 8 smudge; 9 presets; 10 fill limited to a part or island.
