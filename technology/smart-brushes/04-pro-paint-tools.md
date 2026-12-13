# ZBrush, Mari, 3DCoat, ArmorPaint (checked 2 Nov 2026)

[V] read on the official page this pass; [S] search or third-party, unchecked; [I] our own working-out.

Corrections: Mari Edge Mask page gives range 0..1 and reset 0 only (meaning is [I]); AutoBakeAndClear bakes "whenever you move the model"; BufferSize is only "onscreen resolution of the paint buffer"; no 1.0 defaults for MaskContrast or MaskAmount; red-channel default, Shuffle/Luminosity, per-object AO are [S]; Fractal Noise has Invert; 3DCoat Additional cavity width: 0 uses the material's setting, below 0 sharpens, above 0.5 widens, needs an RGB cavity layer, only with Concave, Convex, Flat, Curve; Calculate Curvature run first, with cavity and long-range intensity; Orientation as normal vs world up is [I]; Displacement and Color conditions read the current layer only; ArmorPaint has Cursor (R) and Material tools, Angle/UV Scale/Blending are [S]; ZBrush Topological Smooth text unclear [S].

## What makes a brush smart [I]
Brush weight = falloff x facing x depth x cavity x color/ID x group/island x layer mask; each with on/off, amount, often a curve and Invert. ZBrush cavity amount can go negative to mask raised areas [V].

1. Facing: ZBrush BackfaceMask, BackMaskInt, BackMaskCurve [V]; Mari Edge Mask FalloffStart/End 0..1 [V]. [I] w *= smoothstep(start, end, dot(n, -viewDir)).
2. Hidden surfaces: Mari Front vs Through [V]; Mari Backface Mask on/off [V]; ArmorPaint X-Ray [V]. [I] compare hit depth against a camera depth buffer.
3. Depth range: Mari Depth Mask Start, End, Falloff (higher applies faster) [V].
4. Cavity and curvature: ZBrush CavityMask live, negative masks ridges [V]; Mask By Cavity [S]; 3DCoat Cavity (More/Less on Concave/Convex), Curvature (More on Flat/Curve), Degree and Contrast, cavity map as a separate layer [V]. [I] per-vertex mean curvature about sum (n_i - n).(p_i - p)/|p_i - p|^2, sign = convex vs concave, blur for width; screen-space normal derivative (Evan Wallace) [S]; Mellado et al. 2013 warn it breaks near occluding edges [S]; too wide or strong wears every edge [S].
5. Color or material: ZBrush ColorMask [V]; Mask By Intensity [S]; 3DCoat Color condition Bright/Midtone/Dark/Picked [V]; ArmorPaint Color ID, To Mask, Picker Paint Mask, Viewport Mask [V]. [I] w *= curve(1 - |color - picked| / tolerance).
6. Topology, groups, islands: ZBrush Topological (Range 3 = three times brush size) [V]; Mask By Polygroups 100 = first group only [V]; ArmorPaint Fill modes Face, Angle, UV Island [V]. [I] surface flood fill from the hit triangle cut at the radius; union-find UV islands with the stroke locked to the first island; dilate island edges (standard practice, no primary source).

## Per tool
- ZBrush [V]: Mask By Polygroups, Directional, CavityMask, BackfaceMask, ColorMask, Topological (Range, Smooth). Tips [S]: cavity needs dense geometry; Intensity plus Cavity common.
- Mari [V]: BakeBehavior Manual / ClearOnly / AutoBakeAndClear; ColorDepth 8/16/32; BufferSize; Clamp; Resetonbake. Masks Edge, Depth, Backface, Ambient Occlusion (MaskContrast 1.0 = straight from AO), Channel (MaskChannel, MaskAmount 1.0 = full control), Fractal Noise (Seed, Contrast, Roughness, Size, Invert). Masking Disabled Ctrl/Cmd+M overrides Mask Preview; Mask Preview color with alpha.
- 3DCoat [V]: conditions Always, Cavity, Curvature, Lighting (Lit/Shadow, needs Calculate Occlusion), Orientation (Top/Bottom/Sides), Color, Displacement (Bumped/Dent). Only in freeze-for-sculpt surface mode or Surface Paint on vertex; standard sculpt brushes ignore them; set back to Always. Smart Materials (layers with Condition Mask, Edge Scattering, Opacity Mask; Cube/UV/Cylindrical/Spherical; move to nodes) [S].
- ArmorPaint [V]: Brush B, Eraser E, Fill G, Decal D, Text T, Clone L, Blur U, Particle P, Color ID C, Picker V, Cursor R, Select M, Material. Radius hold F, Opacity Shift+F, Hardness, X-Ray, TexCoord (UV, Project from view, Triplanar), Symmetry XYZ. Decal: Z camera-aligned, Ctrl stencil. Strokes: Shift constrain, Shift+click line, X grid snap. Camera: Alt+LMB rotate, Alt+MMB pan, Alt+RMB or wheel zoom, Shift+RMB horizontal, RMB+WASD/QE fly. License not confirmed (source public, binaries paid) [S]; ideas only.

## Cursor conventions [I/S]
Ring on the surface along the hit normal, radius = brush radius in world units, inner Soft-edge ring, updates every move, hides off the model. ArmorPaint F / Shift+F live drag [V keys].

## Recommended defaults for us [I]
| Control | Default |
|---|---|
| Facing mask | on, start 0.2, end 0.5 |
| Front only | on |
| Stay on surface | on, range 1x brush size |
| Cavity | off, amount 0 (negative = ridges) |
| Color match | off, tolerance 0.1 |
| Stay on piece | off |
| Seam dilate | on, 4 px |
| Mask preview tint | on |
