# Substance 3D Painter (checked 2 Nov 2026)

Four pages re-opened: Paint brush, Lazy mouse, Polygon fill, Curvature generator. Adobe publishes no formulas; methods are [inference].

## Brush cursor
- [verified] With Lazy Mouse on, "a gray circle should be visible around the brush cursor in the viewport."
- [verified absence] The Paint brush page does not describe how the main cursor is drawn.
- [inference] Industry pattern: a ring flat on the surface under the pointer, facing out, radius = brush size in world units. For us: reuse the yellow Sculpt ring plus an inner soft-edge ring.

## Paint brush properties
Source: https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/painting/paint-tools/paint-brush
- Size [verified]: "Controls how big the stamps inside a brush stroke will be." Pen pressure on Size and Flow [search].
- Flow [verified]: "Intensity or opacity of the individual stamps inside the brush stroke."
- Stroke Opacity [verified]: "Maximum global opacity of a brush stroke." [UNVERIFIED] applied at stroke end, not pressure driven, overlaps never exceed it. Method [inference]: per-stroke buffer with max blending, composited once.
- A key [verified, under Stroke Opacity]: continues the previous stroke.
- Spacing [verified]: low values give a continuous line but cost more; high values leave gaps (nails in wood).
- Angle [verified]: orientation of the stamps. Follow Path [verified]: stamps turn with the stroke direction; needs two stamps, so a single click paints nothing.
- Jitter for Size, Flow, Angle, Position [verified]: 0 none to 1 full. [UNVERIFIED] redrawn per stamp; position jitter can push stamps off surfaces.
- Alignment [verified]: Camera; Tangent / Wrap (default, bends the stamp to the mesh); Tangent / Planar (fades the border where far from the mesh); UV.
- Backface Culling [verified]: ignores mesh parts not aligned with the stamp, by normal angle.
- Size Space [verified]: Object (default, linked to mesh size), Viewport, Texture (2D view zoom).
- Spacing method [inference]: step spacing x diameter along the stroke, carry leftover distance to the next segment.

## Lazy mouse
Source: https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/painting/lazy-mouse
- [verified] Toggle plus "Lazy Mouse Radius" in the contextual toolbar; stamps are painted at that radius behind the pointer; a smaller radius paints sooner and turns faster but smooths less.
- [verified absence] No default radius, default state or shortcut on the page.
- Rope method [inference]: when the pointer is more than R from the brush point, pull the brush point until the gap is R; stamp only along the brush point's path.

## Symmetry [search]
- Mirror plane (manipulator or sliders; plane or a line on the mesh can be shown); Radial repeats N times around an axis.
- Only Paint and Eraser; no true multi-plane symmetry (users use radial 4, per feature-request threads). No shortcut confirmed.
- Method [inference]: reflect position and normal, p' = p - 2((p-o).n)n, then hit-test the surface again so stamps land on near-symmetric models.

## Polygon fill
Source: https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/painting/paint-tools/polygon-fill
- Selection [verified]: rectangular marquee; polygon loop fill (click a quad loop, drag for several); partial loop fill (can spread along secondary loops into a patch).
- Fill modes, marquee only [verified]: Triangle; Polygon (same as Triangle on a pre-triangulated mesh); Mesh (all connected polygons); UV chunk (connected in UV space, stops at UV borders).
- Hit test [verified]: Intersection (default); Contained center; Visible polygons only (off means the fill can go through the mesh).
- Other settings (blend mode, opacity, channels, masks; eraser removes fills) [UNVERIFIED this round].
- Shortcuts [verified]: Alt extends a loop past the first click; Shift primary loop only (partial); Shift+A temporary loop fill, releasing the keys before the mouse keeps it going; A combines with the previous result. Keys 4 and X [search].
- Limits [verified]: loop modes need quads; radial symmetry limited and may be unreliable, use mirror.
- Method [inference]: Mesh fill = flood over triangles sharing vertex positions; UV chunk = same through shared UVs so seams stop it; draw chosen triangles in UV space with slight edge padding. Fits our Fill as extra modes beside color tolerance.

## Projection and stencil [search]
helpx returned 403; from a search summary and versluis.com.
- Projection: Planar, Triplanar, Spherical, Cylindrical, UV. Stencil: a screen-fixed image that masks or carries paint.
- Stencil keys: S+left drag rotate, Shift+S+left drag snapped rotate, S+middle move, S+right zoom, hold N hide.
- Triplanar [inference]: weights |n|^k normalized to sum 1 (matches the Triplanar Contrast control).

## Size and flow drag [search]
Ctrl+right drag size (horizontal) and hardness (vertical); Ctrl+left drag flow and rotation; [ and ] size (older page); remappable. Shift-click line not confirmed.

## Generators
- Curvature [verified] (https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/effects/generators/curvature):
  - Inputs: Texture, Micro Normal, Micro Height (each a texture or an anchor point); Baked Curvature; World Space Normals; Position Gradient.
  - Modes: Edges (convex), Cavities (concave), Dual, Unprocessed.
  - Strengths for seven scales: Sharp, Fine, Soft, Medium, Large, Big, Huge.
  - Types: Standard (sharp, may lack wide detail), Sobel (slightly blurrier), Smooth (mipmap-like).
  - Global Invert, Blur, Balance, Contrast applied last; Triplanar Contrast sets blend softness.
- Dirt [search]: position, curvature, AO, world normal maps. Edge wear metal / fiber glass [search]: curvature by Curvature Weight with AO and grunge. Mask Editor [search]: combines texture, AO, curvature, world normal, position gradient, thickness, micro details; costs more than most generators.
- [inference] Position gradient gives top-down dust or bottom dirt. Mask for us = levels(sum w_i x channel_i), contrast around balance, blur, invert; channels read from baked maps through the painted texture's UVs.

## Bakers [search]
- AO from mesh defaults: secondary rays 64; max occluder 0.1; min 0.00001; relative to bounding box on (1.0 = diagonal); spread 180 degrees; distribution Cosine (or Uniform); ignore backface Never; attenuation Linear.
- Thickness uses the same distances; [inference] rays along the negative normal.
- Curvature baker page 403; common method [UNVERIFIED]: normal change across texels or face angles, convex above 0.5, concave below.
- [inference] For us: draw triangles in UV space for texel position and normal; AO by rays against a BVH in a worker at lower resolution; curvature from angle-weighted vertex normals.

## Smart materials and anchor points [search, unverified]
Smart material = saved layer stack (fill layers plus generator masks) that adapts to baked maps; smart mask = saved mask stack (.spmsk); anchor points (2017.2) expose a layer's result to generators (the verified curvature page does confirm anchor points as inputs); fill layer = projected material with a mask.

## Particle brushes [search]
PopcornFX based (one source); Emitter + Receiver, particles collide with the model, the receiver stamps where they land; presets for decay, cracks, dust, stains, leaks; reviewers report lag. [inference] Ours: procedural particles sliding under gravity, re-hit-tested each step, stamping as they go (drips, dust).

## Suggested order
1 ring cursor (+ soft inner ring, lazy ring); 2 spacing, jitter, Follow Path, stroke opacity cap, lazy mouse; 3 mirror and radial; 4 Mesh and UV-chunk fill; 5 baked position, normal, curvature, AO; 6 generator masks; 7 saved smart materials; 8 particle drips.
