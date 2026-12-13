# Engine state and build plan (2 Nov 2026)

## What exists (read in the engine repo)
- public/creators/shared/paint-core.js (163 lines): strokes `line` {pts, r, c, soft, op, erase, mirror} and `fill` {p, c, tol, op, mirror}; brushWeight(t, soft) = 1 inside 1 - soft, then (1 - u^2)^2; per-stroke amount buffers (one per mirror side), so Opacity already caps a stroke; mirror across z = 0; PAINT_LIMIT 4000.
- public/creators/creature/creature-paint.js: Paint tab (Brush, Eraser, Fill; Color, Size, Soft edge, Opacity, Fill tolerance, Mirror, Picture size, Clear paint). Pointer down/move picks the mesh, dabs a fifth of the radius apart (fixed spacing 0.2). No cursor at all: the owner's complaint.
- public/creators/creature/creature-sculpt-rig.js line ~238: the yellow ring the owner likes: THREE.RingGeometry(0.92, 1, 48), MeshBasicMaterial 0xfbbf24, depthTest false, renderOrder 5, placed at hit point + normal x span x 0.002, lookAt along the face normal, scaled to the brush size; when the brush is wider than 45% of the view a 2D CSS circle (border #fbbf24, fill 16% alpha) is drawn instead. Shown only on Sculpt and Rig paint.
- public/creators/prop/prop-creator.js startPaint/movePaint: own paint on the selected part (Size, Color, Soft, Opacity, Erase), no cursor, no spacing (one dab per move).
- public/creators/character/character-creator.js line ~518: a small fixed ring (0.04 to 0.05), not brush sized.
- Flora Creator Texture tab: makes textures on 2D pads; no surface painting, so no ring needed there.

## Ranked plan (smallest useful first)
1. Shared brush ring (public/creators/shared/brush-ring.js) lifted from the Sculpt ring: outer ring at Size, inner ring at Size x (1 - Soft edge), faint fill at Opacity x 0.16, 2D fallback when big, mirror ring at (x, y, -z) when Mirror is on, hidden off the model and off the tab. Eraser ring gray-white (#e5e7eb), Fill shows a small ring (0.25 x Size) so the Fill hover point is visible. Wire into Creature Paint, Sculpt (replace its copy), Prop Paint, Character. Controls: "Show brush ring" (on).
2. Spacing control (percent of size, default 20 = today's behavior) in paint-core for Creature and Prop; Prop gets spacing it lacks today.
3. Keys: [ and ] size x / 1.15, Shift+[ ] soft edge 0.05, ring updates live.
4. Smoothing: "Smoothing" Off / Pulled string, "Smoothing distance" px default 0 (Off) then the owner chooses; catch-up on release.
5. Front only (no paint through) on; Facing fade start 0.2 end 0.5.
6. Fill modes: Color match (today), Whole piece (triangle flood by shared positions), Picture region (UV chunk).
7. Alt-click eyedropper, 12 recent colors.
8. Baked curvature / cavity per vertex, then masks Edges, Cavities, Top dust; then saved smart paints; then drips.

## Tests (real page, measured pixels)
- Ring: hover the model in Paint with Size 0.068: brush-ring object visible, world radius 0.068 +-1%, inner radius 0.068 x 0.5, normal within 5 degrees of the hit face normal; pointer off the model hides it; switching to Eraser changes color; Mirror shows the second ring at -z. Fails on today's code (no ring object).
- Ring size equals paint: paint one dab, count painted texels' world spread: farthest painted texel within 1.05 x ring radius.
- Spacing: a 0.5 m drag at spacing 20 vs 100 gives stroke point counts in ratio about 5.

## Built 2 Nov 2026 (branch feat/smart-brush, not merged, not deployed)
Items 1, 2, 3, 4, 6 and 7 built, plus Smudge, Soften and Shift-click line. Our own working-out where it differs from the plan:
- Smoothing default is Pulled string at 20 px (the research recommendation; Off is one click away), not Off.
- Mirror on an opened model is measured: on when 90 percent of a sample of its coat points have a point at their mirror across z = 0 within 2 percent of the model size.
- Smudge carries the color it picked up and picks up half of each new place; Soften pulls each texel toward the brush-weighted mean under the dab. Neither is capped per stroke.
- Whole piece joins triangles sharing a corner position (welded at 1e-5 of the model size); Picture region joins triangles sharing a corner in the picture.
- The Prop Creator painted one dab per mouse move and replayed from a wrong index (pts.length - 2); it now places dabs by Spacing and replays from the new points.
- Not built: the Character Creator ring (its brush radius is in mixed units: plain for sculpt, x span x 0.08 for weights), Front only and Facing fade (item 5), item 8.

## Built 2 Nov, second pass: the smart group (branch feat/smart-brush)

Our own working-out, measured in tools/creature-creator-smart-paint-test.js:

- **Masks from the mesh** (`paint-core.js maskOf`): corners joined by position; per corner an
  area-weighted normal and a bend value, the mean of `n . (neighbor - corner) / |neighbor - corner|`
  (negative: ridge or edge, positive: hollow), smoothed `Mask spread` times, scaled so the 95th
  percentile is 1. Edges, Cavities, Facing up (normal y), Height (texel y share), Part (the welded
  piece the stroke starts on). Each texel takes its triangle corners' values by its barycentric
  share. Invert mask; Show mask draws it in gray.
- **Paint through a mask**: Brush, Eraser, Smudge, Soften, Stencil and Fill multiply their weight by the mask.
- **Smart paints** (stroke `k: 'smart'`): Edge wear = Edges mask, Dirt in cavities = Cavities mask,
  times two octaves of seeded value noise (Grain, meters), painted where `mask x (0.4 + noise)`
  passes `1 - Amount` with a 0.15 ramp. Deterministic per Seed, replayed on every build.
- **Stencil**: a picture (downscaled to 256, kept in the recipe as PNG) laid over the view; each
  stroke stores the model-to-clip matrix at the time, so replays are exact. Ctrl-drag moves,
  Ctrl+wheel scales, Ctrl+Shift-drag turns.
- **Saved brushes** in the developer's library: `/api/creature-creator/brushes`.
- Not built yet: Front only and Facing fade, drips, masks in the Prop Creator.

## Review fixes (2 Nov, engine branch feat/smart-brush)

Measured in the real page (tools/creature-creator-brush-review-test.js), each check red first:

- **The ring on light coats**: every ring line now has a thin dark edge (#111827 at 0.75) drawn
  under it, the way paint apps outline their brush cursor so it reads on any color. Measured
  contrast with the coat under it: yellow alone 1.67:1 on white, with the edge 7.87:1; on a dark
  coat the yellow line gives 9.83:1. The Eraser ring is rose (#f43f5e), not light gray (1.24:1 on white).
- **Straight line** is a Paint control (Shift-click stays as the shortcut); tooltips name the keys.
- Labels: Trail behind pointer (was Pulled string), Mask softness (was Mask spread).
- Opacity, Soft edge and Amount are shares: a typed 1.5 shows 1, the value used.
- A Stencil paints one side only (its picture is laid on the screen): no mirrored ring for it.
- The recipe keeps 8 Stencil pictures: a ninth is refused when loaded, not dropped later by Undo.
- Masks: the last 4 masks and 4 softened bends are kept; a new softness starts from the nearest
  kept lower one; smoothing stops once a pass moves no value by more than 1e-7.
- Save plays the paint back first when Show mask is on, so the gray mask is never baked.
- Measured, not yet improved: the first Cavities mask on the fox at 1024 takes 44 to 68 ms.
